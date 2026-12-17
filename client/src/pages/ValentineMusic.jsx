import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from "react";
import {VolumeOff,Volume2} from "lucide-react";
import {valentineApi} from "../lib/api";

const preference="moniverse.rose.sound";
function savedMute(){
  try{return localStorage.getItem(preference)==="off";}catch{return false;}
}

const ValentineMusic=forwardRef(function ValentineMusic(_,ref){
  const audio=useRef(null), muted=useRef(savedMute()), requested=useRef(false);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  const [loadAttempt,setLoadAttempt]=useState(0);

  function play(){
    requested.current=!muted.current;
    if(!muted.current&&audio.current?.getAttribute("src"))audio.current.play().catch(()=>{});
  }
  useImperativeHandle(ref,()=>({play}),[]);

  useEffect(()=>{
    const controller=new AbortController();
    const el=audio.current;
    let objectUrl;
    el.volume=.52;
    if(loadAttempt)setFailed(false);
    valentineApi.soundtrack(controller.signal).then(blob=>{
      if(controller.signal.aborted)return;
      objectUrl=URL.createObjectURL(blob);
      el.src=objectUrl;
      if(!muted.current&&(requested.current||document.hasFocus()))el.play().catch(()=>{});
    }).catch(()=>{if(!controller.signal.aborted)setFailed(true);});
    return ()=>{
      controller.abort();el.pause();el.removeAttribute("src");el.load();
      if(objectUrl)URL.revokeObjectURL(objectUrl);
    };
  },[loadAttempt]);
  function toggle(){
    if(failed){
      muted.current=false;requested.current=true;setLoadAttempt(n=>n+1);return;
    }
    const el=audio.current;
    muted.current=!el.paused || (requested.current&&!el.getAttribute("src"));
    try{localStorage.setItem(preference,muted.current?"off":"on");}catch{/* Storage may be blocked. */}
    if(muted.current){requested.current=false;el.pause();}
    else play();
  }
  const label=failed?"Retry Valentine music":playing?"Pause Valentine music":"Play Valentine music";
  return <span className="rose-sound">
    <audio ref={audio} loop preload="none" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>
    <button type="button" aria-label={label} title={label} onClick={toggle}>
      {playing?<Volume2 size={16}/>:<VolumeOff size={16}/>}
    </button>
  </span>;
});
export default ValentineMusic;
