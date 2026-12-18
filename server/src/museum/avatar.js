import { createHash } from "node:crypto";
import { brotliDecompressSync } from "node:zlib";

const MAX_BYTES=512*1024;
// Pin the approved Library export without bundling the model itself.
const APPROVED_SHA256="f0c905040754eb67fcafabbc763202f9d73a7321af0d6ee979ee5f745dbf2d05";

// The avatar lives in Render runtime configuration, never in source or static files.
// An absent or invalid optional avatar never affects startup.
export function createAvatarReader(env=process.env,digest=APPROVED_SHA256){
  let checked=false, body=null;
  return yearId=>{
    if(!env.MUSEUM_VISITOR_YEAR||yearId!==env.MUSEUM_VISITOR_YEAR)return null;
    if(checked)return body;
    checked=true;
    try{
      const parts=[1,2,3,4].map(i=>env["MUSEUM_VISITOR_BR_"+i]);
      if(parts.some(p=>!p||p.length>64000||!/^[A-Za-z0-9+/]+={0,2}$/.test(p)))return null;
      const candidate=brotliDecompressSync(Buffer.from(parts.join(""),"base64"),{maxOutputLength:MAX_BYTES});
      if(candidate.length<20||candidate.toString("ascii",0,4)!=="glTF"||
        candidate.readUInt32LE(4)!==2||candidate.readUInt32LE(8)!==candidate.length||
        createHash("sha256").update(candidate).digest("hex")!==digest)return null;
      body=candidate;
    }catch{/* A missing or invalid model leaves the default visitor available. */}
    return body;
  };
}

export const readMuseumAvatar=createAvatarReader();

if(process.env.MUSEUM_VISITOR_YEAR){
  const ready=Boolean(readMuseumAvatar(process.env.MUSEUM_VISITOR_YEAR));
  console.info(ready?"Private museum visitor model verified":"Private museum visitor unavailable; using default visitor");
}
