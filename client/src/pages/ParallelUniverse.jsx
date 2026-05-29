import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { memoryArchive } from "../data/memoryArchive";
import MultiverseCanvas  from "../components/MultiverseCanvas";
import EventPortal       from "../components/EventPortal";
import CinematicLoader   from "../components/CinematicLoader";
import AudioController   from "../components/AudioController";

export default function ParallelUniverse() {
  const [isLoaded,       setIsLoaded]       = useState(false);
  const [selectedId,     setSelectedId]     = useState(null);

  const timelines = useMemo(() => Object.values(memoryArchive), []);

  const activeEvent = timelines.find((t) => t.id === selectedId) ?? null;

  // Stable star dust positions (CSS layer, not Three.js)
  const floatingDots = useMemo(
    () =>
      [...Array(20)].map(() => ({
        size:     Math.random() * 2.5 + 0.8,
        top:      Math.random() * 100,
        left:     Math.random() * 100,
        duration: 2.5 + Math.random() * 5,
        delay:    Math.random() * 3,
      })),
    []
  );

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020104] text-white">

      {/* ── Background radial gradient ── */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,#1a0f35_0%,#07030f_45%,#010104_100%)]" />

      {/* ── Ambient glows ── */}
      <div className="pointer-events-none absolute left-[8%]  top-[10%]  h-[32vw] w-[32vw] rounded-full bg-fuchsia-600/8  blur-[150px]" />
      <div className="pointer-events-none absolute bottom-[4%] right-[8%]  h-[36vw] w-[36vw] rounded-full bg-indigo-600/8  blur-[170px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/4 blur-[160px]" />

      {/* ── Cinematic loader ── */}
      <AnimatePresence mode="wait">
        {!isLoaded && <CinematicLoader onComplete={() => setIsLoaded(true)} />}
      </AnimatePresence>

      {isLoaded && (
        <>
          {/* ── WebGL universe canvas ── */}
          <MultiverseCanvas
            activeId={selectedId}
            onNodeSelect={setSelectedId}
            data={memoryArchive}
          />

          {/* ── Top-left HUD ── */}
          <header className="absolute left-5 top-5 z-40 md:left-8 md:top-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none select-none"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/12 bg-white/[0.03] px-4 py-2 backdrop-blur-xl">
                <span className="h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_10px_rgba(217,70,239,0.9)]" />
                <span className="font-mono text-[9px] uppercase tracking-[0.32em] text-zinc-200">
                  Quantum Memory Observatory
                </span>
              </div>

              <p className="mt-2.5 max-w-[260px] font-mono text-[8px] uppercase tracking-[0.22em] text-purple-300/45">
                Parallel emotional timelines mapped through unstable memory fragments.
              </p>
            </motion.div>
          </header>

          {/* ── Top-right system panel ── */}
          <motion.aside
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1.1 }}
            className="absolute right-5 top-5 z-40 hidden md:block"
          >
            <div className="rounded-2xl border border-white/[0.05] bg-white/[0.03] px-5 py-4 backdrop-blur-2xl">
              <div className="space-y-1.5 text-right">
                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-zinc-500">
                  SYS_LOC // SECTOR_884_OMEGA
                </p>
                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-fuchsia-400/75">
                  TIMELINE STATUS // ACTIVE
                </p>
                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-cyan-400/75">
                  MEMORY UNIVERSES // {timelines.length}
                </p>
                <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-purple-400/60">
                  ARC FRAGMENTS // 20
                </p>
              </div>
            </div>
          </motion.aside>

          {/* ── Bottom hint (hidden when portal open) ── */}
          <AnimatePresence>
            {!selectedId && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-8 left-1/2 z-30 w-[92%] max-w-lg -translate-x-1/2"
              >
                <div className="rounded-3xl border border-white/[0.06] bg-black/25 px-6 py-5 backdrop-blur-2xl text-center">
                  <p className="mb-2 font-mono text-[8px] uppercase tracking-[0.32em] text-fuchsia-400/70">
                    Divergence Protocol
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-400">
                    Three universes. Same memories. Different emotional outcomes.
                    <br />
                    <span className="text-zinc-500">Click any sphere to explore its timeline.</span>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Event portal overlay ── */}
          <AnimatePresence mode="wait">
            {selectedId && (
              <EventPortal
                key={selectedId}
                activeEvent={activeEvent}
                onClose={() => setSelectedId(null)}
              />
            )}
          </AnimatePresence>

          {/* ── CSS floating dust ── */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {floatingDots.map((dot, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width:  `${dot.size}px`,
                  height: `${dot.size}px`,
                  top:    `${dot.top}%`,
                  left:   `${dot.left}%`,
                }}
                animate={{ opacity: [0.12, 0.9, 0.12], scale: [1, 1.7, 1] }}
                transition={{
                  duration: dot.duration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: dot.delay,
                }}
              />
            ))}
          </div>

          {/* ── Ambient music ── */}
          <AudioController />
        </>
      )}
    </main>
  );
}s