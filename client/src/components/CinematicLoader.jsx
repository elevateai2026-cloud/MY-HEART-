import { motion } from "framer-motion";

// 13-point perfectly synchronized timeline map
const TIMES = [0, 0.2, 0.4, 0.5, 0.55, 0.6, 0.65, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
const DURATION = 5.5;

// Reusable component to handle the Red/Cyan RGB splitting effect
const GlitchLayer = ({ text, className, isCyan }) => {
  const xOffset = isCyan
    ? [0, 0, 0, 4, -6, 3, -5, 25, -30, 8, 0, 0, 0]
    : [0, 0, 0, -4, 6, -3, 5, -25, 30, -8, 0, 0, 0];
  const yOffset = isCyan
    ? [0, 0, 0, -1, 2, -3, 1, -8, 6, -2, 0, 0, 0]
    : [0, 0, 0, 1, -2, 3, -1, 8, -6, 2, 0, 0, 0];
  const clipPaths = isCyan
    ? [
        "inset(0 0 0 0)", "inset(0 0 0 0)", "inset(0 0 0 0)",
        "inset(60% 0 20% 0)", "inset(30% 0 10% 0)", "inset(10% 0 70% 0)",
        "inset(40% 0 40% 0)", "inset(80% 0 10% 0)", "inset(5% 0 80% 0)",
        "inset(50% 0 30% 0)", "inset(0 0 0 0)", "inset(0 0 0 0)", "inset(0 0 0 0)",
      ]
    : [
        "inset(0 0 0 0)", "inset(0 0 0 0)", "inset(0 0 0 0)",
        "inset(20% 0 60% 0)", "inset(10% 0 30% 0)", "inset(70% 0 10% 0)",
        "inset(40% 0 40% 0)", "inset(10% 0 80% 0)", "inset(80% 0 5% 0)",
        "inset(30% 0 50% 0)", "inset(0 0 0 0)", "inset(0 0 0 0)", "inset(0 0 0 0)",
      ];

  return (
    <motion.span
      animate={{
        x: xOffset,
        y: yOffset,
        opacity: [0, 0, 0, 0.8, 0, 1, 0, 1, 1, 0.9, 0, 0, 0],
        clipPath: clipPaths,
      }}
      transition={{ duration: DURATION, times: TIMES, ease: "linear" }}
      className={`absolute left-0 top-0 z-20 mix-blend-screen pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {text}
    </motion.span>
  );
};

export default function CinematicLoader({ onComplete }) {
  return (
    {/* 1. Root Wrapper: Handles the final CRT TV Turn-off collapse */}
    <motion.div
      exit={{ opacity: 0 }}
      onAnimationComplete={onComplete}
      animate={{
        backgroundColor: [
          "#030107", "#030107", "#030107", "#030107",
          "#030107", "#030107", "#030107", "#030107",
          "#030107", "#030107", "#030107",
          "#ffffff", // 0.95 phase: Blinding white line
          "#000000", // 1.0 phase: Vanishes into darkness
        ],
        scaleY: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.005, 0], // Squashes vertically
        scaleX: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],     // Shrinks horizontally to a dot
      }}
      transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden origin-center"
    >
      {/* Subtle CRT Scanline Overlay during glitch */}
      <motion.div
        animate={{ opacity: [0, 0, 0, 0.15, 0.05, 0.2, 0.05, 0.4, 0.3, 0.1, 0, 0, 0] }}
        transition={{ duration: DURATION, times: TIMES, ease: "linear" }}
        className="pointer-events-none absolute inset-0 z-50 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px]"
      />

      {/* 2. Inner Shaker: Handles the violent reality-breaking movement */}
      <motion.div
        animate={{
          x: [0, 0, 0, -8, 8, -4, 4, -35, 35, -15, 0, 0, 0],
          y: [0, 0, 0, 4, -4, 8, -8, 25, -25, 10, 0, 0, 0],
          skewX: [0, 0, 0, 0, 4, -4, 0, 30, -30, 15, 0, 0, 0],
          filter: [
            "brightness(1) contrast(1)", "brightness(1) contrast(1)", "brightness(1) contrast(1)",
            "brightness(1.2) contrast(1.1)", "brightness(1) contrast(1)", "brightness(1.5) contrast(1.2)",
            "brightness(1) contrast(1)", "brightness(2) contrast(1.5)", "brightness(0.8) contrast(1.5)",
            "brightness(1.5) contrast(1.2)", "brightness(1) contrast(1)", "brightness(0) contrast(0)", "brightness(0) contrast(0)",
          ]
        }}
        transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
        className="relative flex h-full w-full flex-col items-center justify-center"
      >
        {/* Ambient glow - Overloads and flashes during peak glitch */}
        <motion.div
          animate={{
            scale: [1, 1, 1, 1.2, 0.8, 1.5, 0.5, 3, 0.2, 2, 1, 0, 0],
            opacity: [0.1, 0.1, 0.1, 0.5, 0.1, 0.8, 0, 1, 1, 0.5, 0.1, 0, 0],
            backgroundColor: [
              "#7e22ce", "#7e22ce", "#7e22ce", "#ef4444", "#7e22ce", "#22d3ee",
              "#7e22ce", "#ffffff", "#ef4444", "#7e22ce", "#7e22ce", "#000000", "#000000"
            ]
          }}
          transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px]"
        />

        <div className="relative flex flex-col items-center gap-8 px-6 text-center">
          
          {/* Top micro-label */}
          <motion.div
            initial={{ opacity: 0, letterSpacing: "0.6em" }}
            animate={{ 
              opacity: [0, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0, 0], 
              letterSpacing: ["0.6em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em", "0.8em"] 
            }}
            transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
            className="relative font-mono text-[9px] uppercase text-purple-400/60"
          >
            <span className="relative z-10 block">MoniVerse — Quantum Memory Observatory</span>
            <GlitchLayer text="MoniVerse — Quantum Memory Observatory" className="text-red-500/80" />
            <GlitchLayer text="MoniVerse — Quantum Memory Observatory" className="text-cyan-400/80" isCyan />
          </motion.div>

          {/* Main tagline */}
          <motion.div
            initial={{ opacity: 0, letterSpacing: "0.15em" }}
            animate={{ 
              opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0], 
              letterSpacing: ["0.15em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em", "0.38em"] 
            }}
            transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
            className="relative font-serif text-sm font-light uppercase text-zinc-200 md:text-base"
          >
            <span className="relative z-10 block">Every choice creates a universe.</span>
            <GlitchLayer text="Every choice creates a universe." className="text-red-500" />
            <GlitchLayer text="Every choice creates a universe." className="text-cyan-400" isCyan />
          </motion.div>

          {/* Expanding & glitching line */}
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{
              opacity: [0, 0.5, 0.5, 1, 0.2, 1, 0, 1, 1, 1, 1, 0, 0],
              width: ["0%", "45%", "45%", "50%", "30%", "60%", "20%", "100%", "0%", "80%", "45%", "45%", "0%"],
              filter: [
                "hue-rotate(0deg)", "hue-rotate(0deg)", "hue-rotate(0deg)", "hue-rotate(90deg)", "hue-rotate(0deg)", "hue-rotate(180deg)",
                "hue-rotate(0deg)", "brightness(5) contrast(2)", "hue-rotate(-90deg)", "hue-rotate(0deg)", "brightness(1)", "brightness(1)", "brightness(0)"
              ]
            }}
            transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
            className="h-px bg-gradient-to-r from-transparent via-purple-400 to-transparent"
          />

          {/* Bottom subtitle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0, 0] }}
            transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
            className="relative font-mono text-[8px] uppercase tracking-[0.3em] text-zinc-500"
          >
            <span className="relative z-10 block">Parallel emotional timelines · 20 arc fragments · 3 universes</span>
            <GlitchLayer text="Parallel emotional timelines · 20 arc fragments · 3 universes" className="text-red-500/60" />
            <GlitchLayer text="Parallel emotional timelines · 20 arc fragments · 3 universes" className="text-cyan-400/60" isCyan />
          </motion.div>

        </div>

        {/* Corner brackets — glitching out of control */}
        {[
          "top-6 left-6 border-t border-l",
          "top-6 right-6 border-t border-r",
          "bottom-6 left-6 border-b border-l",
          "bottom-6 right-6 border-b border-r",
        ].map((cls, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{
              opacity: [0, 0.25, 0.25, 0.8, 0.1, 0.9, 0.2, 1, 1, 0.8, 0.25, 0, 0],
              scale:   [0.85, 1, 1, 1.1, 0.95, 1.15, 0.9, 1.3, 0.85, 1.1, 1, 1, 0],
              borderColor: [
                "rgba(168,85,247,0.3)", "rgba(168,85,247,0.3)", "rgba(168,85,247,0.3)",
                "rgba(239,68,68,0.8)", "rgba(168,85,247,0.3)", "rgba(34,211,238,0.8)",
                "rgba(168,85,247,0.3)", "rgba(255,255,255,1)", "rgba(239,68,68,1)",
                "rgba(168,85,247,0.3)", "rgba(168,85,247,0.3)", "rgba(0,0,0,0)", "rgba(0,0,0,0)"
              ]
            }}
            transition={{ duration: DURATION, times: TIMES, ease: "easeInOut" }}
            className={`pointer-events-none absolute h-8 w-8 ${cls}`}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
