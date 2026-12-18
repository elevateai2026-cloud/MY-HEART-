import {lazy,Suspense,useCallback,useEffect,useRef,useState} from "react";
import {Link,useLocation} from "react-router-dom";
import {Flower2} from "lucide-react";
import {loadMuseum} from "../lib/museum-preload";
import "./MuseumEntrance.css";

const Page=lazy(loadMuseum);
const beat=185;
const petals=Array.from({length:13},(_,i)=>({
  "--left":(6+i*19%89)+"%","--petal-size":(10+i%5*4)+"px",
  "--delay":-(i%7)*.26+"s","--sway":(60-i*13)+"px","--rotation":(i*63)+"deg",
}));

function RosePassage({leaving,count,onReveal}){
  return <div className="museum-rose-passage" data-leaving={leaving} role="status" onAnimationEnd={e=>{
    if(e.target===e.currentTarget&&leaving)onReveal();
  }}>
    <div className="museum-rose-scroll" aria-hidden="true"/>
    <div className="museum-rose-passage-bloom" aria-hidden="true"/>
    <div className="museum-rose-passage-petals" aria-hidden="true">{petals.map((s,i)=><i key={i} style={s}/>)}</div>
    <div className="museum-rose-passage-copy">
      <div className="museum-rose-seal"><Flower2 size={27} strokeWidth={1.2} aria-hidden="true"/></div>
      <span className="museum-rose-kicker" aria-hidden="true">A ROSE CHAPTER KEEPSAKE</span>
      <strong>The Moni Museum</strong>
      {count>0?<span className="museum-rose-count" key={count} aria-hidden="true">{count}</span>:<span className="museum-rose-count museum-rose-count-done" aria-hidden="true">✦</span>}
      <span className="museum-rose-opening">Opening the doors…</span>
    </div>
  </div>;
}

export default function MuseumEntrance(){
  const location=useLocation();
  const [fromRose]=useState(()=>location.state?.roseMuseum===true);
  const [reduced]=useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visible,setVisible]=useState(fromRose);
  const [count,setCount]=useState(reduced?0:3);
  const [ready,setReady]=useState(false);
  const content=useRef(null);
  const announceReady=useCallback(()=>setReady(true),[]);
  const reveal=useCallback(()=>setVisible(false),[]);
  const leaving=ready&&count===0;
  useEffect(()=>{window.scrollTo(0,0);},[]);
  useEffect(()=>{
    if(!fromRose||reduced)return;
    const ids=[1,2,3].map(i=>setTimeout(()=>setCount(3-i),i*beat));
    return ()=>ids.forEach(clearTimeout);
  },[fromRose,reduced]);
  useEffect(()=>{
    if(!visible)return;
    const onKey=e=>{if(e.key==="Escape")reveal();};
    window.addEventListener("keydown",onKey);
    const safety=setTimeout(reveal,7500);
    return ()=>{clearTimeout(safety);window.removeEventListener("keydown",onKey);};
  },[visible,reveal]);
  useEffect(()=>{
    if(!visible||!leaving)return;
    const fallback=setTimeout(reveal,reduced?115:320);
    return ()=>clearTimeout(fallback);
  },[leaving,reduced,reveal,visible]);
  useEffect(()=>{
    if(fromRose&&!visible&&ready)content.current?.querySelector("h1")?.focus({preventScroll:true});
  },[fromRose,ready,visible]);
  return <>
    <div ref={content} inert={visible}>
      <Suspense fallback={<main className="museum-route-wait" aria-busy="true">
        <span>Opening The Moni Museum…</span>
        <Link to="/valentine-2027" state={{museumReturn:true}}>Back to the Rose Garden</Link>
      </main>}>
        <Page onEntranceReady={announceReady} warmAll={fromRose}/>
      </Suspense>
    </div>
    {visible&&<RosePassage leaving={leaving} count={count} onReveal={reveal}/>}
  </>;
}
