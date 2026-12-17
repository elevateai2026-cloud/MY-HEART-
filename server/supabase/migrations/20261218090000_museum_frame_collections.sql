CREATE TABLE IF NOT EXISTS moni_app.museum_exhibit_photos (
  year_id text NOT NULL,
  frame_id text NOT NULL CHECK (frame_id IN ('atrium-1','atrium-2','origins-1','origins-2','origins-3','her-1','her-2','her-3','art-1','art-2','places-1','places-2','little-1','little-2','timeline-1','timeline-2','timeline-3','cinema-1','secret-1','forever-1')),
  photo_id uuid NOT NULL,
  position integer NOT NULL CHECK (position BETWEEN 1 AND 10000),
  object_url text NOT NULL CHECK (object_url ~ '^supabase://uploads/[0-9a-f]{36}[.](jpg|png|webp)$'),
  mime text NOT NULL CHECK (mime IN ('image/jpeg','image/png','image/webp')),
  bytes integer NOT NULL CHECK (bytes BETWEEN 12 AND 10485760),
  caption text NOT NULL DEFAULT '' CHECK (length(caption)<=280),
  preview_url text CHECK (preview_url ~ '^supabase://uploads/[0-9a-f]{36}[.]webp$'),
  preview_bytes integer CHECK (preview_bytes BETWEEN 12 AND 1048576),
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(year_id,frame_id,photo_id),
  UNIQUE(year_id,frame_id,position),
  UNIQUE(year_id,photo_id),
  CHECK ((preview_url IS NULL)=(preview_bytes IS NULL))
);
ALTER TABLE moni_app.museum_exhibit_photos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE moni_app.museum_exhibit_photos FROM PUBLIC,anon,authenticated,service_role;
