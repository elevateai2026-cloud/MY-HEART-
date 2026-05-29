import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  lazy,
  Suspense,
} from "react";

import { useNavigate, useParams } from "react-router-dom";

import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  AnimatePresence,
} from "framer-motion";

import { Sparkles, Compass } from "lucide-react";

import LogoutButton from "../components/LogoutButton";

/* ─────────────────────────────────────────────
   Lazy Loaded Explosion System
───────────────────────────────────────────── */
const SupernovaExplosion = lazy(() =>
  import("../components/SupernovaExplosion")
);

/* ─────────────────────────────────────────────
   Stable Dust Particles
───────────────────────────────────────────── */
const DUST_PARTICLES = [
  { id: 1, top: "12%", left: "18%", size: 2, delay: 0.3, duration: 4 },
  { id: 2, top: "25%", left: "75%", size: 3, delay: 0.8, duration: 6 },
  { id: 3, top: "45%", left: "12%", size: 1, delay: 1.2, duration: 5 },
  { id: 4, top: "68%", left: "82%", size: 2, delay: 0.1, duration: 7 },
  { id: 5, top: "80%", left: "28%", size: 3, delay: 1.5, duration: 4 },
  { id: 6, top: "15%", left: "45%", size: 2, delay: 2.0, duration: 6 },
  { id: 7, top: "55%", left: "88%", size: 2, delay: 0.5, duration: 5 },
  { id: 8, top: "88%", left: "62%", size: 1, delay: 1.8, duration: 8 },
];

export default function LandingPage() {
  const { slug } = useParams();

  const navigate = useNavigate();

  const [isActivating, setIsActivating] = useState(false);

  const supernovaSoundRef = useRef(null);

  /* ─────────────────────────────────────────────
     Mouse Parallax Motion
  ───────────────────────────────────────────── */
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = {
    damping: 28,
    stiffness: 120,
  };

  const bgX = useSpring(
    useTransform(mouseX, [-500, 500], [-10, 10]),
    springConfig
  );

  const bgY = useSpring(
    useTransform(mouseY, [-500, 500], [-10, 10]),
    springConfig
  );

  const midX = useSpring(
    useTransform(mouseX, [-500, 500], [-18, 18]),
    springConfig
  );

  const midY = useSpring(
    useTransform(mouseY, [-500, 500], [-18, 18]),
    springConfig
  );

  /* ─────────────────────────────────────────────
     Mouse Listener
  ───────────────────────────────────────────── */
  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX - window.innerWidth / 2);
      mouseY.set(e.clientY - window.innerHeight / 2);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseX, mouseY]);

  /* ─────────────────────────────────────────────
     Explosion Particles
  ───────────────────────────────────────────── */
  const supernovaParticles = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 48;

        const distance = 220 + Math.random() * 320;

        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          size: 2 + Math.random() * 3,
          delay: Math.random() * 0.15,
          duration: 1.2 + Math.random() * 0.7,
        };
      }),
    []
  );

  /* ─────────────────────────────────────────────
     Activation
  ───────────────────────────────────────────── */
  const handlePortalActivation = async () => {
    if (isActivating) return;

    setIsActivating(true);

    /* Audio */
    if (supernovaSoundRef.current) {
      try {
        supernovaSoundRef.current.currentTime = 0;
        supernovaSoundRef.current.volume = 0.8;

        await supernovaSoundRef.current.play();
      } catch (err) {
        console.log("Audio blocked:", err);
      }
    }

    /* Camera Shake */
    document.body.animate(
      [
        { transform: "translate(0px,0px)" },
        { transform: "translate(-4px,3px)" },
        { transform: "translate(5px,-3px)" },
        { transform: "translate(-3px,2px)" },
        { transform: "translate(4px,-2px)" },
        { transform: "translate(0px,0px)" },
      ],
      {
        duration: 350,
        iterations: 3,
        easing: "ease-in-out",
      }
    );

    /* Route Transition */
    setTimeout(() => {
      navigate(`/year/${slug}/home`);
    }, 2200);
  };

  return (
    <div className="relative flex h-screen w-screen select-none flex-col items-center justify-between overflow-hidden bg-[#020205] px-4 py-5 text-[#f4f4f7]">

      {/* Audio */}
      <audio
        ref={supernovaSoundRef}
        src="/sounds/explosion.mp3"
        preload="none"
      />

      {/* Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-50"
        style={{
          background:
            "radial-gradient(circle, transparent 28%, rgba(0,0,0,0.92) 100%)",
        }}
      />

      {/* Background Layers */}
      <motion.div
        style={{ x: bgX, y: bgY }}
        animate={{
          scale: isActivating ? 1.15 : 1,
        }}
        transition={{
          duration: 2,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <div
          className="absolute left-1/4 top-1/5 h-[420px] w-[420px] rounded-full opacity-20 blur-[80px]"
          style={{
            background:
              "radial-gradient(circle, rgba(76,29,149,0.45) 0%, transparent 70%)",
          }}
        />

        <div
          className="absolute bottom-1/5 right-1/4 h-[460px] w-[460px] rounded-full opacity-20 blur-[90px]"
          style={{
            background:
              "radial-gradient(circle, rgba(249,115,22,0.2) 0%, transparent 70%)",
          }}
        />

        <div
          className="absolute left-1/2 top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15 blur-[100px]"
          style={{
            background:
              "radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 65%)",
          }}
        />
      </motion.div>

      {/* Floating Stars */}
      <motion.div
        style={{ x: midX, y: midY }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        {DUST_PARTICLES.map((star) => (
          <motion.div
            key={star.id}
            className="absolute rounded-full bg-white opacity-40"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
            }}
            animate={{
              opacity: [0.15, 0.6, 0.15],
              scale: [0.9, 1.2, 0.9],
            }}
            transition={{
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </motion.div>

      {/* Top Header */}
      <div className="absolute top-5 left-0 z-40 flex w-full items-center justify-between px-4 sm:px-6 md:px-8">

        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1.2,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-300/10 bg-white/[0.025] px-3.5 py-1.5 backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-orange-300" />

            <span className="text-[10px] uppercase tracking-[0.28em] text-orange-100/70">
              Universe Restored
            </span>
          </div>
        </motion.div>

        <LogoutButton />
      </div>

      {/* Center Content */}
      <div className="z-30 flex w-full max-w-5xl flex-1 flex-col items-center justify-center">

        {/* Heading */}
        <div className="mb-6 text-center">

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{
              opacity: isActivating ? [1, 0.7, 0] : 1,
              y: 0,
            }}
            transition={{
              duration: 1.5,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-4xl font-extralight tracking-tight text-transparent sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Welcome back, Moni.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{
              opacity: isActivating ? [0.6, 0] : 0.6,
            }}
            transition={{
              duration: 1.5,
              delay: 0.5,
            }}
            className="mx-auto mt-3 max-w-md text-xs tracking-[0.16em] text-indigo-100/70"
          >
            This year's constellation has been waiting for you.
          </motion.p>
        </div>

        {/* Universe Core */}
        <div className="relative flex h-[260px] w-[260px] items-center justify-center">

          {/* Explosion */}
          <AnimatePresence>
            {isActivating && (
              <Suspense fallback={null}>
                <SupernovaExplosion
                  supernovaParticles={supernovaParticles}
                />
              </Suspense>
            )}
          </AnimatePresence>

          {/* Outer Ring */}
          <motion.div
            className="absolute h-[115%] w-[115%] rounded-full border border-dashed border-orange-300/10"
            animate={{ rotate: 360 }}
            transition={{
              duration: 90,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          {/* Middle Ring */}
          <motion.div
            className="absolute h-full w-full rounded-full border border-white/[0.035]"
            animate={{ rotate: -360 }}
            transition={{
              duration: 60,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          {/* Orbit Ring */}
          <motion.div
            className="absolute flex h-[78%] w-[78%] items-center justify-center rounded-full border border-orange-200/10"
            animate={{ rotate: 180 }}
            transition={{
              duration: 45,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-300" />
          </motion.div>

          {/* Core */}
          <motion.div
            animate={{
              opacity: [0.88, 1, 0.88],
              scale: [0.98, 1.03, 0.98],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative z-20 flex h-[44%] w-[44%] items-center justify-center overflow-hidden rounded-full border border-orange-100/20 bg-gradient-to-br from-[#fff7cc] via-[#ff9d00] to-[#ff4d00]"
          >
            <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.95)_0%,rgba(255,200,80,0.9)_18%,rgba(255,120,0,0.75)_42%,transparent_75%)]" />

            <div className="h-[88%] w-[88%] rounded-full border border-white/10 bg-[radial-gradient(circle_at_center,#fff7d6_0%,#ffcf5a_18%,#ff9500_45%,#ff5e00_75%,#5c1400_100%)]" />
          </motion.div>
        </div>

        {/* Button */}
        <div className="mt-5 flex flex-col items-center justify-center">

          <motion.button
            onClick={handlePortalActivation}
            disabled={isActivating}
            whileHover={
              isActivating
                ? {}
                : {
                    scale: 1.02,
                  }
            }
            whileTap={
              isActivating
                ? {}
                : {
                    scale: 0.98,
                  }
            }
            className="group relative overflow-hidden rounded-full border border-orange-300/25 bg-orange-950/20 px-7 py-3 backdrop-blur-xl"
          >
            <motion.div
              className="absolute inset-0 -translate-x-full bg-gradient-to-r from-orange-600/0 via-orange-400/25 to-orange-600/0"
              animate={{
                translateX: ["-100%", "100%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            <span className="relative flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-orange-50">

              <Compass
                className={`h-4 w-4 text-orange-300/80 ${
                  isActivating ? "animate-spin" : ""
                }`}
              />

              {isActivating
                ? "Supernova Ignition..."
                : "Enter the Universe"}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 1.6,
          delay: 1.4,
        }}
        className="z-40"
      >
        <p className="text-center text-[10px] tracking-[0.22em] text-orange-100/70">
          Every year leaves another star behind.
        </p>
      </motion.div>

      {/* White Flash */}
      <AnimatePresence>
        {isActivating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.3, 1, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 2,
              times: [0, 0.25, 0.6, 1],
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute inset-0 z-[100] bg-white"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

