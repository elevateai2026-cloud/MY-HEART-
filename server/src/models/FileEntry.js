// src/models/FileEntry.js
import mongoose from "mongoose";

const fileEntrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      required: true,
    },
    gridfsFileId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true, // references the file stored in GridFS
    },
    size: {
      type: String, // e.g. "4.2 MB" — formatted string for display
    },
    mimeType: {
      type: String,
    },
  },
  { timestamps: true }
);

export const FileEntry = mongoose.model("FileEntry", fileEntrySchema);