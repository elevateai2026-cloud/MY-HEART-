import { createHash } from "node:crypto";
import pg from "pg";

export const usingSupabase = () => process.env.MONI_BACKEND === "supabase";
let pool;
export function db() {
  if (pool) return pool;
  const uri = new URL(process.env.MONI_DATABASE_URL);
  const project = new URL(process.env.MONI_SUPABASE_URL).hostname.split(".")[0];
  if (!/^[a-z0-9]+$/.test(project) || !(uri.hostname === `db.${project}.supabase.co` || (uri.hostname.endsWith(".pooler.supabase.com") && uri.username.endsWith(`.${project}`))))
    throw new Error("Supabase database and Storage project must match");
  const ca = Buffer.from(process.env.MONI_DATABASE_CA_BASE64 || "", "base64").toString();
  if (!["postgres:", "postgresql:"].includes(uri.protocol) || !ca.includes("BEGIN CERTIFICATE"))
    throw new Error("Supabase database URL and CA are required");
  for (const key of ["sslmode","sslcert","sslkey","sslrootcert","uselibpqcompat"]) uri.searchParams.delete(key);
  pool = new pg.Pool({connectionString:uri.href, ssl:{ca,servername:uri.hostname,rejectUnauthorized:true}, max:5, connectionTimeoutMillis:10000});
  return pool;
}
export const sha = bytes => createHash("sha256").update(bytes).digest("hex");
export const currentBucket = () => process.env.MONI_STORAGE_BUCKET || "moni-current-originals";
