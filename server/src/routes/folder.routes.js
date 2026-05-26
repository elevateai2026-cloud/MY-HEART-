// src/routes/folder.routes.js
import express from "express";
import { Folder } from "../models/Folder.js";
import { FileEntry } from "../models/FileEntry.js";
import { getBucket } from "../config/gridfs.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// All folder routes require auth
router.use(requireAuth);

// GET /api/folders — list all folders for this year
router.get("/", async (req, res) => {
  try {
    const folders = await Folder.find({ yearId: req.yearId }).sort({ createdAt: -1 });

    // Attach file count to each folder
    const foldersWithCount = await Promise.all(
      folders.map(async (folder) => {
        const fileCount = await FileEntry.countDocuments({ folderId: folder._id });
        return {
          id: folder._id,
          name: folder.name,
          color: folder.color,
          glow: folder.glow,
          fileCount,
          date: folder.createdAt,
        };
      })
    );

    res.json(foldersWithCount);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch folders" });
  }
});

// POST /api/folders — create a new folder
// Body: { name, color?, glow? }
router.post("/", async (req, res) => {
  try {
    const { name, color, glow } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: "Folder name is required" });
    }

    const folder = await Folder.create({
      name: name.trim(),
      color: color || "from-cyan-500 via-blue-600 to-indigo-500",
      glow: glow || "rgba(34, 211, 238, 0.35)",
      yearId: req.yearId,
    });

    res.status(201).json({
      id: folder._id,
      name: folder.name,
      color: folder.color,
      glow: folder.glow,
      fileCount: 0,
      date: folder.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create folder" });
  }
});

// PATCH /api/folders/:id — rename a folder
// Body: { name }
router.patch("/:id", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: "Name is required" });
    }

    const folder = await Folder.findOneAndUpdate(
      { _id: req.params.id, yearId: req.yearId },
      { name: name.trim() },
      { new: true }
    );

    if (!folder) return res.status(404).json({ error: "Folder not found" });

    res.json({ id: folder._id, name: folder.name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to rename folder" });
  }
});

// DELETE /api/folders/:id — delete folder and all its files from GridFS
router.delete("/:id", async (req, res) => {
  try {
    const folder = await Folder.findOne({
      _id: req.params.id,
      yearId: req.yearId,
    });
    if (!folder) return res.status(404).json({ error: "Folder not found" });

    // Delete all files in this folder from GridFS
    const files = await FileEntry.find({ folderId: folder._id });
    const bucket = getBucket();

    await Promise.all(
      files.map((f) => bucket.delete(f.gridfsFileId).catch(() => {}))
    );

    // Delete FileEntry documents
    await FileEntry.deleteMany({ folderId: folder._id });

    // Delete the folder
    await folder.deleteOne();

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete folder" });
  }
});

export default router;