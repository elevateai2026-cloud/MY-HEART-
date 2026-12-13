import mongoose from "mongoose";
import { chooseModel } from "../supabase/model.js";

const fileEntrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    folderId: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", required: true },
    cloudinaryId: { type: String, required: true }, // replaces gridfsFileId
    url: { type: String, required: true },          // direct CDN url
    size: { type: String },
    mimeType: { type: String },
  },
  { timestamps: true }
);

export const FileEntry = chooseModel(mongoose.model("FileEntry", fileEntrySchema), "fileentries");