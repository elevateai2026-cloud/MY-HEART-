import mongoose from "mongoose";
import { chooseModel } from "../supabase/model.js";

const missionMediaSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      default: "",
      trim: true,
    },
    mimeType: {
      type: String,
      default: "",
      trim: true,
    },
    bytes: {
      type: Number,
      default: 0,
      min: 0,
    },
    width: {
      type: Number,
      default: 0,
      min: 0,
    },
    height: {
      type: Number,
      default: 0,
      min: 0,
    },
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const futurePlanSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
      required: true,
    },

    mapUrl: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      required: true,
    },

    missionLine: {
      type: String,
      required: true,
    },

    isRecurring: {
      type: Boolean,
      default: false,
    },

    recurringText: {
      type: String,
      default: "",
    },

    completed: {
      type: Boolean,
      default: false,
    },

    review: {
      type: String,
      default: "",
    },

    photos: {
      type: [missionMediaSchema],
      default: [],
      validate: {
        validator: (photos) => photos.length === 0 || (photos.length >= 5 && photos.length <= 10),
        message: "A mission gallery must contain between 5 and 10 photos",
      },
    },

    video: {
      type: missionMediaSchema,
      default: null,
    },
  },
  { timestamps: true }
);

const FuturePlan = chooseModel(mongoose.model("FuturePlan", futurePlanSchema), "futureplans");

export default FuturePlan;
