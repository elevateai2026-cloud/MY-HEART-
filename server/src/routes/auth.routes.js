// src/routes/auth.routes.js

import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { BirthdayYear } from "../models/BirthdayYear.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  const requestStart = Date.now();

  try {
    const { yearId, password } = req.body;

    console.log("\n========== LOGIN ==========");
    console.log("yearId:", yearId);

    if (!yearId || !password) {
      return res.status(400).json({
        error: "yearId and password are required",
      });
    }

    // STEP 1 - DB lookup
    const dbStart = Date.now();

    const year = await BirthdayYear.findOne({
      yearId: yearId.trim().toLowerCase(),
      isActive: true,
    }).lean();

    console.log(
      `DB lookup: ${Date.now() - dbStart}ms`
    );

    if (!year) {
      return res.status(404).json({
        error: "Universe not found",
      });
    }

    // STEP 2 - bcrypt compare
    const bcryptStart = Date.now();

    const isMatch = await bcrypt.compare(
      password,
      year.passwordHash
    );

    console.log(
      `bcrypt compare: ${Date.now() - bcryptStart}ms`
    );

    if (!isMatch) {
      return res.status(401).json({
        error: "Invalid secret code",
      });
    }

    // STEP 3 - JWT creation
    const jwtStart = Date.now();

    const token = jwt.sign(
      {
        yearId: year.yearId,
        title: year.title,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1y",
      }
    );

    console.log(
      `JWT sign: ${Date.now() - jwtStart}ms`
    );

    // TOTAL
    console.log(
      `TOTAL LOGIN TIME: ${Date.now() - requestStart}ms`
    );

    res.json({
      token,
      yearId: year.yearId,
      yearSlug: year.yearSlug,
      title: year.title,
      theme: year.theme,
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);

    res.status(500).json({
      error: "Server error",
    });
  }
});

// GET /api/auth/verify
router.get("/verify", (req, res) => {
  const start = Date.now();

  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      valid: false,
    });
  }

  try {
    const decoded = jwt.verify(
      authHeader.split(" ")[1],
      process.env.JWT_SECRET
    );

    console.log(
      `VERIFY TIME: ${Date.now() - start}ms`
    );

    res.json({
      valid: true,
      yearId: decoded.yearId,
    });
  } catch {
    res.status(401).json({
      valid: false,
    });
  }
});

export default router;