import mongoose from "mongoose";
import { chooseModel } from "../supabase/model.js";

const birthdayYearSchema = new mongoose.Schema(
  {
    yearId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    yearSlug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      default: "MoniVerse",
    },
    passwordHash: {
      type: String,
      required: true,
    },
    theme: {
      type: String,
      default: "cosmic-pink",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const BirthdayYear = chooseModel(mongoose.model("BirthdayYear", birthdayYearSchema), "birthdayyears");