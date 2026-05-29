import {
  useMemo,
  useState,
  lazy,
  Suspense,
} from "react";

import { AnimatePresence, motion } from "framer-motion";

import { memoryArchive } from "../data/memoryArchive";
import CinematicLoader from "../components/CinematicLoader";

/* ──────────────────────────────────────────────
   Lazy Loaded Heavy Components
────────────────────────────────────────────── */
const MultiverseCanvas = lazy(() =>
  import("../components/MultiverseCanvas")
);

const EventPortal = lazy(() =>
  import("../components/EventPortal")
);

const AudioController = lazy(() =>
  import("../components/AudioController")
);

export default function ParallelUniverse() {
  const [isLoaded, setIsLoaded] = useState(false);

  const [selectedId, setSelectedId] = useState(null);

  /* ──────────────────────────────────────────────
     Stable Timeline References
  ────────────────────────────────────────────── */
  const timelines = useMemo(
    () => Object.values(memoryArchive),
    []
  );

  const activeEvent = useMemo(
    () =>
      timelines.find((timeline) => timeline.id === selectedId) ??
      null,
    [selectedId, timelines]
  );

  /* ──────────────────────────────────────────────
     Stable Floating Particles
  ────────────────────────────────────────────── */
  const floatingDots = useMemo(
    () =>
      [...Array(14)].map(() => ({
        size: Math.random() * 2 + 0.8,
        top: Math.random() * 100,
        left: Math.random() * 100,
        duration: 3 + Math.random() * 5,
        delay: Math.random() * 4,
      })),
    []
  );

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020104] text-white">

      {/* ──────────────────────────────────────────────
         Background Layer
      ────────────────────────────────────────────── */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#170d30_0%,#07030f_50%,#010104_100%)]" />

      {/* Ambient Glow Orbs */}
      <div className="pointer-events-none absolute left-[8%] top-[10%] h-[28vw] w-[28vw] rounded-full bg-fuchsia-600/10 blur-[120px]" />

      <div className="pointer-events-none absolute bottom-[5%] right-[10%] h-[30vw] w-[30vw] rounded-full bg-indigo-600/10 blur-[130px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/5 blur-[140px]" />

      {/* ──────────────────────────────────────────────
         Loader
      ────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {!isLoaded && (
          <CinematicLoader
            onComplete={() => setIsLoaded(true)}
          />
        )}
      </AnimatePresence>

      {/* ──────────────────────────────────────────────
         Main Experience
      ────────────────────────────────────────────── */}
      {isLoaded && (
        <>
          {/* ──────────────────────────────────────────────
             WebGL Canvas
          ────────────────────────────────────────────── */}
          <Suspense
            fallback={
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border border-purple-500/20 border-t-fuchsia-400" />
              </div>
            }
          >
            <MultiverseCanvas
              activeId={selectedId}
              onNodeSelect={setSelectedId}
              data={memoryArchive}
            />
          </Suspense>

          {/* ──────────────────────────────────────────────
             Top Left HUD
          ────────────────────────────────────────────── */}
          <header className="absolute left-5 top-5 z-40 md:left-8 md:top-8">
            <motion.div
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 1.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="pointer-events-none select-none"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/10 bg-white/[0.03] px-4 py-2 backdrop-blur-xl">

                <span className="h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_12px_rgba(217,70,239,0.8)]" />

                <span className="font-mono text-[9px] uppercase tracking-[0.34em] text-zinc-200">
                  Quantum Memory Observatory
                </span>
              </div>

              <p className="mt-3 max-w-[270px] font-mono text-[8px] uppercase tracking-[0.22em] text-purple-300/45 leading-relaxed">
                Parallel emotional timelines reconstructed
                from unstable memory fragments.
              </p>
            </motion.div>
          </header>

          {/* ──────────────────────────────────────────────
             Top Right System Panel
          ────────────────────────────────────────────── */}
          <motion.aside
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.45,
              duration: 1,
            }}
            className="absolute right-5 top-5 z-40 hidden md:block"
          >
            <div className="rounded-2xl border border-white/[0.05] bg-white/[0.03] px-5 py-4 backdrop-blur-2xl">

              <div className="space-y-2 text-right">

                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-zinc-500">
                  SYS_LOC // SECTOR_884_OMEGA
                </p>

                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-fuchsia-400/70">
                  TIMELINE STATUS // ACTIVE
                </p>

                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-cyan-400/70">
                  MEMORY UNIVERSES // {timelines.length}
                </p>

                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-purple-400/60">
                  STABILITY INDEX // FRAGMENTED
                </p>

              </div>
            </div>
          </motion.aside>

          {/* ──────────────────────────────────────────────
             Bottom Protocol Hint
          ────────────────────────────────────────────── */}
          <AnimatePresence>
            {!selectedId && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                transition={{
                  duration: 1.2,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute bottom-8 left-1/2 z-30 w-[92%] max-w-lg -translate-x-1/2"
              >
                <div className="rounded-3xl border border-white/[0.05] bg-black/25 px-6 py-5 text-center backdrop-blur-2xl">

                  <p className="mb-2 font-mono text-[8px] uppercase tracking-[0.32em] text-fuchsia-400/70">
                    Divergence Protocol
                  </p>

                  <p className="text-xs leading-relaxed text-zinc-400">
                    Three universes. Same memories.
                    Different emotional outcomes.
                  </p>

                  <div className="mt-4 flex items-center gap-3 text-[9px] uppercase tracking-[0.22em] text-zinc-600">

                    <span>Observe</span>

                    <div className="h-px flex-1 bg-white/10" />

                    <span>Select</span>

                    <div className="h-px flex-1 bg-white/10" />

                    <span>Expand</span>

                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ──────────────────────────────────────────────
             Timeline Portal Overlay
          ────────────────────────────────────────────── */}
          <AnimatePresence mode="wait">
            {selectedId && (
              <Suspense fallback={null}>
                <EventPortal
                  key={selectedId}
                  activeEvent={activeEvent}
                  onClose={() => setSelectedId(null)}
                />
              </Suspense>
            )}
          </AnimatePresence>

          {/* ──────────────────────────────────────────────
             Floating Atmospheric Dust
          ────────────────────────────────────────────── */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {floatingDots.map((dot, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: `${dot.size}px`,
                  height: `${dot.size}px`,
                  top: `${dot.top}%`,
                  left: `${dot.left}%`,
                }}
                animate={{
                  opacity: [0.08, 0.8, 0.08],
                  scale: [1, 1.6, 1],
                }}
                transition={{
                  duration: dot.duration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: dot.delay,
                }}
              />
            ))}
          </div>

          {/* ──────────────────────────────────────────────
             Ambient Audio
          ────────────────────────────────────────────── */}
          <Suspense fallback={null}>
            <AudioController />
          </Suspense>
        </>
      )}
    </main>
  );
}