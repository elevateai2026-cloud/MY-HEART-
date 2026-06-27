import express from "express";
import FuturePlan from "../models/FuturePlan.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const plans = await FuturePlan.find().sort({ date: 1 });

    res.json({
      success: true,
      plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch future plans",
    });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const { completed, review } = req.body;

    const plan = await FuturePlan.findByIdAndUpdate(
      req.params.id,
      {
        completed,
        review,
      },
      { new: true }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        error: "Future plan not found",
      });
    }

    res.json({
      success: true,
      plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to update future plan",
    });
  }
});

export default router;