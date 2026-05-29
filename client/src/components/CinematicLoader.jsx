import { motion, useAnimation, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────
   PHASE TIMELINE  (seconds)
   0.0 – 1.2   Cold boot / cosmic silence
   1.2 – 2.6   Signal sync + subtle glitch onset
   2.6 – 3.8   False recovery → destabilize
   3.8 – 5.0   System overload / temporal collapse
   5.0 – 6.2   White-hot singularity
   6.2 – 7.0   CRT implosion → void
   Total ≈ 7 s
───────────────────────────────────────────── */

const D = 7; // total duration

// Shared timeline percentages matching the 8-phase arc
const T = [0, 0.07, 0.17, 0.25, 0.37, 0.48, 0.55, 0.62, 0.70, 0.78, 0.86, 0.93, 1];

/* ── SVG Displacement filter injected once ── */
const DisplacementFilters = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <filter id="turbulence-warp" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="linearRGB">
        <feTurbulence
          id="turbulence-node"
          type="fractalNoise"
          baseFrequency="0.015 0.08"
          numOctaves="4"
          seed="2"
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale="0"
          xChannelSelector="R"
          yChannelSelector="G"
          id="displacement-node"
          result="displaced"
        />
      </filter>
      <filter id="crt-blur" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="0.4" />
        <feColorMatrix type="saturate" values="1.8" />
      </filter>
      <filter id="bloom" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="channel-shift">
        <feColorMatrix
          type="matrix"
          values="1 0 0 0 0
                  0 1 0 0 0
                  0 0 1 0 0
                  0 0 0 1 0"
          result="normal"
        />
      </filter>
    </defs>
  </svg>
);

/* ── Procedural glitch bars ── */
const GlitchBars = ({ phase }) => {
  const bars = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      top: Math.random() * 100,
      height: 0.3 + Math.random() * 2.5,
      delay: Math.random() * 0.4,
      hue: Math.random() > 0.5 ? "cyan" : "red",
    }))
  ).current;

  if (phase < 2) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {bars.map((bar, i) => (
        <motion.div
          key={i}
          className="absolute left-0 right-0"
          style={{
            top: `${bar.top}%`,
            height: `${bar.height}%`,
            backgroundColor: bar.hue === "cyan" ? "rgba(0,255,255,0.07)" : "rgba(255,0,80,0.07)",
            mixBlendMode: "screen",
          }}
          animate={{
            opacity: phase >= 4 ? [0, 0.9, 0, 0.6, 0] : [0, 0.4, 0],
            x: phase >= 4 ? [0, -12, 20, -6, 0] : [0, -4, 0],
            scaleX: phase >= 5 ? [1, 1.4, 0.3, 1.2, 1] : [1, 1.05, 1],
          }}
          transition={{
            duration: phase >= 4 ? 0.18 : 0.35,
            delay: bar.delay + (phase >= 3 ? 0 : 0.2),
            repeat: phase >= 3 ? Infinity : 3,
            repeatType: "mirror",
          }}
        />
      ))}
    </div>
  );
};

/* ── Phosphor afterimage layer ── */
const PhosphorGhost = ({ phase, children }) => {
  if (phase < 3) return children;
  return (
    <div className="relative">
      {children}
      {/* ghost echo */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          filter: "blur(2px)",
          opacity: phase >= 4 ? 0.25 : 0.1,
          transform: `translate(${phase >= 5 ? "-3px, 2px" : "-1px, 0px"})`,
          color: "rgba(0,255,200,0.5)",
          mixBlendMode: "screen",
        }}
        aria-hidden
      >
        {children}
      </div>
    </div>
  );
};

/* ── Single chromatic aberration text layer ── */
const GlitchLayer = ({ text, className, offsetX, offsetY, clipPath }) => (
  <motion.span
    aria-hidden="true"
    animate={{ x: offsetX, y: offsetY, clipPath }}
    transition={{ duration: D, times: T, ease: "linear" }}
    style={{ mixBlendMode: "screen" }}
    className={`absolute inset-0 z-20 pointer-events-none ${className}`}
  >
    {text}
  </motion.span>
);

/* ── Unstable glitch text ── */
const GlitchText = ({ text, className, phase }) => {
  const redX  = [0,0,0,  3,-5, 2,-4, 22,-28, 7, 0,0,0];
  const cyanX = [0,0,0, -3, 5,-2, 4,-22, 28,-7, 0,0,0];
  const redY  = [0,0,0,  1,-2, 3,-1,  -7,  5,-2, 0,0,0];
  const cyanY = [0,0,0, -1, 2,-3, 1,   7, -5, 2, 0,0,0];

  const redClip = [
    "inset(0 0 0 0)","inset(0 0 0 0)","inset(0 0 0 0)",
    "inset(60% 0 20% 0)","inset(30% 0 10% 0)","inset(10% 0 70% 0)",
    "inset(40% 0 40% 0)","inset(80% 0 10% 0)","inset(5% 0 80% 0)",
    "inset(50% 0 30% 0)","inset(0 0 0 0)","inset(0 0 0 0)","inset(0 0 0 0)",
  ];
  const cyanClip = [
    "inset(0 0 0 0)","inset(0 0 0 0)","inset(0 0 0 0)",
    "inset(20% 0 60% 0)","inset(10% 0 30% 0)","inset(70% 0 10% 0)",
    "inset(40% 0 40% 0)","inset(10% 0 80% 0)","inset(80% 0 5% 0)",
    "inset(30% 0 50% 0)","inset(0 0 0 0)","inset(0 0 0 0)","inset(0 0 0 0)",
  ];

  return (
    <span className="relative inline-block">
      <span className="relative z-10">{text}</span>
      {phase >= 2 && (
        <>
          <GlitchLayer
            text={text}
            className={`text-red-500 ${phase >= 4 ? "opacity-90" : "opacity-70"}`}
            offsetX={redX}
            offsetY={redY}
            clipPath={redClip}
          />
          <GlitchLayer
            text={text}
            className={`text-cyan-400 ${phase >= 4 ? "opacity-90" : "opacity-70"}`}
            offsetX={cyanX}
            offsetY={cyanY}
            clipPath={cyanClip}
          />
        </>
      )}
    </span>
  );
};

/* ── Warped scanlines with breathing ── */
const Scanlines = ({ phase }) => (
  <motion.div
    className="pointer-events-none absolute inset-0 z-40"
    style={{
      backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.55) 2px, rgba(0,0,0,0.55) 4px)",
    }}
    animate={{
      opacity: [0,0,0, 0.12,0.05,0.22,0.06,0.45,0.35,0.12, 0.6,0,0],
      backgroundSize: phase >= 5 ? ["100% 4px","100% 3px","100% 6px","100% 4px"] : ["100% 4px"],
    }}
    transition={{ duration: D, times: T, ease: "linear" }}
  />
);

/* ── Vignette that breathes and constricts ── */
const Vignette = ({ phase }) => (
  <motion.div
    className="pointer-events-none absolute inset-0 z-35"
    style={{
      background: "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.85) 100%)",
    }}
    animate={{
      opacity: phase >= 4 ? [0.6, 1, 0.7, 1, 0.9] : [0.3, 0.5, 0.4],
      scale: phase >= 5 ? [1, 1.06, 0.96, 1.04, 1] : [1],
    }}
    transition={{
      duration: phase >= 4 ? 0.4 : 1,
      repeat: Infinity,
      repeatType: "mirror",
    }}
  />
);

/* ── Temporal echo / recursive reflection ── */
const TemporalEcho = ({ phase, children }) => {
  if (phase < 4) return null;
  const echoes = [
    { offset: "-4px, -2px", opacity: 0.12, blur: 1, color: "rgba(255,0,80,0.5)" },
    { offset: "5px, 3px",   opacity: 0.09, blur: 2, color: "rgba(0,255,200,0.5)" },
    { offset: "-8px, 5px",  opacity: 0.06, blur: 4, color: "rgba(200,0,255,0.4)" },
  ];
  return (
    <div className="relative">
      {echoes.map((e, i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute inset-0"
          aria-hidden
          animate={{ opacity: [0, e.opacity, 0, e.opacity * 0.7, 0] }}
          transition={{ duration: 0.6, delay: i * 0.08, repeat: Infinity, repeatType: "reverse" }}
          style={{
            transform: `translate(${e.offset})`,
            filter: `blur(${e.blur}px)`,
            color: e.color,
            mixBlendMode: "screen",
          }}
        >
          {children}
        </motion.div>
      ))}
      {children}
    </div>
  );
};

/* ── Data stream / corrupted signal lines ── */
const DataStream = ({ phase }) => {
  const lines = useRef(
    Array.from({ length: 12 }, () => ({
      y: Math.random() * 100,
      speed: 0.3 + Math.random() * 0.8,
      chars: Array.from({ length: 24 }, () =>
        String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96))
      ).join(""),
    }))
  ).current;

  if (phase < 2) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden font-mono text-[7px] text-purple-300/20">
      {lines.map((line, i) => (
        <motion.div
          key={i}
          className="absolute whitespace-nowrap"
          style={{ top: `${line.y}%`, left: "-100%" }}
          animate={{ x: ["0%", "200%"] }}
          transition={{
            duration: line.speed * (phase >= 4 ? 0.4 : 1.2),
            delay: i * 0.15,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {line.chars}
        </motion.div>
      ))}
    </div>
  );
};

/* ── Bloom flash ── */
const BloomFlash = ({ phase }) => {
  if (phase < 5) return null;
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-50"
      animate={{
        opacity: [0, 0.9, 0, 0.6, 0, 1, 0],
        backgroundColor: ["#ffffff00","#ffffff","#ffffff00","#ffffffaa","#ffffff00","#ffffff","#ffffff00"],
      }}
      transition={{ duration: 1.2, times: [0,0.1,0.25,0.4,0.6,0.85,1] }}
    />
  );
};

/* ── Corner brackets with desync ── */
const CornerBrackets = ({ phase }) => {
  const corners = [
    "top-4 left-4 border-t border-l",
    "top-4 right-4 border-t border-r",
    "bottom-4 left-4 border-b border-l",
    "bottom-4 right-4 border-b border-r",
  ];
  return (
    <>
      {corners.map((cls, i) => (
        <motion.div
          key={i}
          className={`pointer-events-none absolute h-8 w-8 border-purple-500/25 ${cls}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{
            opacity: [0, 0.3, 0.3, phase >= 3 ? 0.7 : 0.3, 0.1, phase >= 4 ? 0.9 : 0.2, 0, 0],
            scale: [0.8, 1, 1, phase >= 3 ? 1.1 : 1, 0.95, phase >= 5 ? 1.3 : 1, 1, 0],
            x: phase >= 4 ? [0, i % 2 === 0 ? -3 : 3, 0] : [0],
            y: phase >= 4 ? [0, i < 2 ? -2 : 2, 0] : [0],
          }}
          transition={{
            duration: D,
            times: [0,0.1,0.3,0.5,0.65,0.75,0.88,1],
            delay: i * 0.04,
          }}
        />
      ))}
    </>
  );
};

/* ── Phase label indicator ── */
const PhaseReadout = ({ phase }) => {
  const labels = [
    "SYS_INIT",
    "COLD_BOOT",
    "SYNC...",
    "SYNC_OK",
    "ANOMALY_DETECTED",
    "TEMPORAL_DRIFT",
    "CRITICAL_FAILURE",
    "COLLAPSE",
  ];
  return (
    <motion.div
      className="pointer-events-none absolute bottom-6 right-6 z-50 font-mono text-[7px] uppercase text-purple-500/40"
      animate={{ opacity: [0, 0.5, 0.5, 0] }}
      transition={{ duration: D, times: [0, 0.1, 0.88, 1] }}
    >
      {labels[Math.min(phase, labels.length - 1)]}
      <motion.span
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.6, repeat: Infinity }}
      >
        _
      </motion.span>
    </motion.div>
  );
};

/* ── Progress bar that fractures ── */
const FracturedProgress = ({ phase, elapsed }) => {
  const pct = Math.min((elapsed / D) * 100, 100);
  return (
    <motion.div
      className="pointer-events-none absolute bottom-10 left-1/2 z-40 h-[1px] -translate-x-1/2"
      style={{ width: "200px" }}
      animate={{ opacity: [0, 0.4, 0.4, phase >= 4 ? 0.8 : 0.4, 0] }}
      transition={{ duration: D, times: [0, 0.12, 0.6, 0.78, 1] }}
    >
      <div className="relative h-full w-full bg-purple-900/40">
        <motion.div
          className="h-full bg-gradient-to-r from-purple-600 via-cyan-400 to-purple-600"
          style={{ width: `${pct}%` }}
          animate={phase >= 4 ? {
            scaleX: [1, 0.7, 1.3, 0.5, 1],
            x: [0, 5, -8, 3, 0],
          } : {}}
          transition={{ duration: 0.3, repeat: phase >= 4 ? Infinity : 0 }}
        />
      </div>
      {/* Tick marks */}
      {[25, 50, 75].map(p => (
        <div
          key={p}
          className="absolute top-0 h-full w-px bg-purple-600/30"
          style={{ left: `${p}%` }}
        />
      ))}
    </motion.div>
  );
};

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function CinematicLoader({ onComplete }) {
  const [phase, setPhase] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startTime = useRef(Date.now());

  // Advance phases on a timeline
  useEffect(() => {
    const phaseTimings = [0, 0.5, 1.2, 2.2, 3.0, 4.0, 5.0, 6.0];
    let rafId;
    const tick = () => {
      const t = (Date.now() - startTime.current) / 1000;
      setElapsed(t);
      const newPhase = phaseTimings.filter(pt => t >= pt).length - 1;
      setPhase(Math.min(newPhase, 7));
      if (t < D + 0.5) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Camera shake intensity by phase
  const shakeX = [0,0,0, -6,8,-4,4,-38,38,-18, 0,0,0];
  const shakeY = [0,0,0,  3,-3,6,-6, 28,-28, 12, 0,0,0];
  const shakeSkew = [0,0,0, 0, 3,-3,0, 28,-28,14, 0,0,0];

  // Bg color arc: deep void → purple surge → white singularity → black void
  const bgColors = [
    "#030107","#030107","#040109","#05010b","#07020e","#0b0214",
    "#1a0430","#6b21a8","#ffffff","#000000","#000000","#ffffff","#000000"
  ];

  return (
    <>
      <DisplacementFilters />

      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden origin-center"
        exit={{ opacity: 0, transition: { duration: 0.5 } }}
        animate={{
          backgroundColor: bgColors,
          scaleY: [1,1,1,1,1,1,1,1,1,1,1, 0.004, 0.001],
          scaleX: [1,1,1,1,1,1,1,1,1,1,1, 1, 0.001],
        }}
        transition={{ duration: D, times: T, ease: "easeInOut" }}
        onAnimationComplete={onComplete}
      >
        {/* ── Deep space atmosphere ── */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(88,28,135,0.15) 0%, rgba(3,1,7,0.95) 70%)",
          }}
          animate={{
            opacity: [0.5, 0.6, 0.8, 0.9, 1, 1, 1, 0.8, 0.5],
          }}
          transition={{ duration: D, times: [0,0.1,0.2,0.3,0.4,0.5,0.6,0.8,1] }}
        />

        {/* ── Data streams ── */}
        <DataStream phase={phase} />

        {/* ── Glitch bars ── */}
        <GlitchBars phase={phase} />

        {/* ── Scanlines ── */}
        <Scanlines phase={phase} />

        {/* ── Vignette ── */}
        <Vignette phase={phase} />

        {/* ── Bloom flash ── */}
        <BloomFlash phase={phase} />

        {/* ── Camera shake wrapper ── */}
        <motion.div
          className="relative flex h-full w-full flex-col items-center justify-center"
          animate={{
            x: shakeX,
            y: shakeY,
            skewX: shakeSkew,
            rotate: [0,0,0, 0.2,-0.2,0.1,-0.1, 1.5,-1.5, 0.8, 0,0,0],
          }}
          transition={{ duration: D, times: T, ease: "easeInOut" }}
        >
          {/* ── Ambient glow ── */}
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: 400,
              height: 400,
              background: "radial-gradient(circle, rgba(168,85,247,0.85) 0%, rgba(88,28,135,0.3) 40%, transparent 70%)",
              filter: "blur(80px)",
            }}
            animate={{
              scale: [0.3,0.6, 0.8, 1.1, 0.7, 1.6, 0.4, 3.5, 0.15, 2.5, 0.8, 0, 0],
              opacity: [0, 0.15,0.2, 0.55,0.1, 0.85, 0,   1,  1,   0.6, 0.1, 0, 0],
            }}
            transition={{ duration: D, times: T, ease: "easeOut" }}
          />

          {/* ── Secondary glow (cyan) ── */}
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: 300,
              height: 300,
              background: "radial-gradient(circle, rgba(34,211,238,0.5) 0%, transparent 70%)",
              filter: "blur(60px)",
            }}
            animate={{
              scale: [0,0, 0.5, 0.8, 1.2, 0.3, 2, 0.1, 1.8, 0, 0],
              opacity: [0,0, 0.1, 0.3, 0,   0.6, 0,  0.9,  0, 0, 0],
              x: [0,0, -20, 20,-15, 30,-40, 0, 0],
            }}
            transition={{ duration: D, times: [0,0.1,0.2,0.35,0.45,0.55,0.65,0.78,0.9,0.95,1], ease: "easeInOut" }}
          />

          {/* ── Content block ── */}
          <div className="relative flex flex-col items-center gap-8 px-6 text-center">

            {/* Top micro-label */}
            <motion.div
              className="relative font-mono text-[9px] uppercase tracking-[0.4em] text-purple-400/60"
              animate={{
                opacity:        [0, 0.7, 0.7, 0.7, 0.5, 0.9, 0.3, 0.8, 0.9, 0.8, 0.8, 0, 0],
                letterSpacing:  ["0.4em","0.6em","0.6em","0.5em","0.8em","0.5em","1em","0.3em","0.6em","0.7em","0.6em","0.5em","0.4em"],
                y:              [10,0,0, 1,-1,2,-2,5,-5,2, 0,0,0],
              }}
              transition={{ duration: D, times: T }}
            >
              <TemporalEcho phase={phase}>
                <GlitchText
                  text="MoniVerse — Quantum Memory Observatory"
                  phase={phase}
                />
              </TemporalEcho>
            </motion.div>

            {/* Main title */}
            <motion.div
              className="relative font-serif text-sm font-light uppercase text-zinc-100 md:text-base"
              animate={{
                opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
                letterSpacing: ["0.15em","0.38em","0.38em","0.35em","0.5em","0.3em","0.6em","0.2em","0.4em","0.38em","0.38em","0.38em","0.15em"],
                y: [20,0,0, 2,-2,4,-4,14,-14,6, 0,0,0],
                textShadow: [
                  "none",
                  "none",
                  "0 0 20px rgba(168,85,247,0.3)",
                  "0 0 30px rgba(168,85,247,0.5)",
                  "0 0 10px rgba(255,100,100,0.4)",
                  "0 0 50px rgba(168,85,247,0.8)",
                  "0 0 5px rgba(0,255,255,0.4)",
                  "0 0 80px rgba(255,255,255,0.9)",
                  "0 0 100px rgba(255,255,255,1)",
                  "0 0 40px rgba(168,85,247,0.6)",
                  "0 0 20px rgba(168,85,247,0.3)",
                  "none","none",
                ],
              }}
              transition={{ duration: D, times: T }}
            >
              <PhosphorGhost phase={phase}>
                <GlitchText
                  text="Every choice creates a Parallel universe."
                  phase={phase}
                />
              </PhosphorGhost>
            </motion.div>

            {/* Separator line */}
            <div className="relative h-px w-full overflow-visible">
              <motion.div
                className="absolute left-1/2 top-0 h-px -translate-x-1/2 bg-gradient-to-r from-transparent via-purple-400 to-transparent"
                animate={{
                  width: ["0%","45%","45%","50%","28%","65%","15%","100%","0%","85%","45%","45%","0%"],
                  opacity: [0,0.6,0.6,0.5,0.9,0.4,1,1,0.3,0.9,0.6,0.6,0],
                  boxShadow: [
                    "none","none",
                    "0 0 8px rgba(168,85,247,0.4)",
                    "0 0 15px rgba(168,85,247,0.6)",
                    "0 0 5px rgba(0,255,255,0.4)",
                    "0 0 25px rgba(168,85,247,0.8)",
                    "0 0 5px rgba(255,0,80,0.6)",
                    "0 0 60px rgba(255,255,255,1)",
                    "none","0 0 20px rgba(168,85,247,0.5)","none","none","none",
                  ],
                }}
                transition={{ duration: D, times: T, ease: "easeInOut" }}
              />
              {/* Floating particles along line */}
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-purple-400"
                  style={{ left: `${20 + i * 15}%` }}
                  animate={{
                    opacity: phase >= 2 ? [0, 0.8, 0] : [0],
                    scale: phase >= 2 ? [0, 1.5, 0] : [0],
                    y: phase >= 2 ? [0, -4, 4, 0] : [0],
                  }}
                  transition={{
                    duration: 0.8,
                    delay: i * 0.12 + (phase >= 3 ? 0 : 0.3),
                    repeat: phase >= 2 ? Infinity : 0,
                    repeatDelay: 0.5,
                  }}
                />
              ))}
            </div>

            {/* Subtitle */}
            <motion.div
              className="relative font-mono text-[8px] uppercase tracking-[0.3em] text-zinc-500"
              animate={{
                opacity: [0, 0.45,0.45,0.4,0.4,0.5,0.3,0.6,0.7,0.5,0.5, 0,0],
                letterSpacing: ["0.3em","0.3em","0.3em","0.28em","0.35em","0.25em","0.4em","0.2em","0.32em","0.3em","0.3em","0.3em","0.3em"],
                y: [5,0,0, 0.5,-0.5,1,-1, 4,-4, 1.5, 0,0,0],
              }}
              transition={{ duration: D, times: T }}
            >
              <GlitchText
                text="Parallel emotional timelines · 20 arc fragments · 3 universes"
                phase={phase}
              />
            </motion.div>

            {/* Phase 3+: corrupted status line */}
            {phase >= 2 && (
              <motion.div
                className="font-mono text-[6px] uppercase tracking-[0.5em] text-red-500/50"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: phase >= 5 ? [0, 0.8, 0, 0.9, 0] : [0, 0.4, 0],
                }}
                transition={{
                  duration: phase >= 5 ? 0.3 : 0.8,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                {phase >= 5
                  ? "REALITY_BUFFER_OVERFLOW · TEMPORAL_CHECKSUM_FAIL"
                  : "SIGNAL_SYNC · MEMORY_FRAGMENT_DETECTED"}
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* ── Corner brackets ── */}
        <CornerBrackets phase={phase} />

        {/* ── Phase readout ── */}
        <PhaseReadout phase={phase} />

        {/* ── Progress bar ── */}
        <FracturedProgress phase={phase} elapsed={elapsed} />

        {/* ── Horizontal screen tear lines ── */}
        {phase >= 4 && [15, 42, 67, 88].map((pct, i) => (
          <motion.div
            key={i}
            className="pointer-events-none absolute left-0 right-0 z-45"
            style={{ top: `${pct}%`, height: "1px" }}
            animate={{
              backgroundColor: ["transparent","rgba(0,255,255,0.4)","transparent","rgba(255,0,80,0.3)","transparent"],
              x: [0, -8, 12, -5, 0],
              opacity: [0, 0.8, 0, 0.6, 0],
            }}
            transition={{
              duration: 0.25,
              delay: i * 0.07,
              repeat: Infinity,
              repeatDelay: 0.15 + i * 0.1,
            }}
          />
        ))}
      </motion.div>
    </>
  );
}