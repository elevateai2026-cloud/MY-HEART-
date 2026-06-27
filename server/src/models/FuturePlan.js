import mongoose from "mongoose";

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
  },
  { timestamps: true }
);

const FuturePlan = mongoose.model("FuturePlan", futurePlanSchema);

export default FuturePlan;