CREATE SCHEMA IF NOT EXISTS moni_app;
REVOKE ALL ON SCHEMA moni_app FROM PUBLIC, anon, authenticated, service_role;
CREATE TABLE IF NOT EXISTS moni_app.documents (
  collection text NOT NULL CHECK (collection IN ('birthdayyears','folders','fileentries','futureplans')),
  id text NOT NULL CHECK (id ~ '^[0-9a-f]{24}$'),
  doc jsonb NOT NULL CHECK (jsonb_typeof(doc)='object' AND doc->>'_id'=id),
  PRIMARY KEY (collection,id)
);
CREATE UNIQUE INDEX IF NOT EXISTS moni_year_id ON moni_app.documents ((doc->>'yearId')) WHERE collection='birthdayyears';
CREATE UNIQUE INDEX IF NOT EXISTS moni_year_slug ON moni_app.documents ((doc->>'yearSlug')) WHERE collection='birthdayyears';
CREATE INDEX IF NOT EXISTS moni_folder_year ON moni_app.documents ((doc->>'yearId'), (doc->>'parentId')) WHERE collection='folders';
CREATE INDEX IF NOT EXISTS moni_entry_folder ON moni_app.documents ((doc->>'folderId')) WHERE collection='fileentries';
CREATE INDEX IF NOT EXISTS moni_plan_year ON moni_app.documents ((doc->>'yearId'), (doc->>'date')) WHERE collection='futureplans';
CREATE TABLE IF NOT EXISTS moni_app.bootstrap (
  singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
  snapshot text NOT NULL
);
ALTER TABLE moni_app.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE moni_app.bootstrap ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA moni_app FROM PUBLIC, anon, authenticated, service_role;
