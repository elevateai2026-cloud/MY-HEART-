ALTER TABLE moni_app.museum_exhibit_photos
  DROP CONSTRAINT IF EXISTS museum_exhibit_photos_bytes_check,
  ADD CONSTRAINT museum_exhibit_photos_bytes_check CHECK (bytes BETWEEN 12 AND 20971520);
