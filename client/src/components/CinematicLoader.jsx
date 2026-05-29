import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

/*
  CINEMATIC LOADER
  --------------------------------------------------------
  Designed as a PHASE-DRIVEN signal collapse system.

  Emotional structure:
  1. Vacuum Boot
  2. Signal Sync
  3. Temporal Drift
  4. Destabilization
  5. False Recovery
  6. Quantum Cascade
  7. White Singularity
  8. CRT Death

  GPU-oriented:
  - transform
  - opacity
  - filter
  - clip-path
  preferred heavily over layout mutation.

  Humanity built infinite loading screens.
  Most still look like a CSS conference demo.
*/

const DURATION = 11.5;

const PHASES = {
  BOOT: 0,
  SYNC: 1,
  DRIFT: 2,
  DESTABILIZE: 3,
  RECOVERY: 4,
  CASCADE: 5,
  SINGULARITY: 6,
  DEATH: 7,
};

const PHASE_TIMELINE = [
  { phase: PHASES.BOOT, start: 0, end: 0.12 },
  { phase: PHASES.SYNC, start: 0.12, end: 0.24 },
  { phase: PHASES.DRIFT, start: 0.24, end: 0.42 },
  { phase: PHASES.DESTABILIZE, start: 0.42, end: 0.58 },
  { phase: PHASES.RECOVERY, start: 0.58, end: 0.68 },
  { phase: PHASES.CASCADE, start: 0.68, end: 0.84 },
  { phase: PHASES.SINGULARITY, start: 0.84, end: 0.94 },
  { phase: PHASES.DEATH, start: 0.94, end: 1 },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function splitText(text) {
  return text.split("");
}

function usePhase(progress) {
  const [phase, setPhase] = useState(PHASES.BOOT);

  useEffect(() => {
    const unsub = progress.on("change", (v) => {
      const current =
        PHASE_TIMELINE.find((p) => v >= p.start && v <= p.end)?.phase ??
        PHASES.DEATH;

      setPhase(current);
    });

    return () => unsub();
  }, [progress]);

  return phase;
}

function generateShake(intensity = 10) {
  return {
    x: random(-intensity, intensity),
    y: random(-intensity, intensity),
    rotate: random(-intensity * 0.08, intensity * 0.08),
    skewX: random(-intensity * 0.4, intensity * 0.4),
  };
}

function useEntropyField(progress) {
  const entropy = useTransform(progress, [0, 1], [0, 100]);

  const shakeX = useMotionValue(0);
  const shakeY = useMotionValue(0);
  const rotate = useMotionValue(0);
  const skewX = useMotionValue(0);

  const smoothX = useSpring(shakeX, { damping: 18, stiffness: 160 });
  const smoothY = useSpring(shakeY, { damping: 18, stiffness: 160 });
  const smoothRotate = useSpring(rotate, {
    damping: 16,
    stiffness: 140,
  });
  const smoothSkew = useSpring(skewX, {
    damping: 18,
    stiffness: 150,
  });

  useEffect(() => {
    let raf;

    const loop = () => {
      const e = entropy.get();

      let intensity = 0;

      if (e > 20) intensity = 1;
      if (e > 40) intensity = 4;
      if (e > 55) intensity = 8;
      if (e > 68) intensity = 18;
      if (e > 80) intensity = 34;

      const next = generateShake(intensity);

      shakeX.set(next.x);
      shakeY.set(next.y);
      rotate.set(next.rotate);
      skewX.set(next.skewX);

      raf = setTimeout(loop, random(40, 120));
    };

    loop();

    return () => clearTimeout(raf);
  }, []);

  return {
    x: smoothX,
    y: smoothY,
    rotate: smoothRotate,
    skewX: smoothSkew,
  };
}

function Glyph({ char, i, phase }) {
  const delay = i * 0.018;

  const shouldDisappear =
    phase >= PHASES.CASCADE &&
    Math.random() > 0.92 &&
    char !== " ";

  const y =
    phase >= PHASES.DESTABILIZE ? random(-2.5, 2.5) : random(-0.3, 0.3);

  const x =
    phase >= PHASES.CASCADE ? random(-5, 5) : random(-0.5, 0.5);

  const blur =
    phase >= PHASES.CASCADE ? random(0, 2.4) : random(0, 0.3);

  return (
    <motion.span
      className="relative inline-block will-change-transform"
      initial={{
        opacity: 0,
        filter: "blur(12px)",
        y: 8,
      }}
      animate={{
        opacity: shouldDisappear ? 0 : 1,
        y,
        x,
        filter: `blur(${blur}px)`,
      }}
      transition={{
        delay,
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        textShadow:
          phase >= PHASES.DRIFT
            ? `
            ${random(-1, 1)}px 0 rgba(255,0,80,0.8),
            ${random(-1, 1)}px 0 rgba(0,255,255,0.8)
          `
            : "none",
      }}
    >
      {shouldDisappear ? "_" : char}
    </motion.span>
  );
}

function CorruptedText({ text, phase, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <div className="relative z-20">
        {splitText(text).map((char, i) => (
          <Glyph key={i} char={char} i={i} phase={phase} />
        ))}
      </div>

      {/* RED ECHO */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 text-red-500/70 mix-blend-screen"
        animate={{
          x:
            phase >= PHASES.DESTABILIZE
              ? [0, -3, 5, -6, 0]
              : [0, 0.2, -0.2, 0],
          opacity:
            phase >= PHASES.CASCADE
              ? [0.4, 0.9, 0.2, 0.8]
              : [0.2, 0.35, 0.2],
        }}
        transition={{
          repeat: Infinity,
          duration:
            phase >= PHASES.CASCADE ? 0.08 : 1.4,
          ease: "linear",
        }}
      >
        {text}
      </motion.div>

      {/* CYAN ECHO */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 text-cyan-400/70 mix-blend-screen"
        animate={{
          x:
            phase >= PHASES.DESTABILIZE
              ? [0, 5, -8, 3, 0]
              : [0, -0.3, 0.3, 0],
          opacity:
            phase >= PHASES.CASCADE
              ? [0.6, 0.1, 0.8, 0.4]
              : [0.25, 0.4, 0.25],
        }}
        transition={{
          repeat: Infinity,
          duration:
            phase >= PHASES.CASCADE ? 0.07 : 1.8,
          ease: "linear",
        }}
      >
        {text}
      </motion.div>
    </div>
  );
}

function Atmosphere({ phase }) {
  return (
    <>
      {/* Cosmic Fog */}
      <motion.div
        className="absolute inset-0 opacity-40"
        animate={{
          scale:
            phase >= PHASES.CASCADE
              ? [1, 1.2, 0.92, 1.4]
              : [1, 1.03, 1],
          opacity:
            phase >= PHASES.CASCADE
              ? [0.2, 0.5, 0.8, 0.3]
              : [0.2, 0.3, 0.2],
        }}
        transition={{
          repeat: Infinity,
          duration:
            phase >= PHASES.CASCADE ? 1.2 : 8,
          ease: "easeInOut",
        }}
        style={{
          background: `
            radial-gradient(circle at 50% 50%,
              rgba(168,85,247,0.16),
              rgba(0,0,0,0) 55%),
            radial-gradient(circle at 20% 20%,
              rgba(56,189,248,0.08),
              transparent 40%)
          `,
          filter: "blur(120px)",
        }}
      />

      {/* Deep Space Grain */}
      <motion.div
        className="absolute inset-0 opacity-[0.06] mix-blend-screen"
        animate={{
          opacity:
            phase >= PHASES.DESTABILIZE
              ? [0.03, 0.08, 0.12, 0.05]
              : [0.03, 0.05, 0.03],
        }}
        transition={{
          repeat: Infinity,
          duration: 0.18,
          ease: "linear",
        }}
        style={{
          backgroundImage: `
            radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)
          `,
          backgroundSize: "4px 4px",
        }}
      />
    </>
  );
}

function Scanlines({ phase }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-40"
      animate={{
        opacity:
          phase >= PHASES.SYNC
            ? [0.05, 0.12, 0.08]
            : [0, 0.02],
        y:
          phase >= PHASES.CASCADE
            ? [0, -12, 20, -30, 0]
            : [0, -2, 0],
      }}
      transition={{
        repeat: Infinity,
        duration:
          phase >= PHASES.CASCADE ? 0.14 : 4,
        ease: "linear",
      }}
      style={{
        backgroundImage: `
          linear-gradient(
            to bottom,
            transparent 50%,
            rgba(0,0,0,0.45) 50%
          )
        `,
        backgroundSize: "100% 4px",
        mixBlendMode: "soft-light",
      }}
    />
  );
}

function DistortionField({ phase }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-30"
      animate={{
        opacity:
          phase >= PHASES.DESTABILIZE
            ? [0.08, 0.2, 0.1]
            : [0, 0],
        scaleX:
          phase >= PHASES.CASCADE
            ? [1, 1.03, 0.96, 1.08, 1]
            : [1, 1.01, 1],
        scaleY:
          phase >= PHASES.CASCADE
            ? [1, 0.96, 1.02, 0.94, 1]
            : [1, 0.99, 1],
      }}
      transition={{
        repeat: Infinity,
        duration:
          phase >= PHASES.CASCADE ? 0.2 : 3,
      }}
      style={{
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0))",
        backdropFilter:
          phase >= PHASES.DESTABILIZE
            ? "blur(1.2px)"
            : "blur(0px)",
      }}
    />
  );
}

function RecursiveEcho({ children, phase }) {
  if (phase < PHASES.DRIFT) return children;

  return (
    <>
      <motion.div
        className="absolute inset-0"
        animate={{
          opacity:
            phase >= PHASES.CASCADE
              ? [0.15, 0.4, 0.1]
              : [0.08, 0.12, 0.08],
          x:
            phase >= PHASES.CASCADE
              ? [0, -16, 8, -4]
              : [0, -2, 0],
        }}
        transition={{
          repeat: Infinity,
          duration:
            phase >= PHASES.CASCADE ? 0.16 : 3,
        }}
        style={{
          filter: "blur(2px)",
          transform: "scale(1.01)",
        }}
      >
        {children}
      </motion.div>

      {children}
    </>
  );
}

export default function CinematicLoader({ onComplete }) {
  const progress = useMotionValue(0);

  const phase = usePhase(progress);

  const entropyField = useEntropyField(progress);

  const [done, setDone] = useState(false);

  useEffect(() => {
    const start = performance.now();

    let raf;

    const loop = (t) => {
      const elapsed = (t - start) / 1000;
      const p = Math.min(elapsed / DURATION, 1);

      progress.set(p);

      if (p >= 1) {
        setDone(true);

        setTimeout(() => {
          onComplete?.();
        }, 350);

        return;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(raf);
  }, []);

  const singularity =
    phase >= PHASES.SINGULARITY;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[9999] overflow-hidden bg-[#02030a] text-white"
          exit={{
            opacity: 0,
          }}
          style={{
            perspective: 1200,
          }}
        >
          {/* SVG TURBULENCE */}
          <svg className="absolute h-0 w-0">
            <filter id="warp">
              <feTurbulence
                type="fractalNoise"
                baseFrequency={
                  singularity ? "0.04" : "0.008"
                }
                numOctaves="2"
                seed="8"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={
                  singularity ? "90" : "18"
                }
              />
            </filter>
          </svg>

          {/* ATMOSPHERE */}
          <Atmosphere phase={phase} />

          {/* SCANLINES */}
          <Scanlines phase={phase} />

          {/* DISTORTION */}
          <DistortionField phase={phase} />

          {/* BLOOM FLASH */}
          <motion.div
            className="pointer-events-none absolute inset-0 z-[60] bg-white"
            animate={{
              opacity:
                phase >= PHASES.SINGULARITY
                  ? [0, 0.4, 1, 1]
                  : [0, 0],
            }}
            transition={{
              duration: 0.6,
              ease: "easeIn",
            }}
          />

          {/* MAIN WORLD */}
          <motion.div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              x: entropyField.x,
              y: entropyField.y,
              rotate: entropyField.rotate,
              skewX: entropyField.skewX,
              filter:
                phase >= PHASES.CASCADE
                  ? "url(#warp)"
                  : "none",
              transformStyle: "preserve-3d",
            }}
            animate={{
              scale:
                phase >= PHASES.SINGULARITY
                  ? [1, 1.06, 0.92, 3]
                  : [1, 1.01, 1],
              opacity:
                phase >= PHASES.DEATH
                  ? [1, 1, 0]
                  : [1, 1],
            }}
            transition={{
              duration:
                phase >= PHASES.SINGULARITY
                  ? 0.9
                  : 3,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {/* HORIZONTAL TEARING */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-20"
              animate={{
                clipPath:
                  phase >= PHASES.CASCADE
                    ? [
                        "inset(0 0 0 0)",
                        "inset(12% 0 48% 0)",
                        "inset(44% 0 18% 0)",
                        "inset(0 0 0 0)",
                      ]
                    : ["inset(0 0 0 0)"],
                x:
                  phase >= PHASES.CASCADE
                    ? [0, -40, 22, -18, 0]
                    : [0],
              }}
              transition={{
                repeat: Infinity,
                duration: 0.12,
                ease: "linear",
              }}
            />

            {/* FALSE RECOVERY FLASH */}
            {phase === PHASES.RECOVERY && (
              <motion.div
                className="absolute inset-0 z-50 bg-white/5 backdrop-blur-[1px]"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, 0.2, 0],
                }}
                transition={{
                  duration: 0.8,
                }}
              />
            )}

            <RecursiveEcho phase={phase}>
              <div className="relative z-50 flex flex-col items-center gap-8 px-6 text-center">
                {/* LABEL */}
                <motion.div
                  className="font-mono text-[9px] uppercase tracking-[0.35em] text-violet-300/60"
                  animate={{
                    opacity:
                      phase >= PHASES.DEATH
                        ? [1, 0]
                        : [0.3, 0.8, 0.5],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 3,
                  }}
                >
                  <CorruptedText
                    phase={phase}
                    text="MONIVERSE — QUANTUM MEMORY OBSERVATORY"
                  />
                </motion.div>

                {/* TITLE */}
                <motion.div
                  className="max-w-3xl font-serif text-xl font-light uppercase tracking-[0.18em] text-zinc-100 md:text-4xl"
                  animate={{
                    scale:
                      phase >= PHASES.CASCADE
                        ? [1, 1.02, 0.98, 1.06]
                        : [1, 1.005, 1],
                    filter:
                      phase >= PHASES.CASCADE
                        ? [
                            "blur(0px)",
                            "blur(1px)",
                            "blur(0px)",
                          ]
                        : ["blur(0px)"],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration:
                      phase >= PHASES.CASCADE
                        ? 0.18
                        : 5,
                  }}
                >
                  <CorruptedText
                    phase={phase}
                    text="EVERY CHOICE CREATES A UNIVERSE."
                  />
                </motion.div>

                {/* SIGNAL LINE */}
                <motion.div
                  className="h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent"
                  animate={{
                    width:
                      phase >= PHASES.CASCADE
                        ? [
                            "20%",
                            "80%",
                            "12%",
                            "100%",
                            "0%",
                          ]
                        : [
                            "0%",
                            "45%",
                            "55%",
                            "45%",
                          ],
                    opacity:
                      phase >= PHASES.CASCADE
                        ? [0.2, 1, 0.1, 1]
                        : [0.2, 0.5, 0.2],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration:
                      phase >= PHASES.CASCADE
                        ? 0.22
                        : 3,
                  }}
                />

                {/* SUBTEXT */}
                <motion.div
                  className="font-mono text-[8px] uppercase tracking-[0.5em] text-zinc-500"
                  animate={{
                    opacity:
                      phase >= PHASES.DEATH
                        ? [1, 0]
                        : [0.2, 0.45, 0.2],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 4,
                  }}
                >
                  <CorruptedText
                    phase={phase}
                    text="PARALLEL EMOTIONAL TIMELINES · SIGNAL FRACTURE · TEMPORAL BLEED"
                  />
                </motion.div>
              </div>
            </RecursiveEcho>
          </motion.div>

          {/* CRT DEATH */}
          {phase >= PHASES.DEATH && (
            <motion.div
              className="pointer-events-none absolute inset-0 z-[999]"
              initial={{
                scaleY: 1,
                opacity: 1,
              }}
              animate={{
                scaleY: [1, 0.04, 0.001],
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 0.5,
                ease: [0.87, 0, 0.13, 1],
              }}
              style={{
                background: "#fff",
                transformOrigin: "center",
              }}
            />
          )}

          {/* VIGNETTE */}
          <motion.div
            className="pointer-events-none absolute inset-0 z-[200]"
            animate={{
              opacity:
                phase >= PHASES.CASCADE
                  ? [0.6, 0.85, 0.7]
                  : [0.45, 0.5, 0.45],
            }}
            transition={{
              repeat: Infinity,
              duration:
                phase >= PHASES.CASCADE ? 0.8 : 6,
            }}
            style={{
              background: `
                radial-gradient(
                  circle at center,
                  transparent 45%,
                  rgba(0,0,0,0.82) 100%
                )
              `,
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
