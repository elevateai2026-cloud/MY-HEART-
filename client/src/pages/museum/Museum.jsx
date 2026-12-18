import {Component,memo,useCallback,useEffect,useMemo,useRef,useState} from "react";
import {Canvas,useFrame} from "@react-three/fiber";
import {ACESFilmicToneMapping,SRGBColorSpace} from "three";
import {Link} from "react-router-dom";
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Camera,Compass,Footprints,GalleryVerticalEnd,Map,Maximize2,Minimize2,Search,Settings,Sparkles,Volume2,X} from "lucide-react";
import Architecture from "./Architecture";
import MuseumNavigation from "./MuseumNavigation";
import MuseumFinale from "./MuseumFinale";
import LiveMuseumFinale from "./LiveMuseumFinale";
import {routeTo,SPAWN,ENTRY} from "./museum-navigation";
import MuseumMap,{MapDrawing} from "./MuseumMap";
import ExhibitNote from "./ExhibitNote";
import {createFootstepAudio} from "./museum-footsteps.js";
import useMuseumExhibits from "./useMuseumExhibits";
import {BY_ID,ROOMS,centerOf} from "./museum-layout";
import {beginFullTour,nextTourStop,GALLERY_DWELL_MS} from "./museum-tour";
import {planWallTour,resizeTour} from "./wall-tour.js";
import PhotoTour from "./PhotoTour";
import {photoItinerary} from "./photo-itinerary";
import "./museum.css";

const MuseumArchitecture=memo(Architecture);

const tours=[
  {title:"Her Gallery",intro:"A shorter visit through the portrait wing.",rooms:["her","art","cinema","forever"]},
  {title:"Our Story",intro:"Follow the first chapter through to what comes next.",rooms:["origins","places","timeline","forever"]},
];
const start={...SPAWN,yaw:0,roomId:"arrival"};
function preference(key){try{return localStorage.getItem("museum."+key);}catch{return null;}}
function save(key,value){try{localStorage.setItem("museum."+key,value);}catch{/* optional browser preference */}}
function supportsMuseumGraphics(){
  try{
    const probe=document.createElement("canvas");
    probe.width=probe.height=2;
    const context=probe.getContext("webgl2");
    if(!context)return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  }catch{return false;}
}
function Loading(){return <div className="museum-loading" role="status"><span/> Opening the museum…</div>;}

class SceneBoundary extends Component{
  state={unavailable:false};
  static getDerivedStateFromError(){return {unavailable:true};}
  componentDidCatch(){this.props.onUnavailable();}
  render(){return this.state.unavailable?null:this.props.children;}
}

function Thumbstick({onInput,active}){
  const origin=useRef(null),[offset,setOffset]=useState({x:0,z:0});
  function end(){
    origin.current=null;onInput({x:0,z:0});setOffset({x:0,z:0});
  }
  return <div className="museum-joystick" aria-label="Move in the museum" hidden={!active}
    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
      const r=e.currentTarget.getBoundingClientRect();origin.current={x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.41};}}
    onPointerMove={e=>{
      if(!origin.current)return;
      const {x,y,r}=origin.current,dx=(e.clientX-x)/r,dz=(e.clientY-y)/r,n=Math.max(1,Math.hypot(dx,dz));
      onInput({x:dx/n,z:-dz/n});setOffset({x:dx/n,z:dz/n});
    }}
    onLostPointerCapture={end} onPointerUp={end} onPointerCancel={end}>
    <ArrowUp className="north"/><ArrowDown className="south"/><ArrowLeft className="west"/><ArrowRight className="east"/>
    <span style={{transform:`translate(${offset.x*24}px,${offset.z*24}px)`}}/>
  </div>;
}

function Modal({panel,onClose,children,headline}){
  const node=useRef(null);
  useEffect(()=>{
    const el=node.current;
    if(panel&&!el.open)el.showModal();
    if(!panel&&el.open)el.close();
  },[panel]);
  return <dialog className="museum-dialog" ref={node} aria-labelledby="museum-dialog-title"
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    {panel&&<section className={`museum-dialog-body museum-panel-${panel}`}>
      <header className="museum-dialog-header">
        <div><span className="museum-label">MoniVerse Museum</span><h2 id="museum-dialog-title">{headline}</h2></div>
        <button type="button" className="museum-icon" aria-label="Close panel" onClick={onClose}><X size={21}/></button>
      </header>
      {children}
    </section>}
  </dialog>;
}

function chooseQuality(){
  const saved=preference("quality");
  if(saved==="high")return "cinematic";
  if(["balanced","cinematic","performance"].includes(saved))return saved;
  if((navigator.deviceMemory??8)<=4||matchMedia("(pointer:coarse)").matches)return "performance";
  return (navigator.hardwareConcurrency??4)>8?"cinematic":"balanced";
}

// onCreated configures the renderer before any scene is painted. Reveal the
// entrance only after the first render tick has gone through the compositor.
function EntrancePaint({onPaint}){
  const scheduled=useRef(null);
  useFrame(()=>{
    if(scheduled.current===null)scheduled.current=requestAnimationFrame(onPaint);
  });
  useEffect(()=>()=>{cancelAnimationFrame(scheduled.current);scheduled.current=null;},[]);
  return null;
}

export default function Museum({onEntranceReady,warmAll=false}){
  const [expired,setExpired]=useState(false);
  useEffect(()=>{
    const session=localStorage.getItem("moniverseToken");
    const end=()=>setExpired(true);
    const check=()=>{if(localStorage.getItem("moniverseToken")!==session)end();};
    window.addEventListener("storage",check);
    window.addEventListener("pageshow",check);
    document.addEventListener("visibilitychange",check);
    window.addEventListener("museum-session-ended",end);
    return ()=>{
      window.removeEventListener("storage",check);
      window.removeEventListener("pageshow",check);
      document.removeEventListener("visibilitychange",check);
      window.removeEventListener("museum-session-ended",end);
    };
  },[]);
  return expired?<main className="museum"><p className="museum-location">Your session changed. <a className="museum-return" href="/memory-museum">Reopen the museum</a></p></main>:<Visit onEntranceReady={onEntranceReady} warmAll={warmAll}/>;
}

function viewport(root){
  const canvas=root.querySelector(".museum-world canvas")??root;
  return {width:canvas.clientWidth,height:canvas.clientHeight};
}

function WalkingGuide({tour,current,arrived,ready,onPause,onNext,onEnd,retry,motion}){
  const stop=tour.wallStops[tour.step];
  const [slow,setSlow]=useState(null);
  useEffect(()=>{
    if(!arrived||ready)return;
    const timer=setTimeout(()=>setSlow(stop),5000);
    return ()=>clearTimeout(timer);
  },[arrived,ready,stop]);
  const shown=arrived&&ready;
  const count=stop.before+(shown||stop.review?stop.prints.length:0);
  const last=tour.step===tour.stops.length-1;
  return <section className="museum-walk-guide" aria-label="Full walking tour">
    <div className="museum-walk-info" aria-live="polite" aria-atomic="true">
      <div><strong>{current.short}</strong><span>{count} of {tour.total} photos</span></div>
      {shown?<div className="museum-walk-prints">{stop.prints.map(p=><span key={p.id}>{p.title} <small>{p.subtitle}</small></span>)}</div>:
        <em>{!arrived?(tour.paused?"Walk paused":"Walking to the next view…"):"Loading this view…"}</em>}
    </div>
    <div className="museum-walk-controls">
      {motion&&(!last||!arrived)&&<button type="button" onClick={onPause}>{tour.paused?"Resume":"Pause"}</button>}
      {arrived&&!ready&&slow===stop?<button type="button" onClick={retry}>Retry</button>:
        <button type="button" onClick={onNext} disabled={!shown}>{last?"Finish":"Next"} <ArrowRight size={14}/></button>}
      <button type="button" onClick={onEnd}>End tour</button>
    </div>
  </section>;
}

function Visit({onEntranceReady,warmAll}){
  const [loaded,setLoaded]=useState(false),[unavailable,setUnavailable]=useState(()=>!supportsMuseumGraphics());
  const [entered,setEntered]=useState(false),[settled,setSettled]=useState(false);
  const [panel,setPanel]=useState(null),[piece,setPiece]=useState(null),[position,setPosition]=useState(start);
  const [command,setCommand]=useState(null),[target,setTarget]=useState(null),[tour,setTour]=useState(null);
  const [arrived,setArrived]=useState(false),[query,setQuery]=useState("");
  const onVisitor=setPosition;
  const [quality,setQuality]=useState(chooseQuality);
  const [motion,setMotion]=useState(()=>preference("motion")==="still"?false:!matchMedia("(prefers-reduced-motion:reduce)").matches);
  const [fullscreen,setFullscreen]=useState(false);
  const [audio,setAudio]=useState(false);
  const [finale,setFinale]=useState(false);
  const [finaleRun,setFinaleRun]=useState(0),[finaleSkip,setFinaleSkip]=useState(false),[finaleRevealed,setFinaleRevealed]=useState(false),[finaleSoft,setFinaleSoft]=useState(false),[finaleMuted,setFinaleMuted]=useState(false);
  const finaleBridge=useRef(null);
  const registerFinale=useCallback(api=>{finaleBridge.current=api;},[]);
  const revealFinale=useCallback(()=>setFinaleRevealed(true),[]);
  const [cameraView,setCameraView]=useState(()=>{
    const saved=preference("camera");
    return saved==="third"||saved==="front"?saved:"first";
  });
  const changeCamera=next=>{setCameraView(next);save("camera",next);};
  const [footsteps,setFootsteps]=useState(()=>preference("footsteps")!=="off");
  const feet=useRef(null);
  const startFootsteps=useCallback(()=>{
    feet.current??=createFootstepAudio();
    feet.current?.resume();
  },[]);
  const playFootstep=useCallback((foot,strength)=>{if(footsteps)feet.current?.play(foot,strength);},[footsteps]);
  useEffect(()=>()=>{feet.current?.close();feet.current=null;},[]);
  const root=useRef(null),resume=useRef(null),mobileInput=useRef({x:0,z:0}),wakeRef=useRef(null),sound=useRef(null);
  const tourPrint=tour?.wallStops?.[tour.step];
  const visitsPhoto=Boolean(tourPrint);
  const exhibits=useMuseumExhibits(position.roomId,settled,arrived?tour?.stops[tour.step+1]:target,!unavailable,true,tour,warmAll,loaded||unavailable);
  const tourPhotoReady=!visitsPhoto||tourPrint.prints.every(p=>Boolean(exhibits.textures[p.id]));
  const photoStops=useMemo(()=>photoItinerary(exhibits.records),[exhibits.records]);
  const isPaused=finale||Boolean(panel)||!settled||Boolean(tour?.frozen);
  const finaleMotion=motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
  function launchFinale(){
    finaleBridge.current?.capture(motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches);
    mobileInput.current={x:0,z:0};
    setFinaleSkip(false);setFinaleSoft(false);setFinaleRevealed(unavailable);setFinaleRun(0);setFinale(true);
  }
  function replayFinale(){finaleBridge.current?.resumeAudio(finaleMotion);setFinaleSkip(false);setFinaleRevealed(false);setFinaleRun(n=>n+1);}
  function skipFinale(){setFinaleSkip(true);if(unavailable)setFinaleRevealed(true); }
  const markPainted=useCallback(()=>setLoaded(true),[]);
  useEffect(()=>{if(loaded||unavailable)onEntranceReady?.();},[loaded,unavailable,onEntranceReady]);
  const onUnavailable=useCallback(()=>{
    setLoaded(true);setUnavailable(true);
    if(entered){
      setSettled(true);
      const r=BY_ID[target]??BY_ID.atrium;
      setPosition({...((r.id==="atrium")?ENTRY:centerOf(r)),yaw:0,roomId:r.id});
      if(target)setArrived(true);
    }
  },[entered,target]);
  const close=useCallback(()=>{setPanel(null);},[]);
  const showExhibit=useCallback(exhibit=>{setPiece(exhibit);setPanel("exhibit");},[]);
  const onArrive=useCallback(()=>{
    setArrived(true);
  },[]);
  const onInterrupt=useCallback(()=>{setCommand(null);setTour(null);setTarget(null);setArrived(false);},[]);
  function finishEntrance(){
    setSettled(true);
    if(resume.current){
      const {gallery,plan}=resume.current;
      resume.current=null;
      walkTo(gallery,plan);
    }
  }
  function launch(gallery=null,plan=null){
    if(entered)return;
    if(footsteps&&!unavailable)startFootsteps();
    setEntered(true);
    if(unavailable||!motion){
      setSettled(true);
      if(unavailable)setPosition({...ENTRY,yaw:0,roomId:"atrium"});
      if(gallery)walkTo(gallery,plan);
      return;
    }
    resume.current=gallery?{gallery,plan}:null;
  }
  const walkTo=useCallback((id,stop=null)=>{
    const r=BY_ID[id];if(!r)return;
    const print=stop?.wallStops?.[stop.step];
    const dest=print?print.stand:id==="atrium"?ENTRY:centerOf(r);
    setArrived(unavailable);
    setTarget(id);
    if(unavailable)setPosition({...dest,yaw:0,roomId:id});
    else setCommand({roomId:id,...dest,instant:stop?.automatic&&!motion,stamp:performance.now(),
      ...(print?{exact:true,targetYaw:print.yaw,targetPitch:print.pitch,viaEntry:stop.restart&&stop.step===0,
        wall:[id,print.prints[0].axis,print.prints[0].at].join("/")}:{})});
    setTour(stop);
    close();
  },[close,motion,unavailable]);
  function fullTour(){
    if(unavailable){setPanel("photos");return;}
    const all=exhibits.prints;
    if(!exhibits.records){exhibits.retry();return;}
    const plan=all.length?{...planWallTour(all,viewport(root.current)),restart:entered}:beginFullTour();
    if(entered)walkTo(plan.stops[0],plan);
    else launch(plan.stops[0],plan);
  }
  useEffect(()=>{
    if(!visitsPhoto||unavailable||finale)return;
    const canvas=root.current.querySelector(".museum-world canvas");
    if(!canvas)return;
    const observer=new ResizeObserver(()=>{
      const view=viewport(root.current);
      if(!view.width||!view.height||view.width===tour.view.width&&view.height===tour.view.height)return;
      const updated=resizeTour(tour,view,arrived&&tourPhotoReady);
      walkTo(updated.stops[0],{...updated,frozen:tour.frozen,restart:tour.restart&&tour.step===0&&!arrived});
    });
    observer.observe(canvas);
    return ()=>observer.disconnect();
  },[arrived,finale,tour,tourPhotoReady,unavailable,visitsPhoto,walkTo]);
  const goNext=useCallback(()=>{
    if(!tour)return;
    const next=nextTourStop(tour);
    if(!next){onInterrupt();return;}
    walkTo(next.stops[next.step],next);
  },[onInterrupt,tour,walkTo]);
  useEffect(()=>{
    if(!tour?.automatic||tour.paused||!motion||!arrived||!settled||!tourPhotoReady||panel||finale||tour.step===tour.stops.length-1)return;
    let timer;
    const wait=()=>{
      clearTimeout(timer);
      if(!document.hidden)timer=setTimeout(goNext,visitsPhoto?(tourPrint.prints.length===2?6200:4200):GALLERY_DWELL_MS);
    };
    wait();
    document.addEventListener("visibilitychange",wait);
    return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",wait);};
  },[arrived,finale,goNext,motion,panel,settled,tour,tourPhotoReady,visitsPhoto,tourPrint]);
  async function toggleFullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await root.current?.requestFullscreen?.();
    }catch{/* Browser may not grant fullscreen. */}
  }
  async function toggleAmbience(){
    if(sound.current){
      sound.current.stop();
      sound.current=null;setAudio(false);return;
    }
    const Audio=window.AudioContext??window.webkitAudioContext;
    if(!Audio)return;
    try{
      const context=new Audio(),mix=context.createGain();
      mix.gain.setValueAtTime(0,context.currentTime);
      mix.gain.linearRampToValueAtTime(.037,context.currentTime+1.7);
      mix.connect(context.destination);
      const voices=[110,164.81,220.38].map((frequency,i)=>{
        const voice=context.createOscillator(),depth=context.createGain();
        voice.frequency.value=frequency;voice.type="sine";depth.gain.value=.29/(i+1);
        voice.connect(depth);depth.connect(mix);voice.start();return voice;
      });
      const playback={pause(){void context.suspend().catch(()=>{});},resume(){void context.resume().catch(()=>{});},stop(){voices.forEach(v=>v.stop());void context.close().catch(()=>{});}};
      sound.current=playback;
      await context.resume();if(sound.current===playback)setAudio(true);
    }catch{
      sound.current?.stop();sound.current=null;setAudio(false);
    }
  }
  useEffect(()=>{if(finale)sound.current?.pause();else sound.current?.resume();},[finale]);
  useEffect(()=>{
    const sync=()=>setFullscreen(document.fullscreenElement===root.current);
    document.addEventListener("fullscreenchange",sync);
    return ()=>{document.removeEventListener("fullscreenchange",sync);sound.current?.stop();sound.current=null;};
  },[]);
  const current=BY_ID[position.roomId]??BY_ID.atrium;
  const route=target&&!arrived&&!unavailable&&(!visitsPhoto||panel==="map")?routeTo(position,command??{roomId:target}):[];
  const roomExhibits=exhibits.prints.filter(e=>e.roomId===current.id);
  const photoCount=exhibits.prints.length;
  const searchText=query.trim().toLowerCase();
  const found=ROOMS.filter(r=>!searchText||`${r.name} ${r.description}`.toLowerCase().includes(searchText));
  const title={map:"Find your way",tours:"Guided visits",collection:"The collection",settings:"Visitor settings",exhibit:"Exhibit notes",photos:"Full photo tour"}[panel];

  return <main ref={root} className="museum" data-museum-preview data-finale={finale} data-entered={entered} data-settled={settled}>
    <div className="museum-world" aria-label="Real-time 3D museum">
      {!unavailable&&<SceneBoundary onUnavailable={onUnavailable}>
        <Canvas shadows={quality==="cinematic"?"percentage":quality==="balanced"?"basic":false} frameloop="demand" camera={{position:[0,1.66,SPAWN.z],fov:56,near:.09,far:155}} dpr={1}
          gl={{antialias:false,alpha:false,powerPreference:"high-performance"}}
          onCreated={({gl})=>{gl.toneMapping=ACESFilmicToneMapping;gl.toneMappingExposure=1.02;gl.outputColorSpace=SRGBColorSpace;}}
          fallback={<span>This device cannot show the 3D view.</span>}>
          <EntrancePaint onPaint={markPainted}/>
          <MuseumArchitecture entered={entered} settled={settled} quality={quality} prints={exhibits.prints} visitorRoom={position.roomId} exhibitTextures={exhibits.textures}/>
          <MuseumNavigation entered={entered} settled={settled} paused={isPaused} finaleActive={finale} motion={motion} command={command} cameraView={cameraView} onFootstep={playFootstep}
            onExhibit={showExhibit} onInterrupt={onInterrupt} onEntered={finishEntrance} mobileInput={mobileInput} wakeRef={wakeRef} onPosition={onVisitor} onArrive={onArrive}/>
          <LiveMuseumFinale register={registerFinale} active={finale} run={finaleRun} skip={finaleSkip} motion={finaleMotion} soft={finaleSoft} muted={finaleMuted} onReveal={revealFinale} quality={quality} room={position.roomId}/>
        </Canvas>
      </SceneBoundary>}
    </div>
    <div className={`museum-vignette${entered?" museum-vignette-inside":""}`} aria-hidden="true"/>
    <header className="museum-header">
      <Link className="museum-return" to="/valentine-2027" state={{museumReturn:true}}><ArrowLeft size={16}/> <span>Rose Chapter</span></Link>
      <span className="museum-wordmark">MONIVERSE <i/> MUSEUM</span>
      <span className="museum-private"><i/> Private preview</span>
    </header>
    {!loaded&&!unavailable&&<Loading/>}
    {!entered&&<section className="museum-arrival">
      <span className="museum-label"><i/> THE PRIVATE COLLECTION</span>
      <h1 tabIndex={-1}>MoniVerse <em>Museum</em></h1>

      <button type="button" className="museum-primary" onClick={()=>launch()} disabled={!loaded&&!unavailable}>
        {unavailable?"Open the accessible guide":"Enter the museum"} <ArrowRight size={18}/>
      </button>
      {loaded&&!unavailable&&<button type="button" className="museum-resume museum-full-tour" onClick={fullTour} disabled={!exhibits.records&&!exhibits.failed}><Compass size={16}/> Start full walking tour</button>}
      {!loaded&&!unavailable&&<button type="button" className="museum-resume" onClick={()=>{onUnavailable();setEntered(true);setSettled(true);setPosition({...ENTRY,yaw:0,roomId:"atrium"});}}>Open the floor plan instead <ArrowRight size={14}/></button>}


    </section>}
    {entered&&!settled&&<button type="button" className="museum-skip" onClick={finishEntrance}>Skip entrance <ArrowRight size={15}/></button>}
    {exhibits.failed&&<button type="button" className="museum-skip" onClick={exhibits.retry}>Reload private exhibits</button>}
    {entered&&settled&&<>
      <div className="museum-toolbar" aria-label="Museum tools">
        <button type="button" onClick={()=>setPanel("map")} aria-label="Museum map"><Map size={17}/><span>Map</span></button>
        <button type="button" onClick={()=>setPanel("collection")} aria-label="Collection"><GalleryVerticalEnd size={17}/><span>Collection</span></button>
        <button type="button" onClick={()=>setPanel("tours")} aria-label="Guided visits"><Compass size={17}/><span>Tours</span></button>
        {!unavailable&&!visitsPhoto&&cameraView!=="first"&&
          <button type="button" aria-label={cameraView==="front"?"Return to rear view":"See Moni from the front"} title={cameraView==="front"?"Return to rear view":"See Moni from the front"} onClick={()=>changeCamera(cameraView==="front"?"third":"front")}><Camera size={17}/><span>{cameraView==="front"?"Rear view":"Face view"}</span></button>}
        <button type="button" onClick={()=>setPanel("settings")} aria-label="Visitor settings"><Settings size={17}/></button>
        <button type="button" onClick={toggleFullscreen} aria-label={fullscreen?"Exit fullscreen":"Fullscreen"}>{fullscreen?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>
      </div>
      {!visitsPhoto&&<button type="button" className="museum-finale-launch" aria-label="End museum visit" onClick={launchFinale}><Sparkles size={17}/> End</button>}
      {visitsPhoto?<WalkingGuide tour={tour} current={current} arrived={arrived} ready={tourPhotoReady} motion={motion}
        retry={exhibits.retryPrints} onNext={goNext} onEnd={onInterrupt}
        onPause={()=>setTour(t=>({...t,paused:!t.paused,frozen:!t.paused&&!arrived}))}/>:
      <section className="museum-location" aria-live="polite">
        <span className="museum-label">{current.id==="arrival"?"ARRIVAL":`GALLERY ${String(ROOMS.indexOf(current)+1).padStart(2,"0")} / 10`}</span>
        <h1>{current.name}</h1>
        {tour&&<p className="museum-tour-progress">{tour.title} · Stop {tour.step+1} of {tour.stops.length}{tour.paused?" · Paused":""}</p>}
        {target&&!arrived?<button className="museum-plain-action" type="button" onClick={onInterrupt}><Footprints size={13}/> Walking to {BY_ID[target].short} · Stop</button>:
          tour&&arrived?<div className="museum-tour-actions">
            {tour.automatic&&motion&&tour.step<tour.stops.length-1&&<button type="button" className="museum-plain-action" onClick={()=>setTour(t=>({...t,paused:!t.paused}))}>{tour.paused?"Resume":"Pause tour"}</button>}
            <button type="button" className="museum-plain-action" onClick={goNext}>{tour.step<tour.stops.length-1?"Next stop":"Finish tour"} <ArrowRight size={15}/></button>
            <button type="button" className="museum-plain-action" onClick={onInterrupt}>End tour</button>
          </div>:
          <p>{unavailable?current.description:"Look around, then approach a frame."}</p>}
      </section>}
      {unavailable?<section className="museum-flat-fallback"><p>3D is unavailable on this device. Explore the same galleries through the floor plan and collection.</p><MuseumMap prints={exhibits.prints} position={position} target={target} onChoose={walkTo} fallback/></section>:!visitsPhoto&&
      <>
        <button type="button" className="museum-minimap" aria-label="Open live museum map" onClick={()=>setPanel("map")}>
          <span>FLOOR 01 <Compass size={13}/></span><MapDrawing position={position} route={route} target={target} compact/>
        </button>
        <Thumbstick onInput={value=>{mobileInput.current=value;wakeRef.current?.();}} active={!panel&&!finale}/>
        <div className="museum-control-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> to walk <i/> Drag to look <i/> Click the floor to move</div>
        <div className="museum-touch-hint">Drag to look · Tap the floor to walk</div>
      </>}
    </>}
    <Modal panel={panel} headline={title} onClose={close}>
      {panel==="map"&&<MuseumMap prints={exhibits.prints} position={position} route={route} target={target} onChoose={walkTo} fallback={unavailable}/>}
      {panel==="collection"&&<><label className="museum-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search galleries" aria-label="Search galleries"/></label>
        {roomExhibits.length>0&&!searchText&&<section className="museum-nearby"><h3>In this room</h3>{roomExhibits.map(e=><button key={e.id} type="button" onClick={()=>showExhibit(e)}>{e.title} <ArrowRight size={15}/></button>)}</section>}
        <div className="museum-catalogue" aria-label="Gallery directory">{found.map(r=><button type="button" key={r.id} onClick={()=>walkTo(r.id)}><span>{r.short}</span><p>{r.description}</p></button>)}
        {!found.length&&<p>No galleries matched that search.</p>}</div></>}
      {panel==="tours"&&<div className="museum-tour-list"><button type="button" onClick={()=>setPanel("photos")}><GalleryVerticalEnd size={22}/><div><strong>Photo slideshow</strong><p>See every photo without walking the galleries.</p></div><span>{photoStops.length||"All"} photos <ArrowRight size={16}/></span></button><button type="button" onClick={fullTour}><Compass size={22}/><div><strong>Start full walking tour</strong><p>Visit all ten galleries, viewing neighboring works together.</p></div><span>{photoCount||"All"} photos <ArrowRight size={16}/></span></button>{tours.map(t=><button type="button" key={t.title} onClick={()=>walkTo(t.rooms[0],{title:t.title,stops:t.rooms,step:0})}><Compass size={22}/><div><strong>{t.title}</strong><p>{t.intro}</p></div><span>{t.rooms.length} stops <ArrowRight size={16}/></span></button>)}</div>}
      {panel==="settings"&&<div className="museum-settings">
        {!unavailable&&<label><span><strong>Camera view</strong><small>Front view brings Moni’s face closer. Step away from walls if needed.</small></span>
          <select value={cameraView} onChange={e=>changeCamera(e.target.value)}>
            <option value="first">First person</option><option value="third">Third person · rear</option><option value="front">Third person · front</option>
          </select></label>}
        {!unavailable&&<label><span><strong>Footsteps</strong><small>Soft steps on the gallery floor when you walk.</small></span>
          <input type="checkbox" checked={footsteps} onChange={e=>{const next=e.target.checked;if(next)startFootsteps();setFootsteps(next);save("footsteps",next?"on":"off");}}/></label>}
        <label><span><strong>Entrance motion</strong><small>Skip the arrival camera move when off.</small></span><input type="checkbox" checked={motion} onChange={e=>{const v=e.target.checked;setMotion(v);save("motion",v?"motion":"still");}}/></label>
        <label><span><strong>Rendering quality</strong><small>Performance uses less GPU memory on phones.</small></span><select value={quality} onChange={e=>{setQuality(e.target.value);save("quality",e.target.value);}}><option value="balanced">Balanced</option><option value="cinematic">Cinematic</option><option value="performance">Performance</option></select></label>
        <label><span><strong>Soft ambience</strong><small>Optional, off by default.</small></span><button type="button" aria-pressed={audio} aria-label="Toggle soft ambience" onClick={toggleAmbience}><Volume2 size={17}/> {audio?"On":"Off"}</button></label></div>}
      {panel==="photos"&&<PhotoTour photos={photoStops} catalogueReady={Boolean(exhibits.records)} failed={exhibits.failed} onRetry={exhibits.retry} initialPlay={motion}/>}
      {panel==="exhibit"&&piece&&<ExhibitNote key={piece.id} piece={piece} record={exhibits.records?.[piece.frameId??piece.id]} curatorReady={Boolean(exhibits.records)} onSaved={exhibits.save}/>}
    </Modal>
    {finale&&<MuseumFinale onClose={()=>setFinale(false)} motion={finaleMotion} revealed={finaleRevealed||unavailable} onSkip={skipFinale} soft={finaleSoft} muted={finaleMuted} onSoft={()=>setFinaleSoft(true)} onMute={()=>setFinaleMuted(v=>!v)} onReplay={replayFinale} live={!unavailable}/>}
  </main>;
}
