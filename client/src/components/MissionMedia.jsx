import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  ChevronDown,
  Play,
  ImagePlus,
  Images,
  Lock,
  Maximize2,
  RefreshCw,
  UploadCloud,
  Video,
  X,
} from "lucide-react";

import { futurePlansApi } from "../lib/api";

const MIN_PHOTOS = 5;
const MAX_PHOTOS = 10;
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

function formatFileSize(bytes) {
  if (!bytes) return "0 MB";
  return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

export default function MissionMedia({ plan, canInteract, isLocked, onUploaded, onPlayVideo }) {
  const inputId = useId();
  const videoInputId = useId();
  const galleryId = useId();
  const photoCount = plan.photos?.length || 0;
  const hasSavedMedia = Boolean(photoCount || plan.video?.url);

  const [photoFiles, setPhotoFiles] = useState([]);
  const [videoFile, setVideoFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activePhoto, setActivePhoto] = useState(null);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const photoPreviews = useMemo(
    () => photoFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [photoFiles]
  );

  const videoPreview = useMemo(
    () => (videoFile ? URL.createObjectURL(videoFile) : null),
    [videoFile]
  );

  useEffect(
    () => () => photoPreviews.forEach(({ url }) => URL.revokeObjectURL(url)),
    [photoPreviews]
  );

  useEffect(
    () => () => {
      if (videoPreview) URL.revokeObjectURL(videoPreview);
    },
    [videoPreview]
  );

  useEffect(() => {
    if (!activePhoto) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setActivePhoto(null);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activePhoto]);

  const addPhotos = (files) => {
    setError("");
    setSuccess("");

    const incoming = Array.from(files);
    const invalidPhoto = incoming.find((file) => !PHOTO_TYPES.includes(file.type));
    if (invalidPhoto) {
      setError("Photos must be JPG, PNG, WebP, HEIC, or HEIF files.");
      return;
    }

    const oversizedPhoto = incoming.find((file) => file.size > MAX_PHOTO_SIZE);
    if (oversizedPhoto) {
      setError(`${oversizedPhoto.name} is larger than 10 MB.`);
      return;
    }

    setPhotoFiles((current) => {
      const knownFiles = new Set(
        current.map((file) => `${file.name}-${file.size}-${file.lastModified}`)
      );
      const uniqueFiles = incoming.filter(
        (file) => !knownFiles.has(`${file.name}-${file.size}-${file.lastModified}`)
      );

      if (current.length + uniqueFiles.length > MAX_PHOTOS) {
        setError(`A mission can hold at most ${MAX_PHOTOS} photos.`);
      }

      return [...current, ...uniqueFiles].slice(0, MAX_PHOTOS);
    });
  };

  const chooseVideo = (file) => {
    setError("");
    setSuccess("");

    if (!file) return;
    if (!VIDEO_TYPES.includes(file.type)) {
      setError("Video must be an MP4, MOV, or WebM file.");
      return;
    }
    if (file.size > MAX_VIDEO_SIZE) {
      setError(`${file.name} is larger than 100 MB.`);
      return;
    }

    setVideoFile(file);
  };

  const removePhoto = (fileToRemove) => {
    setPhotoFiles((current) => current.filter((file) => file !== fileToRemove));
    setError("");
  };

  const handleUpload = async () => {
    if (photoFiles.length < MIN_PHOTOS || photoFiles.length > MAX_PHOTOS) {
      setError(`Choose ${MIN_PHOTOS} to ${MAX_PHOTOS} photos before uploading.`);
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);
      setError("");
      setSuccess("");

      const result = await futurePlansApi.uploadMedia(
        plan._id,
        { photos: photoFiles, video: videoFile },
        setUploadProgress
      );

      onUploaded(result.plan);
      setPhotoFiles([]);
      setVideoFile(null);
      setIsComposerOpen(false);
      setSuccess("Mission memories are safely in orbit.");
    } catch (uploadError) {
      setError(uploadError.message || "Could not upload these memories.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="future-media mt-4 overflow-hidden rounded-2xl border border-violet-200/15 bg-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 rounded-2xl border border-pink-200/15 bg-pink-300/10 p-2.5">
            <Images className="h-4 w-4 text-pink-100" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-white">Mission memories</h3>
            <p className="mt-0.5 text-xs text-white/40">
              {hasSavedMedia
                ? `${photoCount} ${photoCount === 1 ? "photo" : "photos"}${plan.video ? " + 1 video" : ""}`
                : "Add 5–10 photos and an optional video"}
            </p>
          </div>
        </div>

        {canInteract ? (
          <button
            type="button"
            onClick={() => {
              setIsComposerOpen((open) => !open);
              setError("");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-pink-200/15 bg-pink-300/10 px-3 py-2 text-xs text-pink-100 transition hover:bg-pink-300/15"
          >
            {hasSavedMedia ? (
              <RefreshCw className="h-3.5 w-3.5" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" />
            )}
            {isComposerOpen ? "Close" : hasSavedMedia ? "Replace media" : "Add media"}
          </button>
        ) : isLocked ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/40">
            <Lock className="h-3.5 w-3.5" />
            Unlocks on mission day
          </span>
        ) : null}
      </div>

      {hasSavedMedia && (
        <div className="p-3">
          <div className="flex flex-wrap items-center gap-2">
            {photoCount > 0 && (
              <button type="button" className="future-media-action" aria-expanded={galleryOpen}
                aria-controls={galleryId} onClick={() => setGalleryOpen(open => !open)}>
                <Images aria-hidden="true" size={16} />
                {galleryOpen ? "Hide photos" : `Browse photos (${photoCount})`}
                <ChevronDown size={14} className={galleryOpen ? "rotate-180" : ""} aria-hidden="true" />
              </button>
            )}
            {plan.video?.url && (
              <button type="button" className="future-media-action future-media-action--play"
                onClick={() => onPlayVideo({ title: plan.title, url: plan.video.url, planId: plan._id })}
                aria-label={`Play video from ${plan.title}`}>
                <Play aria-hidden="true" size={16} /> Play mission video
              </button>
            )}
          </div>
          {photoCount > 0 && <div id={galleryId} hidden={!galleryOpen}>
            {galleryOpen && <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {plan.photos.map((photo, index) => (
                <button key={photo.publicId || photo.url} type="button"
                  onClick={() => setActivePhoto(photo)}
                  className="group relative aspect-square overflow-hidden rounded-xl bg-white/5 focus-visible:outline-2 focus-visible:outline-violet-300"
                  aria-label={`Open photo ${index + 1} from ${plan.title}`}>
                  <img src={photo.url} alt={`${plan.title} memory ${index + 1}`}
                    loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/65 p-1.5">
                    <Maximize2 className="h-3 w-3 text-white" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>}
          </div>}
        </div>
      )}

      {!canInteract && !hasSavedMedia && (
        <div className="px-5 py-5 text-sm leading-6 text-white/40">
          {isLocked ? "This memory capsule will open when the mission date arrives." : "No memories have been added to this mission yet."}
        </div>
      )}

      {canInteract && isComposerOpen && (
        <div className="space-y-4 p-4 sm:p-5">
          {hasSavedMedia && (
            <p className="rounded-2xl border border-amber-200/10 bg-amber-300/[0.06] px-4 py-3 text-xs leading-5 text-amber-50/65">
              Uploading a new set replaces the current photos and video for this mission.
            </p>
          )}

          <label
            htmlFor={inputId}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              event.preventDefault();
              setIsDragging(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              addPhotos(event.dataTransfer.files);
            }}
            className={`flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-6 text-center transition ${
              isDragging
                ? "border-pink-300/60 bg-pink-300/15"
                : "border-pink-200/20 bg-white/[0.035] hover:border-pink-300/40 hover:bg-pink-300/[0.07]"
            }`}
          >
            <span className="rounded-full bg-pink-300/10 p-3">
              <UploadCloud className="h-5 w-5 text-pink-100" />
            </span>
            <span className="mt-3 text-sm font-medium text-white">
              Tap to choose photos
            </span>
            <span className="mt-1 text-xs leading-5 text-white/40">
              or drop them here · JPG, PNG, WebP or HEIC · 10 MB each
            </span>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              multiple
              className="sr-only"
              onChange={(event) => {
                addPhotos(event.target.files);
                event.target.value = "";
              }}
            />
          </label>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="text-white/50">
                {photoFiles.length} of {MAX_PHOTOS} selected
              </span>
              <span
                className={
                  photoFiles.length >= MIN_PHOTOS ? "text-emerald-200/75" : "text-pink-100/55"
                }
              >
                {photoFiles.length >= MIN_PHOTOS
                  ? "Ready to upload"
                  : `${MIN_PHOTOS - photoFiles.length} more required`}
              </span>
            </div>

            <div className="grid grid-cols-10 gap-1" aria-hidden="true">
              {Array.from({ length: MAX_PHOTOS }).map((_, index) => (
                <span
                  key={index}
                  className={`h-1.5 rounded-full ${
                    index < photoFiles.length
                      ? photoFiles.length >= MIN_PHOTOS
                        ? "bg-gradient-to-r from-pink-400 to-cyan-300"
                        : "bg-pink-400"
                      : "bg-white/10"
                  }`}
                />
              ))}
            </div>
          </div>

          {photoPreviews.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {photoPreviews.map(({ file, url }) => (
                <div
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="group relative aspect-square overflow-hidden rounded-xl bg-white/5"
                >
                  <img src={url} alt="Selected preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(file)}
                    disabled={uploading}
                    className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1.5 text-white backdrop-blur transition hover:bg-pink-500 disabled:opacity-40"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-cyan-200/10 bg-cyan-300/[0.04] p-3 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 rounded-xl bg-cyan-300/10 p-2.5">
                  <Video className="h-4 w-4 text-cyan-100" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm text-white">
                    {videoFile ? videoFile.name : "Add one video (optional)"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/35">
                    {videoFile ? formatFileSize(videoFile.size) : "MP4, MOV or WebM · up to 100 MB"}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <label
                  htmlFor={videoInputId}
                  className="cursor-pointer rounded-full border border-cyan-200/15 bg-cyan-300/10 px-3 py-2 text-center text-xs text-cyan-50 transition hover:bg-cyan-300/15"
                >
                  {videoFile ? "Change" : "Choose video"}
                </label>
                <input
                  id={videoInputId}
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm"
                  className="sr-only"
                  onChange={(event) => {
                    chooseVideo(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                {videoFile && (
                  <button
                    type="button"
                    onClick={() => setVideoFile(null)}
                    disabled={uploading}
                    className="rounded-full border border-white/10 bg-white/[0.05] p-2 text-white/60 transition hover:text-white disabled:opacity-40"
                    aria-label="Remove selected video"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {videoPreview && (
              <button type="button" className="future-media-action mt-3"
                onClick={() => onPlayVideo({ title: videoFile.name, url: videoPreview })}>
                <Play size={16} aria-hidden="true" /> Preview selected video
              </button>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-red-300/15 bg-red-400/[0.08] px-4 py-3 text-sm text-red-100"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleUpload}
            disabled={
              uploading ||
              photoFiles.length < MIN_PHOTOS ||
              photoFiles.length > MAX_PHOTOS
            }
            className="relative flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-300 px-5 py-3 text-sm font-semibold text-[#110416] shadow-[0_0_30px_rgba(236,72,153,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {uploading && (
              <span
                className="absolute inset-y-0 left-0 bg-white/25 transition-[width] duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            )}
            <UploadCloud className="relative h-4 w-4" />
            <span className="relative">
              {uploading
                ? `Uploading ${uploadProgress}%`
                : hasSavedMedia
                  ? "Replace mission media"
                  : "Save mission memories"}
            </span>
          </button>
        </div>
      )}

      {success && (
        <p className="flex items-center gap-2 px-5 py-4 text-sm text-emerald-100/80" role="status">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {success}
        </p>
      )}

      {activePhoto &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 backdrop-blur-xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${plan.title} photo preview`}
            onClick={() => setActivePhoto(null)}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/50 p-3 text-white transition hover:bg-white/10"
              aria-label="Close photo preview"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activePhoto.url}
              alt={`${plan.title} enlarged memory`}
              className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            />
          </div>,
          document.body
        )}
    </section>
  );
}
