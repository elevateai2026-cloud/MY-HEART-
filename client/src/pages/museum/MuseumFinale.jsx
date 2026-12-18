import {useEffect,useRef} from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,Flower2,RotateCcw,Sparkles,Volume2,VolumeX,X} from "lucide-react";
import {FINALE_LINES} from "./live-finale-effects.js";
import "./museum-finale.css";
export default function MuseumFinale({onClose,motion,revealed,onSkip,onReplay,live,soft,muted,onSoft,onMute}){
  const dialog=useRef(null),heading=useRef(null);
  useEffect(()=>{
    const node=dialog.current,previous=document.activeElement;
    node.showModal();
    return ()=>{node.close();if(previous?.isConnected)previous.focus({preventScroll:true});};
  },[]);
  useEffect(()=>{if(revealed)heading.current?.focus({preventScroll:true});},[revealed]);
  return <dialog className="museum-finale museum-live-finale" ref={dialog} onCancel={e=>{e.preventDefault();onClose();}} data-revealed={revealed} data-live={live} aria-label="The Moni Museum finale">
    <button className="museum-finale-close" type="button" onClick={onClose} aria-label="Close finale"><X size={20}/></button>
    <button className="museum-finale-mute" type="button" onClick={onMute} aria-label={muted?"Unmute finale":"Mute finale"} aria-pressed={muted}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button>
    {!revealed&&<div className="museum-finale-intro">
      <span><Sparkles size={15}/> THE LAST LIGHT</span>
      <button type="button" onClick={onSkip}>Skip to the message</button>
      {motion&&!soft&&<button type="button" onClick={onSoft}>Flash-free cinematic</button>}
    </div>}
    {revealed&&<div className="museum-finale-message">
      <div className="museum-finale-medallion" aria-hidden="true"><Flower2 size={23} strokeWidth={1.1}/></div>
      <p aria-hidden="true">ONE LAST MEMORY</p>
      <h1 ref={heading} tabIndex={-1}>{FINALE_LINES.map((line,i)=><span key={line} className={i===2?"museum-finale-name":undefined}>{line}{i<2?" ":""}</span>)}</h1>
      <i aria-hidden="true"/>
      <div className="museum-finale-actions">
        {live&&<button type="button" onClick={onReplay}><RotateCcw size={15}/> Replay</button>}
        <button type="button" onClick={onClose}><ArrowLeft size={15}/> Return to Museum</button>
        <Link to="/valentine-2027" state={{museumReturn:true}}><Flower2 size={15}/> Rose Chapter</Link>
      </div>
    </div>}
  </dialog>;
}
