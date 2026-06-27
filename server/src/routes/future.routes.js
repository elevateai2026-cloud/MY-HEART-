const express = require("express");
const FuturePlan = require("../models/FuturePlan");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const plans = await FuturePlan.find().sort({ date: 1 });

    res.json({
      success: true,
      plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch future plans",
    });
  }
});

router.patch("/:id", auth, async (req, res) => {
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
        message: "Future plan not found",
      });
    }

    res.json({
      success: true,
      plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update future plan",
    });
  }
});

module.exports = router;