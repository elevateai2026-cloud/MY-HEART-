import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { BirthdayYear } from "../models/BirthdayYear.js";
import { db } from "../supabase/config.js";
import { accessEnabled, adminStamp, capabilities, effectiveAdminHash } from "../access/roles.js";
import { requireAuth } from "../middleware/auth.js";

const router=express.Router();
const attempts=new Map();
const LIMIT=10, WINDOW=10*60*1000;
const decoy="$2b$12$3niHbdMZ41OzhjUWOa.IL.G7Yr6r71l9NxX7fTbqPeYVCJAXYjWc2";

router.post("/login",async(req,res)=>{
  try{
    const {yearId,password,username}=req.body??{};
    const universal=yearId===undefined;
    if((!universal&&(typeof yearId!=="string"||yearId.length>80||!yearId.trim()))||typeof password!=="string"||!password||Buffer.byteLength(password)>72||
      (username!==undefined&&(typeof username!=="string"||username.length>40)))return res.status(400).json({error:"Provide a valid universe ID and password"});
    const key=req.ip??"unknown";
    const now=Date.now();
    for(const [ip,state] of attempts){if(state.until<=now)attempts.delete(ip);}
    if(!attempts.has(key)) {
      if(attempts.size>=5000)return res.status(429).json({error:"Try again later"});
      attempts.set(key,{until:now+WINDOW,count:0});
    }
    const a=attempts.get(key);
    if(++a.count>LIMIT){res.set("Retry-After",String(Math.ceil((a.until-now)/1000)));return res.status(429).json({error:"Too many sign-in attempts. Try again later."});}
    const selected=universal?process.env.MONI_PRIMARY_YEAR_ID:yearId;
    const normalized=selected?.trim().toLowerCase();
    let year;
    if(normalized)year=await BirthdayYear.findOne({yearId:normalized,isActive:true}).lean();
    else {
      const years=await BirthdayYear.find({isActive:true}).lean();
      if(years.length===1)year=years[0];
    }
    const normalizedUser=username?.trim().toLowerCase();
    const memberLogin=Boolean(normalizedUser)&&(normalizedUser!=="admin"||!universal);
    let member=null;
    const enabled=accessEnabled();
    if(enabled&&memberLogin&&year){
      member=(await db().query("SELECT id,password_hash,worlds,chapters,suspended,session_version FROM moni_app.member_accounts WHERE year_id=$1 AND username=$2",[year.yearId,username.trim().toLowerCase()])).rows[0];
    }
    const hash=memberLogin?member?.password_hash:(enabled?effectiveAdminHash(year?.passwordHash):year?.passwordHash);
    const ok=await bcrypt.compare(password,hash||decoy);
    if(!year||!hash||!ok||(memberLogin&&(!member||member.suspended)))return res.status(401).json({error:"Invalid sign-in or access unavailable"});
    const identity={yearId:year.yearId,role:memberLogin?"member":"admin",worlds:member?.worlds,chapters:member?.chapters};
    const claims={yearId:year.yearId,title:year.title,role:identity.role};
    if(enabled&&member) Object.assign(claims,{sub:member.id,version:member.session_version});
    if(enabled&&!member) claims.adminStamp=adminStamp(hash);
    const token=jwt.sign(claims,process.env.JWT_SECRET,{algorithm:"HS256",expiresIn:enabled?"8h":"1y"});
    res.json({token,yearId:year.yearId,yearSlug:year.yearSlug,title:year.title,theme:year.theme,...capabilities(identity)});
  }catch {res.status(500).json({error:"Unable to sign in"});}
});
router.get("/options",(_req,res)=>res.json({rolesEnabled:accessEnabled()}));
router.get("/verify", requireAuth, async(req,res)=>{
  try{
    const year=await BirthdayYear.findOne({yearId:req.yearId,isActive:true}).lean();
    if(!year)return res.status(401).json({valid:false});
    res.json({valid:true,yearId:req.yearId,yearSlug:year.yearSlug,...capabilities(req.identity)});
  }catch {res.status(503).json({valid:false});}
});
export default router;