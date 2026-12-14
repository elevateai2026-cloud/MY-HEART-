import express from "express";
import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { db } from "../supabase/config.js";
import { CHAPTERS, normalizeAccess, normalizeChapters, validPassword } from "../access/roles.js";
import { requireAuth, requireAdminAccounts } from "../middleware/auth.js";

const router=express.Router();
const projection="id, username, display_name as \"displayName\", worlds, chapters, suspended, created_at as \"createdAt\"";
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
function handleError(res,error){
  if(error.code==="23505")return res.status(409).json({error:"That username is already in use"});
  return res.status(500).json({error:"Could not save Moni access settings"});
}
router.use(requireAuth,requireAdminAccounts);
router.get("/",async(req,res)=>{
  try{const {rows}=await db().query(`SELECT ${projection} FROM moni_app.member_accounts WHERE year_id=$1 ORDER BY display_name,username`,[req.yearId]);res.json({users:rows});}
  catch(e){handleError(res,e);}
});
router.post("/",async(req,res)=>{
  const {displayName,username,password,worlds=[],chapters=CHAPTERS}=req.body??{};
  const label=typeof displayName==="string"?displayName.trim():"";
  const name=typeof username==="string"?username.trim().toLowerCase():"";
  if(name==="admin")return res.status(400).json({error:"Admin is reserved for the site owner"});
  if(!label||label.length>60||!/^[a-z0-9][a-z0-9_.-]{2,39}$/.test(name))return res.status(400).json({error:"Enter a name and a username of 3–40 letters, numbers, dots, dashes or underscores"});
  if(!validPassword(password))return res.status(400).json({error:"Use a password of at least 12 characters and no more than 72 bytes"});
  let access,chapterAccess;
  try{access=normalizeAccess(worlds);}catch{return res.status(400).json({error:"Choose valid Moni worlds"});}
  try{chapterAccess=normalizeChapters(chapters);}catch{return res.status(400).json({error:"Choose valid Moni chapters"});}
  try{
    const {rows}=await db().query(`INSERT INTO moni_app.member_accounts(id,year_id,username,display_name,password_hash,worlds,chapters)
      VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING ${projection}`,[randomUUID(),req.yearId,name,label,await bcrypt.hash(password,12),access,chapterAccess]);
    res.status(201).json({user:rows[0]});
  }catch(e){handleError(res,e);}
});
router.patch("/:id",async(req,res)=>{
  if(!uuid.test(req.params.id))return res.status(404).json({error:"Member not found"});
  const body=req.body??{};
  const fields=[],params=[req.yearId,req.params.id];let revoke=false;
  if(Object.hasOwn(body,"worlds")){
    try{params.push(normalizeAccess(body.worlds));fields.push(`worlds=$${params.length}`);}catch{return res.status(400).json({error:"Choose valid Moni worlds"});}
  }
  if(Object.hasOwn(body,"chapters")){
    try{params.push(normalizeChapters(body.chapters));fields.push(`chapters=$${params.length}`);}catch{return res.status(400).json({error:"Choose valid Moni chapters"});}
  }
  if(Object.hasOwn(body,"suspended")){
    if(typeof body.suspended!=="boolean")return res.status(400).json({error:"Invalid account status"});
    params.push(body.suspended);fields.push(`suspended=$${params.length}`);revoke=true;
  }
  if(Object.hasOwn(body,"password")){
    if(!validPassword(body.password))return res.status(400).json({error:"Use a password of at least 12 characters and no more than 72 bytes"});
    try{params.push(await bcrypt.hash(body.password,12));}catch(e){return handleError(res,e);}
    fields.push(`password_hash=$${params.length}`);revoke=true;
  }
  if(!fields.length)return res.status(400).json({error:"No changes supplied"});
  if(revoke)fields.push("session_version=session_version+1");
  try{
    const {rows}=await db().query(`UPDATE moni_app.member_accounts SET ${fields.join(",")} WHERE year_id=$1 AND id=$2 RETURNING ${projection}`,params);
    if(!rows.length)return res.status(404).json({error:"Member not found"});
    res.json({user:rows[0]});
  }catch(e){handleError(res,e);}
});
export default router;
