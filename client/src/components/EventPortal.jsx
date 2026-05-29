import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, GitFork, Sparkles, AlertOctagon } from "lucide-react";
import { PHASE_COLORS, PHASE_LABELS, memoryArchive } from "../data/memoryArchive";

// ── Phase Pill Component ──────────────────────────────────────────────────────
function PhasePill({ phase }) {
  const color = PHASE_COLORS[phase] || "#a78bfa";
  const label = PHASE_LABELS[phase] || phase;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[8px] font-mono uppercase tracking-[0.2em]"
      style={{ background: `${color}18`, color, border: `1px solid ${color}40` }}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ background: color, boxShadow: `0 0 5px ${color}` }}
      />
      {label}
    </span>
  );
}

// ── Arc Card Component ────────────────────────────────────────────────────────
function ArcCard({ event, index, timelineColor }) {
  const phaseColor = PHASE_COLORS[event.phase] || timelineColor;
  const Icon = event.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.035, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative rounded-2xl border p-6 transition-all duration-300 ${
        event.isTerminal 
          ? "border-red-500/30 bg-red-950/10 shadow-[0_0_25px_rgba(239,68,68,0.1)]"
          : event.isAltered 
            ? "border-emerald-500/20 bg-emerald-950/5" 
            : "border-white/[0.07] bg-white/[0.025]"
      } hover:bg-white/[0.04]`}
    >
      {/* Dynamic left accent bar */}
      <div
        className="pointer-events-none absolute left-0 top-4 bottom-4 w-[2px] rounded-full opacity-75"
        style={{ background: event.isTerminal ? "#ef4444" : phaseColor }}
      />

      <div className="flex items-start gap-5 pl-3">
        {Icon && (
          <div
            className="mt-1 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
            style={{ 
              background: `${phaseColor}18`, 
              border: `1px solid ${phaseColor}40`,
              boxShadow: event.isAltered ? `0 0 10px ${phaseColor}30` : 'none'
            }}
          >
            <Icon size={15} style={{ color: phaseColor }} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.3em]" style={{ color: phaseColor }}>
                {event.arc} — {event.label}
              </span>
              <PhasePill phase={event.phase} />
            </div>

            {/* Highlights flags */}
            {event.isTerminal && (
              <span className="rounded bg-red-500/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest text-red-400 border border-red-500/40 animate-pulse">
                🚫 TIMELINE TERMINATED
              </span>
            )}
            {!event.isTerminal && event.isAltered && (
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/30">
                ✨ RADIANT Realignment
              </span>
            )}
          </div>

          <h2 className="mb-1 text-xl font-light text-white">{event.title}</h2>
          <p className="mb-4 font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
            {event.subtitle}
          </p>
          <p className="mb-4 text-sm leading-[1.85] text-zinc-300/90">
            {event.description}
          </p>
          <p className="font-serif text-[12px] italic leading-relaxed" style={{ color: `${phaseColor}dd` }}>
            "{event.quote}"
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ── Summary Bar Component ─────────────────────────────────────────────────────
function PhaseLegend({ events }) {
  const phaseCount = {};
  events.forEach((e) => {
    phaseCount[e.phase] = (phaseCount[e.phase] || 0) + 1;
  });

  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(phaseCount).map(([phase, count]) => (
        <span
          key={phase}
          className="flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[8px] uppercase tracking-[0.2em]"
          style={{
            background: `${PHASE_COLORS[phase] || "#a78bfa"}15`,
            color: PHASE_COLORS[phase] || "#a78bfa",
            border: `1px solid ${PHASE_COLORS[phase] || "#a78bfa"}30`,
          }}
        >
          {PHASE_LABELS[phase] || phase}
          <span className="opacity-60">×{count}</span>
        </span>
      ))}
    </div>
  );
}

// ── Main Event Portal ────────────────────────────────────────────────────────
export default function EventPortal({ activeEvent: passedActiveEvent, onClose }) {
  const [selectedDystopianBranch, setSelectedDystopianBranch] = useState("fractured_branch_1");

  if (!passedActiveEvent) return null;

  // Intercept the default object if user selected the Dystopian dimension
  const isFracturedRoot = passedActiveEvent.id === "fractured";
  const activeData = isFracturedRoot 
    ? memoryArchive[selectedDystopianBranch] 
    : passedActiveEvent;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 z-50 overflow-y-auto bg-[#04020a]/98 backdrop-blur-3xl text-zinc-100"
      style={{ scrollbarWidth: "thin", scrollbarColor: `${activeData.color}40 transparent` }}
    >
      <div className="mx-auto max-w-2xl px-5 py-10 md:px-8 md:py-16">
        
        {/* ── Universe HUD Display Banner ── */}
        <div 
          className="mb-8 rounded-xl p-3 border text-center text-[10px] font-mono tracking-[0.3em] uppercase transition-all duration-500"
          style={{
            borderColor: `${activeData.color}35`,
            background: `${activeData.color}08`,
            boxShadow: `0 0 20px ${activeData.color}10`,
            color: activeData.color
          }}
        >
          {activeData.badge}
        </div>

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex items-start justify-between gap-6"
        >
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full animate-ping"
                style={{ background: activeData.color, boxShadow: `0 0 10px ${activeData.color}` }}
              />
              <p className="font-mono text-[9px] uppercase tracking-[0.42em]" style={{ color: activeData.color }}>
                Quantum Paradox Monitoring Portal
              </p>
            </div>

            <h1 className="mb-1 text-4xl font-extralight tracking-tight text-white md:text-5xl">
              {activeData.title}
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
              {activeData.subtitle}
            </p>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 transition-all hover:border-white/30 hover:text-white hover:scale-105"
          >
            <X size={16} />
          </button>
        </motion.div>

        {/* ── Branching Selection Control Engine (Shows ONLY on Dystopian/Fractured timeline selection) ── */}
        {isFracturedRoot && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-5 rounded-2xl border border-red-500/20 bg-red-950/10 backdrop-blur-md"
          >
            <div className="flex items-center gap-2 mb-3 text-red-400 font-mono text-[10px] uppercase tracking-wider">
              <GitFork size={14} />
              <span>Select Dystopian Structural Split Point:</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                onClick={() => setSelectedDystopianBranch("fractured_branch_1")}
                className={`px-3 py-2.5 rounded-xl border text-[10px] font-mono uppercase tracking-wider text-left transition-all ${
                  selectedDystopianBranch === "fractured_branch_1"
                    ? "border-red-500 bg-red-500/20 text-white shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                    : "border-white/5 bg-white/[0.02] text-zinc-400 hover:border-white/10"
                }`}
              >
                1. Proposal Cry Ending
              </button>
              <button
                onClick={() => setSelectedDystopianBranch("fractured_branch_2")}
                className={`px-3 py-2.5 rounded-xl border text-[10px] font-mono uppercase tracking-wider text-left transition-all ${
                  selectedDystopianBranch === "fractured_branch_2"
                    ? "border-red-500 bg-red-500/20 text-white shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                    : "border-white/5 bg-white/[0.02] text-zinc-400 hover:border-white/10"
                }`}
              >
                2. Unresponsive Block
              </button>
              <button
                onClick={() => setSelectedDystopianBranch("fractured_branch_3")}
                className={`px-3 py-2.5 rounded-xl border text-[10px] font-mono uppercase tracking-wider text-left transition-all ${
                  selectedDystopianBranch === "fractured_branch_3"
                    ? "border-red-500 bg-red-500/20 text-white shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                    : "border-white/5 bg-white/[0.02] text-zinc-400 hover:border-white/10"
                }`}
              >
                3. Real Breakup Trauma
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Active Phase Map Row ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-8 rounded-2xl border border-white/[0.06] bg-white/[0.01] p-4"
        >
          <p className="mb-3 font-mono text-[8px] uppercase tracking-[0.35em] text-zinc-500">
            Active Emotional Spectrum — {activeData.events.length} Intact Dimension Fragments
          </p>
          <PhaseLegend events={activeData.events} />
        </motion.div>

        {/* ── Rendered Connected Chronology Flow ── */}
        <div className="relative">
          {/* Vertical central path vector line */}
          <div
            className="pointer-events-none absolute left-0 top-4 bottom-4 hidden w-px opacity-[0.12] md:block"
            style={{ background: `linear-gradient(to bottom, transparent, ${activeData.color}, transparent)` }}
          />

          <div className="space-y-6 md:pl-6">
            {activeData.events.map((event, idx) => (
              <ArcCard
                key={`${activeData.id}-${event.id}`}
                event={event}
                index={idx}
                timelineColor={activeData.color}
              />
            ))}
          </div>
        </div>

        {/* ── Footer / Informative End Guard ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 text-center"
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.35em]" style={{ color: `${activeData.color}cc` }}>
            {activeData.id === "canon" && "🌌 Main timeline preserved. Flaws, recovery, and gravity are completely recorded."}
            {activeData.id === "radiant" && "✨ Perfect synchronization universe. Reality stabilized without structural friction."}
            {activeData.id.includes("fractured") && "⚠️ ALERT: Structural calculations confirm a permanent state of divergence here."}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}