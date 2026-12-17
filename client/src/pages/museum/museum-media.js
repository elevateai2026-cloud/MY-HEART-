import {CanvasTexture,SRGBColorSpace} from "three";

const root=import.meta.env.VITE_API_URL||"http://localhost:4000";
async function request(path,init={}){
  const token=localStorage.getItem("moniverseToken");
  if(!token)throw new Error("Sign in again before opening private exhibits.");
  const response=await fetch(root+"/api/museum/exhibits"+path,{
    ...init,cache:"no-store",headers:{Authorization:`Bearer ${token}`},
  });
  if(!response.ok){
    const result=await response.json().catch(()=>({}));
    throw new Error(result.error||"The private exhibit could not be opened.");
  }
  return response;
}
export async function listExhibits(signal){
  const r=await request("",{signal});
  return (await r.json()).exhibits??{};
}
export async function originalFor(id,signal){
  const response=await request("/"+encodeURIComponent(id)+"/photo",{signal});
  const type=response.headers.get("content-type")?.split(";")[0];
  if(!["image/jpeg","image/png","image/webp"].includes(type))throw new Error("Invalid museum photo.");
  return response.blob();
}
export async function uploadExhibit(id,photo,caption,signal){
  const form=new FormData();form.set("photo",photo);form.set("caption",caption);
  const r=await request("/"+encodeURIComponent(id),{method:"POST",body:form,signal});
  return r.json();
}

export async function framedTexture(id,signal){
  const blob=await originalFor(id,signal);
  const bitmap=await createImageBitmap(blob);
  try{
    signal.throwIfAborted();
    const aspect=bitmap.width/bitmap.height;
    const limit=640,scale=Math.min(1,limit/Math.max(bitmap.width,bitmap.height));
    const image=document.createElement("canvas");
    image.width=Math.max(1,Math.round(bitmap.width*scale));
    image.height=Math.max(1,Math.round(bitmap.height*scale));
    image.getContext("2d")?.drawImage(bitmap,0,0,image.width,image.height);
    const texture=new CanvasTexture(image);
    texture.colorSpace=SRGBColorSpace;
    return {texture,aspect};
  }finally{bitmap.close();}
}
