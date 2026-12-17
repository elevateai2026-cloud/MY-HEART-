-- Private album metadata only. Existing photos, covers, storage paths and grants do not change.
ALTER TABLE moni_app.museum_exhibit_photos
  ADD COLUMN IF NOT EXISTS collection_label text CHECK (length(collection_label) BETWEEN 1 AND 180),
  ADD COLUMN IF NOT EXISTS collection_order integer CHECK (collection_order BETWEEN 0 AND 100000),
  ADD COLUMN IF NOT EXISTS collection_number integer CHECK (collection_number BETWEEN 1 AND 10000);
