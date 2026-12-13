import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Orbit, Sparkles } from "lucide-react";
import { memoryArchive } from "../data/memoryArchive";
import GlobalMusicPlayer2 from "../musicplayer/GlobalMusicPlayer2";
import "./ParallelUniverse.css";

const MultiverseCanvas = lazy(() => import("../components/MultiverseCanvas"));
const EventPortal = lazy(() => import("../components/EventPortal"));

const worlds = [
  { id: "canon", image: "moments.webp", color: "#ffc680" },
  { id: "utopian", image: "future-plans.webp", color: "#82e6e3" },
  { id: "dystopian", image: "quiz.webp", color: "#dc9afa" },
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

export default function ParallelUniverse() {
  const { slug } = useParams();
  const [selectedId, setSelectedId] = useState(null);
  const [useCanvas, setUseCanvas] = useState(false);
  const reducedMotion = useReducedMotion();
  const activeEvent = selectedId ? memoryArchive[selectedId] : null;
  return <MotionConfig reducedMotion="user">
    <main className="parallel-observatory">
      <GlobalMusicPlayer2 />
      <nav className="parallel-top" aria-label="World navigation">
        <Link to={`/year/${slug}/home`}><ArrowLeft size={15} aria-hidden="true" /> Return Core</Link>
        <span><Sparkles size={14} aria-hidden="true"/> MONIVERSE</span>
      </nav>
      <header className="parallel-intro">
        <p className="parallel-kicker">Time &amp; Space Experiment Laboratory</p>
        <h1>Parallel Universe</h1>
        <p className="parallel-subtitle">Three universes. Same memories. Different emotional outcomes.</p>
      </header>
      <section className="parallel-route" aria-label="Timeline observatory">
        <div className="parallel-protocol">
          <span className="parallel-lab"><span aria-hidden="true"/> Divergence Protocol</span>
          <button
            type="button"
            className="parallel-simulation"
            onClick={() => setUseCanvas(value => !value)}
            aria-describedby={reducedMotion ? "parallel-motion-note" : undefined}
            aria-pressed={useCanvas && !reducedMotion}
            disabled={Boolean(reducedMotion)}
          ><Orbit size={16} aria-hidden="true" />{useCanvas && !reducedMotion ? "Close 3D observatory" : "Open 3D observatory"}</button>
        </div>
        {reducedMotion && <p className="parallel-motion-note" id="parallel-motion-note">3D motion is off while Reduce Motion is enabled.</p>}
        {useCanvas && !reducedMotion && !activeEvent && <div className="parallel-canvas" aria-label="Interactive 3D observatory">
          <ObservatoryBoundary><Suspense fallback={<div className="parallel-canvas-loading" role="status">Aligning the observatory…</div>}>
            <MultiverseCanvas activeId={selectedId} onNodeSelect={setSelectedId} data={memoryArchive}/>
          </Suspense></ObservatoryBoundary>
        </div>}
        <div className="parallel-grid">
          {worlds.map(({id,image,color},index) => {
            const timeline = memoryArchive[id];
            return <button key={id} type="button" className="parallel-world" style={{"--parallel-tint":color,"--parallel-index":index}} onClick={() => setSelectedId(id)}>
              <span className="parallel-world-art" aria-hidden="true"><img src={`/moniverse/world-picker/${image}`} decoding="async" alt=""/></span>
              <span className="parallel-world-caption">
                <span className="parallel-world-id">TIMELINE 0{index + 1}</span>
                <strong>{timeline.title}</strong>
                <span className="parallel-world-desc">{timeline.subtitle}</span>
                <span className="parallel-open">Open archive <ArrowRight size={15} aria-hidden="true"/></span>
              </span>
            </button>;
          })}
        </div>
        <div className="parallel-status" aria-label="Laboratory status">
          <span>Multiverse Monitoring</span>
          <span>Timeline Stability · Fragmented State Detected</span>
          <span>{worlds.length} Parallel Universes</span>
        </div>
      </section>
      {activeEvent && <TimelineDialog key={activeEvent.id} timeline={activeEvent} onClose={() => setSelectedId(null)}/>}
    </main>
  </MotionConfig>;
}
