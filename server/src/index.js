import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";

import { connectDB } from "./config/db.js";

import authRoutes from "./routes/auth.routes.js";
import folderRoutes from "./routes/folder.routes.js";
import fileRoutes from "./routes/file.routes.js";
import usersRoutes from "./routes/users.routes.js";
import futureRoutes from "./routes/future.routes.js";
import valentineRoutes from "./routes/valentine.routes.js";
import museumRoutes from "./routes/museum.routes.js";

dotenv.config();

const app = express();
if (process.env.RENDER === "true") app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use("/api", (req,res,next)=>{
  res.set("Cache-Control","private, no-store");
  if (process.env.MONI_READ_ONLY === "true" && req.path!=="/auth/login" && !["GET","HEAD","OPTIONS"].includes(req.method)) {
    return res.status(503).json({error:"Moni is temporarily read-only for migration"});
  }
  next();
});

app.get("/", (req, res) => {
  res.json({
    message: "MoniVerse API is alive",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin/users", usersRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/future-plans", futureRoutes);
app.use("/api/valentine", valentineRoutes);
app.use("/api/museum", museumRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.url}`,
  });
});

app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error: err.message,
    });
  }

  if (err.message) {
    return res.status(400).json({
      error: err.message,
    });
  }

  return res.status(500).json({
    error: "Internal server error",
  });
});

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err );
  });