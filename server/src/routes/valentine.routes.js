import { Router } from "express";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import multer from "multer";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { accessEnabled } from "../access/roles.js";
import { db } from "../supabase/config.js";
import { saveOriginal, removeOriginal, openPrivateImage, verifyUpload } from "../supabase/storage.js";
import { chapter, dateChoices, finaleTime, giftDays, inChapter, mayOpen, memorySlots, releaseTime, visibleSlot } from "../valentine/rules.js";

const router=Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:10*1024*1024,files:1,fields:1,fieldSize:1024,parts:3}}).single("photo");
const validImage=new Set(["image/jpeg","image/png","image/webp"]);
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
router.use((req,res,next)=>accessEnabled()?next():res.sendStatus(404),requireAuth);
router.use(async(req,res,next)=>{
  const {rows}=await db().query("SELECT recipient, content, chosen_date FROM moni_app.valentine_chapters WHERE year_id=$1",[req.yearId]);
  req.valentine=rows[0]??{content:{}};
  req.preview=req.identity.role==="admin";
  req.valentineNow=Date.now();
  if(!inChapter(req.identity,req.valentine.recipient))return res.sendStatus(404);
  next();
});

router.get("/status",(req,res)=>res.json({open:mayOpen(req.valentineNow,req.preview),preview:req.preview,releaseTime}));
router.use((req,res,next)=>mayOpen(req.valentineNow,req.preview)?next():res.status(403).json({error:"This chapter opens on February 7 at midnight in India."}));

router.get("/",async(req,res)=>{
  const {content,recipient,chosen_date}=req.valentine;
  const now=req.valentineNow, preview=req.preview, finale=preview||now>=finaleTime;
  const {rows}=await db().query("SELECT slot,caption FROM moni_app.valentine_photos WHERE year_id=$1",[req.yearId]);
  const folio=finale ? (await db().query(
    "SELECT copy FROM moni_app.valentine_folios WHERE year_id=$1 AND published",[req.yearId]
  )).rows[0]?.copy : null;
  res.json({
    ...(folio?{folio}:{}),
    preview,finale,liveFinale:now>=finaleTime,
    ...(preview?{recipient:recipient??null}:{}),
    memories:Object.fromEntries(memorySlots.map(slot=>[slot,content.memories?.[slot]??null])),
    days:giftDays.map(day=>({day,open:visibleSlot(String(day),now,preview),live:visibleSlot(String(day),now),note:visibleSlot(String(day),now,preview)?content.days?.[day]??null:null})),
    letter:finale?content.letter??null:null,
    choice:finale?chosen_date??null:null,
    photos:Object.fromEntries(rows.filter(({slot})=>visibleSlot(slot,now,preview)).map(({slot,caption})=>[slot,{caption}])),
  });
});

// A continuous chapter soundtrack, behind the same access and date gates as the invitation.
router.get("/soundtrack",async(req,res)=>{
  const {rows:[track]}=await db().query(
    "SELECT audio FROM moni_app.valentine_soundtrack WHERE year_id=$1",[req.yearId]
  );
  if(!track)return res.sendStatus(404);
  res.set({"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store"})
    .type("audio/mpeg").send(track.audio);
});

// The server alone decides whether the next page exists. Never mint a public URL.
router.get("/folio",async(req,res)=>{
  if(!req.preview && req.valentineNow<finaleTime)return res.sendStatus(404);
  const {rows:[item]}=await db().query(
    "SELECT ink FROM moni_app.valentine_folios WHERE year_id=$1 AND published",[req.yearId]
  );
  if(!item)return res.sendStatus(404);
  res.set({"X-Content-Type-Options":"nosniff","Content-Encoding":"gzip","Cache-Control":"private, no-store"})
    .type("application/octet-stream").send(Buffer.from(item.ink));
});

router.put("/recipient",requireAdmin,async(req,res)=>{
  const id=req.body?.recipient;
  if(id!==null&&(typeof id!=="string"||!uuid.test(id)))return res.status(400).json({error:"Choose a user or keep it private."});
  if(id!==null){
    const found=await db().query("SELECT 1 FROM moni_app.member_accounts WHERE id=$1 AND year_id=$2 AND NOT suspended AND $3=ANY(chapters)",[id,req.yearId,chapter]);
    if(!found.rowCount)return res.status(400).json({error:"Enable this chapter for that active user in Users first."});
  }
  await db().query(`INSERT INTO moni_app.valentine_chapters (year_id,recipient) VALUES ($1,$2)
    ON CONFLICT(year_id) DO UPDATE SET recipient=excluded.recipient`,[req.yearId,id]);
  res.json({recipient:id});
});

router.put("/choice",async(req,res)=>{
  if(req.preview||req.valentineNow<finaleTime)return res.status(403).json({error:"Moni can choose a date on February 14."});
  const choice=req.body?.choice;
  if(!dateChoices.includes(choice))return res.status(400).json({error:"Choose one of the three dates."});
  const selected=await db().query(`UPDATE moni_app.valentine_chapters SET chosen_date=$3
    WHERE year_id=$1 AND recipient=$2 RETURNING chosen_date`,[req.yearId,req.identity.memberId,choice]);
  if(!selected.rowCount)return res.sendStatus(404);
  res.json({choice:selected.rows[0].chosen_date});
});

router.get("/photos/:slot",async(req,res)=>{
  const {slot}=req.params;
  if(!visibleSlot(slot,req.valentineNow,req.preview))return res.sendStatus(404);
  const {rows:[photo]}=await db().query("SELECT object_url,mime,image FROM moni_app.valentine_photos WHERE year_id=$1 AND slot=$2",[req.yearId,slot]);
  if(!photo||!validImage.has(photo.mime))return res.sendStatus(404);
  res.set("X-Content-Type-Options","nosniff").type(photo.mime);
  if(photo.image)return res.send(photo.image);
  const object=await openPrivateImage(photo.object_url);
  await pipeline(Readable.fromWeb(object.body),res);
});

router.post("/photos/:slot",(req,res,next)=>{
  const {slot}=req.params;
  if(!visibleSlot(slot,req.valentineNow)||memorySlots.includes(slot))return res.sendStatus(404);
  next();
},upload,async(req,res)=>{
  const {slot}=req.params;
  if(!req.file||!validImage.has(req.file.mimetype))return res.status(400).json({error:"Choose a JPEG, PNG or WebP, up to 10 MB."});
  try{verifyUpload(req.file);}catch{return res.status(400).json({error:"This file isn’t a valid photo."});}
  const caption=typeof req.body?.caption==="string"?req.body.caption.trim():"";
  if(caption.length>180)return res.status(400).json({error:"Keep the caption under 180 characters."});
  if((await db().query("SELECT 1 FROM moni_app.valentine_photos WHERE year_id=$1 AND slot=$2",[req.yearId,slot])).rowCount)
    return res.status(409).json({error:"A photo has already been saved here."});
  const stored=await saveOriginal(req.file);
  let result;
  try {
    result=await db().query(`INSERT INTO moni_app.valentine_photos (year_id,slot,object_url,mime,caption)
      SELECT year_id,$2,$3,$4,$5 FROM moni_app.valentine_chapters WHERE year_id=$1 AND ($6::boolean OR recipient=$7::uuid)
      ON CONFLICT (year_id,slot) DO NOTHING`,[req.yearId,slot,stored.secure_url,req.file.mimetype,caption,req.preview,req.identity.memberId??null]);
  } catch(error){
    await removeOriginal(stored.public_id).catch(()=>console.error("Valentine upload rollback failed"));
    throw error;
  }
  if(!result.rowCount){
    await removeOriginal(stored.public_id).catch(()=>console.error("Valentine upload rollback failed"));
    return res.status(409).json({error:"Could not save: the photo or chapter access changed."});
  }
  res.status(201).json({caption});
});

router.use((error,req,res,next)=>{
  if(res.headersSent)return next(error);
  if(error instanceof multer.MulterError)return res.status(400).json({error:"Choose one photo up to 10 MB."});
  console.error("Valentine request failed",error.code??error.name);
  res.status(503).json({error:"The Rose chapter is temporarily unavailable. Try again in a moment."});
});
export default router;
