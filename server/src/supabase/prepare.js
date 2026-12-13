import "dotenv/config";
import { pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import { currentBucket, db, sha } from "./config.js";
import { checkStorage } from "./storage.js";

const supported = new Set(["birthdayyears","folders","fileentries","futureplans"]);
const idPattern = /^[0-9a-f]{24}$/;
const keyPattern = /^cloudinary\/[0-9a-f]{64}\/[0-9]+\/[0-9a-f]{64}$/;
const toJson = value => JSON.parse(JSON.stringify(value));

export function buildDocuments(rows, manifest) {
  const references = new Map(), byUrl = new Map();
  for (const row of manifest) {
    if (!keyPattern.test(row.object_path)) throw new Error("Unexpected migrated media key");
    const md=row.source_metadata;
    if (!md.public_id) throw new Error("Missing source media identifier");
    const key=md.resource_type+":"+md.public_id;
    if(references.has(key))throw new Error("Ambiguous migrated media reference");
    references.set(key,row.object_path);
    for(const url of [md.secure_url,md.url].filter(Boolean))byUrl.set(url,row.object_path);
  }
  function media(id,type) {
    const k=references.get(type+":"+id);
    if(!k)throw new Error("Snapshot has a missing Storage mapping");
    return {key:k,id:"sb:"+k,url:"supabase://"+k};
  }
  const decoded=rows.map(r=>{
    if (sha(r.bson)!==r.sha256) throw new Error("Snapshot checksum mismatch");
    return {collection:r.collection, doc:toJson(mongoose.mongo.BSON.deserialize(r.bson))};
  }).filter(r=>supported.has(r.collection));
  const years=decoded.filter(r=>r.collection==="birthdayyears");
  const fallbackOwner=years.length===1?years[0].doc.yearId:null;
  const yearIds=new Set(years.map(r=>r.doc.yearId));
  const folders=new Map(decoded.filter(r=>r.collection==="folders").map(r=>[r.doc._id,r.doc]));
  for (const {collection,doc} of decoded) {
    if(!idPattern.test(doc._id))throw new Error("Snapshot has an invalid document ID");
    if(collection==="birthdayyears" && (!doc.yearId||!doc.yearSlug||!/^\$2[aby]\$/.test(doc.passwordHash??"")))throw new Error("Snapshot has an invalid login record");
    if(collection==="folders" && (!yearIds.has(doc.yearId)||(doc.parentId && folders.get(doc.parentId)?.yearId!==doc.yearId)))throw new Error("Folder ownership not found");
    if(collection==="fileentries"){
      if(!folders.has(doc.folderId))throw new Error("Gallery folder not found");
      const m=media(doc.cloudinaryId,"image");
      doc.cloudinaryId=m.id;
      doc.url=m.url;
    }
    if(collection==="futureplans"){
      doc.yearId=doc.yearId||fallbackOwner;
      if(!yearIds.has(doc.yearId))throw new Error("Cannot determine Future Plan ownership");
      const cover=byUrl.get(doc.image);
      if(cover)doc.image="supabase://"+cover;
      else if(/^https?:\/\/(?:res|api)\.cloudinary\.com\//i.test(doc.image??""))throw new Error("Cloudinary cover is not mapped");
      doc.photos=(doc.photos??[]).map(p=>{const m=media(p.publicId,"image");return {...p,publicId:m.id,url:m.url};});
      if(doc.video){const m=media(doc.video.publicId,"video"); doc.video={...doc.video,publicId:m.id,url:m.url};}
    }
  }
  if(!years.length)throw new Error("Snapshot has no login records");
  return decoded;
}

async function prepare() {
  const snapshot=process.env.MONI_SNAPSHOT_ID;
  if(!/^[a-f0-9]{64}$/.test(snapshot??""))throw new Error("Set MONI_SNAPSHOT_ID to the verified snapshot ID");
  await checkStorage();
  const pool=db(), p=await pool.connect();
  try{
    await p.query("BEGIN");
    await p.query(await readFile(new URL("./schema.sql",import.meta.url),"utf8"));
    await p.query("LOCK TABLE moni_app.bootstrap IN EXCLUSIVE MODE");
    const previous=(await p.query("SELECT snapshot FROM moni_app.bootstrap WHERE singleton=true")).rows[0];
    if(previous){
      if(previous.snapshot!==snapshot)throw new Error("App already initialized; refusing to overwrite live data");
      await p.query("COMMIT");console.log("Moni snapshot already imported");return;
    }
    if(Number((await p.query("SELECT count(*) FROM moni_app.documents")).rows[0].count))throw new Error("App tables are not empty; refusing to overwrite");
    const {rows}=await p.query("SELECT collection,bson,sha256 FROM moni_staging.records WHERE run=$1 ORDER BY collection,source_id",[snapshot]);
    const manifests=(await p.query("SELECT object_path,a.source_metadata,(o.name IS NOT NULL AND (o.metadata->>'size')::bigint=(a.source_metadata->>'bytes')::bigint) AS intact FROM moni_staging.assets a LEFT JOIN storage.objects o ON o.bucket_id=$2 AND o.name=a.object_path WHERE run=$1 AND source_metadata->>'migration_bucket'=$2",[snapshot,currentBucket()])).rows;
    if(!rows.length||!manifests.length||manifests.some(x=>!x.intact))throw new Error("Verified source snapshot or Storage objects are incomplete");
    const data=buildDocuments(rows,manifests);
    for(const {collection,doc} of data)await p.query("INSERT INTO moni_app.documents VALUES($1,$2,$3::jsonb)",[collection,doc._id,JSON.stringify(doc)]);
    await p.query("INSERT INTO moni_app.bootstrap(singleton,snapshot) VALUES(true,$1)",[snapshot]);
    await p.query("COMMIT");
    console.log(JSON.stringify({initialized:true,appRecords:data.length,archiveRecords:rows.length,originals:manifests.length}));
  }catch(e){await p.query("ROLLBACK").catch(()=>{});throw e;}
  finally{p.release();await pool.end();}
}

if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) prepare().catch(e=>{
  console.error("Supabase import failed:",e.code||e.message);process.exitCode=1;
});
