import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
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

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveQuote((prev) => (prev + 1) % floatingQuotes.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const orbitDetails = [
    {
      title: "Soft Soul",
      subtitle: "Calm Energy",
      angle: 0,
      glow: "from-pink-400/30 to-transparent",
      icon: Heart,
    },
    {
      title: "Dreamer",
      subtitle: "Moon Child",
      angle: 90,
      glow: "from-purple-400/30 to-transparent",
      icon: Moon,
    },
    {
      title: "Starlight",
      subtitle: "Quiet Magic",
      angle: 180,
      glow: "from-indigo-400/30 to-transparent",
      icon: Star,
    },
    {
      title: "Midnight",
      subtitle: "Chaos Energy",
      angle: 270,
      glow: "from-violet-400/30 to-transparent",
      icon: Drama,
    },
  ];

  const moniDetails = {
    dob: "12 October",
  };

  const dateCards = [
    [
      "First Light",
      "2023",
      "When the universe quietly shifted direction.",
    ],
    [
      "Golden Orbit",
      "Forever",
      "Some people stop feeling temporary.",
    ],
    [
      "Lavender Era",
      "∞",
      "Softness became unforgettable.",
    ],
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#020006] text-white">
      <div className="relative mx-auto max-w-7xl px-6 py-20">
        {/* HERO */}

        <section className="relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3 }}
          >
            <p className="text-sm uppercase tracking-[0.45em] text-purple-200/50">
              MoniVerse
            </p>

            <h1 className="mt-6 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-7xl font-extralight text-transparent md:text-8xl">
              Moni
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-base font-light leading-relaxed text-purple-100/70 md:text-lg">
              A soft universe stitched together with lavender light, sleepy
              energy, midnight chaos and quiet gravity.
            </p>
          </motion.div>

          <motion.div
            key={activeQuote}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="mx-auto mt-10 max-w-3xl"
          >
            <p className="text-lg font-light italic leading-relaxed text-white/80 md:text-xl">
              “{floatingQuotes[activeQuote]}”
            </p>
          </motion.div>
        </section>

        {/* ORBIT SECTION */}

        <section className="relative mx-auto mt-24 flex min-h-[760px] max-w-[1100px] items-center justify-center overflow-visible py-20">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(90vw,700px)] w-[min(90vw,700px)] rounded-full border border-purple-200/10"
          />

          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(72vw,540px)] w-[min(72vw,540px)] rounded-full border border-pink-200/10"
          />

          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 65, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(52vw,380px)] w-[min(52vw,380px)] rounded-full border border-white/5"
          />

          {/* ORBITING CARDS */}

          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(84vw,620px)] w-[min(84vw,620px)] rounded-full"
          >
            {orbitDetails.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="absolute left-1/2 top-1/2"
                  style={{
                    transform: `rotate(${item.angle}deg) translate(clamp(170px,26vw,290px)) rotate(-${item.angle}deg) translate(-50%, -50%)`,
                  }}
                >
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{
                      duration: 80,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    whileHover={{ scale: 1.12, y: -6 }}
                    className="group relative flex h-28 w-28 flex-col items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-center shadow-[0_0_60px_rgba(216,180,254,0.22)] backdrop-blur-3xl"
                  >
                    {/* Glow Background */}

                    <div
                      className={`absolute inset-0 rounded-full bg-gradient-to-br ${item.glow}`}
                    />

                    {/* Aura */}

                    <motion.div
                      animate={{ scale: [1, 1.18, 1] }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute -inset-4 rounded-full bg-purple-300/10 blur-2xl"
                    />

                    {/* Content */}

                    <div className="relative z-10 flex flex-col items-center px-2">
                      <Icon className="mb-2 h-5 w-5 text-purple-100" />

                      <p className="text-xs font-medium text-white">
                        {item.title}
                      </p>

                      <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-purple-100/55">
                        {item.subtitle}
                      </p>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </motion.div>

          {/* CENTER CORE */}

          <motion.div
            animate={{
              scale: [1, 1.04, 1],
              y: [0, -8, 0],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative z-30 flex h-[300px] w-[300px] flex-col items-center justify-center overflow-hidden rounded-full border border-purple-100/20 bg-white/[0.08] text-center shadow-[0_0_160px_rgba(168,85,247,0.45)] backdrop-blur-3xl"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 40,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-5 rounded-full border border-dashed border-purple-100/20"
            />

            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 5, repeat: Infinity }}
              className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(192,132,252,0.35),rgba(0,0,0,0)_65%)]"
            />

            <div className="absolute -inset-16 rounded-full bg-violet-400/20 blur-[120px]" />

            <div className="relative z-10">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-purple-200/20 bg-black/30 backdrop-blur-2xl">
                <Moon className="h-10 w-10 text-purple-100" />
              </div>

              <h2 className="text-5xl font-light tracking-wide text-white">
                Moni
              </h2>

              <p className="mt-3 text-xs uppercase tracking-[0.35em] text-purple-100/60">
                Lavender Soul
              </p>

              <div className="mt-7 space-y-2 text-sm font-light text-purple-100/75">
                <p>DOB · {moniDetails.dob}</p>
                <p>Favorite constellation · You</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* EMOTIONAL PAUSE */}

        <section className="relative mt-40 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4 }}
            className="mx-auto max-w-4xl"
          >
            <p className="text-3xl font-extralight leading-relaxed text-white/90 md:text-5xl">
              Some people slowly become gravity.
            </p>

            <p className="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-purple-100/60 md:text-base">
              Quietly. Softly. Until suddenly everything begins orbiting them.
            </p>
          </motion.div>
        </section>

        {/* PERSONALITY CARDS */}

        <section className="relative mt-24 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {[
            {
              title: "Sweet Galaxy",
              text: "Cakes, ice cream, KitKat and tiny sweet cravings drifting through her universe.",
              icon: Heart,
              gradient:
                "from-pink-400/20 via-orange-300/10 to-transparent",
            },
            {
              title: "Comfort Orbit",
              text: "Oversized clothes, warm food, sleepy energy and the calm side of her world.",
              icon: Bed,
              gradient:
                "from-purple-400/20 via-indigo-300/10 to-transparent",
            },
            {
              title: "Midnight Side",
              text: "Horror movies, dramatic reactions and the strange beauty of late-night chaos.",
              icon: Drama,
              gradient:
                "from-indigo-400/20 via-pink-300/10 to-transparent",
            },
          ].map((planet, index) => {
            const Icon = planet.icon;

            return (
              <motion.div
                key={planet.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{
                  y: -10,
                  scale: 1.02,
                }}
                className="group relative overflow-hidden rounded-[2.6rem] border border-white/10 bg-white/[0.05] p-8 backdrop-blur-3xl"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${planet.gradient}`}
                />

                <motion.div
                  animate={{ opacity: [0.2, 0.6, 0.2] }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                  }}
                  className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple-300/10 blur-3xl"
                />

                <div className="relative z-10">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-black/20">
                    <Icon className="h-7 w-7 text-purple-100" />
                  </div>

                  <h3 className="text-3xl font-light text-white">
                    {planet.title}
                  </h3>

                  <p className="mt-5 text-sm font-light leading-relaxed text-purple-100/70">
                    {planet.text}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* TIMELINE */}

        <section className="relative mt-32">
          <motion.div
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{
              duration: 5,
              repeat: Infinity,
            }}
            className="absolute left-1/2 top-[56px] hidden h-[2px] w-[72%] -translate-x-1/2 bg-gradient-to-r from-transparent via-purple-300/30 to-transparent md:block"
          />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {dateCards.map(([title, date, note], index) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: index * 0.12,
                }}
                whileHover={{ y: -8 }}
                className="relative rounded-[2.4rem] border border-purple-300/10 bg-white/[0.05] p-8 text-center backdrop-blur-3xl"
              >
                <div className="absolute left-1/2 top-0 hidden h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-300 shadow-[0_0_24px_rgba(216,180,254,0.9)] md:block" />

                <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-black/20">
                  <CalendarDays className="h-6 w-6 text-purple-100" />
                </div>

                <p className="text-[10px] uppercase tracking-[0.28em] text-purple-200/45">
                  {title}
                </p>

                <h3 className="mt-5 text-3xl font-light text-white">
                  {date}
                </h3>

                <p className="mt-4 text-sm font-light leading-relaxed text-purple-100/65">
                  {note}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* LAVENDER SECTION */}

        <section className="relative mt-36 overflow-hidden rounded-[3rem] border border-purple-300/10 bg-gradient-to-br from-purple-400/10 via-pink-300/5 to-indigo-400/10 p-10 text-center backdrop-blur-3xl sm:p-14">
          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
            }}
            className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-300/20 blur-[120px]"
          />

          <div className="relative z-10">
            <p className="text-[10px] uppercase tracking-[0.35em] text-purple-200/55">
              Dominant Frequency
            </p>

            <h2 className="mt-6 bg-gradient-to-r from-purple-100 via-pink-100 to-indigo-100 bg-clip-text text-5xl font-extralight text-transparent md:text-6xl">
              Her color is lavender.
            </h2>

            <p className="mx-auto mt-7 max-w-2xl text-base font-light leading-relaxed text-purple-100/70">
              soft enough to feel peaceful, strong enough to stay unforgettable.
            </p>
          </div>
        </section>

        {/* FINAL QUOTE */}

        <section className="relative mt-32 text-center">
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 4,
              repeat: Infinity,
            }}
            className="mx-auto flex max-w-3xl items-center justify-center rounded-[2rem] border border-white/10 bg-white/[0.04] px-8 py-8 backdrop-blur-3xl"
          >
            <p className="text-lg font-light leading-relaxed text-purple-100/80 md:text-xl">
              Some universes are discovered through telescopes.
              <br />
              This one was discovered through her.
            </p>
          </motion.div>
        </section>

        {/* FOOTER */}

        <footer className="relative mt-28 pb-10 text-center">
          <motion.div
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-6 py-3 backdrop-blur-2xl"
          >
            <Star className="h-4 w-4 text-purple-200" />

            <p className="text-[11px] uppercase tracking-[0.3em] text-purple-100/60">
              Every tiny detail became a star in MoniVerse.
            </p>
          </motion.div>
        </footer>
      </div>

      <style>{`
        ::-webkit-scrollbar {
          width: 6px;
        }

        ::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.03);
        }

        ::-webkit-scrollbar-thumb {
          background: rgba(196,181,253,0.28);
          border-radius: 999px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(216,180,254,0.48);
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          background: #020006;
        }
      `}</style>
    </main>
  );
}