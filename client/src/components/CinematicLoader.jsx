import { motion } from "framer-motion";

const TIMES = [0, 0.2, 0.4, 0.5, 0.55, 0.6, 0.65, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
const DURATION = 5.5;

const GlitchLayer = ({ text, className = "", isCyan = false }) => {
  const xOffset = isCyan
    ? [0, 0, 0, 4, -6, 3, -5, 25, -30, 8, 0, 0, 0]
    : [0, 0, 0, -4, 6, -3, 5, -25, 30, -8, 0, 0, 0];

  const yOffset = isCyan
    ? [0, 0, 0, -1, 2, -3, 1, -8, 6, -2, 0, 0, 0]
    : [0, 0, 0, 1, -2, 3, -1, 8, -6, 2, 0, 0, 0];

  const clipPaths = isCyan
    ? [
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
        "inset(60% 0 20% 0)",
        "inset(30% 0 10% 0)",
        "inset(10% 0 70% 0)",
        "inset(40% 0 40% 0)",
        "inset(80% 0 10% 0)",
        "inset(5% 0 80% 0)",
        "inset(50% 0 30% 0)",
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
      ]
    : [
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
        "inset(20% 0 60% 0)",
        "inset(10% 0 30% 0)",
        "inset(70% 0 10% 0)",
        "inset(40% 0 40% 0)",
        "inset(10% 0 80% 0)",
        "inset(80% 0 5% 0)",
        "inset(30% 0 50% 0)",
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
        "inset(0 0 0 0)",
      ];

  return (
    <motion.span
      aria-hidden="true"
      animate={{
        x: xOffset,
        y: yOffset,
        opacity: [0, 0, 0, 0.8, 0, 1, 0, 1, 1, 0.9, 0, 0, 0],
        clipPath: clipPaths,
      }}
      transition={{
        duration: DURATION,
        times: TIMES,
        ease: "linear",
      }}
      style={{ mixBlendMode: "screen" }}
      className={`absolute left-0 top-0 z-20 pointer-events-none ${className}`}
    >
      {text}
    </motion.span>
  );
};

export default function CinematicLoader({ onComplete }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden origin-center bg-[#030107]"
      exit={{ opacity: 0 }}
      animate={{
        backgroundColor: [
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#030107",
          "#ffffff",
          "#000000",
        ],
        scaleY: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.005, 0.001],
        scaleX: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.001],
      }}
      transition={{
        duration: DURATION,
        times: TIMES,
        ease: "easeInOut",
      }}
      onAnimationComplete={() => {
        onComplete?.();
      }}
    >
      {/* Scanlines */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-50 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px]"
        animate={{
          opacity: [0, 0, 0, 0.15, 0.05, 0.2, 0.05, 0.4, 0.3, 0.1, 0, 0, 0],
        }}
        transition={{
          duration: DURATION,
          times: TIMES,
          ease: "linear",
        }}
      />

      {/* Main shaker */}
      <motion.div
        className="relative flex h-full w-full flex-col items-center justify-center"
        animate={{
          x: [0, 0, 0, -8, 8, -4, 4, -35, 35, -15, 0, 0, 0],
          y: [0, 0, 0, 4, -4, 8, -8, 25, -25, 10, 0, 0, 0],
          skewX: [0, 0, 0, 0, 4, -4, 0, 30, -30, 15, 0, 0, 0],
        }}
        transition={{
          duration: DURATION,
          times: TIMES,
          ease: "easeInOut",
        }}
      >
        {/* Glow */}
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px]"
          animate={{
            scale: [1, 1, 1, 1.2, 0.8, 1.5, 0.5, 3, 0.2, 2, 1, 0, 0],
            opacity: [0.1, 0.1, 0.1, 0.5, 0.1, 0.8, 0, 1, 1, 0.5, 0.1, 0, 0],
          }}
          transition={{
            duration: DURATION,
            times: TIMES,
            ease: "easeInOut",
          }}
          style={{
            background:
              "radial-gradient(circle, rgba(168,85,247,0.9) 0%, transparent 70%)",
          }}
        />

        <div className="relative flex flex-col items-center gap-8 px-6 text-center">
          {/* Top label */}
          <motion.div
            className="relative font-mono text-[9px] uppercase text-purple-400/60"
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0, 0],
            }}
            transition={{
              duration: DURATION,
              times: TIMES,
            }}
          >
            <span className="relative z-10 block">
              MoniVerse — Quantum Memory Observatory
            </span>

            <GlitchLayer
              text="MoniVerse — Quantum Memory Observatory"
              className="text-red-500/80"
            />

            <GlitchLayer
              text="MoniVerse — Quantum Memory Observatory"
              className="text-cyan-400/80"
              isCyan
            />
          </motion.div>

          {/* Main title */}
          <motion.div
            className="relative font-serif text-sm font-light uppercase text-zinc-200 md:text-base"
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
            }}
            transition={{
              duration: DURATION,
              times: TIMES,
            }}
          >
            <span className="relative z-10 block">
              Every choice creates a universe.
            </span>

            <GlitchLayer
              text="Every choice creates a universe."
              className="text-red-500"
            />

            <GlitchLayer
              text="Every choice creates a universe."
              className="text-cyan-400"
              isCyan
            />
          </motion.div>

          {/* Line */}
          <motion.div
            className="h-px bg-gradient-to-r from-transparent via-purple-400 to-transparent"
            initial={{ width: 0 }}
            animate={{
              width: [
                "0%",
                "45%",
                "45%",
                "50%",
                "30%",
                "60%",
                "20%",
                "100%",
                "0%",
                "80%",
                "45%",
                "45%",
                "0%",
              ],
            }}
            transition={{
              duration: DURATION,
              times: TIMES,
              ease: "easeInOut",
            }}
          />

          {/* Subtitle */}
          <motion.div
            className="relative font-mono text-[8px] uppercase tracking-[0.3em] text-zinc-500"
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0, 0],
            }}
            transition={{
              duration: DURATION,
              times: TIMES,
            }}
          >
            <span className="relative z-10 block">
              Parallel emotional timelines · 20 arc fragments · 3 universes
            </span>

            <GlitchLayer
              text="Parallel emotional timelines · 20 arc fragments · 3 universes"
              className="text-red-500/60"
            />

            <GlitchLayer
              text="Parallel emotional timelines · 20 arc fragments · 3 universes"
              className="text-cyan-400/60"
              isCyan
            />
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}