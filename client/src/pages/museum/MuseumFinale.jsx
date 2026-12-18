import {useEffect,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,Flower2,RotateCcw,Sparkles,X} from "lucide-react";
import {createFinaleScene,FINALE_DURATION,FINALE_LINES,FINALE_REVEAL} from "./museum-finale-scene.js";
import "./museum-finale.css";

export default function MuseumFinale({onClose,motion}){
  const dialog=useRef(null),canvas=useRef(null),skip=useRef(false),returnFocus=useRef(null),heading=useRef(null);
  const [revealed,setRevealed]=useState(!motion),[run,setRun]=useState(0);

  useEffect(()=>{
    const node=dialog.current,previous=document.activeElement;
    if(!node.open)node.showModal();
    returnFocus.current=previous;
    return ()=>{node.close();if(returnFocus.current?.isConnected)returnFocus.current.focus({preventScroll:true});};
  },[]);

  useEffect(()=>{
    const scene=createFinaleScene(canvas.current);
    if(!scene||!motion){
      if(scene)scene.render(FINALE_DURATION);
      let frame=requestAnimationFrame(()=>setRevealed(true));
      const redraw=()=>scene?.render(FINALE_DURATION);
      window.addEventListener("resize",redraw);
      return ()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",redraw);};
    }
    let id=null,start=null,announced=false,previous=-1;
    function tick(now){
      start??=now;
      const elapsed=skip.current?FINALE_DURATION:(now-start)/1000;
      // Cap visual work at ~40 fps while keeping elapsed time consistent.
      if(elapsed-previous>.024||elapsed>=FINALE_DURATION){scene.render(elapsed);previous=elapsed;}
      if(elapsed>=FINALE_REVEAL&&!announced){announced=true;setRevealed(true);}
      if(elapsed<FINALE_DURATION)id=requestAnimationFrame(tick);
    }
    id=requestAnimationFrame(tick);
    const redraw=()=>scene.render(Math.min(FINALE_DURATION,Math.max(0,previous)));
    window.addEventListener("resize",redraw);
    return ()=>{cancelAnimationFrame(id);window.removeEventListener("resize",redraw);};
  },[motion,run]);

  useEffect(()=>{
    if(revealed)heading.current?.focus({preventScroll:true});
  },[revealed]);

  return <dialog className="museum-finale" ref={dialog} onCancel={e=>{e.preventDefault();onClose();}} data-revealed={revealed} aria-label="The Moni Museum finale">
    <canvas ref={canvas} aria-hidden="true"/>
    <button className="museum-finale-close" type="button" onClick={onClose} aria-label="Close finale"><X size={20}/></button>
    {!revealed&&<div className="museum-finale-intro">
      <span><Sparkles size={15}/> THE LAST LIGHT</span>
      <button type="button" onClick={()=>{skip.current=true;setRevealed(true);}}>Skip to the message</button>
    </div>}
    {revealed&&<div className="museum-finale-message">
      <div className="museum-finale-medallion" aria-hidden="true"><Flower2 size={23} strokeWidth={1.1}/></div>
      <p aria-hidden="true">ONE LAST MEMORY</p>
      <h1 ref={heading} tabIndex={-1}>{FINALE_LINES.map((line,i)=><span key={line} className={i===2?"museum-finale-name":undefined}>{line}{i<2?" ":""}</span>)}</h1>
      <i aria-hidden="true"/>
      <div className="museum-finale-actions">
        {motion&&<button type="button" onClick={()=>{skip.current=false;setRevealed(false);setRun(n=>n+1);}}><RotateCcw size={15}/> Replay</button>}
        <Link to="/valentine-2027" state={{museumReturn:true}}><ArrowLeft size={15}/> Rose Chapter</Link>
      </div>
    </div>}
  </dialog>;
}
