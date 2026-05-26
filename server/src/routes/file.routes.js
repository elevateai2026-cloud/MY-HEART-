import express from "express";
import multer from "multer";
import { Readable } from "stream";
import { FileEntry } from "../models/FileEntry.js";
import { Folder } from "../models/Folder.js";
import { getBucket } from "../config/gridfs.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and WebP images are allowed"), false);
    }
  },
});

// ✅ IMAGE ROUTE — before requireAuth so <img src> works without auth headers
router.get("/image/:fileEntryId", async (req, res) => {
  try {
    const fileEntry = await FileEntry.findById(req.params.fileEntryId);
    if (!fileEntry) return res.status(404).json({ error: "File not found" });

    const bucket = getBucket();
    res.set("Content-Type", fileEntry.mimeType);
    res.set("Cache-Control", "public, max-age=31536000");

    const downloadStream = bucket.openDownloadStream(fileEntry.gridfsFileId);
    downloadStream.on("error", () =>
      res.status(404).json({ error: "Image not found in storage" })
    );
    downloadStream.pipe(res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to stream image" });
  }
});

// ✅ Auth applies to all routes below this line only
router.use(requireAuth);

// GET /api/files/:folderId — list files in a folder
router.get("/:folderId", async (req, res) => {
  try {
    const folder = await Folder.findOne({
      _id: req.params.folderId,
      yearId: req.yearId,
    });
    if (!folder) return res.status(404).json({ error: "Folder not found" });

    const files = await FileEntry.find({ folderId: folder._id }).sort({ createdAt: -1 });

    res.json(
      files.map((f) => ({
        id: f._id,
        name: f.name,
        size: f.size,
        mimeType: f.mimeType,
        url: `/api/files/image/${f._id}`,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch files" });
  }
});

// POST /api/files/:folderId — upload multiple files
router.post("/:folderId", upload.array("files", 20), async (req, res) => {
  try {
    const folder = await Folder.findOne({
      _id: req.params.folderId,
      yearId: req.yearId,
    });
    if (!folder) return res.status(404).json({ error: "Folder not found" });
    if (!req.files?.length) return res.status(400).json({ error: "No files provided" });

    const bucket = getBucket();

    const uploaded = await Promise.all(
      req.files.map(async (file) => {
        const uploadStream = bucket.openUploadStream(file.originalname, {
          contentType: file.mimetype,
        });

        await new Promise((resolve, reject) => {
          Readable.from(file.buffer).pipe(uploadStream);
          uploadStream.on("finish", resolve);
          uploadStream.on("error", reject);
        });

        const fileEntry = await FileEntry.create({
          name: file.originalname,
          folderId: folder._id,
          gridfsFileId: uploadStream.id,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          mimeType: file.mimetype,
        });

        return {
          id: fileEntry._id,
          name: fileEntry.name,
          size: fileEntry.size,
          mimeType: fileEntry.mimeType,
          url: `/api/files/image/${fileEntry._id}`,
        };
      })
    );

    res.status(201).json(uploaded);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to upload files" });
  }
});

// PATCH /api/files/:fileEntryId — rename a file
router.patch("/:fileEntryId", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });

    const fileEntry = await FileEntry.findById(req.params.fileEntryId).populate("folderId");
    if (!fileEntry || fileEntry.folderId.yearId !== req.yearId) {
      return res.status(404).json({ error: "File not found" });
    }

    fileEntry.name = name.trim();
    await fileEntry.save();

    res.json({ id: fileEntry._id, name: fileEntry.name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to rename file" });
  }
});

// DELETE /api/files/bulk/:folderId — bulk delete (must be before /:fileEntryId)
router.delete("/bulk/:folderId", async (req, res) => {
  try {
    const { fileIds } = req.body;
    if (!Array.isArray(fileIds) || fileIds.length === 0) {
      return res.status(400).json({ error: "fileIds array is required" });
    }

    const folder = await Folder.findOne({
      _id: req.params.folderId,
      yearId: req.yearId,
    });
    if (!folder) return res.status(404).json({ error: "Folder not found" });

    const files = await FileEntry.find({
      _id: { $in: fileIds },
      folderId: folder._id,
    });

    const bucket = getBucket();
    await Promise.all(files.map((f) => bucket.delete(f.gridfsFileId).catch(() => {})));
    await FileEntry.deleteMany({ _id: { $in: fileIds }, folderId: folder._id });

    res.json({ success: true, deleted: files.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to bulk delete files" });
  }
});

// DELETE /api/files/:fileEntryId — delete single file (must be after /bulk)
router.delete("/:fileEntryId", async (req, res) => {
  try {
    const fileEntry = await FileEntry.findById(req.params.fileEntryId).populate("folderId");
    if (!fileEntry || fileEntry.folderId.yearId !== req.yearId) {
      return res.status(404).json({ error: "File not found" });
    }

    const bucket = getBucket();
    await bucket.delete(fileEntry.gridfsFileId).catch(() => {});
    await fileEntry.deleteOne();

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete file" });
  }
});

export default router;