import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, GitBranch } from "lucide-react";
import { PHASE_COLORS, PHASE_LABELS } from "../data/memoryArchive";

// ── Floating star particles ───────────────────────────────────────────────────
function StarField({ color }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 2 + 1,
            height: Math.random() * 2 + 1,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            background: i % 5 === 0 ? color : "rgba(255,255,255,0.4)",
          }}
          animate={{ opacity: [0.1, 0.8, 0.1], scale: [0.8, 1.2, 0.8] }}
          transition={{
            duration: 2 + Math.random() * 4,
            delay: Math.random() * 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// ── Phase legend pill ─────────────────────────────────────────────────────────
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

// ── Single arc card ───────────────────────────────────────────────────────────
function ArcCard({ event, index, timelineColor, isDivergent, isUtopian }) {
  const phaseColor = PHASE_COLORS[event.phase] || timelineColor;
  const Icon = event.icon;
  const showBadge = event.isDivergent === true;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, x: -10 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ delay: index * 0.045, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 transition-colors duration-300 hover:border-white/[0.14] hover:bg-white/[0.04]"
      style={showBadge ? { borderColor: `${phaseColor}30`, background: `${phaseColor}06` } : {}}
    >
      {/* Divergent badge */}
      {showBadge && (
        <div
          className="absolute -top-2.5 right-4 flex items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-mono uppercase tracking-widest"
          style={{ background: `${phaseColor}22`, color: phaseColor, border: `1px solid ${phaseColor}50` }}
        >
          <Sparkles size={8} />
          {isUtopian ? "utopian" : "divergent"}
        </div>
      )}

      {/* Left accent bar */}
      <div
        className="pointer-events-none absolute left-0 top-4 bottom-4 w-[2px] rounded-full opacity-60 transition-opacity group-hover:opacity-100"
        style={{ background: `linear-gradient(to bottom, transparent, ${phaseColor}, transparent)` }}
      />

      {/* Glow dot on bar */}
      <div
        className="pointer-events-none absolute left-[-1px] top-1/2 h-2 w-2 -translate-y-1/2 -translate-x-1/2 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
        style={{ background: phaseColor, boxShadow: `0 0 12px ${phaseColor}` }}
      />

      <div className="flex items-start gap-5 pl-3">
        {/* Icon */}
        {Icon && (
          <div
            className="mt-1 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110"
            style={{
              background: `${phaseColor}18`,
              border: `1px solid ${phaseColor}30`,
              boxShadow: `0 0 0 0 ${phaseColor}00`,
            }}
          >
            <Icon size={15} style={{ color: phaseColor }} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* Arc + phase row */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.3em]" style={{ color: phaseColor }}>
              {event.arc} — {event.label}
            </span>
            <PhasePill phase={event.phase} />
          </div>

          {/* Title */}
          <h2 className="mb-1 text-xl font-light text-white">{event.title}</h2>

          {/* Subtitle */}
          <p className="mb-4 font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
            {event.subtitle}
          </p>

          {/* Description */}
          <p className="mb-4 text-sm leading-[1.85] text-zinc-300/90">{event.description}</p>

          {/* Quote */}
          <p className="font-serif text-[12px] italic leading-relaxed" style={{ color: `${phaseColor}99` }}>
            "{event.quote}"
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ── Phase legend bar ──────────────────────────────────────────────────────────
function PhaseLegend({ events }) {
  const phaseCount = {};
  events.forEach((e) => { phaseCount[e.phase] = (phaseCount[e.phase] || 0) + 1; });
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

// ── Main portal (Handles both Single & Branching Universes inline) ───────────
export default function EventPortal({ activeEvent, onClose }) {
  if (!activeEvent) return null;

  const isBranching = activeEvent.type === "branching";

  // State to manage selected sub-branch route inside multiverse categories
  const [selectedBranchId, setSelectedBranchId] = useState(
    isBranching ? activeEvent.branches?.[0]?.id : null
  );

  // Sync internal sub-branch index state when root active universe node switches
  useEffect(() => {
    if (isBranching && activeEvent.branches?.length > 0) {
      setSelectedBranchId(activeEvent.branches[0].id);
    } else {
      setSelectedBranchId(null);
    }
  }, [activeEvent.id, isBranching]);

  // Compute values based on branch state
  const currentBranch = isBranching
    ? (activeEvent.branches.find((b) => b.id === selectedBranchId) || activeEvent.branches[0])
    : null;

  const events = isBranching ? (currentBranch?.events || []) : (activeEvent.events || []);
  const currentThemeColor = isBranching ? (currentBranch?.color || activeEvent.color) : activeEvent.color;
  const divergentCount = events.filter((e) => e.isDivergent).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 z-50 overflow-y-auto bg-[#030107]/95 backdrop-blur-2xl"
      style={{ scrollbarWidth: "thin", scrollbarColor: `${currentThemeColor}40 transparent` }}
    >
      <StarField color={currentThemeColor} />

      <div className="relative mx-auto max-w-2xl px-5 py-10 md:px-8 md:py-16">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 flex items-start justify-between gap-6"
        >
          <div>
            <div className="mb-3 flex items-center gap-2">
              <motion.span
                className="h-2 w-2 rounded-full"
                style={{ background: currentThemeColor }}
                animate={{ boxShadow: [`0 0 6px ${currentThemeColor}`, `0 0 20px ${currentThemeColor}`, `0 0 6px ${currentThemeColor}`] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <p className="font-mono text-[9px] uppercase tracking-[0.42em]" style={{ color: currentThemeColor }}>
                {isBranching ? "Branching Multiverse System" : "Timeline Archive"}
              </p>
            </div>
            <h1 className="mb-1 text-4xl font-thin text-white md:text-5xl">{activeEvent.title}</h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">{activeEvent.subtitle}</p>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
          >
            <X size={16} />
          </button>
        </motion.div>

        {/* ── Immersive Branch Selector Controls ── */}
        {isBranching && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mb-6 rounded-2xl border border-white/[0.06] bg-white/[0.01] p-4"
          >
            <p className="mb-3 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.35em] text-zinc-500">
              <GitBranch size={10} style={{ color: currentThemeColor }} /> 
              Select Alternative Convergence Path
            </p>
            <div className="flex flex-wrap gap-2">
              {activeEvent.branches.map((branch) => {
                const isSelected = selectedBranchId === branch.id;
                const branchColor = branch.color || activeEvent.color;
                return (
                  <button
                    key={branch.id}
                    onClick={() => setSelectedBranchId(branch.id)}
                    className="group relative flex-1 min-w-[140px] rounded-xl border p-3 text-left transition-all duration-300 hover:bg-white/[0.02]"
                    style={{
                      borderColor: isSelected ? branchColor : "rgba(255,255,255,0.06)",
                      background: isSelected ? `${branchColor}12` : "rgba(255,255,255,0.01)",
                      boxShadow: isSelected ? `0 0 15px -4px ${branchColor}35` : "none",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[8px] uppercase tracking-widest" style={{ color: isSelected ? branchColor : "#71717a" }}>
                        {branch.label}
                      </span>
                      {isSelected && (
                        <span className="h-1 w-1 rounded-full animate-pulse" style={{ background: branchColor, boxShadow: `0 0 6px ${branchColor}` }} />
                      )}
                    </div>
                    <div className="mt-1 text-xs font-light text-zinc-200 group-hover:text-white transition-colors">
                      {branch.shortLabel}
                    </div>
                  </button>
                );
              })}
            </div>
            
            <AnimatePresence mode="wait">
              {currentBranch && (
                <motion.p
                  key={currentBranch.id}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 4 }}
                  transition={{ duration: 0.25 }}
                  className="mt-3.5 font-mono text-[10px] leading-relaxed text-zinc-400 border-t border-white/[0.04] pt-2.5"
                >
                  <span className="text-zinc-500 uppercase tracking-wider text-[9px] mr-1">Paradox Vector:</span> 
                  {currentBranch.description}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── Phase legend ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
        >
          <p className="mb-3 font-mono text-[8px] uppercase tracking-[0.35em] text-zinc-500">
            Emotional Phase Map — {events.length} Arc Fragments
          </p>
          <PhaseLegend events={events} />
        </motion.div>

        {/* ── Timeline arc ── */}
        <div className="relative">
          {/* Vertical connector line */}
          <div
            className="pointer-events-none absolute left-0 top-4 bottom-4 hidden w-px opacity-[0.08] md:block"
            style={{ background: `linear-gradient(to bottom, transparent, ${currentThemeColor}, transparent)` }}
          />

          <div className="space-y-4 md:pl-6">
            <AnimatePresence mode="popLayout">
              {events.map((event, idx) => (
                <ArcCard
                  key={`${currentBranch?.id || "single"}-${event.id}`}
                  event={event}
                  index={idx}
                  timelineColor={currentThemeColor}
                  isDivergent={event.isDivergent}
                  isUtopian={event.isUtopian}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Footer ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-center"
        >
          {divergentCount > 0 && (
            <p className="mb-2 font-mono text-[8px] uppercase tracking-[0.3em]" style={{ color: `${currentThemeColor}60` }}>
              {divergentCount} arc{divergentCount !== 1 ? "s" : ""} diverge from canon
            </p>
          )}
          <p className="font-mono text-[8px] uppercase tracking-[0.35em]" style={{ color: `${currentThemeColor}80` }}>
            {activeEvent.id === "canon" && "This is the real timeline. Every arc happened."}
            {activeEvent.id?.startsWith("utopian") && "A universe where every orbit aligned perfectly."}
            {activeEvent.id?.startsWith("dystopian") && "A universe where gravity was never strong enough."}
          </p>
        </motion.div>

      </div>
    </motion.div>
  );
}