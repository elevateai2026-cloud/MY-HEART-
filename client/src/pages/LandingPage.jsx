import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { Sparkles, Compass } from "lucide-react";
import LogoutButton from "../components/LogoutButton";
import GlobalMusicPlayer from "../musicplayer/GlobalMusicPlayer";

const seeded = (index) => {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const supernovaParticles = Array.from({ length: 64 }, (_, id) => {
  const angle = (Math.PI * 2 * id) / 64;
  const distance = 260 + seeded(id * 4) * 420;
  return {
    id,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: 2 + seeded(id * 4 + 1) * 4,
    delay: seeded(id * 4 + 2) * 0.18,
    duration: 1.5 + seeded(id * 4 + 3) * 0.9,
  };
});

export default function LandingPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [isActivating, setIsActivating] = useState(false);
  const supernovaSoundRef = useRef(null);
  const entryTimer = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => () => window.clearTimeout(entryTimer.current), []);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 28, stiffness: 120 };
  const bgX = useSpring(useTransform(mouseX, [-500, 500], [-10, 10]), springConfig);
  const bgY = useSpring(useTransform(mouseY, [-500, 500], [-10, 10]), springConfig);
  const midX = useSpring(useTransform(mouseX, [-500, 500], [-18, 18]), springConfig);
  const midY = useSpring(useTransform(mouseY, [-500, 500], [-18, 18]), springConfig);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX - window.innerWidth / 2);
      mouseY.set(e.clientY - window.innerHeight / 2);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  const handlePortalActivation = () => {
    if (entryTimer.current !== null || isActivating) return;
    const home = `/year/${encodeURIComponent(slug)}/home`;
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigate(home);
      return;
    }
    setIsActivating(true);
    if (supernovaSoundRef.current) {
      supernovaSoundRef.current.currentTime = 0;
      supernovaSoundRef.current.volume = 0.8;
      void supernovaSoundRef.current.play().catch(() => {});
    }
    entryTimer.current = window.setTimeout(() => navigate(home), 2400);
  };

  const dustParticles = [
    { id: 1, top: "12%", left: "18%", size: 2, delay: 0.3, duration: 4 },
    { id: 2, top: "25%", left: "75%", size: 3, delay: 0.8, duration: 6 },
    { id: 3, top: "45%", left: "12%", size: 1, delay: 1.2, duration: 5 },
    { id: 4, top: "68%", left: "82%", size: 2, delay: 0.1, duration: 7 },
    { id: 5, top: "80%", left: "28%", size: 3, delay: 1.5, duration: 4 },
    { id: 6, top: "15%", left: "45%", size: 2, delay: 2.0, duration: 6 },
    { id: 7, top: "55%", left: "88%", size: 2, delay: 0.5, duration: 5 },
    { id: 8, top: "88%", left: "62%", size: 1, delay: 1.8, duration: 8 },
  ];

  return (
    <MotionConfig reducedMotion="user"><div className="relative flex min-h-[100svh] w-full select-none flex-col items-center justify-between overflow-hidden bg-[#020205] px-4 py-5 text-[#f4f4f7] sm:px-6 sm:py-6 md:px-8 md:py-7">
      <GlobalMusicPlayer />
      <audio ref={supernovaSoundRef} src="/sounds/explosion.mp3" preload="auto" />
      <div
        className="pointer-events-none absolute inset-0 z-50 mix-blend-multiply"
        style={{
          background:
            "radial-gradient(circle, transparent 28%, rgba(0,0,0,0.92) 100%)",
        }}
      />

      <motion.div
        style={{ x: bgX, y: bgY }}
        animate={{ scale: isActivating ? 1.35 : 1 }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <div
          className="absolute left-1/4 top-1/5 h-[420px] w-[420px] rounded-full opacity-25 blur-[110px] sm:h-[520px] sm:w-[520px]"
          style={{
            background:
              "radial-gradient(circle, rgba(76,29,149,0.45) 0%, rgba(15,23,42,0) 70%)",
          }}
        />
        <div
          className="absolute bottom-1/5 right-1/4 h-[460px] w-[460px] rounded-full opacity-25 blur-[120px] sm:h-[560px] sm:w-[560px]"
          style={{
            background:
              "radial-gradient(circle, rgba(249,115,22,0.22) 0%, rgba(15,23,42,0) 70%)",
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[150px] sm:h-[760px] sm:w-[760px]"
          style={{
            background:
              "radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(0,0,0,0) 65%)",
          }}
        />
      </motion.div>

      <motion.div style={{ x: midX, y: midY }} className="pointer-events-none absolute inset-0 z-10">
        {dustParticles.map((star) => (
          <motion.div
            key={star.id}
            className="absolute rounded-full bg-white opacity-40 shadow-[0_0_8px_rgba(255,255,255,0.8)]"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
            }}
            animate={{
              opacity: isActivating ? [0.3, 1, 0.2] : [0.16, 0.65, 0.16],
              scale: isActivating ? [1, 2.2, 0.8] : [0.9, 1.2, 0.9],
            }}
            transition={{
              duration: isActivating ? 0.8 : star.duration,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </motion.div>

      <div className="absolute top-5 left-0 z-40 flex w-full items-center justify-between px-4 sm:px-6 md:px-8">

  <motion.div
    initial={{ opacity: 0, y: -14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.1,
    }}
  >
    <div className="inline-flex items-center gap-2 rounded-full border border-orange-300/10 bg-white/[0.025] px-3.5 py-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] backdrop-blur-md">
      <Sparkles className="h-3 w-3 text-orange-300" />
      <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-orange-100/70 sm:text-[10px]">
        Universe Restored
      </span>
    </div>
  </motion.div>

  <LogoutButton />
</div>

      <div className="z-30 flex w-full max-w-5xl flex-1 flex-col items-center justify-center">
        <div className="mb-4 text-center sm:mb-5 md:mb-6">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: isActivating ? [1, 0.8, 0] : 1, y: 0 }}
            transition={{ duration: isActivating ? 1.7 : 1.7, ease: [0.16, 1, 0.3, 1], delay: isActivating ? 0 : 0.25 }}
            className="bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-3xl font-extralight tracking-tight text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Welcome back, Moni.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: isActivating ? [0.62, 0] : 0.62 }}
            transition={{ duration: isActivating ? 1.2 : 1.8, ease: "easeInOut", delay: isActivating ? 0 : 0.9 }}
            className="mx-auto mt-3 max-w-md text-[10px] font-light tracking-[0.18em] text-indigo-100/80 sm:text-xs md:text-sm"
          >
            This year’s constellation has been waiting for you.
          </motion.p>
        </div>

        <div className="relative my-1 flex h-[210px] w-[210px] items-center justify-center sm:h-[250px] sm:w-[250px] md:h-[285px] md:w-[285px]">
          <div
            className="pointer-events-none absolute inset-0 opacity-50 mix-blend-screen"
            style={{
              background:
                "radial-gradient(circle, rgba(251,146,60,0.18) 0%, transparent 70%)",
            }}
          />

          <AnimatePresence>
            {isActivating && (
              <>
                <motion.div
                  initial={{ opacity: 0, scale: 0.45 }}
                  animate={{ opacity: [0, 0.85, 0], scale: [0.45, 3.8] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.5, ease: "easeOut" }}
                  className="absolute z-0 h-[520px] w-[520px] rounded-full blur-3xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,153,51,0.5) 22%, rgba(168,85,247,0.28) 46%, transparent 78%)",
                  }}
                />

                {[0, 1, 2, 3].map((ring) => (
                  <motion.div
                    key={ring}
                    initial={{ opacity: 0.9, scale: 0.2 }}
                    animate={{ opacity: [0.9, 0.35, 0], scale: [0.2, 2.3 + ring * 0.85] }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 2.1,
                      delay: ring * 0.14,
                      ease: "easeOut",
                    }}
                    className="absolute z-10 h-[170px] w-[170px] rounded-full border border-orange-100/50 shadow-[0_0_45px_rgba(251,146,60,0.7)]"
                  />
                ))}

                {supernovaParticles.map((particle) => (
                  <motion.div
                    key={particle.id}
                    initial={{
                      x: 0,
                      y: 0,
                      opacity: 1,
                      scale: 1,
                    }}
                    animate={{
                      x: particle.x,
                      y: particle.y,
                      opacity: [1, 1, 0],
                      scale: [1, 2.3, 0],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: particle.duration,
                      delay: particle.delay,
                      ease: "easeOut",
                    }}
                    className="absolute z-30 rounded-full bg-orange-100 shadow-[0_0_14px_rgba(255,237,213,1)]"
                    style={{
                      width: particle.size,
                      height: particle.size,
                    }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>

          <motion.div
            className="absolute h-[115%] w-[115%] rounded-full border border-dashed border-orange-300/10"
            animate={{ rotate: 360, scale: isActivating ? [1, 1.4, 2.6] : 1, opacity: isActivating ? [1, 0.7, 0] : 1 }}
            transition={{ duration: isActivating ? 1.7 : 90, repeat: isActivating ? 0 : Infinity, ease: "linear" }}
          />

          <motion.div
            className="absolute h-full w-full rounded-full border border-white/[0.035]"
            animate={{ rotate: -360, scale: isActivating ? [1, 1.8, 3.2] : 1, opacity: isActivating ? [1, 0.5, 0] : 1 }}
            transition={{ duration: isActivating ? 1.9 : 60, repeat: isActivating ? 0 : Infinity, ease: "linear" }}
          />

          <motion.div
            className="absolute flex h-[78%] w-[78%] items-center justify-center rounded-full border border-orange-200/10"
            animate={{ rotate: 180 }}
            transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
          >
            <div className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300 shadow-[0_0_10px_rgba(251,146,60,1)]" />
          </motion.div>

          <motion.div
            className="absolute h-[64%] w-[64%] rounded-full border border-amber-300/10"
            animate={{ rotate: -180 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          >
            <div className="absolute bottom-0 right-1/4 h-1 w-1 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,1)]" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.35 }}
            animate={{
              opacity: isActivating ? [0.95, 1, 1, 0] : 0.88,
              scale: isActivating ? [1, 1.35, 2.35, 5.8] : [0.98, 1.025, 0.98],
              rotate: isActivating ? [0, 12, -16, 30] : 0,
              filter: isActivating
                ? [
                    "brightness(1) saturate(1)",
                    "brightness(2.2) saturate(1.7)",
                    "brightness(4.8) saturate(2.4)",
                    "brightness(8) saturate(0)",
                  ]
                : "brightness(1)",
              boxShadow: isActivating
                ? [
                    "0 0 70px 20px rgba(249,115,22,0.8), inset 0 0 70px 20px rgba(255,237,213,0.7)",
                    "0 0 180px 65px rgba(249,115,22,1), inset 0 0 120px 42px rgba(255,237,213,1)",
                    "0 0 320px 120px rgba(255,255,255,1), inset 0 0 160px 60px rgba(255,255,255,1)",
                    "0 0 520px 220px rgba(255,255,255,1), inset 0 0 220px 90px rgba(255,255,255,1)",
                  ]
                : "0 0 58px 10px rgba(249,115,22,0.34), inset 0 0 42px 6px rgba(251,146,60,0.24)",
            }}
            transition={{
              opacity: { duration: isActivating ? 2.25 : 4, ease: "easeInOut" },
              scale: {
                duration: isActivating ? 2.25 : 4,
                ease: isActivating ? [0.76, 0, 0.24, 1] : "easeInOut",
                repeat: isActivating ? 0 : Infinity,
              },
              rotate: { duration: 2.25, ease: "easeInOut" },
              filter: { duration: 2.25, ease: "easeInOut" },
              boxShadow: {
                duration: isActivating ? 2.25 : 4,
                ease: "easeInOut",
                repeat: isActivating ? 0 : Infinity,
              },
            }}
            className="relative z-20 flex h-[44%] w-[44%] items-center justify-center overflow-hidden rounded-full border border-orange-100/20 bg-gradient-to-br from-[#fff7cc] via-[#ff9d00] to-[#ff4d00]"
          >
            <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.95)_0%,rgba(255,200,80,0.9)_18%,rgba(255,120,0,0.75)_42%,transparent_75%)]" />

<div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-orange-300/40 blur-3xl" />

<div className="absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-yellow-200/35 blur-3xl" />
            <div className="h-[88%] w-[88%] rounded-full border border-white/10 bg-[radial-gradient(circle_at_center,#fff7d6_0%,#ffcf5a_18%,#ff9500_45%,#ff5e00_75%,#5c1400_100%)] shadow-[inset_0_0_60px_rgba(255,255,255,0.55)]" />
          </motion.div>

          <button
            type="button"
            aria-label="Ignite the star"
            disabled={isActivating}
            onClick={handlePortalActivation}
            className="absolute z-40 h-[44%] w-[44%] cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-orange-200 disabled:pointer-events-none"
          />

          <AnimatePresence>
            {isActivating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.55 }}
                animate={{ opacity: [0, 1, 0.8, 0], scale: [0.55, 1.6, 3.4, 6] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.15, ease: "easeOut" }}
                className="absolute z-20 h-[68%] w-[68%] rounded-full bg-orange-100/65 blur-md mix-blend-screen"
              />
            )}
          </AnimatePresence>

          <motion.div
            animate={{
              opacity: isActivating ? [0.4, 1, 0] : [0.25, 0.5, 0.25],
              scale: isActivating ? [1, 2.4, 6.5] : 1,
            }}
            transition={{
              duration: isActivating ? 2.3 : 3,
              ease: "easeInOut",
              repeat: isActivating ? 0 : Infinity,
            }}
            className="pointer-events-none absolute z-10 h-[1px] w-60 rotate-[35deg] bg-gradient-to-r from-transparent via-orange-200/70 to-transparent blur-[1px] sm:w-72"
          />
        </div>

        <div className="mt-3 flex flex-col items-center justify-center sm:mt-4">
          <motion.button
            onClick={handlePortalActivation}
            disabled={isActivating}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: isActivating ? [1, 0] : 1, y: 0 }}
            whileHover={
              isActivating
                ? {}
                : { scale: 1.02, boxShadow: "0 0 30px rgba(249,115,22,0.38)" }
            }
            whileTap={isActivating ? {} : { scale: 0.98 }}
            transition={{
              opacity: { duration: isActivating ? 0.8 : 1.3, delay: isActivating ? 0 : 1.45 },
              y: { duration: 1.3, delay: 1.45, ease: [0.16, 1, 0.3, 1] },
              boxShadow: { duration: 0.3 },
            }}
            className="group relative cursor-pointer overflow-hidden rounded-full border border-orange-300/25 bg-orange-950/20 px-6 py-3 backdrop-blur-xl disabled:cursor-default sm:px-8"
          >
            <motion.div
              className="absolute inset-0 -translate-x-full bg-gradient-to-r from-orange-600/0 via-orange-400/25 to-orange-600/0"
              animate={
                isActivating
                  ? { translateX: "100%" }
                  : { translateX: ["-100%", "100%"] }
              }
              transition={{
                duration: isActivating ? 0.5 : 3,
                repeat: isActivating ? 0 : Infinity,
                ease: "linear",
                repeatDelay: isActivating ? 0 : 1,
              }}
            />

            <span className="relative flex items-center gap-3 text-[10px] font-light uppercase tracking-[0.22em] text-orange-50 transition-colors duration-300 group-hover:text-white sm:text-xs">
              <Compass
                className={`h-4 w-4 text-orange-300/80 group-hover:text-orange-200 ${
                  isActivating ? "animate-spin" : ""
                }`}
                style={{ animationDuration: "1s" }}
              />
              {isActivating ? "Supernova Ignition..." : "Enter the Universe"}
            </span>
          </motion.button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isActivating ? [1, 0] : 1 }}
        transition={{ duration: isActivating ? 0.9 : 1.7, delay: isActivating ? 0 : 1.8 }}
        className="z-40"
      >
        <p className="text-center text-[8px] font-light tracking-[0.22em] text-orange-100/80 drop-shadow-[0_0_10px_rgba(251,191,36,0.28)] sm:text-[10px]">
          Every year leaves another star behind.
        </p>
      </motion.div>

      <AnimatePresence>
        {isActivating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.16, 0.31, 0] }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 2.35,
              times: [0, 0.28, 0.62, 1],
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute inset-0 z-[100] bg-[#fff0cb]"
          />
        )}
      </AnimatePresence>
    </div></MotionConfig>
  );
}