import React, { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import LogoutButton from "../components/LogoutButton";
import {
  ArrowLeft,
  Sparkles,
  Heart,
  Moon,
  IceCream2,
  Palette,
  Shirt,
  Coffee,
  CalendarDays,
  Star,
  Orbit,
  Brush,
  Bed,
  Drama,
  Cake,
} from "lucide-react";

export default function UniverseOfHer() {
  const navigate = useNavigate();
  const { slug } = useParams();

  const moniDetails = {
    name: "Moni",
    favouriteColor: "Lavender",
    favouriteDress: "Oversized clothes",
    favouriteFoods: ["Cakes", "Ice cream", "KitKat", "Khichdi"],
    dislikes: ["Coffee"],
    likes: ["Horror movies"],
    talents: ["Drawing", "Sleeping", "Drama"],
    dob: "01/07/2005",
    anniversary: "26/12/2025",
    anniversaryNote: "the day we met",
    proposalDate: "08/02/2026",
    proposalNote: "the day I proposed",
    favouriteIcecream: "Vanilla",
  };

  const orbitDetails = [
    { icon: Palette, title: "Lavender", subtitle: "favourite color", angle: 0 },
    { icon: Shirt, title: "Oversized", subtitle: "comfort fit", angle: 51 },
    { icon: Cake, title: "Cakes", subtitle: "sweet galaxy", angle: 102 },
    { icon: IceCream2, title: "Vanilla", subtitle: "ice cream", angle: 153 },
    { icon: Coffee, title: "No Coffee", subtitle: "strictly rejected", angle: 204 },
    { icon: Sparkles, title: "Horror", subtitle: "movie nights", angle: 255 },
    { icon: Brush, title: "Drawing", subtitle: "one of her powers", angle: 306 },
  ];

  const stars = useMemo(
    () =>
      Array.from({ length: 90 }).map((_, i) => ({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: Math.random() * 2.4 + 0.7,
        duration: Math.random() * 4 + 2.5,
        delay: Math.random() * 2,
      })),
    []
  );

  const dateCards = [
    ["Birth Orbit", moniDetails.dob, "the beginning of her galaxy"],
    ["Anniversary", moniDetails.anniversary, moniDetails.anniversaryNote],
    ["Proposal", moniDetails.proposalDate, moniDetails.proposalNote],
  ];

  return (
    <main className="relative h-screen w-screen overflow-y-auto overflow-x-hidden scroll-smooth bg-[#030008] text-white">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,#21103f_0%,#080212_48%,#020006_100%)]" />

      <div className="fixed left-[8%] top-[8%] h-[420px] w-[420px] rounded-full bg-purple-400/10 blur-[120px]" />
      <div className="fixed bottom-[10%] right-[7%] h-[520px] w-[520px] rounded-full bg-pink-400/10 blur-[150px]" />
      <div className="fixed left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-400/5 blur-[180px]" />

      <div className="pointer-events-none fixed inset-0">
        {stars.map((star) => (
          <motion.span
            key={star.id}
            className="absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.75)]"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
            }}
            animate={{ opacity: [0.12, 1, 0.12], scale: [1, 1.8, 1] }}
            transition={{
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="relative z-20 mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(`/year/${slug}/home`)}
            className="group flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.22em] text-purple-200/70 backdrop-blur-xl transition hover:border-pink-300/30 hover:text-white"
          >
            <ArrowLeft size={14} />
            Return Core
          </motion.button>

          <LogoutButton />
        </header>

        <section className="mt-12 text-center">
          <h1 className="mt-6 bg-gradient-to-r from-white via-purple-100 to-pink-200 bg-clip-text text-5xl font-extralight tracking-tight text-transparent md:text-7xl">
            Universe of Her
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm font-light leading-relaxed tracking-wide text-purple-100/60 md:text-base">
            Some people are not just remembered. They become entire worlds.
          </p>
        </section>

        <section className="relative mx-auto mt-16 flex min-h-[620px] max-w-[900px] items-center justify-center overflow-visible py-16">
          <div className="absolute h-[min(84vw,560px)] w-[min(84vw,560px)] rounded-full border border-purple-200/10" />
          <div className="absolute h-[min(66vw,430px)] w-[min(66vw,430px)] rounded-full border border-pink-200/10" />
          <div className="absolute h-[min(48vw,300px)] w-[min(48vw,300px)] rounded-full border border-white/5" />

          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
            className="absolute h-[min(84vw,560px)] w-[min(84vw,560px)] rounded-full"
          >
            {orbitDetails.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="absolute left-1/2 top-1/2"
                  style={{
                    transform: `rotate(${item.angle}deg) translate(clamp(140px,22vw,240px)) rotate(-${item.angle}deg) translate(-50%, -50%)`,
                  }}
                >
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{
                      duration: 80,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    whileHover={{ scale: 1.08 }}
                    className="group relative flex h-24 w-24 flex-col items-center justify-center rounded-full border border-white/10 bg-white/[0.055] text-center shadow-[0_0_45px_rgba(216,180,254,0.16)] backdrop-blur-2xl sm:h-28 sm:w-28"
                  >
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-300/25 via-pink-300/10 to-indigo-400/20" />
                    <div className="absolute -inset-3 rounded-full bg-purple-300/0 blur-2xl transition group-hover:bg-purple-300/25" />

                    <div className="relative z-10 flex flex-col items-center px-2">
                      <Icon className="mb-2 h-4 w-4 text-purple-100 sm:h-5 sm:w-5" />
                      <p className="text-[10px] font-medium text-white sm:text-[12px]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[8px] uppercase tracking-[0.12em] text-purple-100/55 sm:text-[9px]">
                        {item.subtitle}
                      </p>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </motion.div>

          <motion.div
            animate={{ scale: [1, 1.035, 1], y: [0, -6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-30 flex h-[220px] w-[220px] flex-col items-center justify-center overflow-hidden rounded-full border border-purple-100/20 bg-white/[0.06] text-center shadow-[0_0_130px_rgba(168,85,247,0.32)] backdrop-blur-3xl sm:h-[260px] sm:w-[260px]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-300/30 via-pink-300/15 to-indigo-400/25" />
            <div className="absolute -inset-10 rounded-full bg-purple-300/20 blur-3xl" />

            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
              className="absolute inset-5 rounded-full border border-dashed border-purple-100/15"
            />

            <div className="relative z-10">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-purple-200/20 bg-black/25 sm:mb-5 sm:h-16 sm:w-16">
                <Moon className="h-7 w-7 text-purple-100 sm:h-8 sm:w-8" />
              </div>

              <h2 className="text-3xl font-extralight tracking-wide text-white sm:text-4xl">
                Moni
              </h2>

              <p className="mt-2 text-xs uppercase tracking-[0.25em] text-purple-100/60 sm:text-sm">
                Lavender soul
              </p>

              <div className="mt-5 space-y-2 text-xs font-light text-purple-100/75 sm:text-sm">
                <p>DOB · {moniDetails.dob}</p>
                <p>Room · 314</p>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="mt-24 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {[
            {
              title: "Sweet Galaxy",
              text: "Cakes, Ice cream, KitKat",
              icon: Heart,
              gradient: "from-pink-400/20 via-orange-300/10 to-transparent",
            },
            {
              title: "Comfort Orbit",
              text: "Oversized clothes, khichdi, vanilla ice cream",
              icon: Bed,
              gradient: "from-purple-400/20 via-indigo-300/10 to-transparent",
            },
            {
              title: "Midnight Side",
              text: "Horror movies, drama, sleeping",
              icon: Drama,
              gradient: "from-indigo-400/20 via-pink-300/10 to-transparent",
            },
          ].map((planet, index) => {
            const Icon = planet.icon;

            return (
              <motion.div
                key={planet.title}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -8 }}
                className="relative overflow-hidden rounded-[2.4rem] border border-white/10 bg-white/[0.04] p-8 backdrop-blur-2xl"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${planet.gradient}`}
                />

                <div className="relative z-10">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-black/20">
                    <Icon className="h-6 w-6 text-purple-100" />
                  </div>

                  <h3 className="text-2xl font-extralight text-white">
                    {planet.title}
                  </h3>

                  <p className="mt-5 text-sm font-light leading-relaxed text-purple-100/65">
                    {planet.text}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </section>

        <section className="relative mt-28">
          <div className="absolute left-1/2 top-[52px] hidden h-[2px] w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-purple-300/25 to-transparent md:block" />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {dateCards.map(([title, date, note], index) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="relative rounded-[2rem] border border-purple-300/10 bg-white/[0.04] p-7 text-center backdrop-blur-2xl"
              >
                <div className="absolute left-1/2 top-0 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-300 shadow-[0_0_18px_rgba(216,180,254,0.9)] md:block" />

                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/20">
                  <CalendarDays className="h-5 w-5 text-purple-100" />
                </div>

                <p className="text-[10px] uppercase tracking-[0.22em] text-purple-200/45">
                  {title}
                </p>

                <h3 className="mt-4 text-2xl font-extralight text-white">
                  {date}
                </h3>

                <p className="mt-3 text-sm font-light leading-relaxed text-purple-100/60">
                  {note}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="relative mt-32 overflow-hidden rounded-[3rem] border border-purple-300/10 bg-gradient-to-br from-purple-400/10 via-pink-300/5 to-indigo-400/10 p-8 text-center backdrop-blur-3xl sm:p-12">
          <motion.div
            animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-300/20 blur-[100px]"
          />

          <div className="relative z-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-purple-200/55">
              Lavender Theme
            </p>

            <h2 className="mt-5 bg-gradient-to-r from-purple-100 via-pink-100 to-indigo-100 bg-clip-text text-4xl font-extralight text-transparent md:text-5xl">
              Her color is lavender.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm font-light leading-relaxed text-purple-100/65 md:text-base">
              soft, calm, impossible to ignore.
            </p>
          </div>
        </section>

        <footer className="relative mt-28 text-center">
          <motion.div
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2 backdrop-blur-xl"
          >
            <Star className="h-3 w-3 text-purple-200" />

            <p className="text-[10px] uppercase tracking-[0.28em] text-purple-100/55">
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
          background: rgba(255,255,255,0.02);
        }

        ::-webkit-scrollbar-thumb {
          background: rgba(196,181,253,0.22);
          border-radius: 999px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(216,180,254,0.45);
        }

        html {
          scroll-behavior: smooth;
        }
      `}</style>
    </main>
  );
}