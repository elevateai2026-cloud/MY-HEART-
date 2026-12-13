import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Compass,
  Mail,
  Image,
  Sparkles,
  Sparkle,
  Map,
  Star,
  Heart,
  Rocket,
} from "lucide-react";
import LogoutButton from "../components/LogoutButton";
import { useMoniAccess } from "../lib/moni-access";
import GlobalMusicPlayer1 from "../musicplayer/GlobalMusicPlayer1";

export default function UniverseHome() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const access=useMoniAccess();

  const worlds = [
    {
      title: "Moments Planet",
      subtitle: "folders of our universe",
      path: "moments",
      icon: Sparkles,
      planet: "from-amber-400 via-orange-500 to-pink-500",
    },
    {
      title: "Parallel Universe",
      subtitle: "what if our stars chose differently",
      path: "parallel-universe",
      icon: Heart,
      planet: "from-purple-500 via-indigo-500 to-fuchsia-600",
    },
    {
      title: "Birthday Quest",
      subtitle: "restore the stars",
      path: "quiz",
      icon: Map,
      planet: "from-violet-500 via-fuchsia-500 to-pink-500",
    },
    {
      title: "Future Orbit",
      subtitle: "where our stars will travel next",
      path: "future-plans",
      icon: Rocket,
      planet: "from-emerald-400 via-teal-500 to-cyan-500",
    },
    {
      title: "Memory Timeline",
      subtitle: "where our universe learned gravity",
      path: "timeline",
      icon: Compass,
      planet: "from-orange-500 via-pink-500 to-red-500",
    },
    {
      title: "Letter Vault",
      subtitle: "words hidden behind stars",
      path: "letters",
      icon: Mail,
      planet: "from-indigo-500 via-purple-500 to-pink-500",
    },
    {
      title: "Gallery",
      subtitle: "moments became galaxies",
      path: "gallery",
      icon: Image,
      planet: "from-cyan-400 via-indigo-500 to-purple-600",
    },
  ].filter(world=>access.role==="admin"||access.worlds.includes(world.path));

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

  const orbitSize = 540;
  const orbitRadius = orbitSize / 2;
  const planetRadius = 210;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#04020b] text-white">
      <GlobalMusicPlayer1 />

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

        {access.role==="admin"&&access.rolesEnabled && (
          <button type="button" onClick={()=>navigate(`/year/${slug}/users`)}
            className="fixed right-[8.15rem] top-4 z-[999] inline-flex min-h-9 items-center gap-2.5 rounded-full border border-[#dfa963] bg-[#160d19]/70 px-4 py-1.5 text-sm text-[#ffda9b] backdrop-blur-xl transition hover:bg-[#332017] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffcc84]">
            <Sparkle className="size-4" aria-hidden="true"/> Users
          </button>
        )}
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
            {worlds.length?"tap a planet":"No worlds enabled"}
          </span>
        </motion.div>

        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 65, repeat: Infinity, ease: "linear" }}
          className="absolute h-[540px] w-[540px] rounded-full"
        >
          <div className="absolute inset-0 rounded-full border border-dashed border-white/8" />

          {worlds.map((world, index) => {
            const Icon = world.icon;
            const angle = -90 + (index * 360) / worlds.length;

            const x =
              orbitRadius + planetRadius * Math.cos((angle * Math.PI) / 180);
            const y =
              orbitRadius + planetRadius * Math.sin((angle * Math.PI) / 180);

            return (
              <div
                key={world.title}
                className="absolute"
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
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

                      <p className="mt-1 text-[9px] font-light leading-tight text-white/70 ">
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