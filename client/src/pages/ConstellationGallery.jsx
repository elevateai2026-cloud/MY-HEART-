import { useEffect,useRef,useState } from "react";
import { Link,useNavigate,useParams } from "react-router-dom";
import { ArrowLeft,Image as ImageIcon,LogOut,Sparkle,X } from "lucide-react";
import { CelestialCompass } from "../components/CelestialCardDecoration";
import GlobalMusicPlayer5 from "../musicplayer/GlobalMusicPlayer5";
import first from "../assets/memories/first.jpg";
import almost from "../assets/memories/almost.jpg";
import valentine from "../assets/memories/valentine.jpg";
import holi from "../assets/memories/Holi.jpg";
import last from "../assets/memories/Last.jpg";
import shiv from "../assets/memories/SHIV.jpg";
import pink from "../assets/memories/PINK.jpg";
import awkward from "../assets/memories/Awkward.jpg";
import firstThumb from "../assets/memories/thumbs/first.webp";
import almostThumb from "../assets/memories/thumbs/almost.webp";
import valentineThumb from "../assets/memories/thumbs/valentine.webp";
import holiThumb from "../assets/memories/thumbs/Holi.webp";
import lastThumb from "../assets/memories/thumbs/Last.webp";
import shivThumb from "../assets/memories/thumbs/SHIV.webp";
import pinkThumb from "../assets/memories/thumbs/PINK.webp";
import awkwardThumb from "../assets/memories/thumbs/Awkward.webp";
import "./ConstellationGallery.css";

const moments=[
 {id:"first", title:"First Memory",subtitle:"Where it all began",x:50,y:18,side:"top",image:first,thumb:firstThumb},
 {id:"valentine",title:"First Valentine",subtitle:"two hearts entered orbit",x:69,y:27,side:"top",image:valentine,thumb:valentineThumb},
 {id:"holi",title:"First Holi",subtitle:"our stars learned color",x:77,y:48,side:"right",image:holi,thumb:holiThumb},
 {id:"almost",title:"Almost Breakup",subtitle:"but the stars stayed",x:69,y:71,side:"bottomRight",image:almost,thumb:almostThumb},
 {id:"last",title:"Last Offline Meet",subtitle:"the stars felt too close",x:50,y:81,side:"bottom",image:last,thumb:lastThumb},
 {id:"shivratri",title:"First Shivratri",subtitle:"our prayers reached the same sky",x:31,y:71,side:"bottomLeft",image:shiv,thumb:shivThumb},
 {id:"pink",title:"Pink Orbit",subtitle:"club lights, cosmic chemistry",x:23,y:48,side:"left",image:pink,thumb:pinkThumb},
 {id:"awkward",title:"Beautifully Awkward",subtitle:"we laughed through the chaos",x:31,y:27,side:"top",image:awkward,thumb:awkwardThumb},
];

function MemoryViewer({moment,onClose}){
 const ref=useRef(null);
 const [unavailable,setUnavailable]=useState(false);
 useEffect(()=>{
   const dialog=ref.current;
   const trigger=document.activeElement;
   dialog.showModal();
   return()=>{dialog.close();trigger?.focus?.({preventScroll:true});};
 },[]);
 return <dialog ref={ref} className="moni-memory-dialog" aria-labelledby="moni-memory-dialog-title"
   onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
   <article>
     <header><div><span>Constellation Gallery</span><h2 id="moni-memory-dialog-title">{moment.title}</h2></div>
       <button type="button" autoFocus onClick={onClose} aria-label="Close memory"><X aria-hidden="true"/></button>
     </header>
     {unavailable?<p role="status">This photo is temporarily unavailable.</p>:<img src={moment.image} alt={moment.title} onError={()=>setUnavailable(true)}/>}
     <p>{moment.subtitle}</p>
   </article>
 </dialog>;
}

export default function ConstellationGallery(){
 const {slug}=useParams();
 const navigate=useNavigate();
 const [selected,setSelected]=useState(null);
 const [failed,setFailed]=useState({});
 function logout(){
   localStorage.removeItem("moniverseToken");
   localStorage.removeItem("moniverseYearSlug");
   navigate("/",{replace:true});
 }
 return <main className="moni-gallery">
   <GlobalMusicPlayer5/>
   <header className="moni-gallery-nav">
     <Link to={`/year/${slug}/home`}><ArrowLeft aria-hidden="true"/>Return Core</Link>
     <h1><Sparkle aria-hidden="true"/>Constellation Gallery<Sparkle aria-hidden="true"/></h1>
     <button type="button" onClick={logout}><LogOut aria-hidden="true"/>Logout</button>
   </header>
   <section className="moni-gallery-chart" aria-label="Eight memories in the constellation">
     <svg className="moni-gallery-lines" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
       <ellipse cx="50" cy="48" rx="30" ry="38"/>
       <ellipse cx="50" cy="48" rx="33" ry="41"/>
       <ellipse cx="50" cy="48" rx="37" ry="44"/>
       {moments.map(({id,x,y})=><line key={id} x1="50" y1="48" x2={x} y2={y}/>)}
     </svg>
     <div className="moni-gallery-core">
       <CelestialCompass/>
       <span>My<br/>MoniVerse</span>
       <small aria-hidden="true">✦</small>
     </div>
     {moments.map((moment,index)=><button type="button" key={moment.id} onClick={()=>setSelected(moment)}
       className="moni-memory-node" data-side={moment.side} style={{"--node-x":`${moment.x}%`,"--node-y":`${moment.y}%`,"--node-delay":`${index*48}ms`}}>
       <span className="moni-memory-orb">
         {failed[moment.id]?<ImageIcon aria-hidden="true"/>:<img src={moment.thumb} alt="" decoding="async" width="300" height="300"
           onError={()=>setFailed(previous=>({...previous,[moment.id]:true}))}/>}
       </span>
       <span className="moni-memory-tag"><strong>{moment.title}</strong><small>{moment.subtitle}</small></span>
     </button>)}
   </section>
   {selected&&<MemoryViewer key={selected.id} moment={selected} onClose={()=>setSelected(null)}/>}
 </main>;
}
