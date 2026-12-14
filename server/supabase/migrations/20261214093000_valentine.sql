CREATE TABLE IF NOT EXISTS moni_app.valentine_chapters (
  year_id text PRIMARY KEY,
  recipient uuid REFERENCES moni_app.member_accounts(id) ON DELETE SET NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  chosen_date text CHECK (chosen_date IN ('dinner','mall','paint'))
);
CREATE TABLE IF NOT EXISTS moni_app.valentine_photos (
  year_id text NOT NULL REFERENCES moni_app.valentine_chapters(year_id) ON DELETE CASCADE,
  slot text NOT NULL CHECK (slot IN ('noticed','missed','knew','7','8','9','10','11','12','13','date')),
  object_url text,
  mime text CHECK (mime IN ('image/jpeg','image/png','image/webp')),
  image bytea,
  caption text NOT NULL DEFAULT '' CHECK (length(caption)<=180),
  PRIMARY KEY(year_id,slot),
  CHECK ((object_url IS NOT NULL) <> (image IS NOT NULL)),
  CHECK (image IS NULL OR (mime IS NOT NULL AND octet_length(image)<=2500000))
);
ALTER TABLE moni_app.valentine_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE moni_app.valentine_photos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE moni_app.valentine_chapters,moni_app.valentine_photos FROM PUBLIC,anon,authenticated,service_role;
