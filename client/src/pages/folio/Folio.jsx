import {useEffect, useRef, useState} from "react";
import {Expand, Heart, Maximize2, Minimize2, Minus, Orbit, Plus, RotateCcw, Scan, Sparkles} from "lucide-react";
import {valentineApi} from "../../lib/api";
import {decode} from "./ink";
import {mount} from "./stage";
import "./folio.css";

function Tool({title,icon:Icon,onClick,disabled}){
  return <button type="button" title={title} aria-label={title} disabled={disabled} onClick={onClick}><Icon size={18} strokeWidth={1.6}/></button>;
}

export default function Folio({copy,heading}){
  const board=useRef(null),host=useRef(null),stage=useRef(null);
  const [retry,setRetry]=useState(0);
  const [state,update]=useState(null);
  const [expanded,expand]=useState(false);
  const [failed,fail]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    const {signal}=controller;
    valentineApi.folio(signal).then(bytes=>{
      if(signal.aborted)return;
      stage.current=mount(host.current,decode(bytes),copy.phrase,update);
      heading.current?.focus({preventScroll:true});
    }).catch(()=>{if(!signal.aborted)fail(true);});
    return ()=>{controller.abort();stage.current?.dispose();stage.current=null;};
  },[copy.phrase,heading,retry]);
  useEffect(()=>{
    const change=()=>expand(document.fullscreenElement===board.current);
    const escape=e=>{if(e.key==="Escape")expand(false);};
    document.addEventListener("fullscreenchange",change);
    document.addEventListener("keydown",escape);
    return ()=>{
      document.removeEventListener("fullscreenchange",change);
      document.removeEventListener("keydown",escape);
    };
  },[]);
  useEffect(()=>{
    if(!expanded)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    host.current.focus({preventScroll:true});
    return ()=>{document.body.style.overflow=previous;};
  },[expanded]);
  async function toggle(){
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    if(expanded){expand(false);return;}
    if(board.current.requestFullscreen){
      try{await board.current.requestFullscreen();return;}
      catch{/* Embedded and mobile browsers may only allow the expanded layout. */}
    }
    expand(true);
  }
  function command(id){
    stage.current?.action(id);
    host.current.focus({preventScroll:true});
  }
  const count=state?.count.toLocaleString("en-US");
  return <section className="foil-page" data-revealed={Boolean(state?.reveal)}>
    <header className="foil-dedication">
      <p className="rose-kicker">{copy.kicker}</p>
      <h1 tabIndex={-1} ref={heading}>{copy.title}</h1>
      <div className="rose-rule" aria-hidden="true"><span/></div>
      <p className="foil-note">{copy.note}</p>
    </header>
    <div ref={board} className={"foil-board"+(expanded?" foil-expanded":"")}>
      <div ref={host} className="foil-canvas" role="group" tabIndex={0}
        aria-label={copy.label+". Focus to zoom with the wheel or plus and minus. Use arrows to pan and zero to reset."}
        data-zoomed={!state?.intro && state?.zoom>1.01}/>
      {failed?<div className="foil-loading" role="alert">This page couldn’t open.
        <button onClick={()=>{fail(false);setRetry(n=>n+1);}}>Try again</button></div>:
        !state&&<div className="foil-loading" role="status">Opening…</div>}
      {state&&<div className="foil-caption" data-intro={state.intro}>
        <p className="foil-count"><strong>{count}</strong> <span>{state.count===1?"The first line.":copy.countLabel}</span></p>
        {state.intro?<button className="foil-skip" onClick={()=>command("skip")}>Skip intro</button>:
          <span className="foil-caption-note">{copy.instruction}</span>}
      </div>}
      <div className="foil-tools" role="group" aria-label="Artwork controls">
        <Tool title="Zoom out" icon={Minus} disabled={!state || state.zoom<=1} onClick={()=>command("out")}/>
        <output aria-label="Magnification" aria-live="off">{(state?.zoom??1).toFixed(1).replace(/\.0$/,"")}×</output>
        <Tool title="Zoom in" icon={Plus} disabled={!state||state.zoom>=state.limit-.001} onClick={()=>command("in")}/>
        <Tool title="Reset view" icon={Scan} onClick={()=>command("reset")}/>
        <i/>
        {!state?.reduced&&<Tool title="Replay formation" icon={RotateCcw} onClick={()=>command("replay")}/>}
        <Tool title="Love wave" icon={Sparkles} onClick={()=>command("wave")}/>
        {!state?.reduced&&<Tool title="Scatter and reconstruct" icon={Orbit} onClick={()=>command("scatter")}/>}
        <i/>
        <Tool title={expanded?"Exit fullscreen":"Fullscreen"} icon={expanded?Minimize2:document.fullscreenEnabled?Maximize2:Expand} onClick={toggle}/>
      </div>
    </div>
    <footer className="foil-end">
      <div className="foil-signature"><Heart size={15} strokeWidth={1.4}/><span>Dedicated to {copy.dedication}</span></div>
      <p>{copy.ending}</p><em>{copy.phrase}.</em>
    </footer>
  </section>;
}
