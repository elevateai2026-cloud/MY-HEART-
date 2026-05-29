import { motion } from "framer-motion";

export default function CinematicLoader({ onComplete }) {
  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 2, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030107]"
    >
      {/* Ambient glow behind text */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-700/10 blur-[100px]" />

      <div className="relative flex flex-col items-center gap-8 px-6 text-center">
        {/* Top micro-label */}
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.6em" }}
          animate={{ opacity: [0, 0.6, 0.6, 0], letterSpacing: ["0.6em", "0.8em", "0.8em", "0.9em"] }}
          transition={{ duration: 5.5, times: [0, 0.2, 0.8, 1], ease: "easeInOut" }}
          className="font-mono text-[9px] uppercase text-purple-400/60"
        >
          MoniVerse — Quantum Memory Observatory
        </motion.p>

        {/* Main tagline */}
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.15em" }}
          animate={{
            opacity: [0, 1, 1, 0],
            letterSpacing: ["0.15em", "0.38em", "0.38em", "0.48em"],
          }}
          transition={{ duration: 5.5, times: [0, 0.25, 0.78, 1], ease: "easeInOut" }}
          onAnimationComplete={onComplete}
          className="font-serif text-sm font-light uppercase tracking-[0.38em] text-zinc-200 md:text-base"
        >
          Every choice creates a universe.
        </motion.p>

        {/* Expanding line */}
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: [0, 0.5, 0.5, 0], width: ["0%", "45%", "45%", "100%"] }}
          transition={{ duration: 5.5, times: [0, 0.3, 0.75, 1], ease: "easeInOut" }}
          className="h-px bg-gradient-to-r from-transparent via-purple-400 to-transparent"
          style={{ minWidth: 0 }}
        />

        {/* Bottom subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.4, 0.4, 0] }}
          transition={{ duration: 5.5, times: [0, 0.35, 0.78, 1], ease: "easeInOut" }}
          className="font-mono text-[8px] uppercase tracking-[0.3em] text-zinc-500"
        >
          Parallel emotional timelines · 20 arc fragments · 3 universes
        </motion.p>
      </div>

      {/* Corner brackets — purely decorative */}
      {[
        "top-6 left-6 border-t border-l",
        "top-6 right-6 border-t border-r",
        "bottom-6 left-6 border-b border-l",
        "bottom-6 right-6 border-b border-r",
      ].map((cls, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: [0, 0.25, 0.25, 0], scale: [0.85, 1, 1, 1.05] }}
          transition={{ duration: 5.5, times: [0, 0.2, 0.8, 1], ease: "easeInOut" }}
          className={`pointer-events-none absolute h-8 w-8 ${cls} border-purple-500/30`}
        />
      ))}
    </motion.div>
  );
}