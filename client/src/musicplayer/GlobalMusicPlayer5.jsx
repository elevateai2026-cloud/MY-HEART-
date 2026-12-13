import { useEffect,useRef,useState } from "react";
import { Volume2,VolumeX } from "lucide-react";

export default function GlobalMusicPlayer5(){
  const audioRef=useRef(null);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    const audio=audioRef.current;
    if(!audio)return;
    audio.volume=.35;
    // Autoplay can be blocked; the visible button then remains an explicit opt-in.
    const start=()=>audio.play().catch(()=>{});
    start();
    return ()=>audio.pause();
  },[]);
  function toggle(){
    const audio=audioRef.current;
    if(!audio)return;
    if(audio.paused)audio.play().catch(()=>{});
    else audio.pause();
  }
  return <>
    <audio ref={audioRef} src="/music/memories.mp3" loop preload="none"
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setPlaying(false)}/>
    <button type="button" onClick={toggle} aria-label={playing?"Pause gallery music":"Play gallery music"}
      className="fixed bottom-5 right-5 z-[999] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-black/30 backdrop-blur-sm">
      {playing?<Volume2 size={19} aria-hidden="true"/>:<VolumeX size={19} aria-hidden="true"/>}
    </button>
  </>;
}
