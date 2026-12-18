import { raw, Router } from "express";
import { sendPrivateImage } from "../supabase/private-image-stream.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { accessEnabled } from "../access/roles.js";
import { db } from "../supabase/config.js";
import { openPrivateImage, removeOriginal, saveOriginal, verifyUpload } from "../supabase/storage.js";
import { readMuseumAvatar } from "../museum/avatar.js";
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
  open=openPrivateImage, store=saveOriginal, remove=removeOriginal, avatar=readMuseumAvatar,
}={}){
  const router=Router();
  // Even metadata and original byte endpoints have the same freshly checked owner gate.
  router.use((req,res,next)=>{
    res.set({"Cache-Control":privateCache,"X-Content-Type-Options":"nosniff"});
    return enabled()?next():res.sendStatus(404);
  },authenticate,requireAdmin);
  router.get("/avatar", (req,res)=>{
    const model=avatar(req.yearId);
    if(!model)return res.sendStatus(404);
    res.set("Content-Type","model/gltf-binary");
    res.send(model);
  });
  router.param("id",(req,res,next,id)=>isMuseumFrame(id)?next():res.sendStatus(404));

  const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  const companionFields="frame_id,photo_id,position,caption,mime,bytes,collection_label,collection_order,collection_number,preview_url IS NOT NULL AS has_preview";
  router.param("photoId",(req,res,next,id)=>uuid.test(id)?next():res.sendStatus(404));
  router.get("/exhibits",async(req,res)=>{
    const [legacy,collection]=await Promise.all([
      query(`SELECT ${digestFields} FROM moni_app.museum_exhibits WHERE year_id=$1 ORDER BY frame_id`,[req.yearId]),
      query(`SELECT ${companionFields} FROM moni_app.museum_exhibit_photos WHERE year_id=$1 ORDER BY frame_id,position`,[req.yearId]),
    ]);
    const exhibits=Object.fromEntries(legacy.rows.filter(row=>isMuseumFrame(row.frame_id)).map(row=>[row.frame_id,metadata(row)]));
    for(const row of collection.rows){
      if(!isMuseumFrame(row.frame_id))continue;
      const frame=exhibits[row.frame_id];
      if(!frame)exhibits[row.frame_id]={...metadata(row),photos:[]};
      else if(!frame.photos)frame.photos=[{id:"legacy",...metadata(frame),hasPreview:false}];
      exhibits[row.frame_id].photos.push({id:row.photo_id,...metadata(row),hasPreview:row.has_preview,
        ...(row.collection_label?{collection:row.collection_label,collectionOrder:row.collection_order,collectionNumber:row.collection_number}:{})});
    }
    res.json({exhibits});
  });
  async function deliver(req,res,photo,preview=false){
    if(!photo||!MUSEUM_IMAGE_TYPES.has(photo.mime))return res.sendStatus(404);
    const derivative=preview&&photo.preview_url;
    const mime=derivative?"image/webp":photo.mime;
    if(req.method==="HEAD")return res.type(mime).end();
    res.type(mime);
    await sendPrivateImage(res,open,derivative||photo.object_url);
  }
  const cover=preview=>async(req,res)=>{
    const {rows:[legacy]}=await find(query,req.yearId,req.params.id);
    if(legacy)return deliver(req,res,legacy,preview);
    const {rows:[first]}=await query(
      "SELECT object_url,mime,preview_url FROM moni_app.museum_exhibit_photos WHERE year_id=$1 AND frame_id=$2 ORDER BY position LIMIT 1",[req.yearId,req.params.id]);
    return deliver(req,res,first,preview);
  };
  router.get("/exhibits/:id/photo",cover(false));
  router.get("/exhibits/:id/preview",cover(true));
  const selected=preview=>async(req,res)=>{
    const {rows:[photo]}=await query(
      "SELECT object_url,mime,preview_url FROM moni_app.museum_exhibit_photos WHERE year_id=$1 AND frame_id=$2 AND photo_id=$3",[req.yearId,req.params.id,req.params.photoId]);
    return deliver(req,res,photo,preview);
  };
  router.get("/exhibits/:id/photos/:photoId",selected(false));
  router.get("/exhibits/:id/photos/:photoId/preview",selected(true));

  router.post("/exhibits/:id",upload,async(req,res)=>{
    const id=req.params.id, yearId=req.yearId;
    const submitted=await readUpload(req).catch(()=>null);
    if(!submitted)return res.status(400).json({error:"Choose one JPEG, PNG or WebP up to 10 MiB and an optional caption up to 280 characters."});
    const {file,caption}=submitted;
    try{verifyUpload(file);}catch{return res.status(400).json({error:"This file doesn’t match a supported photo format."});}
    const conflict=()=>res.status(409).json({error:"This exhibit already has a photo."});
    if((await find(query,yearId,id)).rowCount||(await query("SELECT 1 FROM moni_app.museum_exhibit_photos WHERE year_id=$1 AND frame_id=$2 LIMIT 1",[yearId,id])).rowCount)return conflict();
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
