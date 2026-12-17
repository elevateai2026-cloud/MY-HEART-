import {CanvasTexture,SRGBColorSpace} from "three";

const root=import.meta.env.VITE_API_URL||"http://localhost:4000";
async function request(path,init={}){
  const token=localStorage.getItem("moniverseToken");
  if(!token){window.dispatchEvent(new Event("museum-session-ended"));throw new Error("Sign in again before opening private exhibits.");}
  const response=await fetch(root+"/api/museum/exhibits"+path,{
    ...init,cache:"no-store",headers:{Authorization:`Bearer ${token}`},
  });
  if(response.status===401||response.status===403||localStorage.getItem("moniverseToken")!==token){
    window.dispatchEvent(new Event("museum-session-ended"));
    throw new Error("Sign in again to open this exhibition.");
  }
  if(!response.ok){
    const result=await response.json().catch(()=>({}));
    const error=new Error(result.error||"The private exhibit could not be opened.");
    error.status=response.status;
    throw error;
  }
  return response;
}
export async function listExhibits(signal){
  const r=await request("",{signal});
  return (await r.json()).exhibits??{};
}
async function fetchMuseumPhoto(path,signal){
  const response=await request(path,{signal});
  const type=response.headers.get("content-type")?.split(";")[0];
  if(!["image/jpeg","image/png","image/webp"].includes(type))throw new Error("Invalid museum photo.");
  return response.blob();
}
export function originalFor(id,signal){return fetchMuseumPhoto("/"+encodeURIComponent(id)+"/photo",signal);}
export async function coverPreviewFor(id,signal,previewOnly){
  try{return await fetchMuseumPhoto("/"+encodeURIComponent(id)+"/preview",signal);}
  catch(error){if(previewOnly||error.status!==404)throw error;return originalFor(id,signal);}
}
export function exhibitPhotoFor(frameId,photoId,wantOriginal,signal){
  if(photoId==="legacy")return originalFor(frameId,signal);
  return fetchMuseumPhoto("/"+encodeURIComponent(frameId)+"/photos/"+encodeURIComponent(photoId)+(wantOriginal?"":"/preview"),signal);
}
export async function uploadExhibit(id,photo,caption,signal){
  const form=new FormData();form.set("photo",photo);form.set("caption",caption);
  const r=await request("/"+encodeURIComponent(id),{method:"POST",body:form,signal});
  return r.json();
}

export async function framedTexture(id,signal,previewOnly){
  const blob=await coverPreviewFor(id,signal,previewOnly);
  signal.throwIfAborted();
  const bitmap=await createImageBitmap(blob,{imageOrientation:"from-image"});
  try{
    signal.throwIfAborted();
    const aspect=bitmap.width/bitmap.height;
    const limit=640,scale=Math.min(1,limit/Math.max(bitmap.width,bitmap.height));
    const image=document.createElement("canvas");
    image.width=Math.max(1,Math.round(bitmap.width*scale));
    image.height=Math.max(1,Math.round(bitmap.height*scale));
    image.getContext("2d")?.drawImage(bitmap,0,0,image.width,image.height);
    const texture=new CanvasTexture(image);
    texture.colorSpace=SRGBColorSpace;texture.anisotropy=4;
    return {texture,aspect};
  }finally{bitmap.close();}
}
