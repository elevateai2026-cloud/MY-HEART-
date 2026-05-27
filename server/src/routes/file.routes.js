import express from "express";
import multer from "multer";
import { Readable } from "stream";
import { FileEntry } from "../models/FileEntry.js";
import { Folder } from "../models/Folder.js";
import { requireAuth } from "../middleware/auth.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png","image/jpg","image/webp"].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and WebP images are allowed"), false);
    }
  },
});

// Helper — upload a single buffer to Cloudinary
function uploadToCloudinary(buffer, folder, mimetype) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `moniverse/${folder}`,
        resource_type: "image",
        format: mimetype === "image/webp" ? "webp" : mimetype === "image/png" ? "png" : "jpg",
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    Readable.from(buffer).pipe(stream);
  });
}

// Auth applies to all routes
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
        url: f.url, // ✅ direct Cloudinary CDN url
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch files" });
  }
});

// POST /api/files/:folderId — upload multiple files to Cloudinary
router.post("/:folderId", upload.array("files", 100), async (req, res) => {
  try {
    const folder = await Folder.findOne({
      _id: req.params.folderId,
      yearId: req.yearId,
    });

    if (!folder) {
      return res.status(404).json({ error: "Folder not found" });
    }

    if (!req.files?.length) {
      return res.status(400).json({ error: "No files provided" });
    }

    const uploadedFiles = await Promise.all(
      req.files.map(async (file) => {
        const result = await uploadToCloudinary(
          file.buffer,
          folder.name,
          file.mimetype
        );

        const newFile = await FileEntry.create({
          name: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
          url: result.secure_url,
          cloudinaryId: result.public_id,
          folderId: folder._id,
        });

        return {
          id: newFile._id,
          name: newFile.name,
          size: newFile.size,
          url: newFile.url,
        };
      })
    );

    return res.json(uploadedFiles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
// DELETE /api/files/bulk/:folderId — bulk delete (before /:fileEntryId)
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

    // Delete from Cloudinary
    await Promise.all(
      files.map((f) =>
        cloudinary.uploader.destroy(f.cloudinaryId, { resource_type: "image" }).catch(() => {})
      )
    );

    await FileEntry.deleteMany({ _id: { $in: fileIds }, folderId: folder._id });

    res.json({ success: true, deleted: files.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to bulk delete files" });
  }
});

// PATCH /api/files/:fileEntryId — rename file
router.patch("/:fileEntryId", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        error: "Name is required",
      });
    }

    const fileEntry = await FileEntry
      .findById(req.params.fileEntryId)
      .populate("folderId");

    if (!fileEntry || fileEntry.folderId.yearId !== req.yearId) {
      return res.status(404).json({
        error: "File not found",
      });
    }

    fileEntry.name = name.trim();

    await fileEntry.save();

    res.json({
      success: true,
      file: {
        id: fileEntry._id,
        name: fileEntry.name,
      },
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to rename file",
    });
  }
});


// DELETE /api/files/:fileEntryId — delete single file (after /bulk)
router.delete("/:fileEntryId", async (req, res) => {
  try {
    const fileEntry = await FileEntry.findById(req.params.fileEntryId).populate("folderId");
    if (!fileEntry || fileEntry.folderId.yearId !== req.yearId) {
      return res.status(404).json({ error: "File not found" });
    }

    // Delete from Cloudinary
    await cloudinary.uploader
      .destroy(fileEntry.cloudinaryId, { resource_type: "image" })
      .catch(() => {});

    await fileEntry.deleteOne();

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete file" });
  }
});

export default router;