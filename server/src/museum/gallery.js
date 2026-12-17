// Stable frame IDs match the physical museum layout, not user-provided paths.
const gallery = {
  atrium:2, origins:3, her:3, art:2, places:2, little:2, timeline:3, cinema:1, secret:1, forever:1,
};
const ids=new Set(Object.entries(gallery).flatMap(([room,count])=>
  Array.from({length:count},(_,index)=>`${room}-${index+1}`)
));
export const isMuseumFrame=id=>ids.has(id);
export const MAX_PHOTO_BYTES=10*1024*1024;
export const MAX_CAPTION_CHARS=280;
export const MUSEUM_IMAGE_TYPES=new Set(["image/jpeg","image/png","image/webp"]);
export function parseCaption(value,optional=false){
  if(value===undefined&&optional)return "";
  if(typeof value!=="string")return null;
  const clean=value.trim();
  return clean.length<=MAX_CAPTION_CHARS&&!clean.includes("\0")?clean:null;
}
