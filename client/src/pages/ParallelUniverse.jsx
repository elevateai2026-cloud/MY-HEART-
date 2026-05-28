import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { memoryArchive } from "../data/memoryArchive";

import MultiverseCanvas from "../components/MultiverseCanvas";
import EventPortal from "../components/EventPortal";
import CinematicLoader from "../components/CinematicLoader";
import AudioController from "../components/AudioController";

export default function ParallelUniverse() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState(null);

  const timelines = useMemo(
    () => Object.values(memoryArchive),
    []
  );

  const activeEvent = timelines.find(
    (event) => event.id === selectedEventId
  );

  // Stable stars
  const floatingDots = useMemo(() => {
    return [...Array(18)].map(() => ({
      size: Math.random() * 3 + 1,
      top: Math.random() * 100,
      left: Math.random() * 100,
      duration: 2 + Math.random() * 5,
      delay: Math.random() * 2,
    }));
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020104] text-white">
      {/* BACKGROUND */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1b1035_0%,#07030f_45%,#010104_100%)]" />

      {/* Ambient Glows */}
      <div className="absolute left-[10%] top-[12%] h-[30vw] w-[30vw] rounded-full bg-fuchsia-600/10 blur-[140px]" />

      <div className="absolute bottom-[5%] right-[10%] h-[35vw] w-[35vw] rounded-full bg-indigo-600/10 blur-[160px]" />

      <div className="absolute left-1/2 top-1/2 h-[550px] w-[550px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/5 blur-[150px]" />

      {/* LOADER */}
      <AnimatePresence mode="wait">
        {!isLoaded && (
          <CinematicLoader onComplete={() => setIsLoaded(true)} />
        )}
      </AnimatePresence>

      {isLoaded && (
        <>
          {/* WEBGL */}
          <MultiverseCanvas
            activeId={selectedEventId}
            onNodeSelect={setSelectedEventId}
            data={timelines}
          />

          {/* HUD */}
          <header className="absolute left-5 top-5 z-40 md:left-8 md:top-8">
            <motion.div
              initial={{ opacity: 0, x: -25 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 1.3,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="pointer-events-none select-none"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/10 bg-white/[0.03] px-4 py-2 backdrop-blur-xl">
                <div className="h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_12px_rgba(217,70,239,0.8)]" />

                <span className="text-[10px] uppercase tracking-[0.34em] text-zinc-200">
                  Quantum Memory Observatory
                </span>
              </div>

              <p className="mt-3 max-w-sm text-[10px] font-mono uppercase tracking-[0.22em] text-purple-300/50">
                Parallel emotional timelines mapped through unstable
                memory fragments.
              </p>
            </motion.div>
          </header>

          {/* SYSTEM PANEL */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.5,
              duration: 1.2,
            }}
            className="absolute right-5 top-5 z-40 hidden md:block"
          >
            <div className="rounded-2xl border border-white/5 bg-white/[0.03] px-5 py-4 backdrop-blur-2xl">
              <div className="space-y-2 text-right">
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-400">
                  SYS_LOC // SECTOR_884_OMEGA
                </p>

                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-fuchsia-400/70">
                  TIMELINE STATUS // ACTIVE
                </p>

                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-400/70">
                  MEMORY UNIVERSES // {timelines.length}
                </p>
              </div>
            </div>
          </motion.div>

          {/* CENTER INFO */}
          <AnimatePresence>
            {!selectedEventId && (
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 25 }}
                transition={{
                  duration: 1.5,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute bottom-8 left-1/2 z-30 w-[90%] max-w-xl -translate-x-1/2"
              >
                <div className="rounded-3xl border border-white/5 bg-black/20 px-6 py-5 backdrop-blur-2xl">
                  <p className="mb-3 text-[10px] font-mono uppercase tracking-[0.28em] text-fuchsia-400/70">
                    Divergence Protocol
                  </p>

                  <p className="text-sm leading-relaxed text-zinc-300">
                    Each universe contains a different emotional
                    outcome generated from the same memories.
                    Observe the timelines and inspect their fractures.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* EVENT MODAL */}
          <AnimatePresence mode="wait">
            {selectedEventId && (
              <EventPortal
                key={selectedEventId}
                activeEvent={activeEvent}
                onClose={() => setSelectedEventId(null)}
              />
            )}
          </AnimatePresence>

          {/* FLOATING DUST */}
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
                  opacity: [0.15, 1, 0.15],
                  scale: [1, 1.8, 1],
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

          {/* AUDIO */}
          <AudioController />
        </>
      )}
    </main>
  );
}