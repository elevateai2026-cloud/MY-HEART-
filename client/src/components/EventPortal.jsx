import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { PHASE_COLORS, PHASE_LABELS } from "../data/memoryArchive";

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
function ArcCard({ event, index, timelineColor }) {
  const phaseColor = PHASE_COLORS[event.phase] || timelineColor;
  const Icon = event.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.045, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 transition-colors duration-300 hover:border-white/[0.14] hover:bg-white/[0.04]"
    >
      {/* left accent bar */}
      <div
        className="pointer-events-none absolute left-0 top-4 bottom-4 w-[2px] rounded-full opacity-60"
        style={{ background: phaseColor }}
      />

      <div className="flex items-start gap-5 pl-3">
        {/* icon */}
        {Icon && (
          <div
            className="mt-1 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
            style={{ background: `${phaseColor}18`, border: `1px solid ${phaseColor}30` }}
          >
            <Icon size={15} style={{ color: phaseColor }} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* arc + phase row */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className="font-mono text-[9px] uppercase tracking-[0.3em]"
              style={{ color: phaseColor }}
            >
              {event.arc} — {event.label}
            </span>
            <PhasePill phase={event.phase} />
          </div>

          {/* title */}
          <h2 className="mb-1 text-xl font-light text-white">{event.title}</h2>

          {/* subtitle */}
          <p className="mb-4 font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-500">
            {event.subtitle}
          </p>

          {/* description */}
          <p className="mb-4 text-sm leading-[1.85] text-zinc-300/90">
            {event.description}
          </p>

          {/* quote */}
          <p
            className="font-serif text-[12px] italic leading-relaxed"
            style={{ color: `${phaseColor}99` }}
          >
            "{event.quote}"
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ── Phase legend summary bar ──────────────────────────────────────────────────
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

// ── Main portal ───────────────────────────────────────────────────────────────
export default function EventPortal({ activeEvent, onClose }) {
  if (!activeEvent) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 z-50 overflow-y-auto bg-[#030107]/95 backdrop-blur-2xl"
      style={{ scrollbarWidth: "thin", scrollbarColor: `${activeEvent.color}40 transparent` }}
    >
      <div className="mx-auto max-w-2xl px-5 py-10 md:px-8 md:py-16">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex items-start justify-between gap-6"
        >
          <div>
            {/* timeline tag */}
            <div className="mb-3 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: activeEvent.color, boxShadow: `0 0 10px ${activeEvent.color}` }}
              />
              <p
                className="font-mono text-[9px] uppercase tracking-[0.42em]"
                style={{ color: activeEvent.color }}
              >
                Timeline Archive
              </p>
            </div>

            <h1 className="mb-1 text-4xl font-thin text-white md:text-5xl">
              {activeEvent.title}
            </h1>

            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-500">
              {activeEvent.subtitle}
            </p>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
          >
            <X size={16} />
          </button>
        </motion.div>

        {/* ── Phase legend ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
        >
          <p className="mb-3 font-mono text-[8px] uppercase tracking-[0.35em] text-zinc-500">
            Emotional Phase Map — {activeEvent.events.length} Arc Fragments
          </p>
          <PhaseLegend events={activeEvent.events} />
        </motion.div>

        {/* ── Timeline arc — vertical line on left on md+ ── */}
        <div className="relative">
          {/* vertical connector line */}
          <div
            className="pointer-events-none absolute left-0 top-4 bottom-4 hidden w-px opacity-[0.08] md:block"
            style={{ background: `linear-gradient(to bottom, transparent, ${activeEvent.color}, transparent)` }}
          />

          <div className="space-y-4 md:pl-6">
            {activeEvent.events.map((event, idx) => (
              <ArcCard
                key={event.id}
                event={event}
                index={idx}
                timelineColor={activeEvent.color}
              />
            ))}
          </div>
        </div>

        {/* ── Footer ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-10 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-center"
        >
          <p
            className="font-mono text-[8px] uppercase tracking-[0.35em]"
            style={{ color: `${activeEvent.color}80` }}
          >
            {activeEvent.id === "canon" && "This is the real timeline. Every arc happened."}
            {activeEvent.id === "radiant" && "A universe where every orbit aligned perfectly."}
            {activeEvent.id === "fractured" && "A universe where gravity was never strong enough."}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}