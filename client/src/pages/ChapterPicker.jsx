import {useEffect,useState} from "react";
import {warmValentine} from "../lib/valentine-preload";
import {valentineApi} from "../lib/api";
import { Link,useNavigate } from "react-router-dom";
import { ArrowRight,Sparkle } from "lucide-react";
import { defaultChapters, primaryChapter, useMoniAccess } from "../lib/moni-access";
import LoginSoundtrack from "../components/LoginSoundtrack";
import "./MoniverseChapters.css";

const coming=[
  {id:"rose",permission:"valentine-2027",title:"Valentine’s Day 2027",subtitle:"Rose"},
  {id:"museum",permission:"birthday-2027",title:"Moni’s Birthday 2027",subtitle:"The Memory Museum"},
];
export default function ChapterPicker(){
  const access=useMoniAccess();
  const navigate=useNavigate();
  const firstWorld=`/year/${encodeURIComponent(access.yearSlug)}/landing`;
  const visible=access.role==="admin"?defaultChapters:(access.chapters??defaultChapters);
  const [roseOpen,setRoseOpen]=useState(false);
  const checkRose=access.role!=="admin"&&visible.includes("valentine-2027");
  useEffect(()=>{
    if(!checkRose)return;
    const controller=new AbortController();
    const check=()=>valentineApi.status(controller.signal).then(v=>setRoseOpen(v.open)).catch(()=>{});
    check();
    const timer=setInterval(check,60000);
    return ()=>{clearInterval(timer);controller.abort();};
  },[checkRose]);
  useEffect(()=>{
    if(access.role==="admin"||roseOpen)warmValentine();
  },[access.role,roseOpen]);
  function logout(){
    localStorage.removeItem("moniverseToken");
    localStorage.removeItem("moniverseYearSlug");
    navigate("/",{replace:true});
  }
  return <main className="moni-chapters">
    <header className="moni-chapters-nav"><span className="moni-universal-brand"><Sparkle aria-hidden="true"/>MONIVERSE</span><div className="moni-chapters-actions"><LoginSoundtrack src="/music/chapter-romantic.mp3" location="chapter" className="moni-chapter-sound"/><button type="button" onClick={logout}>Sign out</button></div></header>
    <section className="moni-chapter-intro">
      <p className="moni-eyebrow">The moments we keep</p>
      <h1>Choose a chapter</h1>
      <p className="moni-chapter-subtitle">Every occasion has a universe of its own.</p>
    </section>
    <section className="moni-chapter-grid" aria-label="MoniVerse occasions">
      {visible.includes(primaryChapter)&&<article className="moni-chapter moni-space">
        <div className="moni-chapter-copy"><h2>Moni’s Birthday 2026</h2><span className="moni-available">● Available</span><Link to={firstWorld}>Open universe <ArrowRight aria-hidden="true"/></Link></div>
      </article>}
      {!visible.length&&<p role="status" className="moni-chapter-empty">No chapters have been shared with you yet.</p>}
      {coming.filter(chapter=>visible.includes(chapter.permission)).map(chapter=><article className={`moni-chapter moni-${chapter.id}`} key={chapter.id}>
        <div className="moni-chapter-copy"><h2>{chapter.title}</h2>{chapter.id==="rose"&&(access.role==="admin"||roseOpen)?<><span className="moni-available">{access.role==="admin"?"Owner preview":"● Available"}</span><Link to="/valentine-2027">{access.role==="admin"?"Preview chapter":"Open the Rose chapter"} <ArrowRight aria-hidden="true"/></Link></>:chapter.id==="museum"&&access.role==="admin"?<><span className="moni-available">Owner preview</span><Link to="/memory-museum">Enter the museum <ArrowRight aria-hidden="true"/></Link></>:<><span className="moni-upcoming">Coming soon</span><p>{chapter.subtitle}</p></>}</div>
      </article>)}
    </section>
  </main>;
}
