// src/routes/auth.routes.js
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { BirthdayYear } from "../models/BirthdayYear.js";

const router = express.Router();

// POST /api/auth/login
// Body: { yearId, password }
router.post("/login", async (req, res) => {
  console.log("Body received:", req.body);
  try {
    const { yearId, password } = req.body;

    if (!yearId || !password) {
      return res.status(400).json({ error: "yearId and password are required" });
    }

    const year = await BirthdayYear.findOne({ yearId, isActive: true });
    if (!year) {
      return res.status(404).json({ error: "Universe not found" });
    }

    const isMatch = await bcrypt.compare(password, year.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid secret code" });
    }

    const token = jwt.sign(
      { yearId: year.yearId, title: year.title },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      yearId: year.yearId,
      title: year.title,
      theme: year.theme,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
  
});

// GET /api/auth/verify
router.get("/verify", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ valid: false });
  }
  try {
    const decoded = jwt.verify(
      authHeader.split(" ")[1],
      process.env.JWT_SECRET
    );
    res.json({ valid: true, yearId: decoded.yearId });
  } catch {
    res.status(401).json({ valid: false });
  }
});


export default router;