import { motion } from "framer-motion";

export default function EventPortal({ activeEvent, onClose }) {
  if (!activeEvent) return null;

  const panels = [
    { key: "A", data: activeEvent.universes.A, style: "border-amber-500/20 bg-gradient-to-b from-amber-500/5 to-transparent" },
    { key: "B", data: activeEvent.universes.B, style: "border-purple-500/20 bg-gradient-to-b from-purple-500/5 to-transparent" },
    { key: "C", data: activeEvent.universes.C, style: "border-rose-900/40 bg-gradient-to-b from-rose-950/10 to-transparent" }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
      className="absolute inset-0 z-40 bg-black/85 backdrop-blur-md flex flex-col justify-between p-12 overflow-hidden"
    >
      {/* Header Context */}
      <div className="w-full max-w-7xl mx-auto flex justify-between items-start pt-4">
        <div>
          <span className="text-xs uppercase tracking-[0.4em] text-purple-400/70 font-mono block mb-2">{activeEvent.phase}</span>
          <h2 className="text-3xl font-light tracking-wide text-zinc-100">{activeEvent.title}</h2>
          <p className="text-xs text-zinc-500 italic mt-1">{activeEvent.subtitle}</p>
        </div>
        <button 
          onClick={onClose}
          className="text-zinc-500 hover:text-zinc-200 font-mono text-xs tracking-[0.3em] uppercase border border-zinc-800 px-4 py-2 transition-colors duration-500 bg-zinc-950/40"
        >
          Collapse View [X]
        </button>
      </div>

      {/* The Three Fractured Cinematic Windows */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 h-[55vh] my-auto">
        {panels.map((panel, idx) => (
          <motion.div
            key={panel.key}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 + idx * 0.15, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className={`border rounded-sm p-8 flex flex-col justify-between relative overflow-hidden group ${panel.style}`}
          >
            {/* Visual Distortion Waveform Background Overlay */}
            <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-color-dodge bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:16px_16px]" />
            
            <div>
              <div className="flex justify-between items-baseline mb-6 border-b border-zinc-800 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">Divergence {panel.key}</span>
                <span className="text-xs tracking-wider text-zinc-400 font-light" style={{ color: panel.data.color }}>{panel.data.type}</span>
              </div>
              <h3 className="text-xl font-light text-zinc-200 tracking-wide mb-3">{panel.data.subtitle}</h3>
              <p className="text-sm text-zinc-400 font-light leading-relaxed">{panel.data.description}</p>
            </div>

            {/* Ambient Base Glow Indicator */}
            <div 
              className="w-full h-1 rounded-full blur-sm mt-8 transition-all duration-700 group-hover:opacity-100 opacity-60"
              style={{ backgroundColor: panel.data.color, boxShadow: `0 0 12px ${panel.data.glow}` }}
            />
          </motion.div>
        ))}
      </div>

      {/* Existential Footer Context */}
      <div className="w-full max-w-3xl mx-auto text-center pb-4">
        <p className="text-zinc-500 font-mono text-xs italic tracking-wide">
          "{activeEvent.quote}"
        </p>
      </div>
    </motion.div>
  );
}