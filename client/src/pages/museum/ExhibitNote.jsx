import {useEffect,useRef,useState} from "react";
import {ChevronLeft,ChevronRight,GalleryVerticalEnd,ImagePlus,Maximize2,Minimize2} from "lucide-react";
import {BY_ID} from "./museum-layout";
import {exhibitPhotoFor,uploadExhibit} from "./museum-media";

export default function ExhibitNote({piece,record,curatorReady,onSaved}){
  const [preview,setPreview]=useState(null),[full,setFull]=useState(false),[editing,setEditing]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  const upload=useRef(null);
  const [attempt,retry]=useState(0);
  const photos=record?.photos??(record?[{id:"legacy",...record}]:[]);
  const [index,setIndex]=useState(()=>Math.max(0,photos.findIndex(p=>p.id===piece.photoId)));
  const frameId=piece.frameId??piece.id;
  const at=Math.min(index,Math.max(0,photos.length-1)),active=photos[at];
  const photoId=active?.id,wantOriginal=full||!active?.hasPreview;
  const imageKey=photoId+"|"+wantOriginal+"|"+attempt;
  const visible=preview?.key===imageKey?preview:null;
  const hasPhoto=Boolean(active);
  useEffect(()=>{
    if(!photoId)return;
    const ctrl=new AbortController();let url;
    exhibitPhotoFor(frameId,photoId,wantOriginal,ctrl.signal).then(blob=>{
      if(ctrl.signal.aborted)return;
      url=URL.createObjectURL(blob);setPreview({key:imageKey,url,error:false});
    }).catch(()=>{if(!ctrl.signal.aborted)setPreview({key:imageKey,error:true});});
    return ()=>{ctrl.abort();if(url)URL.revokeObjectURL(url);};
  },[frameId,photoId,wantOriginal,imageKey]);
  function select(next){setIndex(next);setFull(false);}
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
      const next=await uploadExhibit(frameId,file,caption,ctrl.signal);
      if(!ctrl.signal.aborted){onSaved(frameId,next);setEditing(false);}
    }catch(e){if(!ctrl.signal.aborted)setError(e.message);}
    finally{if(!ctrl.signal.aborted)setBusy(false);}
  }
  return <div className="museum-exhibit-note" data-full={full}>
    {hasPhoto?<div className="museum-exhibit-visual">
      {visible?.url?<img src={visible.url} alt={active.caption||`${piece.title}, photo ${at+1}`}/>:<span role="status">{visible?.error?"This photo couldn’t be loaded.":"Opening the photo…"}</span>}
    </div>:<div className="museum-empty-plate"><GalleryVerticalEnd size={30}/><span>{curatorReady?"FRAME RESERVED":"Opening the collection…"}</span></div>}
    {visible?.error&&<button type="button" className="museum-plain-action" onClick={()=>retry(v=>v+1)}>Try again</button>}
    {photos.length>1&&<nav className="museum-exhibit-pagination" aria-label="Photos in this frame">
      <button type="button" className="museum-plain-action" onClick={()=>select(at-1)} disabled={at===0}><ChevronLeft aria-hidden="true" size={16}/> Previous</button>
      <span role="status">{at+1} of {photos.length}</span>
      <button type="button" className="museum-plain-action" onClick={()=>select(at+1)} disabled={at+1===photos.length}>Next <ChevronRight aria-hidden="true" size={16}/></button>
    </nav>}
    <span className="museum-label">{active?.collection||BY_ID[piece.roomId].name}</span>
    <h3>{active?.collection||piece.title}</h3>
    <p>{hasPhoto?active.collection?(active.collectionNumber?`Photo ${active.collectionNumber}`:"Private original."):(active.caption||"Private original."): curatorReady?"This frame is waiting for a photograph.":""}</p>
    {(visible?.url||full)&&<button className="museum-plain-action" type="button" onClick={()=>setFull(v=>!v)}>{full?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {full?"Fit photo":"View at original size"}</button>}
    {!hasPhoto&&curatorReady&&!editing&&<button type="button" className="museum-plain-action" onClick={()=>setEditing(true)}><ImagePlus size={16}/> Add a private photo</button>}
    {!hasPhoto&&editing&&<form className="museum-upload" onSubmit={submit}>
      <label>Photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required/></label>
      <label>Caption <small>optional</small><input name="caption" type="text" maxLength={180}/></label>
      <button type="submit" className="museum-plain-action" disabled={busy}>{busy?"Saving…":"Save to this frame"}</button>
      {error&&<p role="alert">{error}</p>}
    </form>}
  </div>;
}
