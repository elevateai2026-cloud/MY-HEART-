import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { BirthdayYear } from "../models/BirthdayYear.js";

const router = express.Router();

router.post("/year-login", async (req, res) => {
  try {
    console.log("Incoming Login Body:", req.body);

    const { yearId, secretCode } = req.body;

    if (!yearId || !secretCode) {
      console.log("Missing fields");

      return res.status(400).json({
        message: "Birthday ID and secret code are required",
      });
    }

    const birthdayYear = await BirthdayYear.findOne({
      yearId: yearId.toLowerCase().trim(),
      isActive: true,
    });

    console.log("Database Result:", birthdayYear);

    if (!birthdayYear) {
      console.log("Universe not found");

      return res.status(401).json({
        message: "This universe does not exist yet",
      });
    }

    const isMatch = await bcrypt.compare(
      secretCode,
      birthdayYear.passwordHash
    );

    console.log("Password Match:", isMatch);

    if (!isMatch) {
      console.log("Wrong password");

      return res.status(401).json({
        message: "Wrong secret code",
      });
    }

    const token = jwt.sign(
      {
        birthdayYearId: birthdayYear._id,
        yearId: birthdayYear.yearId,
        yearSlug: birthdayYear.yearSlug,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    console.log("Login Successful");

    res.json({
      token,
      yearSlug: birthdayYear.yearSlug,
      year: birthdayYear.year,
      theme: birthdayYear.theme,
    });
  } catch (error) {
    console.log("FULL ERROR:", error);

    res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
});

export default router;