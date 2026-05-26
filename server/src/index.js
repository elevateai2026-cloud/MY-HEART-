// src/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { initGridFS } from "./config/gridfs.js";
import authRoutes from "./routes/auth.routes.js";
import folderRoutes from "./routes/folder.routes.js";
import fileRoutes from "./routes/file.routes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MoniVerse API is alive" });
});

app.use("/api/auth", authRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/files", fileRoutes);

const PORT = process.env.PORT || 4000;

connectDB().then(() => {
  // GridFS must be initialized AFTER the DB connection is open
  initGridFS();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
// Add this at the bottom of src/index.js, after all your routes
app.use((req, res) => {
  console.log(`404 — No route matched: ${req.method} ${req.url}`);
  res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` });
});