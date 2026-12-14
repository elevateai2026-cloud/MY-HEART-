import { createHmac } from "node:crypto";
import { db, usingSupabase } from "../supabase/config.js";

export const WORLDS = ["gallery","moments","parallel-universe","quiz","future-plans","timeline","letters"];
export const CHAPTERS = ["birthday-2026","valentine-2027","birthday-2027"];
export const PRIMARY_CHAPTER = CHAPTERS[0];
export function normalizeChapters(value){
  if(!Array.isArray(value)||value.some(v=>!CHAPTERS.includes(v)))throw new Error("Choose only valid Moni chapters");
  return CHAPTERS.filter(v=>value.includes(v));
}
const hashPattern = /^\$2[ab]\$(?:1[0-4])\$[./A-Za-z0-9]{53}$/;
export const accessEnabled=()=>usingSupabase() && Boolean(process.env.MONI_ADMIN_PASSWORD_HASH || process.env.MONI_KEEP_EXISTING_ADMIN_PASSWORD==="true");
export const effectiveAdminHash = previous => process.env.MONI_ADMIN_PASSWORD_HASH || previous;
export function adminStamp(hash=process.env.MONI_ADMIN_PASSWORD_HASH){
  return createHmac("sha256",process.env.JWT_SECRET).update("moni-admin-role\0"+hash).digest("hex");
}
export function normalizeAccess(value){
  if(!Array.isArray(value)||value.some(v=>!WORLDS.includes(v)))throw new Error("Choose only valid Moni worlds");
  return WORLDS.filter(v=>value.includes(v));
}
export function validPassword(value) {
  return typeof value==="string" && value.length>=12 && Buffer.byteLength(value)<=72;
}
export function capabilities(identity){
  return {role:identity.role,chapters:identity.role==="admin"?CHAPTERS:identity.chapters,worlds:identity.role==="admin"?WORLDS:identity.worlds,rolesEnabled:accessEnabled()};
}
export async function initAccounts(pool=db()){
  if(!accessEnabled())return;
  if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<24)throw new Error("Invalid Moni session configuration");
  if(process.env.MONI_ADMIN_PASSWORD_HASH&&!hashPattern.test(process.env.MONI_ADMIN_PASSWORD_HASH))throw new Error("Invalid Moni admin hash configuration");
  if(!process.env.MONI_ADMIN_PASSWORD_HASH){
    const {rows}=await pool.query("SELECT doc->>'passwordHash' AS hash FROM moni_app.documents WHERE collection='birthdayyears' AND doc->>'isActive'='true'");
    if(rows.length!==1||!hashPattern.test(rows[0].hash))throw new Error("Cannot safely reuse the imported owner credential");
  }
  await pool.query(`CREATE TABLE IF NOT EXISTS moni_app.member_accounts(
    id uuid PRIMARY KEY, year_id text NOT NULL, username text NOT NULL CHECK(username ~ '^[a-z0-9][a-z0-9_.-]{2,39}$'),
    display_name text NOT NULL CHECK(length(display_name) BETWEEN 1 AND 60),
    password_hash text NOT NULL, worlds text[] NOT NULL DEFAULT '{}' CHECK(worlds <@ ARRAY['gallery','moments','parallel-universe','quiz','future-plans','timeline','letters']),
    suspended boolean NOT NULL DEFAULT false, session_version int NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(year_id,username));`);
  await pool.query(`ALTER TABLE moni_app.member_accounts ADD COLUMN IF NOT EXISTS chapters text[]
    NOT NULL DEFAULT ARRAY['birthday-2026','valentine-2027','birthday-2027']
    CHECK (chapters <@ ARRAY['birthday-2026','valentine-2027','birthday-2027']);`);
  await pool.query("ALTER TABLE moni_app.member_accounts ENABLE ROW LEVEL SECURITY");
  await pool.query("REVOKE ALL ON TABLE moni_app.member_accounts FROM PUBLIC, anon, authenticated, service_role");
}
export async function authenticateClaims(claims,query=(sql,params)=>db().query(sql,params)){
  if(typeof claims.yearId!=="string"||!claims.yearId)return null;
  if(!accessEnabled()){
    return claims.role==="member"?null:{yearId:claims.yearId,role:"admin",worlds:WORLDS};
  }
  if(claims.role==="admin"){
    let hash=process.env.MONI_ADMIN_PASSWORD_HASH;
    if(!hash){
      const {rows}=await query("SELECT doc->>'passwordHash' AS hash FROM moni_app.documents WHERE collection='birthdayyears' AND doc->>'yearId'=$1 AND doc->>'isActive'='true'",[claims.yearId]);
      hash=rows[0]?.hash;
    }
    return hash&&claims.adminStamp===adminStamp(hash)?{yearId:claims.yearId,role:"admin",worlds:WORLDS}:null;
  }
  if(claims.role!=="member"||typeof claims.sub!=="string"||!/^[a-f0-9-]{36}$/.test(claims.sub)||!Number.isInteger(claims.version))return null;
  const {rows}=await query(`SELECT worlds,chapters,suspended,session_version FROM moni_app.member_accounts WHERE id=$1 AND year_id=$2`,[claims.sub,claims.yearId]);
  const member=rows[0];
  return !member||member.suspended||member.session_version!==claims.version?null:{yearId:claims.yearId,role:"member",memberId:claims.sub,worlds:normalizeAccess(member.worlds),chapters:normalizeChapters(member.chapters)};
}
export const canReadWorld = (identity,...worlds)=>identity?.role==="admin"||identity?.role==="member"&&identity.chapters?.includes(PRIMARY_CHAPTER)&&worlds.some(world=>identity.worlds.includes(world));
