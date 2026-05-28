import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { memoryArchive } from "../data/memoryArchive";
import MultiverseCanvas from "../components/MultiverseCanvas";
import EventPortal from "../components/EventPortal";
import CinematicLoader from "../components/CinematicLoader";
import AudioController from "../components/AudioController";

export default function ParallelUniverse() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState(null);

  // Locate the active universe timeline event configuration data
  const currentActiveEvent = memoryArchive.find((e) => e.id === selectedEventId);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#030107]">
      {/* 1. Introductory Cinematic Sequencer */}
      <AnimatePresence>
        {!isLoaded && <CinematicLoader onComplete={() => setIsLoaded(true)} />}
      </AnimatePresence>

      {isLoaded && (
        <>
          {/* 2. Interactive WebGL/Three.js Multiverse Canvas Layer */}
          <MultiverseCanvas 
            activeId={selectedEventId}
            onNodeSelect={setSelectedEventId}
            data={memoryArchive}
          />

          {/* 3. Upper Left Static Header / HUD Overlay */}
          <header className="absolute top-8 left-8 z-30 pointer-events-none select-none">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="text-sm md:text-base font-light tracking-[0.5em] uppercase text-zinc-200">
                QUANTUM MEMORY OBSERVATORY
              </h1>
              <p className="text-[9px] font-mono tracking-[0.3em] text-purple-400/70 uppercase mt-1">
                Archive Reference // Continuous Multiverse Coordinate Map
              </p>
            </motion.div>
          </header>

          {/* 4. Upper Right Temporal Indicator */}
          <div className="absolute top-8 right-8 z-30 text-right pointer-events-none select-none hidden md:block">
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 0.5, duration: 1.5 }}
              className="text-[10px] font-mono tracking-[0.2em] text-zinc-400 uppercase"
            >
              SYS_LOC // SECTOR_884_OMEGA
            </motion.span>
          </div>

          {/* 5. Fluid Structural Narrative Subtext Context Box */}
          <AnimatePresence>
            {!selectedEventId && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-10 right-8 max-w-sm text-right z-20 pointer-events-none select-none"
              >
                <p className="text-[10px] font-mono tracking-[0.2em] text-purple-400/80 uppercase mb-2">
                  Navigational Vectors
                </p>
                <p className="text-xs font-light text-zinc-400 tracking-wide leading-relaxed">
                  Every choice spun out an alternate history. Hover over or click an anomalous node array to expand the three cosmic branches of that event's timeline.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 6. Parallel Tri-Window Divergence Experience Modal */}
          <AnimatePresence>
            {selectedEventId && (
              <EventPortal 
                activeEvent={currentActiveEvent}
                onClose={() => setSelectedEventId(null)}
              />
            )}
          </AnimatePresence>

          {/* 7. Low-Frequency Sub-Bass Sound Generator Switch */}
          <AudioController />
        </>
      )}
    </div>
  );
}