import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass, Mail, Image, Sparkles, Map, Star, Heart } from "lucide-react";
import LogoutButton from "../components/LogoutButton";

export default function UniverseHome() {
  const { slug } = useParams();
  const navigate = useNavigate();

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Moon,
  Star,
  Heart,
  Bed,
  Drama,
  CalendarDays,
} from "lucide-react";

export default function MoniVerse() {
  const floatingQuotes = [
    "She turned silence into something beautiful.",
    "Some souls glow softly instead of loudly.",
    "The universe probably envies her calm.",
    "Every constellation feels quieter beside her.",
  ];

  const [activeQuote, setActiveQuote] = useState(0);
  const [isOrbitPaused, setIsOrbitPaused] = useState(false);
  const canvasRef = useRef(null);

  // Quote Rotator
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveQuote((prev) => (prev + 1) % floatingQuotes.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [floatingQuotes.length]);

  // Ethereal Starfield Background Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let stars = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    const initStars = () => {
      stars = [];
      const count = Math.min(Math.floor(canvas.width / 6), 150);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.5,
          alpha: Math.random(),
          speed: 0.005 + Math.random() * 0.015,
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((star) => {
        star.alpha += star.speed;
        if (star.alpha > 1 || star.alpha < 0) {
          star.speed = -star.speed;
        }
        ctx.fillStyle = `rgba(216, 180, 254, ${Math.max(0.1, star.alpha * 0.6)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const orbitDetails = [
    {
      title: "Soft Soul",
      subtitle: "Calm Energy",
      angle: 0,
      glow: "from-pink-400/30 via-pink-500/5 to-transparent",
      icon: Heart,
    },
    {
      title: "Dreamer",
      subtitle: "Moon Child",
      angle: 90,
      glow: "from-purple-400/30 via-purple-500/5 to-transparent",
      icon: Moon,
    },
    {
      title: "Starlight",
      subtitle: "Quiet Magic",
      angle: 180,
      glow: "from-indigo-400/30 via-indigo-500/5 to-transparent",
      icon: Star,
    },
    {
      title: "Midnight",
      subtitle: "Chaos Energy",
      angle: 270,
      glow: "from-violet-400/30 via-violet-500/5 to-transparent",
      icon: Drama,
    },
  ];

  const moniDetails = {
    dob: "12 October",
  };

  const dateCards = [
    {
      title: "First Light",
      date: "2023",
      note: "When the universe quietly shifted direction.",
    },
    {
      title: "Golden Orbit",
      date: "Forever",
      note: "Some people stop feeling temporary.",
    },
    {
      title: "Lavender Era",
      date: "∞",
      note: "Softness became unforgettable.",
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#020006] text-white font-sans selection:bg-purple-500/30 selection:text-purple-200">
      {/* Dynamic Starfield Layer */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 opacity-70" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        
        {/* HERO SECTION */}
        <section className="relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          >
            <p className="text-xs uppercase tracking-[0.6em] text-purple-300/40 sm:text-sm">
              MoniVerse
            </p>

            <h1 className="mt-6 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-7xl font-extralight tracking-tight text-transparent md:text-9xl">
              Moni
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-sm font-light leading-relaxed text-purple-100/60 md:text-lg">
              A soft universe stitched together with lavender light, sleepy
              energy, midnight chaos, and quiet gravity.
            </p>
          </motion.div>

          {/* Smooth Text Swapping Quote Box */}
          <div className="mx-auto mt-14 h-16 max-w-3xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeQuote}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
              >
                <p className="text-base font-light italic leading-relaxed text-purple-200/80 md:text-xl">
                  “{floatingQuotes[activeQuote]}”
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ORBIT SECTION */}
        <section className="relative mx-auto mt-16 flex min-h-[640px] max-w-[1100px] items-center justify-center overflow-visible py-12 md:min-h-[780px]">
          {/* Outer Ring */}
          <motion.div
            animate={{ rotate: isOrbitPaused ? 0 : 360 }}
            transition={{ duration: 140, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(85vw,680px)] w-[min(85vw,680px)] rounded-full border border-purple-200/10 pointer-events-none"
          />

          {/* Middle Ring */}
          <motion.div
            animate={{ rotate: isOrbitPaused ? 0 : -360 }}
            transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(70vw,540px)] w-[min(70vw,540px)] rounded-full border border-pink-200/5 pointer-events-none"
          />

          {/* Inner Ring */}
          <motion.div
            animate={{ rotate: isOrbitPaused ? 0 : 360 }}
            transition={{ duration: 75, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(55vw,400px)] w-[min(55vw,400px)] rounded-full border border-white/5 pointer-events-none"
          />

          {/* ORBITING SYSTEM CARDS */}
          <motion.div
            animate={{ rotate: isOrbitPaused ? 0 : 360 }}
            transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
            className="absolute flex h-[min(80vw,600px)] w-[min(80vw,600px)] items-center justify-center rounded-full"
          >
            {orbitDetails.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="absolute left-1/2 top-1/2"
                  style={{
                    transform: `rotate(${item.angle}deg) translate(clamp(140px, 25vw, 280px)) rotate(-${item.angle}deg)`,
                  }}
                >
                  {/* Counter balance node rotation dynamically if parent rotates */}
                  <motion.div
                    animate={{ rotate: isOrbitPaused ? 0 : -360 }}
                    transition={{
                      duration: 90,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    whileHover={{ scale: 1.15, y: -4 }}
                    onHoverStart={() => setIsOrbitPaused(true)}
                    onHoverEnd={() => setIsOrbitPaused(false)}
                    className="group relative -translate-x-1/2 -translate-y-1/2 cursor-pointer flex h-24 w-24 flex-col items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-center shadow-[0_0_40px_rgba(168,85,247,0.1)] backdrop-blur-2xl transition-colors duration-500 hover:border-purple-400/30 sm:h-28 sm:w-28"
                  >
                    {/* Glowing Aura inside planet */}
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-br transition-opacity duration-500 opacity-60 group-hover:opacity-100 ${item.glow}`} />

                    {/* Outer Ambient Flare */}
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute -inset-2 rounded-full bg-purple-400/5 blur-xl group-hover:bg-purple-400/20"
                    />

                    {/* Inner Core Typography */}
                    <div className="relative z-10 flex flex-col items-center px-1">
                      <Icon className="mb-2 h-4 w-4 text-purple-200/90 transition-transform duration-300 group-hover:scale-110" />
                      <p className="text-[11px] font-medium tracking-wide text-white sm:text-xs">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[8px] uppercase tracking-[0.15em] text-purple-200/40 group-hover:text-purple-200/70">
                        {item.subtitle}
                      </p>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </motion.div>

          {/* CENTER CORE GRAVITY SOURCE */}
          <motion.div
            animate={{
              scale: [1, 1.03, 1],
              y: [0, -6, 0],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative z-30 flex h-[270px] w-[270px] flex-col items-center justify-center overflow-hidden rounded-full border border-purple-100/20 bg-[#04010a]/60 text-center shadow-[0_0_120px_rgba(168,85,247,0.35)] backdrop-blur-3xl sm:h-[310px] sm:w-[310px]"
          >
            {/* Spinning Dashed Ring */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{
                duration: 50,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-4 rounded-full border border-dashed border-purple-300/10"
            />

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(192,132,252,0.25),rgba(0,0,0,0)_70%)]" />
            <div className="absolute -inset-16 rounded-full bg-violet-500/10 blur-[100px] pointer-events-none" />

            <div className="relative z-10">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-purple-300/20 bg-purple-950/40 backdrop-blur-xl shadow-inner">
                <Moon className="h-8 w-8 text-purple-200" />
              </div>

              <h2 className="text-4xl font-light tracking-wide text-white sm:text-5xl">
                Moni
              </h2>

              <p className="mt-2 text-[10px] uppercase tracking-[0.4em] text-purple-300/50">
                Lavender Soul
              </p>

              <div className="mt-6 space-y-1.5 text-xs font-light text-purple-200/70">
                <p className="tracking-wider">DOB · <span className="text-purple-100 font-normal">{moniDetails.dob}</span></p>
                <p className="text-[11px] text-purple-300/40 italic">Favorite constellation · You</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* EMOTIONAL PAUSE */}
        <section className="relative mt-24 text-center md:mt-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.4 }}
            className="mx-auto max-w-4xl"
          >
            <p className="text-2xl font-extralight leading-relaxed text-white/90 md:text-5xl">
              Some people slowly become gravity.
            </p>
            <p className="mx-auto mt-6 max-w-xl text-xs leading-relaxed text-purple-200/50 md:text-base">
              Quietly. Softly. Until suddenly everything begins orbiting them.
            </p>
          </motion.div>
        </section>

        {/* PERSONALITY CARDS */}
        <section className="relative mt-24 grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-3">
          {[
            {
              title: "Sweet Galaxy",
              text: "Cakes, ice cream, KitKat and tiny sweet cravings drifting through her universe.",
              icon: Heart,
              gradient: "from-pink-500/10 via-purple-500/5 to-transparent",
            },
            {
              title: "Comfort Orbit",
              text: "Oversized clothes, warm food, sleepy energy and the calm side of her world.",
              icon: Bed,
              gradient: "from-purple-500/10 via-indigo-500/5 to-transparent",
            },
            {
              title: "Midnight Side",
              text: "Horror movies, dramatic reactions and the strange beauty of late-night chaos.",
              icon: Drama,
              gradient: "from-indigo-500/10 via-pink-500/5 to-transparent",
            },
          ].map((planet, index) => {
            const Icon = planet.icon;

            return (
              <motion.div
                key={planet.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: index * 0.15, duration: 0.8 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative overflow-hidden rounded-[2rem] border border-white/5 bg-white/[0.02] p-8 backdrop-blur-3xl transition-all duration-300 hover:border-purple-500/20"
              >
                <div className={`absolute inset-0 bg-gradient-to-br opacity-50 group-hover:opacity-100 transition-opacity duration-500 ${planet.gradient}`} />
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-purple-400/5 blur-2xl transition-all duration-500 group-hover:bg-purple-400/10" />

                <div className="relative z-10">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-purple-950/20 shadow-inner group-hover:border-purple-400/30 transition-colors duration-300">
                    <Icon className="h-6 w-6 text-purple-200" />
                  </div>

                  <h3 className="text-2xl font-light tracking-wide text-white">
                    {planet.title}
                  </h3>

                  <p className="mt-4 text-xs font-light leading-relaxed text-purple-200/60 md:text-sm">
                    {planet.text}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* TIMELINE SECTION */}
        <section className="relative mt-36">
          {/* Timeline Linking Ribbon Line */}
          <motion.div
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 6, repeat: Infinity }}
            className="absolute left-1/2 top-[46px] hidden h-[1px] w-[65%] -translate-x-1/2 bg-gradient-to-r from-transparent via-purple-400/40 to-transparent md:block pointer-events-none"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
            {dateCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.8 }}
                whileHover={{ y: -6 }}
                className="group relative rounded-[2rem] border border-white/5 bg-white/[0.02] p-8 text-center backdrop-blur-2xl transition-all hover:border-purple-500/20"
              >
                {/* Node Orb Pinpoint */}
                <div className="absolute left-1/2 top-0 hidden h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-400 opacity-60 shadow-[0_0_15px_rgba(192,132,252,0.8)] md:block group-hover:scale-125 group-hover:opacity-100 transition-all duration-300" />

                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-purple-950/10">
                  <CalendarDays className="h-5 w-5 text-purple-300/80" />
                </div>

                <p className="text-[9px] uppercase tracking-[0.3em] text-purple-300/40 group-hover:text-purple-300/60 transition-colors">
                  {card.title}
                </p>

                <h3 className="mt-4 text-3xl font-extralight tracking-wide text-white">
                  {card.date}
                </h3>

                <p className="mt-4 text-xs font-light leading-relaxed text-purple-200/50">
                  {card.note}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* DOMINANT FREQUENCY BLOCK */}
        <section className="relative mt-36 overflow-hidden rounded-[2.5rem] border border-purple-500/10 bg-gradient-to-b from-purple-500/[0.04] to-transparent p-10 text-center backdrop-blur-3xl sm:p-16">
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none"
          />

          <div className="relative z-10">
            <p className="text-[9px] uppercase tracking-[0.4em] text-purple-300/40">
              Dominant Frequency
            </p>

            <h2 className="mt-5 bg-gradient-to-r from-purple-100 via-pink-100 to-indigo-100 bg-clip-text text-4xl font-extralight tracking-wide text-transparent md:text-6xl">
              Her color is lavender.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-xs font-light leading-relaxed text-purple-200/60 md:text-sm">
              soft enough to feel peaceful, strong enough to stay unforgettable.
            </p>
          </div>
        </section>

        {/* FINAL QUOTE PANEL */}
        <section className="relative mt-28 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mx-auto flex max-w-3xl items-center justify-center rounded-[1.8rem] border border-white/5 bg-white/[0.01] px-6 py-8 backdrop-blur-2xl"
          >
            <p className="text-sm font-light leading-relaxed text-purple-200/70 md:text-lg">
              Some universes are discovered through telescopes.
              <br />
              <span className="mt-1 block text-white font-extralight">This one was discovered through her.</span>
            </p>
          </motion.div>
        </section>

        {/* FOOTER */}
        <footer className="relative mt-28 pb-6 text-center">
          <motion.div
            animate={{ opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/5 bg-white/[0.02] px-5 py-2.5 backdrop-blur-xl"
          >
            <Star className="h-3.5 w-3.5 text-purple-300/70" />
            <p className="text-[10px] uppercase tracking-[0.35em] text-purple-300/50">
              Every tiny detail became a star in MoniVerse.
            </p>
          </motion.div>
        </footer>

      </div>

      {/* Embedded Global Theme Configurations */}
      <style>{`
        ::-webkit-scrollbar {
          width: 5px;
        }
        ::-webkit-scrollbar-track {
          background: #020006;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.2);
          border-radius: 99px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.4);
        }
        html {
          scroll-behavior: smooth;
          background-color: #020006;
        }
        body {
          margin: 0;
          background: #020006;
          overflow-x: hidden;
        }
      `}</style>
    </main>
  );
}

const worlds = [
  {
    title: "Moments Planet",
    subtitle: "folders of our universe",
    path: "moments",
    icon: Sparkles,
    planet: "from-amber-400 via-orange-500 to-pink-500",
    x: "50%",      // 90° (Top Center)
    y: "10%",
  },
  {
    title: "Parallel Universe",
    subtitle: "the details that built a galaxy",
    path: "parallel-universe",
    icon: Heart,
    planet: "from-purple-400 via-pink-400 to-indigo-500",
    x: "84.6%",    // 30° (Top Right)
    y: "30%",
  },
  {
    title: "Birthday Quest",
    subtitle: "restore the stars",
    path: "quiz",
    icon: Map,
    planet: "from-violet-500 via-fuchsia-500 to-pink-500",
    x: "84.6%",    // 330° (Bottom Right)
    y: "70%",
  },
  {
    title: "Memory Timeline",
    subtitle: "where our universe learned gravity",
    path: "timeline",
    icon: Compass,
    planet: "from-orange-500 via-pink-500 to-red-500",
    x: "50%",      // 270° (Bottom Center)
    y: "90%",
  },
  {
    title: "Letter Vault",
    subtitle: "words hidden behind stars",
    path: "letters",
    icon: Mail,
    planet: "from-indigo-500 via-purple-500 to-pink-500",
    x: "15.4%",    // 210° (Bottom Left)
    y: "70%",
  },
  {
    title: "Gallery",
    subtitle: "moments became galaxies",
    path: "gallery",
    icon: Image,
    planet: "from-cyan-400 via-indigo-500 to-purple-600",
    x: "15.4%",    // 150° (Top Left)
    y: "30%",
  },
];


  const stars = [
    { top: "12%", left: "15%", size: 2, delay: 0.2 },
    { top: "22%", left: "85%", size: 3, delay: 0.7 },
    { top: "45%", left: "8%", size: 1.5, delay: 1.2 },
    { top: "78%", left: "12%", size: 2.5, delay: 0.5 },
    { top: "85%", left: "88%", size: 2, delay: 1.8 },
    { top: "18%", left: "48%", size: 2, delay: 2.3 },
    { top: "62%", left: "92%", size: 1.5, delay: 0.9 },
    { top: "70%", left: "40%", size: 3, delay: 1.4 },
    { top: "35%", left: "65%", size: 2, delay: 2.2 },
    { top: "55%", left: "22%", size: 1.5, delay: 0.6 },
    { top: "8%", left: "58%", size: 2.5, delay: 1.9 },
    { top: "90%", left: "45%", size: 2, delay: 1.1 },
  ];

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#04020b] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#170b33_0%,#080312_48%,#020106_100%)]" />

      <div className="absolute left-[15%] top-[12%] h-[28vw] w-[28vw] rounded-full bg-pink-600/10 blur-[120px]" />
      <div className="absolute bottom-[8%] right-[12%] h-[32vw] w-[32vw] rounded-full bg-indigo-600/10 blur-[140px]" />
      <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/6 blur-[150px]" />

      {stars.map((star, index) => (
        <motion.div
          key={index}
          className="absolute rounded-full bg-white"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            boxShadow:
              star.size > 2 ? "0 0 10px rgba(255,255,255,0.9)" : "none",
          }}
          animate={{ opacity: [0.18, 1, 0.18], scale: [1, 1.8, 1] }}
          transition={{
            duration: 3 + (index % 4),
            repeat: Infinity,
            delay: star.delay,
            ease: "easeInOut",
          }}
        />
      ))}

     <header className="relative z-30 flex w-full items-center justify-between px-4 pt-5 sm:px-6 md:px-8">
  <div className="flex items-center gap-2 rounded-full border border-orange-300/10 bg-white/[0.04] px-3.5 py-2 text-[10px] uppercase tracking-[0.24em] text-orange-100/70 backdrop-blur-xl">
    <Star className="h-3 w-3 text-orange-200" />
    MoniVerse Navigation
  </div>

  <LogoutButton />
</header>
      <section className="relative z-20 flex h-[78vh] w-full items-center justify-center pt-20">
        <div className="absolute h-[540px] w-[540px] rounded-full border border-white/5" />
        <div className="absolute h-[420px] w-[420px] rounded-full border border-pink-300/5" />
        <div className="absolute h-[300px] w-[300px] rounded-full border border-orange-300/5" />

        <motion.div
          animate={{ y: [0, -5, 0], scale: [1, 1.025, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute z-40 flex h-40 w-40 flex-col items-center justify-center rounded-full border border-orange-200/25 bg-[#0b0614]/90 text-center shadow-[0_0_70px_rgba(249,115,22,0.32)] backdrop-blur-2xl"
        >
          <div className="absolute -inset-6 rounded-full bg-orange-400/20 blur-3xl" />
          <Star className="relative mb-2 h-6 w-6 text-orange-200" />
          <span className="relative text-[12px] font-medium uppercase tracking-[0.22em] text-orange-100">
            Choose
          </span>
          <span className="relative text-[12px] font-medium uppercase tracking-[0.22em] text-orange-100">
            A World
          </span>
          <span className="relative mt-1 text-[8px] tracking-[0.18em] text-orange-200/55">
            tap a planet
          </span>
        </motion.div>

        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 65, repeat: Infinity, ease: "linear" }}
          className="absolute h-[540px] w-[540px] rounded-full"
        >
          <div className="absolute inset-0 rounded-full border border-dashed border-white/8" />

          {worlds.map((world) => {
            const Icon = world.icon;

            return (
              <div
                key={world.title}
                className="absolute"
                style={{
                  left: world.x,
                  top: world.y,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <motion.button
                  onClick={() => navigate(`/year/${slug}/${world.path}`)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.96 }}
                  className="group relative block"
                >
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{
                      duration: 65,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="relative flex h-32 w-32 flex-col items-center justify-center rounded-full border border-white/10 text-center shadow-[0_0_38px_rgba(255,255,255,0.08)] backdrop-blur-xl sm:h-36 sm:w-36"
                  >
                    <div
                      className={`absolute inset-0 rounded-full bg-gradient-to-br ${world.planet}`}
                    />
                    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.28),transparent_18%),radial-gradient(circle_at_70%_80%,rgba(0,0,0,0.35),transparent_38%)]" />
                    <div className="absolute -inset-3 rounded-full bg-orange-300/0 blur-2xl transition group-hover:bg-orange-300/20" />

                    <div className="relative z-10 flex flex-col items-center px-3 opacity-100">
                      <div className="mb-2 rounded-full border border-white/15 bg-black/20 p-2">
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="text-[13px] font-medium leading-tight text-white">
                        {world.title}
                      </h3>
                      <p className="mt-1 text-[9px] font-light leading-tight text-white/70">
                        {world.subtitle}
                      </p>
                    </div>
                  </motion.div>
                </motion.button>
              </div>
            );
          })}
        </motion.div>
      </section>
    </main>
  );
}