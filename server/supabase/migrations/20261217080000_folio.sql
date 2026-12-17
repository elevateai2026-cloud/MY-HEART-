CREATE TABLE IF NOT EXISTS moni_app.valentine_folios (
  year_id text PRIMARY KEY REFERENCES moni_app.valentine_chapters(year_id) ON DELETE CASCADE,
  copy jsonb NOT NULL CHECK (jsonb_typeof(copy)='object' AND copy ?& ARRAY[
    'label','title','kicker','note','instruction','countLabel','ending','phrase','dedication'
  ]),
  ink bytea NOT NULL CHECK (octet_length(ink) BETWEEN 20 AND 2000000),
  published boolean NOT NULL DEFAULT false
);
ALTER TABLE moni_app.valentine_folios ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE moni_app.valentine_folios FROM PUBLIC,anon,authenticated,service_role;
