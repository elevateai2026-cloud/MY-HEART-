// src/config/gridfs.js
import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";

let bucket;

export function initGridFS() {
  const db = mongoose.connection.db;
  bucket = new GridFSBucket(db, { bucketName: "uploads" });
  console.log("GridFS bucket initialized");
}

export function getBucket() {
  if (!bucket) throw new Error("GridFS not initialized yet");
  return bucket;
}