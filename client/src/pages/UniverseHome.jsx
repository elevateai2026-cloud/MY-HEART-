import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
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
  Pause,
  Play,
} from "lucide-react";
import LogoutButton from "../components/LogoutButton";
import { useMoniAccess } from "../lib/moni-access";
import GlobalMusicPlayer1 from "../musicplayer/GlobalMusicPlayer1";
import "./UniverseOrbit.css";

export default function UniverseHome() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const access = useMoniAccess();
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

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

  return (
    <main className="moni-worlds-page relative overflow-hidden bg-[#04020b] text-white">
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
          animate={reduceMotion ? {opacity: .6} : {opacity: [0.18, 1, 0.18], scale: [1, 1.8, 1]}}
          transition={{
            duration: 3 + (index % 4),
            repeat: reduceMotion ? 0 : Infinity,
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

        <div className="flex items-center gap-2">
          {access.role === "admin" && access.rolesEnabled && (
            <button type="button" onClick={() => navigate(`/year/${slug}/users`)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#dfa963] bg-[#160d19]/70 px-2.5 py-1.5 text-xs text-[#ffda9b] backdrop-blur-xl transition hover:bg-[#332017] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffcc84] sm:gap-2 sm:px-4 sm:text-sm">
              <Sparkle className="size-3.5" aria-hidden="true" /> Users
            </button>
          )}
          <LogoutButton inline />
        </div>
      </header>

      <section className="moni-orbit-field relative z-20" aria-label="Worlds in MoniVerse">
        <div className="moni-orbit-stage" data-paused={paused}>
          <div className="moni-orbit-ring" aria-hidden="true" />
          <div className="moni-orbit-center">
            <Star aria-hidden="true" />
            <strong>Choose a world</strong>
            <span>{worlds.length ? "Tap a planet" : "No worlds enabled"}</span>
          </div>
          <div className="moni-orbit-track">
            {worlds.map((world, index) => {
              const Icon = world.icon;
              const angle = (-90 + index * 360 / worlds.length) * Math.PI / 180;
              return (
                <div key={world.path} className="moni-world-position"
                  style={{ left: `${50 + 37 * Math.cos(angle)}%`, top: `${50 + 37 * Math.sin(angle)}%` }}>
                  <div className="moni-world-upright">
                    <button type="button" className={`moni-orbit-world bg-gradient-to-br ${world.planet}`}
                      onClick={() => navigate(`/year/${slug}/${world.path}`)} aria-label={world.title}>
                      <Icon aria-hidden="true" />
                      <span>{world.title}</span>
                      <small>{world.subtitle}</small>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {worlds.length > 0 && (
          <button type="button" className="moni-orbit-toggle" onClick={() => setPaused(value => !value)}>
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            {paused ? "Resume orbit" : "Pause orbit"}
          </button>
        )}
      </section>
    </main>
  );
}
