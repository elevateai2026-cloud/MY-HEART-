// src/routes/folder.routes.js
import express from "express";
import { Folder } from "../models/Folder.js";
import { FileEntry } from "../models/FileEntry.js";
import { requireAuth, requireAdmin, requireWorld } from "../middleware/auth.js";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { usingSupabase } from "../supabase/config.js";
import { removeOriginal } from "../supabase/storage.js";

const router = express.Router();

async function getAllNestedFolderIds(folderId) {
  const children = await Folder.find({
    parentId: folderId,
  });

  let ids = [folderId];

  for (const child of children) {
    const nestedIds = await getAllNestedFolderIds(child._id);
    ids.push(...nestedIds);
  }

  return ids;
}

// All folder routes require auth
router.use(requireAuth);

/// GET /api/folders — list all folders for this year
router.get("/", requireWorld("moments"), async (req, res) => {
  try {
    const folders = await Folder.find({
      yearId: req.yearId,
    }).sort({ createdAt: -1 });

    const foldersWithCount = await Promise.all(
      folders.map(async (folder) => {
        const fileCount = await FileEntry.countDocuments({
          folderId: folder._id,
        });

        return {
          id: folder._id,
          name: folder.name,
          color: folder.color,
          glow: folder.glow,
          parentId: folder.parentId || null, // ✅ NEW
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

router.post("/", requireAdmin, async (req, res) => {
  try {
    console.log("POST /api/folders body:", req.body);
    console.log("Authenticated yearId:", req.yearId);

    const { name, color, glow, parentId = null } = req.body;

    console.log("Parsed values:", {
      name,
      parentId,
      type: typeof parentId,
    });

    if (!name?.trim()) {
      console.log("FAILED: missing name");
      return res.status(400).json({ error: "Folder name is required" });
    }

    if (parentId) {
      console.log("Checking parent folder...");

      const parent = await Folder.findOne({
        _id: parentId,
        yearId: req.yearId,
      });

      console.log("Parent result:", parent);

      if (!parent) {
        console.log("FAILED: parent not found");
        return res.status(404).json({ error: "Parent folder not found" });
      }
    }

    console.log("Creating folder in Mongo...");

    const folder = await Folder.create({
      name: name.trim(),
      color,
      glow,
      yearId: req.yearId,
      parentId,
    });

    console.log("Mongo created folder:", folder);

    res.status(201).json({
      id: folder._id,
      name: folder.name,
      color: folder.color,
      glow: folder.glow,
      parentId: folder.parentId,
      fileCount: 0,
      date: folder.createdAt,
    });

  } catch (err) {
    console.error("CREATE FOLDER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id", requireAdmin, async (req, res) => {
  try {
    const { name, color, glow } = req.body;
    
    console.log("PATCH folder — id:", req.params.id, "yearId:", req.yearId, "name:", name);

   if (!name && !color && !glow) {
  return res.status(400).json({
    error: "Nothing to update",
  });
}

    // ✅ Validate the id is a valid ObjectId before querying
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid folder id" });
    }

    const updates = {};

if (name?.trim()) {
  updates.name = name.trim();
}

if (color) {
  updates.color = color;
}

if (glow) {
  updates.glow = glow;
}

const folder = await Folder.findOneAndUpdate(
  {
    _id: req.params.id,
    yearId: req.yearId,
  },
  updates,
  { new: true }
);

    console.log("PATCH folder — result:", folder);

    if (!folder) return res.status(404).json({ error: "Folder not found" });

    res.json({ id: folder._id, name: folder.name });
  } catch (err) {
    console.error("PATCH folder error:", err); // ✅ this will show in Render logs
    res.status(500).json({ error: err.message }); // ✅ send actual error to frontend
  }
});
/// DELETE /api/folders/:id — delete folder and all its files from Cloudinary
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, yearId: req.yearId });
    if (!folder) return res.status(404).json({ error: "Folder not found" });
const folderIds = await getAllNestedFolderIds(folder._id);

const files = await FileEntry.find({
  folderId: { $in: folderIds },
});

// delete cloudinary images
await Promise.all(
  files.map((f) =>
    usingSupabase()?removeOriginal(f.cloudinaryId):cloudinary.uploader
      .destroy(f.cloudinaryId, {
        resource_type: "image",
      })
      .catch(() => {})
  )
);

// delete files
await FileEntry.deleteMany({
  folderId: { $in: folderIds },
});

// delete folders
await Folder.deleteMany({
  _id: { $in: folderIds },
});

res.json({ success: true });;
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete folder" });
  }
});
export default router;