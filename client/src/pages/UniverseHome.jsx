import { useState } from "react";
import { useNavigate,useParams } from "react-router-dom";
import { LogOut,Pause,Play,Sparkle } from "lucide-react";
import { CelestialCompass } from "../components/CelestialCardDecoration";
import { useMoniAccess } from "../lib/moni-access";
import GlobalMusicPlayer1 from "../musicplayer/GlobalMusicPlayer1";
import "./UniverseWorlds.css";

const worlds=[
  {title:"Gallery",path:"gallery",phase:-111,palette:"#82baff"},
  {title:"Moments Planet",path:"moments",phase:-65,palette:"#ffbd75"},
  {title:"Parallel Universe",path:"parallel-universe",phase:-22,palette:"#b78eff"},
  {title:"Birthday Quest",path:"quiz",phase:31,palette:"#efaaff"},
  {title:"Future Orbit",path:"future-plans",phase:88,palette:"#80f1dc"},
  {title:"Memory Timeline",path:"timeline",phase:143,palette:"#ff9175"},
  {title:"Letter Vault",path:"letters",phase:191,palette:"#dda2f8"},
];
const stars=[[50,4],[76,14],[92,39],[88,70],[63,90],[37,92],[15,76],[8,49],[19,21]];

function Orbits(){
  return <svg className="moni-world-tracks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <ellipse cx="50" cy="48" rx="43" ry="44" className="moni-world-track-outer"/>
    <ellipse cx="50" cy="48" rx="41.5" ry="40.8" className="moni-world-track-mid"/>
    <ellipse cx="50" cy="48" rx="35.8" ry="35.4" className="moni-world-track-inner"/>
    <ellipse cx="50" cy="48" rx="28" ry="27" className="moni-world-track-inner"/>
    {stars.map(([x,y])=><g key={x}><circle cx={x} cy={y} r=".28"/><path d={`M${x-1} ${y}h2m-1 -1.2v2.4`}/></g>)}
  </svg>;
}
export default function UniverseHome(){
  const {slug}=useParams();
  const access=useMoniAccess();
  const navigate=useNavigate();
  const [paused,setPaused]=useState(false);
  const available=worlds.filter(({path})=>access.role==="admin"||access.worlds.includes(path));
  const reduced=available.length!==worlds.length;
  function logout(){
    localStorage.removeItem("moniverseToken");
    localStorage.removeItem("moniverseYearSlug");
    navigate("/",{replace:true});
  }
  return <main className="moni-world-picker">
    <GlobalMusicPlayer1/>
    <header className="moni-world-nav">
      <span className="moni-world-brand"><Sparkle aria-hidden="true"/>MoniVerse Navigation</span>
      <div className="moni-world-controls">
        {access.role==="admin"&&access.rolesEnabled&&<button type="button" onClick={()=>navigate(`/year/${slug}/users`)}><Sparkle aria-hidden="true"/>Users</button>}
        <button type="button" onClick={logout}><LogOut aria-hidden="true"/>Logout</button>
      </div>
    </header>
    <section className="moni-world-stage" aria-label="MoniVerse worlds" data-paused={paused}>
      <Orbits/>
      <div className="moni-world-medallion">
        <CelestialCompass/>
        <h1>Choose<br/>a world</h1>
        <p>{available.length?"Select a planet to enter":"No worlds enabled"}</p>
        <span className="moni-world-medallion-flourish" aria-hidden="true">✧</span>
      </div>
      {available.map((world,index)=>{
        const phase=reduced?-90+360*index/available.length:world.phase;
        return <div className="moni-world-position" key={world.path} style={{"--world-phase":`${phase}deg`,"--world-color":world.palette}}>
          <button className={`moni-world-link moni-world-${world.path}`} type="button" onClick={()=>navigate(`/year/${slug}/${world.path}`)}>
            <span className="moni-world-image" aria-hidden="true"/>
            <span className="moni-world-label">{world.title}</span>
          </button>
        </div>;
      })}
    </section>
    {available.length>0&&<button type="button" className="moni-world-pause" onClick={()=>setPaused(state=>!state)}>{paused?<Play aria-hidden="true"/>:<Pause aria-hidden="true"/>}{paused?"Resume orbit":"Pause orbit"}</button>}
  </main>;
}
