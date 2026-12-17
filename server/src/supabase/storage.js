import { randomUUID } from "node:crypto";
import { currentBucket, usingSupabase } from "./config.js";

const keyPattern = /^(?:cloudinary\/[0-9a-f]{64}\/[0-9]+\/[0-9a-f]{64}|uploads\/[0-9a-f-]{36}\.(?:jpg|png|webp|heic|heif|mp4|mov|webm))$/;
const extensions = {"image/jpeg":"jpg","image/jpg":"jpg","image/png":"png","image/webp":"webp","image/heic":"heic","image/heif":"heif","video/mp4":"mp4","video/quicktime":"mov","video/webm":"webm"};
const maxBytes = 50_000_000;
function root() {
  const u=new URL(process.env.MONI_SUPABASE_URL);
  if(u.protocol!=="https:"||!/^[-a-z0-9]+\.supabase\.co$/.test(u.hostname)||u.port||u.username||u.password||u.pathname!=="/"||u.search||u.hash)throw new Error("Invalid Supabase project URL");
  return u.origin;
}
function key(value) {
  const bare = value.replace(/^supabase:\/\/|^sb:/,"");
  if(!keyPattern.test(bare))throw new Error("Invalid media object key");
  return bare;
}
async function request(method,path,body,type,signal) {
  const secret=process.env.MONI_SUPABASE_SECRET_KEY;
  if(!secret||!(secret.startsWith("sb_secret_")||secret.startsWith("eyJ")))throw new Error("Supabase server key is required");
  const timeout=AbortSignal.timeout(60000);
  const response=await fetch(root()+"/storage/v1"+path,{method,redirect:"error",signal:signal?AbortSignal.any([timeout,signal]):timeout,headers:{apikey:secret,...(secret.startsWith("eyJ")?{Authorization:"Bearer "+secret}:{}),...(type?{"content-type":type}:{}),...(method==="POST"&&type!=="application/json"?{"x-upsert":"false"}:{})},body});
  if(!response.ok){ await response.body?.cancel().catch(()=>{}); throw new Error(`Supabase Storage returned HTTP ${response.status}`); }
  return response;
}
export async function checkStorage() {
  const result=await (await request("GET","/bucket/"+currentBucket())).json();
  if(result.public!==false)throw new Error("Moni's media bucket must be private");
}
export function verifyUpload(file) {
  const ext=extensions[file.mimetype], b=file.buffer;
  if(!ext||!Buffer.isBuffer(b)||b.length<12||b.length>maxBytes)throw new Error("Unsupported media or file exceeds the 50 MB upload limit");
  const head=b.subarray(0,12), text=head.toString("latin1");
  const iso=b.subarray(4,8).toString()==="ftyp";
  const valid=ext==="jpg"?head[0]===255&&head[1]===216&&head[2]===255
    :ext==="png"?head.subarray(0,8).equals(Buffer.from("89504e470d0a1a0a","hex"))
    :ext==="webp"?text.startsWith("RIFF")&&text.endsWith("WEBP")
    :ext==="webm"?head.subarray(0,4).equals(Buffer.from("1a45dfa3","hex")):iso;
  if(!valid)throw new Error("The file does not match its media format");
  return ext;
}
export async function saveOriginal(file) {
  const ext=verifyUpload(file), objectKey="uploads/"+randomUUID()+"."+ext;
  const type=file.mimetype==="image/jpg"?"image/jpeg":file.mimetype;
  await (await request("POST","/object/"+currentBucket()+"/"+objectKey,file.buffer,type)).json();
  return {secure_url:"supabase://"+objectKey,public_id:"sb:"+objectKey,bytes:file.buffer.length};
}
export async function removeOriginal(id) {
  if(!id?.startsWith("sb:")) throw new Error("No verified Supabase media reference");
  await (await request("DELETE","/object/"+currentBucket(),JSON.stringify({prefixes:[key(id)]}),"application/json")).json();
}
export async function displayUrls(values, role="admin") {
  if(!usingSupabase())return values;
  const paths=[...new Set(values.flatMap(value=>value?.startsWith("supabase://")?[key(value)]:[]))];
  const urls=new Map();
  for(let i=0;i<paths.length;i+=100){
    const batch=paths.slice(i,i+100);
    const result=await (await request("POST","/object/sign/"+currentBucket(),JSON.stringify({paths:batch,expiresIn:role==="member"?300:21600}),"application/json")).json();
    for(const item of result){
      if(item.error || !item.signedURL?.startsWith("/object/sign/"))throw new Error("Could not sign Moni media");
      urls.set(item.path,root()+"/storage/v1"+item.signedURL);
    }
    if(batch.some(p=>!urls.has(p)))throw new Error("Supabase omitted a media link");
  }
  return values.map(v=>v?.startsWith("supabase://")?urls.get(key(v)):v);
}
export async function displayPlans(documents,role="admin") {
  if(!usingSupabase())return documents;
  const urls=await displayUrls(documents.flatMap(p=>[p.image,...(p.photos??[]).map(f=>f.url),...(p.video?[p.video.url]:[])]),role);
  let i=0;
  return documents.map(p=>({...p,image:urls[i++],photos:(p.photos??[]).map(f=>({...f,url:urls[i++]})),video:p.video?{...p.video,url:urls[i++]}:null}));
}

export function openPrivateImage(reference,signal) {
  if(!reference?.startsWith("supabase://"))throw new Error("Invalid private image reference");
  return request("GET","/object/authenticated/"+currentBucket()+"/"+key(reference),undefined,undefined,signal);
}
