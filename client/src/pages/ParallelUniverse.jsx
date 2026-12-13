import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { ArrowLeft, Orbit, RotateCcw, Sparkles } from "lucide-react";
import { memoryArchive } from "../data/memoryArchive";
import ParallelAlignment from "../components/ParallelAlignment";
import ParallelMotionCanvas from "../components/ParallelMotionCanvas";
import GlobalMusicPlayer2 from "../musicplayer/GlobalMusicPlayer2";
import "./ParallelUniverse.css";

const MultiverseCanvas = lazy(() => import("../components/MultiverseCanvas"));
const EventPortal = lazy(() => import("../components/EventPortal"));

const worlds = [
  { id: "canon", image: "canon-alpha.webp", color: "#ffc680" },
  { id: "utopian", image: "radiant-alpha.webp", color: "#82e6e3" },
  { id: "dystopian", image: "fractured-alpha.webp", color: "#dc9afa" },
];

class ObservatoryBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <div className="parallel-canvas-loading" role="status">The 3D view is unavailable. Use the timeline cards below.</div>
      : this.props.children;
  }
}

function TimelineDialog({ timeline, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const modal = dialog.current;
    const trigger = document.activeElement;
    modal.showModal();
    return () => {
      modal.close();
      trigger?.focus?.({ preventScroll: true });
    };
  }, []);
  return <dialog ref={dialog} className="parallel-dialog" aria-label={timeline.title}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <Suspense fallback={<div className="parallel-dialog-loading">
      <p role="status">Opening the timeline…</p>
      <button type="button" onClick={onClose}>Close timeline</button>
    </div>}>
      <EventPortal activeEvent={timeline} onClose={onClose} />
    </Suspense>
  </dialog>;
}


const alignmentKey = "moniverse-parallel-aligned";
const alignmentDuration=3650;
function initialAlignment(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return false;
  try{return !sessionStorage.getItem(alignmentKey);}catch{return true;}
}

export default function ParallelUniverse() {
  const {slug}=useParams();
  const [selectedId,setSelectedId]=useState(null);
  const [useCanvas,setUseCanvas]=useState(false);
  const [intro,setIntro]=useState(initialAlignment);
  const reducedMotion=useReducedMotion();
  const endRequested=useRef(false);
  const heading=useRef(null);
  const activeEvent=selectedId?memoryArchive[selectedId]:null;
  const showingIntro=intro&&!reducedMotion;

  const completeAlignment=useCallback((moveFocus=false)=>{
    try{sessionStorage.setItem(alignmentKey,"yes");}catch{/* Storage may be disabled. */}
    endRequested.current=moveFocus;
    setIntro(false);
  },[]);

  useEffect(()=>{
    if(!showingIntro)return;
    const timer=window.setTimeout(()=>completeAlignment(),alignmentDuration);
    return()=>window.clearTimeout(timer);
  },[showingIntro,completeAlignment]);

  useEffect(()=>{
    if(!showingIntro&&endRequested.current){
      heading.current?.focus({preventScroll:true});
      endRequested.current=false;
    }
  },[showingIntro]);

  useEffect(()=>{
    // Only warm these local assets after the authenticated world has opened.
    worlds.forEach(world=>{const image=new Image();image.src=`/moniverse/parallel/${world.image}`;});
  },[]);

  return <MotionConfig reducedMotion="user">
    <main className={`parallel-observatory${showingIntro?" parallel-in-alignment":""}`}>
      <GlobalMusicPlayer2/>
      {showingIntro?<ParallelAlignment slug={slug} onSkip={()=>completeAlignment(true)}/>:<>
        <nav className="parallel-top" aria-label="World navigation">
          <Link to={`/year/${slug}/home`}><ArrowLeft size={15} aria-hidden="true"/> Return Core</Link>
          <span><Sparkles size={14} aria-hidden="true"/> MoniVerse</span>
        </nav>
        <header className="parallel-intro">
          <p className="parallel-kicker">Time &amp; Space Experiment Laboratory</p>
          <h1 tabIndex={-1} ref={heading}>Parallel Universe</h1>
          <p className="parallel-subtitle">Three universes. Same memories. Different emotional outcomes.</p>
        </header>
        <section className="parallel-route" aria-label="Timeline observatory">
          <div className="parallel-field">
            <svg className="parallel-orbits" viewBox="0 0 1000 440" preserveAspectRatio="none" aria-hidden="true">
              <ellipse cx="500" cy="215" rx="478" ry="180" />
              <ellipse cx="500" cy="218" rx="462" ry="167" />
              <ellipse className="parallel-tracer" pathLength="1" cx="500" cy="215" rx="477" ry="179" />
              <path d="M492 35h16m-8-7v14m-8 353h16m-8-7v14" />
            </svg>
            <div className="parallel-grid">
              {worlds.map(({id,image,color},index)=>{
                const timeline=memoryArchive[id];
                return <button key={id} type="button" className={`parallel-world parallel-world-${id}`} style={{"--parallel-tint":color,"--parallel-index":index}} onClick={()=>setSelectedId(id)}>
                  <span className="parallel-world-art" aria-hidden="true">
                    <i/>
                    <img src={`/moniverse/parallel/${image}`} width="640" height="520" decoding="async" alt=""/>
                    {!reducedMotion&&<ParallelMotionCanvas type="galaxy" index={index} className="parallel-galaxy-dust"/>}
                  </span>
                  <span className="parallel-world-caption">
                    <strong>{timeline.title}</strong>
                    <span className="parallel-world-desc">{timeline.subtitle}</span>
                  </span>
                </button>;
              })}
            </div>
          </div>
          <div className="parallel-protocol">
            <button type="button" className="parallel-simulation parallel-replay" onClick={()=>{setIntro(true);setUseCanvas(false);}} disabled={Boolean(reducedMotion)}><RotateCcw size={15} aria-hidden="true"/>Replay intro</button>
            <span className="parallel-lab">Divergence Protocol</span>
            <button type="button" className="parallel-simulation" onClick={()=>setUseCanvas(value=>!value)} aria-describedby={reducedMotion?"parallel-motion-note":undefined} aria-pressed={useCanvas&&!reducedMotion} disabled={Boolean(reducedMotion)}>
              <Orbit size={16} aria-hidden="true"/>{useCanvas&&!reducedMotion?"Close 3D observatory":"Open 3D observatory"}
            </button>
          </div>
          {reducedMotion&&<p className="parallel-motion-note" id="parallel-motion-note">Intro and 3D motion are off while Reduce Motion is enabled.</p>}
          {useCanvas&&!reducedMotion&&!activeEvent&&<div className="parallel-canvas" aria-label="Interactive 3D observatory">
            <ObservatoryBoundary><Suspense fallback={<div className="parallel-canvas-loading" role="status">Aligning the observatory…</div>}>
              <MultiverseCanvas activeId={selectedId} onNodeSelect={setSelectedId} data={memoryArchive}/>
            </Suspense></ObservatoryBoundary>
          </div>}
        </section>
        {activeEvent&&<TimelineDialog key={activeEvent.id} timeline={activeEvent} onClose={()=>setSelectedId(null)}/>}
      </>}
    </main>
  </MotionConfig>;
}
