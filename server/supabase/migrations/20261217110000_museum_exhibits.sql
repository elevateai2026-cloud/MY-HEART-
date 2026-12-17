CREATE TABLE IF NOT EXISTS moni_app.museum_exhibits (
  year_id text NOT NULL,
  frame_id text NOT NULL CHECK (frame_id ~ '^[a-z]{3,12}-[1-9][0-9]?$'),
  object_url text NOT NULL CHECK (object_url ~ '^supabase://uploads/[0-9a-f-]{36}[.](jpg|png|webp)$'),
  mime text NOT NULL CHECK (mime IN ('image/jpeg','image/png','image/webp')),
  bytes integer NOT NULL CHECK (bytes BETWEEN 12 AND 10485760),
  caption text NOT NULL DEFAULT '' CHECK (length(caption)<=280),
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(year_id,frame_id)
);
ALTER TABLE moni_app.museum_exhibits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE moni_app.museum_exhibits FROM PUBLIC, anon, authenticated, service_role;
