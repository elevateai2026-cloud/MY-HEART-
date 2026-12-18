import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { before, after, test } from "node:test";
import express from "express";
import jwt from "jsonwebtoken";
import { PGlite } from "@electric-sql/pglite";
import { brotliCompressSync } from "node:zlib";
import { createAvatarReader } from "../src/museum/avatar.js";
import { adminStamp } from "../src/access/roles.js";
import { createMuseumRouter } from "../src/routes/museum.routes.js";
import { isMuseumFrame } from "../src/museum/gallery.js";

const migration=new URL("../supabase/migrations/20261217110000_museum_exhibits.sql",import.meta.url);
const prepared=new PGlite();
const original=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aSw0AAAAASUVORK5CYII=","base64");
const objects=new Map();
const tokens={};
const avatarBytes=Buffer.alloc(20);
avatarBytes.write("glTF");
avatarBytes.writeUInt32LE(2,4);
avatarBytes.writeUInt32LE(avatarBytes.length,8);
const compressedAvatar=brotliCompressSync(avatarBytes).toString("base64");
const avatarHash=createHash("sha256").update(avatarBytes).digest("hex");
const chunk=Math.ceil(compressedAvatar.length/4);
const avatarEnv={
  MUSEUM_VISITOR_YEAR:"active",
  ...Object.fromEntries([1,2,3,4].map(i=>["MUSEUM_VISITOR_BR_"+i,compressedAvatar.slice((i-1)*chunk,i*chunk)])),
};
let server,base,enabled=true;
before(async()=>{
  await prepared.exec("CREATE SCHEMA moni_app; CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;");
  const sql=await readFile(migration,"utf8");
  await prepared.exec(sql);
  await prepared.exec(sql);
  for(const name of ["20261218090000_museum_frame_collections.sql","20261218090001_museum_collection_original_size.sql","20261218090002_museum_collection_object_paths.sql","20261218200000_museum_archive_labels.sql"]){
    await prepared.exec(await readFile(new URL("../supabase/migrations/"+name,import.meta.url),"utf8"));
  }
  process.env.MONI_BACKEND="supabase";
  process.env.MONI_ADMIN_PASSWORD_HASH="$2b$12$"+"z".repeat(53);
  process.env.JWT_SECRET="unit-test-only-long-signing-key";
  for(const [id,year] of [["admin","active"],["another","other"]]){
    tokens[id]=jwt.sign({role:"admin",yearId:year,adminStamp:adminStamp()},process.env.JWT_SECRET);
  }
  tokens.stale=jwt.sign({role:"admin",yearId:"active",adminStamp:"old"},process.env.JWT_SECRET);
  const config={
    enabled:()=>enabled,
    avatar:createAvatarReader(avatarEnv,avatarHash),
    query:async(sql,params)=>{
      const result=await prepared.query(sql,params);
      return {...result,rowCount:result.rows.length};
    },
    store:async ({buffer})=>{
      const key="uploads/"+randomUUID()+".png";
      objects.set(key,Buffer.from(buffer));
      return {secure_url:"supabase://"+key,public_id:"sb:"+key};
    },
    remove:async id=>objects.delete(id.slice(3)),
    open:async id=>new Response(objects.get(id.slice(11))),
  };
  const app=express();
  app.use(express.json());
  app.use("/api/museum",createMuseumRouter(config));
  // Exercise the real owner middleware with a verified member session fixture;
  // the authentication transport stays factored out here, not the role gate.
  app.use("/member",createMuseumRouter({...config,authenticate(req,res,next){
    req.yearId="active";
    req.identity={role:"member",yearId:"active",chapters:["birthday-2027"]};
    next();
  }}));
  server=app.listen(0,"127.0.0.1");
  await once(server,"listening");
  base=`http://127.0.0.1:${server.address().port}`;
});
after(async()=>{
  if(server){server.closeAllConnections();server.close();await once(server,"close");}
  await prepared.close();
});
const path=(id="atrium-1")=>`/api/museum/exhibits/${id}`;
const auth=token=>tokens[token]?{Authorization:"Bearer "+tokens[token]}:{};
const request=(p,token,options={})=>fetch(base+p,{...options,headers:{...options.headers,...auth(token)}});
function submit(p,token,buffer=original,type="image/png",caption="Private caption"){
  const form=new FormData();
  form.append("photo",new Blob([buffer],{type}),"fixture.png");
  form.append("caption",caption);
  return request(p,token,{method:"POST",body:form});
}

test("owner sees an empty collection and missing photos stay blank",async()=>{
  const res=await request("/api/museum/exhibits","admin");
  assert.equal(res.status,200);
  assert.deepEqual(await res.json(),{exhibits:{}});
  assert.match(res.headers.get("cache-control"),/private.*no-store/);
  assert.equal((await request(path()+"/photo","admin")).status,404);
  assert.equal((await request(path("unregistered-1")+"/photo","admin")).status,404);
});
test("signed-out, stale and non-owner accounts cannot read or write even with chapter permission",async()=>{
  assert.equal((await request("/api/museum/exhibits")).status,401);
  assert.equal((await request(path()+"/photo","stale")).status,401);
  assert.equal((await request("/member/exhibits")).status,403);
  assert.equal((await request("/member/exhibits/atrium-1/photo")).status,403);
  assert.equal((await submit("/member/exhibits/atrium-1")).status,403);
  assert.equal(objects.size,0);
});
test("feature disabled denies access rather than using legacy admin fallback",async()=>{
  enabled=false;
  try{assert.equal((await request("/api/museum/exhibits","admin")).status,404);}
  finally{enabled=true;}
});
test("upload accepts known small raster photos only, rejects malformed file and captions",async()=>{
  assert.equal((await submit(path(),"admin",original,"image/svg+xml")).status,400);
  assert.equal((await submit(path(),"admin",Buffer.alloc(24,4))).status,400);
  assert.equal((await submit(path(),"admin",original,"image/png","x".repeat(281))).status,400);
  assert.equal((await submit(path("atlas-99"),"admin")).status,404);
  const duplicate=new FormData();
  for(let i=0;i<2;i++)duplicate.append("photo",new Blob([original],{type:"image/png"}),"fixture.png");
  assert.equal((await request(path(),"admin",{method:"POST",body:duplicate})).status,400);
  const oversize=Buffer.alloc(11*1024*1024);original.copy(oversize);
  assert.equal((await submit(path(),"admin",oversize)).status,413);
  assert.equal(objects.size,0);
});
test("original stays private, metadata is scoped to the authenticated year, and captions can be edited",async()=>{
  const add=await submit(path(),"admin");
  assert.equal(add.status,201);
  assert.deepEqual(await add.json(),{id:"atrium-1",caption:"Private caption",mime:"image/png",bytes:original.length});
  const list=await request("/api/museum/exhibits","admin");
  const data=await list.json();
  assert.deepEqual(Object.keys(data.exhibits["atrium-1"]),["caption","mime","bytes"]);
  const photo=await request(path()+"/photo","admin");
  assert.equal(photo.status,200);
  assert.equal(photo.headers.get("content-type"),"image/png");
  assert.equal(photo.headers.get("x-content-type-options"),"nosniff");
  assert.match(photo.headers.get("cache-control"),/private.*no-store/);
  assert.deepEqual(Buffer.from(await photo.arrayBuffer()),original);
  assert.deepEqual(await (await request("/api/museum/exhibits","another")).json(),{exhibits:{}});
  assert.equal((await request(path()+"/photo","another")).status,404);
  const caption=await request(path(),"admin",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({caption:"  Revised  "})});
  assert.equal((await caption.json()).caption,"Revised");
  assert.equal((await submit(path(),"admin")).status,409);
  assert.equal(objects.size,1);
});
test("database role cannot read exhibit rows through a client role",async()=>{
  await prepared.exec("GRANT USAGE ON SCHEMA moni_app TO anon; SET ROLE anon;");
  try{await assert.rejects(prepared.query("SELECT caption FROM moni_app.museum_exhibits"),/permission denied/);}
  finally{await prepared.exec("RESET ROLE;");}
});
test("physical frames and backend allowlist have matching stable IDs",async()=>{
  const {EXHIBITS}=await import("../../client/src/pages/museum/museum-layout.js");
  assert.equal(new Set(EXHIBITS.map(({id})=>id)).size,EXHIBITS.length);
  assert.ok(EXHIBITS.every(({id})=>isMuseumFrame(id)));
  assert.equal(EXHIBITS.length,20);
  assert.equal(isMuseumFrame("atrium-3"),false);
});

test("private collections use a cover and guard both photo renditions by owner, year, and frame",async()=>{
  const first=randomUUID(),second=randomUUID(), third=randomUUID();
  const a="uploads/"+randomUUID()+".png",b="uploads/"+randomUUID()+".png",tiny="uploads/"+randomUUID()+".webp";
  objects.set(a,Buffer.from("owner full A"));objects.set(b,Buffer.from("owner full B"));objects.set(tiny,Buffer.from("owner preview A"));
  const q=`INSERT INTO moni_app.museum_exhibit_photos(year_id,frame_id,photo_id,position,object_url,mime,bytes,caption,preview_url,preview_bytes) VALUES ($1,$2,$3,$4,$5,'image/png',20,$6,$7,$8)`;
  await prepared.query(q,["active","atrium-1",second,2,"supabase://"+b,"B",null,null]);
  await prepared.query(q,["active","atrium-1",first,1,"supabase://"+a,"A","supabase://"+tiny,20]);
  await prepared.query(q,["active","atrium-2",third,1,"supabase://"+a,"C","supabase://"+tiny,20]);
  await prepared.query("UPDATE moni_app.museum_exhibit_photos SET collection_label=$1,collection_order=$2,collection_number=$3 WHERE year_id=$4 AND photo_id=$5",["A private album",0,1,"active",first]);
  const catalog=await (await request("/api/museum/exhibits","admin")).json();
  assert.deepEqual(catalog.exhibits["atrium-1"].photos.map(row=>row.id),["legacy",first,second]);
  const named=catalog.exhibits["atrium-1"].photos.find(row=>row.id===first);
  assert.deepEqual([named.collection,named.collectionOrder,named.collectionNumber],["A private album",0,1]);
  assert.equal((await request("/member/exhibits")).status,403);
  assert.deepEqual(catalog.exhibits["atrium-2"].photos.map(row=>row.id),[third]);
  assert.equal(JSON.stringify(catalog).includes("supabase://"),false);
  const selected=path()+"/photos/"+first;
  const preview=await request(selected+"/preview","admin");
  assert.equal(preview.headers.get("content-type"),"image/webp");
  assert.match(preview.headers.get("cache-control"),/private.*no-store/);
  assert.equal(await preview.text(),"owner preview A");
  assert.equal(await (await request(selected,"admin")).text(),"owner full A");
  assert.equal(await (await request(path("atrium-2")+"/preview","admin")).text(),"owner preview A");
  assert.equal((await request(selected,"another")).status,404);
  assert.equal((await request(selected+"/preview","another")).status,404);
  assert.equal((await request(path("atrium-2")+"/photos/"+first+"/preview","admin")).status,404);
  assert.equal((await request("/member/exhibits/atrium-1/photos/"+first+"/preview")).status,403);
  assert.equal((await request("/member/exhibits/atrium-1/photos/"+first)).status,403);
  assert.equal((await submit(path("atrium-2"),"admin")).status,409);
});

test("private avatar is served only to the owner of the configured museum year",async()=>{
  for(const [url,token,status] of [
    ["/api/museum/avatar",null,401],["/api/museum/avatar","stale",401],
    ["/member/avatar",null,403],["/api/museum/avatar","another",404],
  ])assert.equal((await request(url,token)).status,status);
  const res=await request("/api/museum/avatar","admin");
  assert.equal(res.status,200);
  assert.match(res.headers.get("cache-control"),/private.*no-store/);
  assert.equal(res.headers.get("content-type"),"model/gltf-binary");
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),avatarBytes);
});

test("missing, mismatched or malformed avatar configuration falls back cleanly",()=>{
  assert.equal(createAvatarReader(avatarEnv,"0".repeat(64))("active"),null);
  for(const change of [{MUSEUM_VISITOR_BR_1:""},{MUSEUM_VISITOR_BR_2:"invalid!"},{MUSEUM_VISITOR_YEAR:""}]){
    assert.equal(createAvatarReader({...avatarEnv,...change},avatarHash)("active"),null);
  }
});
