import {CanvasTexture,LinearFilter,SRGBColorSpace} from "three";
import {exhibitPhotoFor} from "./museum-media";

function wrap(ctx,text,max){
  const words=String(text).match(/\S+/g)??[];
  const lines=[];
  for(const word of words){
    const last=lines.at(-1);
    if(last&&ctx.measureText(last+" "+word).width<=max)lines[lines.length-1]+=" "+word;
    else lines.push(word);
  }
  return lines;
}
export function mountTexture(piece,bitmap){
  const el=document.createElement("canvas");el.width=bitmap?512:256;el.height=bitmap?672:336;
  const ctx=el.getContext("2d");
  ctx.scale(el.width/512,el.width/512);
  const bronze=ctx.createLinearGradient(0,0,512,530);
  bronze.addColorStop(0,"#aa8b55");bronze.addColorStop(.36,"#f0d49b");bronze.addColorStop(1,"#584124");
  ctx.fillStyle=bronze;ctx.fillRect(0,0,512,554);
  ctx.fillStyle="#32261a";ctx.fillRect(7,7,498,540);
  ctx.fillStyle="#e9dbbe";ctx.fillRect(18,18,476,518);
  ctx.fillStyle="#1c1916";ctx.fillRect(30,30,452,494);
  if(bitmap){
    const fit=Math.min(452/bitmap.width,494/bitmap.height);
    const w=bitmap.width*fit,h=bitmap.height*fit;
    ctx.drawImage(bitmap,256-w/2,277-h/2,w,h);
  }
  ctx.fillStyle="#b99e69";ctx.fillRect(18,567,476,101);
  ctx.fillStyle="#241d16";ctx.fillRect(20,569,472,97);
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#fff0c6";
  let size=36,lines;
  do{ctx.font="600 "+size+"px Georgia";lines=wrap(ctx,piece.title,438);size--;}while((lines.length>2||lines.some(l=>ctx.measureText(l).width>440))&&size>15);
  lines.slice(0,2).forEach((line,i)=>ctx.fillText(line,256,lines.length===1?603:587+i*29,438));
  ctx.font="600 21px system-ui";ctx.fillStyle="#e2bc7b";
  ctx.fillText(piece.subtitle,256,650,440);
  const texture=new CanvasTexture(el);texture.colorSpace=SRGBColorSpace;texture.magFilter=LinearFilter;
  texture.anisotropy=4;
  return texture;
}

export async function loadWallPrint(piece,signal,previewCache){
  const blob=piece.hasPreview&&previewCache?await previewCache.read(piece):await exhibitPhotoFor(piece.frameId,piece.photoId,!piece.hasPreview,signal);
  signal.throwIfAborted();
  const bitmap=await createImageBitmap(blob,{imageOrientation:"from-image"});
  try{
    signal.throwIfAborted();
    return {texture:mountTexture(piece,bitmap)};
  }finally{bitmap.close();}
}

