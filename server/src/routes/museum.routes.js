import { raw, Router } from "express";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { accessEnabled } from "../access/roles.js";
import { db } from "../supabase/config.js";
import { openPrivateImage, removeOriginal, saveOriginal, verifyUpload } from "../supabase/storage.js";
import { isMuseumFrame, MAX_CAPTION_CHARS, MAX_PHOTO_BYTES, MUSEUM_IMAGE_TYPES, parseCaption } from "../museum/gallery.js";

// Keep this new upload off the application's legacy multipart middleware.
const upload=raw({type:"multipart/form-data",limit:MAX_PHOTO_BYTES+65536,inflate:false});
async function readUpload(req){
  if(!Buffer.isBuffer(req.body))return null;
  const form=await new Request("http://localhost/",{
    method:"POST",headers:{"content-type":req.get("Content-Type")},body:req.body,
  }).formData();
  if([...form.keys()].some(key=>key!=="photo"&&key!=="caption")||
    form.getAll("photo").length!==1||form.getAll("caption").length>1)return null;
  const photo=form.get("photo"), caption=parseCaption(form.has("caption")?form.get("caption"):undefined,true);
  if(typeof photo?.arrayBuffer!=="function"||!MUSEUM_IMAGE_TYPES.has(photo.type)||
    photo.size>MAX_PHOTO_BYTES||caption===null)return null;
  return {file:{buffer:Buffer.from(await photo.arrayBuffer()),mimetype:photo.type},caption};
}

const privateCache="private, no-store, max-age=0";
const digestFields="frame_id,caption,mime,bytes";
const find=(query,yearId,id)=>query(
  "SELECT object_url,mime FROM moni_app.museum_exhibits WHERE year_id=$1 AND frame_id=$2",[yearId,id]
);
const metadata=({caption,mime,bytes})=>({caption,mime,bytes});

export function createMuseumRouter({
  enabled=accessEnabled, authenticate=requireAuth, query=(sql,params)=>db().query(sql,params),
  open=openPrivateImage, store=saveOriginal, remove=removeOriginal,
}={}){
  const router=Router();
  // Even metadata and original byte endpoints have the same freshly checked owner gate.
  router.use((req,res,next)=>{
    res.set({"Cache-Control":privateCache,"X-Content-Type-Options":"nosniff"});
    return enabled()?next():res.sendStatus(404);
  },authenticate,requireAdmin);
  router.param("id",(req,res,next,id)=>isMuseumFrame(id)?next():res.sendStatus(404));

  router.get("/exhibits",async(req,res)=>{
    const {rows}=await query(
      `SELECT ${digestFields} FROM moni_app.museum_exhibits WHERE year_id=$1 ORDER BY frame_id`,[req.yearId]);
    res.json({exhibits:Object.fromEntries(rows.filter(item=>isMuseumFrame(item.frame_id))
      .map(item=>[item.frame_id,metadata(item)]))});
  });

  router.get("/exhibits/:id/photo",async(req,res)=>{
    const {rows:[photo]}=await find(query,req.yearId,req.params.id);
    if(!photo||!MUSEUM_IMAGE_TYPES.has(photo.mime))return res.sendStatus(404);
    if(req.method==="HEAD")return res.type(photo.mime).end();
    const object=await open(photo.object_url);
    res.type(photo.mime);
    await pipeline(Readable.fromWeb(object.body),res);
  });

  router.post("/exhibits/:id",upload,async(req,res)=>{
    const id=req.params.id, yearId=req.yearId;
    const submitted=await readUpload(req).catch(()=>null);
    if(!submitted)return res.status(400).json({error:"Choose one JPEG, PNG or WebP up to 10 MiB and an optional caption up to 280 characters."});
    const {file,caption}=submitted;
    try{verifyUpload(file);}catch{return res.status(400).json({error:"This file doesn’t match a supported photo format."});}
    const conflict=()=>res.status(409).json({error:"This exhibit already has a photo."});
    if((await find(query,yearId,id)).rowCount)return conflict();
    const stored=await store(file);
    let result;
    try{
      result=await query(`INSERT INTO moni_app.museum_exhibits(year_id,frame_id,object_url,mime,bytes,caption)
        VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(year_id,frame_id) DO NOTHING RETURNING ${digestFields}`,
      [yearId,id,stored.secure_url,file.mimetype,file.buffer.length,caption]);
    }catch(error){
      // A transport error can leave the INSERT's outcome unknown. Only remove
      // our fresh object after a known database read rules out its use.
      const known=await find(query,yearId,id).catch(()=>null);
      if(known&&known.rows[0]?.object_url!==stored.secure_url){
        await remove(stored.public_id).catch(()=>console.error("Museum upload rollback could not remove an unreferenced object"));
      }
      throw error;
    }
    if(!result.rowCount){
      await remove(stored.public_id).catch(()=>console.error("Museum upload rollback could not remove an unreferenced object"));
      return conflict();
    }
    res.status(201).json({id,...metadata(result.rows[0])});
  });

  router.patch("/exhibits/:id",async(req,res)=>{
    const id=req.params.id, caption=parseCaption(req.body?.caption);
    if(caption===null)return res.status(400).json({error:`Keep the caption to ${MAX_CAPTION_CHARS} characters or fewer.`});
    const {rows:[record]}=await query(`UPDATE moni_app.museum_exhibits SET caption=$3
      WHERE year_id=$1 AND frame_id=$2 RETURNING ${digestFields}`,[req.yearId,id,caption]);
    if(!record)return res.sendStatus(404);
    res.json({id,...metadata(record)});
  });

  router.use((error,req,res,next)=>{
    if(res.headersSent)return next(error);
    if(error.type==="entity.too.large")return res.status(413).json({error:"The photo exceeds the 10 MiB limit."});
    if(error.type==="encoding.unsupported"||error.type==="request.aborted")return res.status(400).json({error:"Could not receive this upload."});
    console.error("Museum exhibit request failed",error.code??error.name);
    res.status(503).json({error:"The museum collection is temporarily unavailable."});
  });
  return router;
}

export default createMuseumRouter();
