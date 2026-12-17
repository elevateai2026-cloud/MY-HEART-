import {useEffect,useState} from "react";
import {ChevronLeft,ChevronRight,Pause,Play,RotateCcw} from "lucide-react";
import {exhibitPhotoFor} from "./museum-media";

const DWELL_MS=5000;

export default function PhotoTour({photos,catalogueReady,failed,onRetry,initialPlay}){
  const [playing,setPlaying]=useState(initialPlay);
  const [index,setIndex]=useState(0);
  const [attempt,retry]=useState(0);
  const [image,setImage]=useState(null);
  const [decoded,setDecoded]=useState(null);
  const count=photos.length,at=Math.min(index,Math.max(count-1,0));
  const active=photos[at];
  const key=active?active.key+":"+attempt:null;
  const ready=decoded===key&&key!==null&&image?.key===key&&!image.error;
  const broken=image?.key===key&&image.error;
  const last=at+1===count;
  const collections=[...new Map(photos.flatMap((p,i)=>p.folder?[[p.folder,i]]:[]).reverse()).entries()].sort((a,b)=>a[1]-b[1]);
  const {frameId,photoId,hasPreview}=active??{};
  useEffect(()=>{
    if(!key)return;
    const abort=new AbortController();
    let url;
    exhibitPhotoFor(frameId,photoId,!hasPreview,abort.signal).then(blob=>{
      if(abort.signal.aborted)return;
      url=URL.createObjectURL(blob);
      setImage({key,url});
    }).catch(()=>{if(!abort.signal.aborted)setImage({key,error:true});});
    return ()=>{abort.abort();if(url)URL.revokeObjectURL(url);};
  },[frameId,photoId,hasPreview,key]);

  useEffect(()=>{
    if(!playing||!ready||last)return;
    let timer;
    const schedule=()=>{
      clearTimeout(timer);
      if(!document.hidden)timer=setTimeout(()=>setIndex(at+1),DWELL_MS);
    };
    schedule();
    document.addEventListener("visibilitychange",schedule);
    return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",schedule);};
  },[at,last,playing,ready]);

  function move(next){setIndex(Math.min(count-1,Math.max(0,next)));}

  if(!count)return <div className="museum-photo-stage">
    <p role="status">{failed?"The private collection didn’t load.":catalogueReady?"There are no photos in the museum yet.":"Opening the private collection…"}</p>
    {failed&&<button type="button" onClick={onRetry} className="museum-plain-action">Try again</button>}
  </div>;

  return <div className="museum-photo-tour" onKeyDown={event=>{
    if(event.target.matches("input,select")||event.altKey||event.metaKey||event.ctrlKey)return;
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();move(at+(event.key==="ArrowLeft"?-1:1));}
  }}>
    <figure className="museum-photo-stage">
      {image?.key===key&&!image.error&&<img
        key={key} src={image.url} alt={active.folder?`${active.folder}, ${active.title}`:active.title} hidden={!ready}
        onLoad={()=>setDecoded(key)} onError={()=>setImage({key,error:true})}/>}
      {!ready&&<div className="museum-photo-message" role="status">
        {broken?"This photo didn’t load.":"Opening photo…"}
        {broken&&<button type="button" className="museum-plain-action" onClick={()=>retry(n=>n+1)}>Retry photo</button>}
      </div>}
    </figure>
    <div className="museum-photo-caption">
      <p className="museum-label">{active.group}</p>
      <h3>{active.title}</h3>
    </div>
    <div className="museum-photo-controls" aria-label="Photo tour controls">
      <button type="button" className="museum-plain-action" onClick={()=>move(at-1)} disabled={at===0}><ChevronLeft size={16}/> Previous</button>
      {last?<button type="button" className="museum-plain-action" onClick={()=>{move(0);setPlaying(initialPlay);}}><RotateCcw size={16}/> Restart</button>:
        <button type="button" className="museum-plain-action" onClick={()=>setPlaying(v=>!v)}>{playing?<><Pause size={16}/> Pause</>:<><Play size={16}/> Play</>}</button>}
      <button type="button" className="museum-plain-action" onClick={()=>move(at+1)} disabled={last}>Next <ChevronRight size={16}/></button>
    </div>
    {collections.length>0&&<label className="museum-photo-collection"><span>Jump to collection</span><select aria-label="Jump to collection" value={active.folder} onChange={event=>{const first=collections.find(([label])=>label===event.target.value);if(first)move(first[1]);}}>
      <option value="" disabled>Choose a collection</option>{collections.map(([label])=><option value={label} key={label}>{label}</option>)}
    </select></label>}
    <label className="museum-photo-position">
      <input type="range" aria-label="Go to photo" min="1" max={count} value={at+1} onChange={event=>move(Number(event.target.value)-1)} />
      <span aria-live={playing&&!last?"off":"polite"}>{at+1} / {count}{last&&ready?" · End of tour":""}</span>
    </label>
  </div>;
}
