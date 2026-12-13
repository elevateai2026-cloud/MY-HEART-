import express from "express";
import multer from "multer";
import FuturePlan from "../models/FuturePlan.js";
import { requireAuth, requireAdmin, requireWorld } from "../middleware/auth.js";
import cloudinary from "../config/cloudinary.js";

import { usingSupabase } from "../supabase/config.js";
import { displayPlans, saveOriginal, removeOriginal } from "../supabase/storage.js";

const router = express.Router();
const scope = req => usingSupabase()?{ yearId:req.yearId }:{};
const output = async plan => (await displayPlans([plan]))[0];

const MIN_PHOTOS = 5;
const MAX_PHOTOS = 10;
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const allowedPhotoTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const allowedVideoTypes = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
]);

const missionMediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_PHOTOS + 1,
    fileSize: MAX_VIDEO_SIZE,
  },
  fileFilter: (req, file, callback) => {
    if (file.fieldname === "photos" && allowedPhotoTypes.has(file.mimetype)) {
      return callback(null, true);
    }

    if (file.fieldname === "video" && allowedVideoTypes.has(file.mimetype)) {
      return callback(null, true);
    }

    return callback(
      new Error(
        file.fieldname === "video"
          ? "Video must be an MP4, MOV, or WebM file"
          : "Photos must be JPG, PNG, WebP, HEIC, or HEIF files"
      ),
      false
    );
  },
}).fields([
  { name: "photos", maxCount: MAX_PHOTOS },
  { name: "video", maxCount: 1 },
]);

async function uploadToCloudinary(file, planId, resourceType) {
  if(usingSupabase()){
    const r=await saveOriginal(file);
    return {url:r.secure_url,publicId:r.public_id,originalName:file.originalname,mimeType:file.mimetype,bytes:r.bytes};
  }
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `moniverse/future-orbit/${planId}/${resourceType === "video" ? "video" : "photos"}`,
        resource_type: resourceType,
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          originalName: file.originalname,
          mimeType: file.mimetype,
          bytes: result.bytes || file.size,
          width: result.width || 0,
          height: result.height || 0,
          duration: result.duration || 0,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
}

async function destroyCloudinaryMedia(media, resourceType) {
  if (!media?.publicId) return;
  if(usingSupabase()) return removeOriginal(media.publicId);

  await cloudinary.uploader.destroy(media.publicId, {
    resource_type: resourceType,
    invalidate: true,
  });
}

async function uploadMissionMedia(files, planId) {
  const uploads = [
    ...files.photos.map((file) => ({ file, resourceType: "image" })),
    ...(files.video ? [{ file: files.video, resourceType: "video" }] : []),
  ];

  const results = await Promise.allSettled(
    uploads.map(({ file, resourceType }) =>
      uploadToCloudinary(file, planId, resourceType)
    )
  );

  const successfulUploads = results.flatMap((result, index) =>
    result.status === "fulfilled"
      ? [{ media: result.value, resourceType: uploads[index].resourceType }]
      : []
  );

  const failedUpload = results.find((result) => result.status === "rejected");

  if (failedUpload) {
    await Promise.allSettled(
      successfulUploads.map(({ media, resourceType }) =>
        destroyCloudinaryMedia(media, resourceType)
      )
    );
    throw failedUpload.reason;
  }

  return {
    photos: results.slice(0, files.photos.length).map((result) => result.value),
    video: files.video ? results.at(-1).value : null,
  };
}

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      date,
      mapUrl,
      image,
      missionLine,
      isRecurring = false,
      recurringText = "",
    } = req.body || {};

    if (
      !title?.trim() ||
      !date ||
      !mapUrl?.trim() ||
      !image?.trim() ||
      !missionLine?.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Title, date, map URL, image, and mission line are required",
      });
    }

    const planDate = new Date(date);

    if (Number.isNaN(planDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: "Invalid mission date",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = new Date(planDate);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({
        success: false,
        error: "A future orbit cannot be created in the past",
      });
    }

    const plan = await FuturePlan.create({
      ...scope(req),
      title: title.trim(),
      date: planDate,
      mapUrl: mapUrl.trim(),
      image: image.trim(),
      missionLine: missionLine.trim(),
      isRecurring: Boolean(isRecurring),
      recurringText: Boolean(isRecurring) ? String(recurringText).trim() : "",
    });

    res.status(201).json({
      success: true,
      plan: await output(plan),
    });
  } catch (error) {
    console.error("Failed to create future plan:", error);

    res.status(500).json({
      success: false,
      error: "Failed to create future plan",
    });
  }
});

router.get("/", requireAuth, requireWorld("future-plans"), async (req, res) => {
  try {
    const plans = await FuturePlan.find(scope(req)).sort({ date: 1 });

    res.json({
      success: true,
      plans: await displayPlans(plans, req.identity.role),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch future plans",
    });
  }
});

router.post(
  "/:id/media",
  requireAuth,
  requireAdmin,
  missionMediaUpload,
  async (req, res) => {
    const photoFiles = req.files?.photos || [];
    const videoFile = req.files?.video?.[0] || null;

    if (photoFiles.length < MIN_PHOTOS || photoFiles.length > MAX_PHOTOS) {
      return res.status(400).json({
        success: false,
        error: `Choose between ${MIN_PHOTOS} and ${MAX_PHOTOS} photos`,
      });
    }

    const oversizedPhoto = photoFiles.find((file) => file.size > MAX_PHOTO_SIZE);
    if (oversizedPhoto) {
      return res.status(400).json({
        success: false,
        error: `Each photo must be ${MAX_PHOTO_SIZE / 1024 / 1024} MB or smaller`,
      });
    }

    if (videoFile && videoFile.size > (usingSupabase()?50_000_000:MAX_VIDEO_SIZE)) {
      return res.status(400).json({
        success: false,
        error: `Video must be ${usingSupabase()?50:MAX_VIDEO_SIZE / 1024 / 1024} MB or smaller`,
      });
    }

    let newMedia = null;

    try {
      const existingPlan = await FuturePlan.findOne({_id:req.params.id,...scope(req)});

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
          error: "Mission media unlocks on the mission date",
        });
      }

      newMedia = await uploadMissionMedia(
        { photos: photoFiles, video: videoFile },
        existingPlan._id.toString()
      );

      const oldPhotos = existingPlan.photos || [];
      const oldVideo = existingPlan.video;

      existingPlan.photos = newMedia.photos;
      existingPlan.video = newMedia.video;
      await existingPlan.save();
      newMedia = null; // Stored references now own the new files.

      await Promise.allSettled([
        ...oldPhotos.map((photo) => destroyCloudinaryMedia(photo, "image")),
        ...(oldVideo ? [destroyCloudinaryMedia(oldVideo, "video")] : []),
      ]);

      return res.json({
        success: true,
        plan: await output(existingPlan),
      });
    } catch (error) {
      console.error("Failed to upload mission media:", error);

      if (newMedia) {
        await Promise.allSettled([
          ...newMedia.photos.map((photo) =>
            destroyCloudinaryMedia(photo, "image")
          ),
          ...(newMedia.video
            ? [destroyCloudinaryMedia(newMedia.video, "video")]
            : []),
        ]);
      }

      return res.status(500).json({
        success: false,
        error: "Failed to save mission media. Please try again.",
      });
    }
  }
);

router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { completed, review } = req.body;

    const existingPlan = await FuturePlan.findOne({_id:req.params.id,...scope(req)});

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
      plan: await output(existingPlan),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to update future plan",
    });
  }
});

export default router;
