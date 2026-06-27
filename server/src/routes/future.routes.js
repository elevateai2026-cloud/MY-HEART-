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

    const existingPlan = await FuturePlan.findById(req.params.id);

    if (!existingPlan) {
      return res.status(404).json({
        success: false,
        error: "Future plan not found",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const planDate = new Date(existingPlan.date);
    planDate.setHours(0, 0, 0, 0);

    if (planDate > today) {
      return res.status(403).json({
        success: false,
        error: "This mission is locked until its date arrives",
      });
    }

    existingPlan.completed =
      typeof completed === "boolean" ? completed : existingPlan.completed;

    existingPlan.review =
      typeof review === "string" ? review : existingPlan.review;

    await existingPlan.save();

    res.json({
      success: true,
      plan: existingPlan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to update future plan",
    });
  }
});

export default router;