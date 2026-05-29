import { motion } from "framer-motion";

export default function CinematicLoader({ onComplete }) {
  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 1.6, ease: "easeInOut" }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#020104]"
    >
      {/* ──────────────────────────────────────────────
         Background Fracture Pulses
      ────────────────────────────────────────────── */}

      <motion.div
        animate={{
          scale: [1, 1.4, 1.8],
          opacity: [0.08, 0.18, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeOut",
        }}
        className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-600 blur-[140px]"
      />

      <motion.div
        animate={{
          scale: [1, 1.3, 1.7],
          opacity: [0.04, 0.12, 0],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeOut",
          delay: 1,
        }}
        className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500 blur-[180px]"
      />

      {/* ──────────────────────────────────────────────
         Reality Fracture Lines
      ────────────────────────────────────────────── */}

      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scaleY: 0,
          }}
          animate={{
            opacity: [0, 0.18, 0],
            scaleY: [0, 1, 1.4],
            x: [0, Math.random() * 40 - 20],
          }}
          transition={{
            duration: 2.5 + Math.random() * 2,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeOut",
          }}
          className="absolute left-1/2 top-1/2 h-[120vh] w-px bg-gradient-to-b from-transparent via-fuchsia-400 to-transparent"
          style={{
            rotate: `${i * 15}deg`,
          }}
        />
      ))}

      {/* ──────────────────────────────────────────────
         Floating Shards
      ────────────────────────────────────────────── */}

      {[...Array(24)].map((_, i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scale: 0,
          }}
          animate={{
            opacity: [0, 0.7, 0],
            y: [0, -120 - Math.random() * 200],
            x: [0, Math.random() * 200 - 100],
            rotate: [0, 180],
            scale: [0.2, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "easeOut",
          }}
          className="absolute left-1/2 top-1/2 h-[3px] w-[60px] rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent blur-[1px]"
        />
      ))}

      {/* ──────────────────────────────────────────────
         Scan Distortion Overlay
      ────────────────────────────────────────────── */}

      <motion.div
        animate={{
          opacity: [0.02, 0.05, 0.02],
          y: ["-10%", "10%"],
        }}
        transition={{
          duration: 0.18,
          repeat: Infinity,
          repeatType: "mirror",
        }}
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(255,255,255,0.03)_50%,transparent_100%)]"
      />

      {/* ──────────────────────────────────────────────
         Main Content
      ────────────────────────────────────────────── */}

      <div className="relative flex h-full flex-col items-center justify-center overflow-hidden px-6 text-center">

        {/* Top System Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0.7, 0.7, 0],
            letterSpacing: [
              "0.4em",
              "0.7em",
              "0.7em",
              "1em",
            ],
          }}
          transition={{
            duration: 6,
            times: [0, 0.2, 0.8, 1],
            ease: "easeInOut",
          }}
          className="mb-8 font-mono text-[9px] uppercase text-fuchsia-400/70"
        >
          MoniVerse • Time & Space Experiment Laboratory
        </motion.p>

        {/* Main Cinematic Text */}
        <motion.h1
          initial={{
            opacity: 0,
            scale: 0.9,
          }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0.92, 1, 1.02, 1.08],
            letterSpacing: [
              "0.18em",
              "0.32em",
              "0.32em",
              "0.55em",
            ],
            filter: [
              "blur(10px)",
              "blur(0px)",
              "blur(0px)",
              "blur(6px)",
            ],
          }}
          transition={{
            duration: 6,
            times: [0, 0.25, 0.75, 1],
            ease: "easeInOut",
          }}
          onAnimationComplete={onComplete}
          className="max-w-3xl font-serif text-xl font-light uppercase leading-relaxed text-white md:text-4xl"
        >
          Reality is splitting into parallel emotional timelines.
        </motion.h1>

        {/* Energy Line */}
        <motion.div
          initial={{
            width: 0,
            opacity: 0,
          }}
          animate={{
            width: ["0%", "40%", "40%", "100%"],
            opacity: [0, 0.8, 0.8, 0],
          }}
          transition={{
            duration: 6,
            times: [0, 0.3, 0.75, 1],
            ease: "easeInOut",
          }}
          className="mt-10 h-px bg-gradient-to-r from-transparent via-fuchsia-400 to-transparent"
        />

        {/* Bottom Status */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0.45, 0.45, 0],
          }}
          transition={{
            duration: 6,
            times: [0, 0.35, 0.8, 1],
            ease: "easeInOut",
          }}
          className="mt-8 font-mono text-[9px] uppercase tracking-[0.35em] text-zinc-500"
        >
          Initializing dimensional reconstruction engine
        </motion.p>
      </div>

      {/* ──────────────────────────────────────────────
         Cinematic Vignette
      ────────────────────────────────────────────── */}

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.7)_100%)]" />

      {/* ──────────────────────────────────────────────
         Corner Frame
      ────────────────────────────────────────────── */}

      {[
        "top-6 left-6 border-t border-l",
        "top-6 right-6 border-t border-r",
        "bottom-6 left-6 border-b border-l",
        "bottom-6 right-6 border-b border-r",
      ].map((cls, i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scale: 0.8,
          }}
          animate={{
            opacity: [0, 0.25, 0.25, 0],
            scale: [0.8, 1, 1, 1.08],
          }}
          transition={{
            duration: 6,
            times: [0, 0.2, 0.8, 1],
            ease: "easeInOut",
          }}
          className={`absolute h-10 w-10 ${cls} border-fuchsia-500/30`}
        />
      ))}
    </motion.div>
  );
}
