# Moni Supabase cutover

Deploying this code does **not** change the active provider. With `MONI_BACKEND` unset, Render continues to use the existing MongoDB, Cloudinary, and JWT configuration. Do not switch providers until a preview passes.

## Server-only settings

| Setting | Value |
| --- | --- |
| `MONI_DATABASE_URL` | Postgres connection string for My Heart Moni (Supabase session pooler on IPv4). |
| `MONI_DATABASE_CA_BASE64` | Base64-encoded PEM certificate downloaded from the Supabase Database Settings page. This encodes the certificate, not the password. |
| `MONI_SUPABASE_URL` | Supabase project API origin, no extra path. |
| `MONI_SUPABASE_SECRET_KEY` | Supabase backend secret key. Never place it in a Vite variable or repository. |
| `MONI_STORAGE_BUCKET` | Private originals bucket; defaults to `moni-current-originals`. |
| `MONI_SNAPSHOT_ID` | ID of the verified migration batch. Used by preparation only. |
| `MONI_BACKEND` | Set to `supabase` only after preparing the snapshot and testing a preview. |
| `MONI_READ_ONLY` | Set to `true` to block app writes while refreshing the source snapshot or previewing live data. Login is still available. |

Keep the existing `JWT_SECRET` and frontend API origin. The login uses the original bcrypt hash, year ID and JWT format; this is not a Supabase Auth migration. Repository-bundled static assets and non-Cloudinary external cover URLs keep their current paths. Future Plan media from Supabase is returned via signed links signed for six hours; reopen or reload the relevant page to refresh them. Newly uploaded files remain full-quality originals. The Supabase upload path enforces the Free plan's 50 MB object limit.

## Sequence

1. Keep MongoDB, Cloudinary and the old database backup intact. Do not restore the old deleted gallery. Freeze old writes before taking the final source snapshot; import only its latest verified media manifest.
2. From the verified project, get the snapshot ID (query metadata only):

   ```sql
   SELECT run, count(*) AS verified_originals
   FROM moni_staging.assets
   WHERE source_metadata->>'migration_bucket' = 'moni-current-originals'
   GROUP BY run;
   ```

3. In a trusted environment with the server settings, run `npm ci --legacy-peer-deps` and `npm run supabase:prepare` from `server`. It verifies raw BSON checksums, object presence, IDs, ownership and file mappings before importing. It will not overwrite an initialized app. If an earlier rehearsal used a different snapshot, use an isolated preview database; don't import over live tables.
4. Boot a preview with `MONI_BACKEND=supabase`, initially read-only if using the staged production data. Confirm the existing login, empty gallery, Future Plans, preview/video playback and full-resolution URLs. Test creates, renames, uploads and deletion with disposable media in an isolated project or after an explicitly approved controlled test.
5. Enable Supabase on Render only after parity and an acceptable rollback window. Until the new backend accepts writes, removing `MONI_BACKEND` returns it to the old services. Once new writes are accepted, preserve and reconcile them before rollback; switching providers alone does not copy them back.

The backup schema remains unexposed, and the runtime tables also deny anonymous, signed-in Supabase API, and service-key database access. A server Postgres login is used for database access; the backend key is used for private Storage. The app must fail at startup if its verified snapshot or private bucket is missing.

Run `npm test` from `server` for the migration, Postgres, ownership and Storage contract tests.
