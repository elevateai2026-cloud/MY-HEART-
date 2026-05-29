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
              <div className="inline-flex items-center gap-3 rounded-full border border-cyan-400/10 bg-black/30 px-5 py-3 backdrop-blur-2xl shadow-[0_0_40px_rgba(168,85,247,0.08)]">

                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.9)]" />

                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-100">
                  Time & Space Experiment Laboratory
                </span>
              </div>

              <p className="mt-4 max-w-[320px] font-mono text-[10px] uppercase tracking-[0.16em] leading-relaxed text-cyan-100/40">
                Exploring fractured timelines and emotional echoes
                across parallel dimensions.
              </p>
            </motion.div>
          </header>

          {/* ──────────────────────────────────────────────
             Top Right Laboratory Panel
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
            <div className="w-[220px] rounded-2xl border border-white/[0.06] bg-black/30 p-4 backdrop-blur-2xl shadow-[0_0_30px_rgba(168,85,247,0.06)]">

              {/* Header */}
              <div className="mb-6 flex items-center justify-between">

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                    Laboratory Status
                  </p>

                  <h3 className="mt-2 text-sm font-semibold text-white">
                    Multiverse Monitoring
                  </h3>
                </div>

                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(74,222,128,0.9)]" />
              </div>

              {/* Stats */}
              <div className="space-y-5">

                {/* Sector */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                    Active Sector
                  </p>

                  <p className="mt-1 text-sm text-zinc-200">
                    Sector 884 Omega
                  </p>
                </div>

                {/* Stability */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                    Timeline Stability
                  </p>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full w-[38%] rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-400" />
                  </div>

                  <p className="mt-2 text-xs text-fuchsia-300">
                    Fragmented State Detected
                  </p>
                </div>

                {/* Universes */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                    Parallel Universes
                  </p>

                  <p className="mt-2 text-3xl font-light tracking-wide text-cyan-300">
                    {timelines.length}
                  </p>
                </div>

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
                <div className="rounded-3xl border border-white/[0.06] bg-black/30 px-6 py-5 text-center backdrop-blur-2xl shadow-[0_0_40px_rgba(168,85,247,0.08)]">

                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.30em] text-fuchsia-400/70">
                    Divergence Protocol
                  </p>

                  <p className="text-sm leading-relaxed text-zinc-400">
                    Three universes. Same memories.
                    Different emotional outcomes.
                  </p>

                  <div className="mt-5 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-zinc-600">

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

        </>
      )}
    </main>
  );
}
