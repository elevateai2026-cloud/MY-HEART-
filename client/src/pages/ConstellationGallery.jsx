import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Orbit, Sparkles, Image as ImageIcon } from "lucide-react";
import firstMemory from "../assets/memories/first.jpg";
import AlmostBreakup from "../assets/memories/almost.jpg";
import Valentine from "../assets/memories/valentine.jpg";
import FirstHoli from "../assets/memories/Holi.jpg";
import LastOfflineMeet from "../assets/memories/Last.jpg";
import SHIV from "../assets/memories/SHIV.jpg";
import Pink from "../assets/memories/PINK.jpg";
import Awkward from "../assets/memories/Awkward.jpg";

export default function ConstellationGallery() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [hoveredNode, setHoveredNode] = useState(null);

  const nodes = [
    { id: 1, title: "First Memory", subtitle: "Where it all began", x: 0, y: -31, label: "top", image: firstMemory, },
    { id: 2, title: "First Valentine", subtitle: "two hearts entered orbit", x: 28, y: -24, label: "topRight", image: Valentine },
    { id: 3, title: "First Holi", subtitle: "our stars learned color", x: 34, y: 0, label: "right",image: FirstHoli },
    { id: 4, title: "Almost Breakup", subtitle: "but the stars stayed", x: 28, y: 24, label: "bottomRight", image: AlmostBreakup },
    { id: 5, title: "Last Offline Meet", subtitle: "the stars felt too close", x: 0, y: 31, label: "bottom", image: LastOfflineMeet },
    { id: 6, title: "First Shivratri", subtitle: "our prayers reached the same sky", x: -28, y: 24, label: "bottomLeft", image: SHIV },
    { id: 7, title: "Pink Orbit", subtitle: "club lights, cosmic chemistry", x: -34, y: 0, label: "left", image: Pink},
    { id: 8, title: "Beautifully Awkward", subtitle: "we laughed through the chaos", x: -28, y: -24, label: "topLeft", image: Awkward },
  ];

 const stars = [
  { top: "4%", left: "8%", size: 1, delay: 0.2 },
  { top: "7%", left: "22%", size: 1.5, delay: 1.1 },
  { top: "9%", left: "41%", size: 2, delay: 0.8 },
  { top: "11%", left: "67%", size: 1.2, delay: 2.1 },
  { top: "14%", left: "84%", size: 2.4, delay: 1.5 },

  { top: "18%", left: "13%", size: 1.3, delay: 0.6 },
  { top: "22%", left: "29%", size: 2.2, delay: 2.4 },
  { top: "24%", left: "48%", size: 1, delay: 0.7 },
  { top: "26%", left: "71%", size: 1.8, delay: 1.9 },
  { top: "28%", left: "90%", size: 1.1, delay: 0.4 },

  { top: "34%", left: "6%", size: 1.7, delay: 1.2 },
  { top: "36%", left: "19%", size: 2.5, delay: 2.8 },
  { top: "39%", left: "36%", size: 1.2, delay: 0.5 },
  { top: "41%", left: "58%", size: 1.9, delay: 1.4 },
  { top: "43%", left: "81%", size: 1.1, delay: 2.2 },

  { top: "49%", left: "11%", size: 2, delay: 1.7 },
  { top: "51%", left: "27%", size: 1.4, delay: 0.3 },
  { top: "54%", left: "46%", size: 2.3, delay: 2.5 },
  { top: "56%", left: "69%", size: 1.5, delay: 1.6 },
  { top: "58%", left: "92%", size: 1.1, delay: 0.9 },

  { top: "64%", left: "8%", size: 1.8, delay: 2.1 },
  { top: "66%", left: "23%", size: 1.2, delay: 1.3 },
  { top: "69%", left: "39%", size: 2.1, delay: 0.8 },
  { top: "71%", left: "57%", size: 1.5, delay: 2.7 },
  { top: "73%", left: "79%", size: 2.4, delay: 1.1 },

  { top: "79%", left: "14%", size: 1.1, delay: 0.4 },
  { top: "82%", left: "31%", size: 1.9, delay: 2.3 },
  { top: "84%", left: "49%", size: 1.4, delay: 1.6 },
  { top: "87%", left: "68%", size: 2.5, delay: 0.7 },
  { top: "90%", left: "86%", size: 1.3, delay: 2.4 },

  { top: "15%", left: "54%", size: 3, delay: 3.1 },
  { top: "48%", left: "88%", size: 2.8, delay: 2.9 },
  { top: "76%", left: "52%", size: 3.2, delay: 3.4 },
];

  const getTooltipClass = (label) => {
    const base =
      "pointer-events-none absolute z-50 min-w-[150px] rounded-2xl border border-orange-100/15 bg-[#090613]/92 px-3 py-2 text-center shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl";

    const positions = {
      top: "bottom-full left-1/2 mb-4 -translate-x-1/2",
      topRight: "bottom-full left-1/2 mb-4 -translate-x-1/4",
      right: "left-full top-1/2 ml-4 -translate-y-1/2",
      bottomRight: "top-full left-1/2 mt-4 -translate-x-1/4",
      bottom: "top-full left-1/2 mt-4 -translate-x-1/2",
      bottomLeft: "top-full right-1/2 mt-4 translate-x-1/4",
      left: "right-full top-1/2 mr-4 -translate-y-1/2",
      topLeft: "bottom-full right-1/2 mb-4 translate-x-1/4",
    };

    return `${base} ${positions[label]}`;
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020107] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_26%,rgba(2,1,7,0.95)_82%)]" />

      <div className="absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/10 blur-[120px]" />
        <div className="absolute left-[22%] top-[20%] h-[420px] w-[420px] rounded-full bg-indigo-500/10 blur-[130px]" />
        <div className="absolute bottom-[14%] right-[18%] h-[420px] w-[420px] rounded-full bg-pink-500/8 blur-[130px]" />

        {stars.map((star) => (
          <motion.div
            key={`${star.top}-${star.left}`}
            className="absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
            }}
            animate={{
  opacity: [0.08, 1, 0.08],
  scale: [1, 2.2, 1],
}}
            transition={{
              duration: 2.2 + star.size,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <header className="absolute left-0 top-0 z-30 flex w-full items-center justify-between px-4 py-4 sm:px-6">
        <button
          onClick={() => navigate(`/year/${slug}/home`)}
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs tracking-wide text-white/55 backdrop-blur-xl transition hover:border-orange-300/30 hover:text-orange-200"
        >
          <ArrowLeft size={15} className="transition group-hover:-translate-x-0.5" />
          Return Core
        </button>

        <div className="hidden text-right sm:block">
          <p className="flex items-center justify-end gap-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-orange-200/75">
            <Orbit size={12} className="animate-spin" style={{ animationDuration: "8s" }} />
            Constellation Gallery
          </p>
        </div>
      </header>

      <section className="relative z-20 flex h-screen w-full items-center justify-center px-3 pt-10 pb-8">
        <div className="relative h-[72vh] w-full max-w-[980px] sm:h-[76vh]">
          <svg className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="1" />
                <stop offset="45%" stopColor="#f472b6" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#818cf8" stopOpacity="0.45" />
              </linearGradient>
            </defs>

            {nodes.map((node) => {
              const isHovered = hoveredNode === node.id;

              return (
                <motion.line
                  key={`core-${node.id}`}
                  x1="50%"
                  y1="50%"
                  x2={`${50 + node.x}%`}
                  y2={`${50 + node.y}%`}
                  stroke="url(#lineGradient)"
                  strokeWidth={isHovered ? 1.8 : 1.05}
                  animate={{ opacity: isHovered ? 0.95 : 0.58 }}
                  transition={{ duration: 0.25 }}
                />
              );
            })}

            {nodes.map((node, index) => {
              const next = nodes[(index + 1) % nodes.length];
              const isHovered = hoveredNode === node.id || hoveredNode === next.id;

              return (
                <motion.line
                  key={`mesh-${node.id}`}
                  x1={`${50 + node.x}%`}
                  y1={`${50 + node.y}%`}
                  x2={`${50 + next.x}%`}
                  y2={`${50 + next.y}%`}
                  stroke="url(#lineGradient)"
                  strokeWidth={isHovered ? 1.35 : 0.8}
                  animate={{ opacity: isHovered ? 0.8 : 0.42 }}
                  transition={{ duration: 0.25 }}
                />
              );
            })}
          </svg>

          <motion.div
            animate={{ y: [0, -5, 0], scale: [1, 1.025, 1] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="absolute -inset-8 rounded-full bg-orange-400/25 blur-3xl" />
            <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full border border-orange-200/35 bg-[#08040d]/90 text-center shadow-[0_0_55px_rgba(249,115,22,0.35)] backdrop-blur-xl sm:h-32 sm:w-32">
              <Sparkles size={22} className="mb-1 text-orange-200" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-100">
                MY <br></br>MONIVERSE
              </span>
            </div>
          </motion.div>

          {nodes.map((node, index) => {
            const isHovered = hoveredNode === node.id;

            return (
              <motion.div
                key={node.id}
                onHoverStart={() => setHoveredNode(node.id)}
                onHoverEnd={() => setHoveredNode(null)}
                animate={{ y: [0, index % 2 === 0 ? 5 : -5, 0] }}
                transition={{
                  duration: 4.5 + (index % 3),
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.15,
                }}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${50 + node.x}%`,
                  top: `${50 + node.y}%`,
                }}
              >
                <div className="group relative cursor-pointer">
                  <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-orange-400/0 via-pink-400/0 to-indigo-400/0 blur-xl transition group-hover:from-orange-400/30 group-hover:via-pink-400/20 group-hover:to-indigo-400/20" />

                  <div className="relative h-[86px] w-[86px] rounded-full bg-gradient-to-br from-orange-300/50 via-pink-400/25 to-indigo-400/40 p-[2px] shadow-[0_0_25px_rgba(129,140,248,0.16)] transition duration-500 group-hover:scale-110 group-hover:shadow-[0_0_35px_rgba(251,146,60,0.35)] sm:h-[102px] sm:w-[102px] md:h-[112px] md:w-[112px]">
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#07040d]">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(255,255,255,0.18),transparent_30%),radial-gradient(circle_at_center,rgba(251,146,60,0.13),transparent_68%)]" />
                      <div className="absolute inset-[10px] rounded-full border border-white/5 bg-black/25" />
                      {node.image ? (
  <img
    src={node.image}
    alt={node.title}
    className="relative z-10 h-full w-full rounded-full object-cover"
  />
) : (
  <ImageIcon className="relative z-10 h-7 w-7 text-orange-100/55 transition group-hover:text-orange-100 sm:h-8 sm:w-8" />
)}
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0.82, scale: 1 }}
                    animate={{
                      opacity: isHovered ? 1 : 0.82,
                      scale: isHovered ? 1.03 : 1,
                    }}
                    transition={{ duration: 0.25 }}
                    className={getTooltipClass(node.label)}
                  >
                    <p className="text-xs font-semibold tracking-wide text-white/85">
                      {node.title}
                    </p>
                    <p className="mt-1 text-[10px] font-light text-orange-200/75">
                      {node.subtitle}
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </main>
  );
}