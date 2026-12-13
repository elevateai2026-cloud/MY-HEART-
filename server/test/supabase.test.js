import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import { PGlite } from "@electric-sql/pglite";
import bcrypt from "bcrypt";
import { postgresModel,compileFilter } from "../src/supabase/model.js";
import { buildDocuments } from "../src/supabase/prepare.js";
import { displayPlans, displayUrls, saveOriginal, removeOriginal, verifyUpload } from "../src/supabase/storage.js";
import { sha } from "../src/supabase/config.js";
import { BirthdayYear } from "../src/models/BirthdayYear.js";
import { FileEntry } from "../src/models/FileEntry.js";
import { Folder } from "../src/models/Folder.js";
import FuturePlan from "../src/models/FuturePlan.js";

const fixtureId=(n)=>n.toString(16).padStart(24,"0");
const samplePath="cloudinary/"+"a".repeat(64)+"/1/"+"b".repeat(64);
const loginHash=await bcrypt.hash("fixture secret",4);
const archive=(collection,object)=>{
  const bson=mongoose.mongo.BSON.serialize(object);
  return {collection,bson,sha256:sha(bson)};
};
const rows=[
  archive("birthdayyears",{_id:fixtureId(1),yearId:"fixture",yearSlug:"fixture-year",isActive:true,year:2026,passwordHash:loginHash}),
  archive("futureplans",{_id:fixtureId(2),title:"Fixture",date:new Date("2020-01-01"),mapUrl:"https://example.com",image:"https://example.com/cover.jpg",missionLine:"Fixture text",photos:[],video:{publicId:"sample-id",url:"https://example.com/movie.mp4"}}),
  archive("uploads.files",{_id:fixtureId(3),length:3,chunkSize:3}),
];
const manifest=[{object_path:samplePath,source_metadata:{resource_type:"video",public_id:"sample-id"}}];

test("import preserves login hash, keeps an empty gallery, and maps original media",async()=>{
  const data=buildDocuments(rows,manifest);
  assert.deepEqual(data.map(x=>x.collection),["birthdayyears","futureplans"]);
  assert.ok(await bcrypt.compare("fixture secret",data[0].doc.passwordHash));
  assert.equal(data[1].doc.yearId,"fixture");
  assert.equal(data[1].doc.date,"2020-01-01T00:00:00.000Z");
  assert.equal(data[1].doc.video.url,"supabase://"+samplePath);
  assert.throws(()=>buildDocuments(rows,[]),/missing Storage/);
  assert.throws(()=>buildDocuments([{...rows[0],sha256:"bad"}],manifest),/checksum/);
});
test("Postgres adapter uses real SQL, scopes reads, persists writes and rejects stale saves",async()=>{
 const postgres=new PGlite();
 try {
  await postgres.exec("create role anon;create role authenticated;create role service_role;");
  await postgres.exec(await readFile(new URL("../src/supabase/schema.sql",import.meta.url),"utf8"));
  const q=postgres.query.bind(postgres);
  const year=postgresModel(BirthdayYear,"birthdayyears",q);
  const folder=postgresModel(Folder,"folders",q);
  const files=postgresModel(FileEntry,"fileentries",q);
  const plans=postgresModel(FuturePlan,"futureplans",q);
  const data=buildDocuments(rows,manifest);
  for(const {collection,doc} of data)await q("insert into moni_app.documents values($1,$2,$3::jsonb)",[collection,doc._id,JSON.stringify(doc)]);
  assert.ok(await bcrypt.compare("fixture secret",(await year.findOne({isActive:true,yearId:"fixture"}).lean()).passwordHash));
  assert.equal((await folder.find({yearId:"fixture"})).length,0);
  assert.equal((await plans.find({yearId:"different"})).length,0);
  assert.equal((await plans.find({yearId:"fixture"}).sort({date:1})).length,1);
  const parent=await folder.create({yearId:"fixture",name:"Gallery"});
  const child=await folder.create({yearId:"fixture",name:"Nested",parentId:parent._id});
  assert.equal((await folder.find({parentId:parent._id}))[0]._id,child._id);
  const entry=await files.create({folderId:child._id,name:"Upload",url:"supabase://"+samplePath,cloudinaryId:"sb:"+samplePath,size:12});
  assert.equal(await files.countDocuments({folderId:child._id}),1);
  const a=await files.findById(entry._id).populate("folderId");
  const b=await files.findById(entry._id);
  assert.equal(a.folderId.yearId,"fixture");
  a.name="Renamed";await a.save();
  b.name="Stale";await assert.rejects(b.save(),/changed/);
  assert.equal((await files.findById(entry._id)).folderId,child._id);
  assert.equal((await files.findById(entry._id)).name,"Renamed");
  const mission=await plans.findOne({_id:fixtureId(2),yearId:"fixture"});
  mission.review="Saved";
  await mission.save();
  assert.equal((await plans.findOne({_id:fixtureId(2),yearId:"fixture"})).review,"Saved");
  await files.deleteMany({folderId:{$in:[child._id]}});
  assert.equal(await files.countDocuments({folderId:child._id}),0);
  await assert.rejects(files.deleteMany({}),/Unscoped/);
  assert.throws(()=>compileFilter("folders",{bad:"value"}),/Unknown/);
  const acl=await q("select has_table_privilege('anon','moni_app.documents','SELECT') as allowed");
  assert.equal(acl.rows[0].allowed,false);
 } finally {await postgres.close();}
});
test("Storage adapter batches private links and uses correct write and delete APIs",async()=>{
 const previous=global.fetch;
 process.env.MONI_BACKEND="supabase";
 process.env.MONI_SUPABASE_URL="https://example.supabase.co";
 process.env.MONI_SUPABASE_SECRET_KEY="sb_secret_fixture";
 const calls=[];
 global.fetch=async(url,options)=>{
  calls.push([url,options]);
  assert.equal(options.headers.apikey,"sb_secret_fixture");
  const payload=options.headers["content-type"]==="application/json"?JSON.parse(options.body):null;
  if(url.includes("/object/sign/")) return Response.json(payload.paths.map(p=>({path:p,signedURL:"/object/sign/moni-current-originals/"+p+"?token=fixture"})));
  return Response.json({});
 };
 try {
  const urls=await displayUrls(["supabase://"+samplePath,"supabase://"+samplePath,"https://example.com/cover.jpg"]);
  assert.equal(calls.length,1);
  assert.equal(urls[0],urls[1]);
  assert.match(urls[0],/^https:\/\/example.supabase.co\/storage\/v1\/object\/sign\//);
  assert.equal(urls[2],"https://example.com/cover.jpg");
  const [plan]=await displayPlans([{image:urls[2],photos:[],video:{url:"supabase://"+samplePath}}]);
  assert.equal(plan.video.url,urls[0]);
  const jpeg={mimetype:"image/jpeg",buffer:Buffer.from("ffd8ff000000000000000000","hex")};
  assert.throws(()=>verifyUpload({mimetype:"image/jpeg",buffer:Buffer.alloc(20)}),/does not match/);
  const saved=await saveOriginal(jpeg);
  assert.match(saved.public_id,/^sb:uploads\//);
  await removeOriginal(saved.public_id);
  assert.equal(calls.at(-1)[1].method,"DELETE");
  await assert.rejects(removeOriginal("invalid-id"),/No verified/);
  await assert.rejects(displayUrls(["supabase://../private"]),/Invalid media/);
 } finally {global.fetch=previous;delete process.env.MONI_BACKEND;delete process.env.MONI_SUPABASE_URL;delete process.env.MONI_SUPABASE_SECRET_KEY;}
});
