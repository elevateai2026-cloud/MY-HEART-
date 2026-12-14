import { useEffect,useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import ParallelMotionCanvas from "./ParallelMotionCanvas";

const sequence=["Calibrating the observatory","Aligning the timelines","Opening the passage"];
export default function ParallelAlignment({slug,onSkip}) {
  const [step,setStep]=useState(0);
  useEffect(()=>{
    const first=window.setTimeout(()=>setStep(1),800);
    const second=window.setTimeout(()=>setStep(2),2450);
    return()=>{window.clearTimeout(first);window.clearTimeout(second);};
  },[]);
  return <section className="parallel-alignment" aria-labelledby="parallel-alignment-title">
    <nav className="parallel-boot-nav" aria-label="Intro navigation">
      <Link to={`/year/${slug}/home`}><ArrowLeft aria-hidden="true"/> Return Core</Link>
      <span><Sparkles aria-hidden="true"/> MoniVerse</span>
      <button type="button" onClick={onSkip}>Skip intro <ArrowRight aria-hidden="true"/></button>
    </nav>
    <div className="parallel-aurora-backdrop" aria-hidden="true"/>
    <div className="parallel-portal-art" aria-hidden="true">
      <ParallelMotionCanvas type="portal" className="parallel-portal-physical"/>
    </div>
    <div className="parallel-boot-copy">
      <p className="parallel-boot-stage"><span aria-hidden="true">0{step+1} / 03</span> Parallel Universe</p>
      <h1 id="parallel-alignment-title">{sequence[step]}<span aria-hidden="true">…</span></h1>
      <div className="parallel-boot-rail" aria-hidden="true"><b/><i/><i/><i/></div>
      <p>Time &amp; Space Experiment Laboratory</p>
    </div>
  </section>;
}
