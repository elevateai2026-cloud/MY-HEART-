// src/models/Folder.js
import mongoose from "mongoose";
import { chooseModel } from "../supabase/model.js";

const folderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    color: {
      type: String,
      default: "from-cyan-500 via-blue-600 to-indigo-500",
    },

    glow: {
      type: String,
      default: "rgba(34, 211, 238, 0.35)",
    },

    yearId: {
      type: String,
      required: true,
    },

    // ✅ NEW
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      default: null,
    },
  },
  { timestamps: true }
);

export const Folder = chooseModel(mongoose.model("Folder", folderSchema), "folders");