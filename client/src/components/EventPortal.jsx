import { motion } from "framer-motion";

export default function EventPortal({
  activeEvent,
  onClose,
}) {
  if (!activeEvent) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-black/90 backdrop-blur-xl overflow-y-auto"
    >
      <div className="max-w-6xl mx-auto px-8 py-16">
        <div className="flex justify-between items-start mb-20">
          <div>
            <p
              className="uppercase tracking-[0.4em] text-xs mb-3"
              style={{ color: activeEvent.color }}
            >
              Timeline Archive
            </p>

            <h1 className="text-5xl font-thin text-white">
              {activeEvent.title}
            </h1>
          </div>

          <button
            onClick={onClose}
            className="border border-white/10 px-5 py-3 text-xs uppercase tracking-[0.3em] text-zinc-400 hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="space-y-12">
          {activeEvent.events.map((event, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.12 }}
              className="border border-white/10 rounded-3xl p-10 bg-white/[0.03]"
            >
              <div className="flex items-start gap-8">
                <div
                  className="w-4 h-4 rounded-full mt-3"
                  style={{
                    background: activeEvent.color,
                    boxShadow: `0 0 20px ${activeEvent.glow}`,
                  }}
                />

                <div>
                  <h2 className="text-3xl text-white font-light">
                    {event.title}
                  </h2>

                  <p className="text-sm uppercase tracking-[0.3em] text-zinc-500 mt-2">
                    {event.subtitle}
                  </p>

                  <p className="mt-6 text-zinc-300 leading-relaxed max-w-3xl">
                    {event.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}