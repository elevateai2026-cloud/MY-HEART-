ALTER TABLE moni_app.museum_exhibit_photos
  DROP CONSTRAINT IF EXISTS museum_exhibit_photos_object_url_check,
  DROP CONSTRAINT IF EXISTS museum_exhibit_photos_preview_url_check,
  ADD CONSTRAINT museum_exhibit_photos_object_url_check CHECK (object_url ~ '^supabase://uploads/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.](jpg|png|webp)$'),
  ADD CONSTRAINT museum_exhibit_photos_preview_url_check CHECK (preview_url ~ '^supabase://uploads/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]webp$');
