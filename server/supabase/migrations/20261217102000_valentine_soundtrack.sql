CREATE TABLE IF NOT EXISTS moni_app.valentine_soundtrack (
  year_id text PRIMARY KEY REFERENCES moni_app.valentine_chapters(year_id) ON DELETE CASCADE,
  audio bytea NOT NULL CHECK (octet_length(audio) BETWEEN 1 AND 4000000)
);
ALTER TABLE moni_app.valentine_soundtrack ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON moni_app.valentine_soundtrack FROM PUBLIC, anon, authenticated, service_role;
