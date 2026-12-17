import {useEffect,useRef,useState} from "react";
import {GalleryVerticalEnd,ImagePlus,Maximize2,Minimize2} from "lucide-react";
import {BY_ID} from "./museum-layout";
import {originalFor,uploadExhibit} from "./museum-media";

export default function ExhibitNote({piece,record,curatorReady,onSaved}){
  const [preview,setPreview]=useState(null),[full,setFull]=useState(false),[editing,setEditing]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  const upload=useRef(null);
  const hasPhoto=Boolean(record);
  useEffect(()=>{
    if(!hasPhoto)return;
    const ctrl=new AbortController();
    let url;
    originalFor(piece.id,ctrl.signal).then(blob=>{
      if(ctrl.signal.aborted)return;
      url=URL.createObjectURL(blob);setPreview({url,error:false});
    }).catch(()=>{if(!ctrl.signal.aborted)setPreview({error:true});});
    return ()=>{ctrl.abort();if(url)URL.revokeObjectURL(url);};
  },[piece.id,hasPhoto]);
  useEffect(()=>()=>upload.current?.abort(),[]);
  async function submit(event){
    event.preventDefault();
    if(busy)return;
    const form=new FormData(event.currentTarget);
    const file=form.get("photo"),caption=String(form.get("caption")||"").trim();
    if(!file?.size||file.size>10*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type)){
      setError("Choose a JPEG, PNG or WebP photo up to 10 MB.");return;
    }
    const ctrl=new AbortController();upload.current=ctrl;setBusy(true);setError("");
    try{
      const next=await uploadExhibit(piece.id,file,caption,ctrl.signal);
      if(!ctrl.signal.aborted){onSaved(piece.id,next);setEditing(false);}
    }catch(e){if(!ctrl.signal.aborted)setError(e.message);}
    finally{if(!ctrl.signal.aborted)setBusy(false);}
  }
  return <div className="museum-exhibit-note" data-full={full}>
    {hasPhoto?<div className="museum-exhibit-visual">
      {preview?.url?<img src={preview.url} alt={record.caption||piece.title}/>:<span role="status">{preview?.error?"This photo couldn’t be loaded.":"Opening the original…"}</span>}
    </div>:<div className="museum-empty-plate"><GalleryVerticalEnd size={30}/><span>FRAME RESERVED</span></div>}
    <span className="museum-label">{BY_ID[piece.roomId].name}</span>
    <h3>{piece.title}</h3>
    <p>{hasPhoto?record.caption||"Private original.": "This frame is waiting for a photograph. No sample photos have been added."}</p>
    {preview?.url&&<button className="museum-plain-action" type="button" onClick={()=>setFull(v=>!v)}>{full?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {full?"Fit photo":"View at original size"}</button>}
    {!hasPhoto&&curatorReady&&!editing&&<button type="button" className="museum-plain-action" onClick={()=>setEditing(true)}><ImagePlus size={16}/> Add a private photo</button>}
    {!hasPhoto&&editing&&<form className="museum-upload" onSubmit={submit}>
      <label>Photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required/></label>
      <label>Caption <small>optional</small><input name="caption" type="text" maxLength={180}/></label>
      <button type="submit" className="museum-plain-action" disabled={busy}>{busy?"Saving…":"Save to this frame"}</button>
      {error&&<p role="alert">{error}</p>}
    </form>}
  </div>;
}
