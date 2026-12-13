import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const dialTicks = Array.from({ length: 48 }, (_, index) => ({
  angle: index * 7.5,
  start: index % 4 === 0 ? 106 : 110,
}));

function PortalDial() {
  return <svg viewBox="0 0 320 320" className="parallel-portal-dial" aria-hidden="true">
    <defs>
      <linearGradient id="alignmentGold" x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="#ae6e36" />
        <stop offset=".42" stopColor="#fff1c3" />
        <stop offset="1" stopColor="#ffd291" />
      </linearGradient>
    </defs>
    <g transform="translate(160 160)">
      <g className="parallel-dial-exterior" opacity=".85">
        <circle r="132" stroke="url(#alignmentGold)" strokeWidth=".75"/>
        <circle r="120" stroke="#e1a76c" strokeWidth=".65" strokeDasharray="2 5"/>
        {dialTicks.map(({angle,start})=><path key={angle} d={`M0 -${start}v-4`} transform={`rotate(${angle})`} stroke="#ddaa77" strokeWidth=".7"/>)}
        <circle cy="-132" r="2.6" fill="#ffe4a6" />
        <circle cy="132" r="2.6" fill="#ffe4a6" />
      </g>
      <g className="parallel-dial-interior">
        <circle r="94" stroke="#e8beffa9" strokeWidth=".9" strokeDasharray="33 13 4 31"/>
        <circle r="79" stroke="#d780ffb9" strokeWidth="1.1" strokeDasharray="16 32 2 20"/>
        <ellipse rx="139" ry="56" transform="rotate(-31)" stroke="url(#alignmentGold)" strokeWidth="1.1"/>
        <ellipse rx="133" ry="49" transform="rotate(-31)" stroke="#ffd7949c" strokeWidth=".65"/>
        <circle cx="99" cy="-73" r="3.4" fill="#fff4ce"/>
        <circle cx="-99" cy="73" r="2.1" fill="#e1beff"/>
      </g>
    </g>
  </svg>;
}

export default function ParallelAlignment({slug,onSkip}) {
  return <section className="parallel-alignment" aria-labelledby="parallel-alignment-title">
    <nav className="parallel-boot-nav" aria-label="Intro navigation">
      <Link to={`/year/${slug}/home`}><ArrowLeft aria-hidden="true"/> Return Core</Link>
      <span><Sparkles aria-hidden="true"/> MoniVerse</span>
      <button type="button" onClick={onSkip}>Skip intro <ArrowRight aria-hidden="true"/></button>
    </nav>
    <div className="parallel-portal-art" aria-hidden="true">
      <div className="parallel-portal-halo"/>
      <svg className="parallel-portal-streams" viewBox="0 0 1000 430" preserveAspectRatio="none">
        <path pathLength="1" d="M22 39C230 43 277 240 505 204" stroke="#ffba6d" />
        <path pathLength="1" d="M27 414C220 290 247 288 509 204" stroke="#8bf8ff" />
        <path pathLength="1" d="M975 292C743 144 680 252 509 204" stroke="#ca8bff" />
      </svg>
      <PortalDial/>
    </div>
    <div className="parallel-boot-copy">
      <p>Parallel Universe</p>
      <h1 id="parallel-alignment-title">Aligning the timelines…</h1>
      <div className="parallel-boot-rail" aria-hidden="true"><b/><i/><i/><i/></div>
      <p>Time &amp; Space Experiment Laboratory</p>
    </div>
  </section>;
}
