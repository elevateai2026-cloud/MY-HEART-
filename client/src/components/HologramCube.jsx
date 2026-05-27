import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Volume2,
  VolumeX,
} from "lucide-react";

import { motion } from "framer-motion";

export default function GlobalMusicPlayer() {
  const audioRef = useRef(null);

  const [isMuted, setIsMuted] =
    useState(false);

  const [started, setStarted] =
    useState(false);

  /*
    AUTOPLAY HANDLER
    Because browsers fear joy.
  */
  useEffect(() => {
    const startMusic = async () => {
      if (!started && audioRef.current) {
        try {
          audioRef.current.volume = 0.35;

          await audioRef.current.play();

          setStarted(true);
        } catch (err) {
          console.log(err);
        }
      }
    };

    window.addEventListener(
      "click",
      startMusic
    );

    return () => {
      window.removeEventListener(
        "click",
        startMusic
      );
    };
  }, [started]);

  /*
    TOGGLE MUTE
  */
  const toggleMute = () => {
    if (!audioRef.current) return;

    audioRef.current.muted = !isMuted;

    setIsMuted(!isMuted);
  };

  return (
    <>
      {/* AUDIO */}
      <audio
        ref={audioRef}
        src="/music/moniverse-theme.mp3"
        loop
        preload="auto"
      />

      {/* MAIN CONTAINER */}
      <motion.div
        initial={{
          opacity: 0,
          y: 40,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 1.2,
        }}
        className="fixed bottom-6 right-6 z-[999]"
      >
        {/* FLOATING WRAPPER */}
        <motion.div
          animate={{
            y: [0, -6, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative"
        >
          {/* OUTER GLOW */}
          <div className="absolute inset-0 rounded-full bg-cyan-400/20 blur-3xl" />

          {/* RADAR PULSE */}
          <motion.div
            animate={{
              scale: [1, 1.8],
              opacity: [0.5, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 rounded-full border border-cyan-400/30"
          />

          {/* SECOND PULSE */}
          <motion.div
            animate={{
              scale: [1, 2.2],
              opacity: [0.35, 0],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 rounded-full border border-fuchsia-500/20"
          />

          {/* ROTATING RING */}
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute -inset-3 rounded-full border border-dashed border-cyan-400/40"
          />

          {/* INNER RING */}
          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute -inset-1 rounded-full border border-fuchsia-400/30"
          />

          {/* PARTICLE DOTS */}
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0"
          >
            <div className="absolute left-1/2 top-[-6px] h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />

            <div className="absolute bottom-[-4px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-fuchsia-400 shadow-[0_0_10px_#d946ef]" />
          </motion.div>

          {/* MAIN BUTTON */}
          <motion.button
            whileHover={{
              scale: 1.08,
            }}
            whileTap={{
              scale: 0.94,
            }}
            onClick={toggleMute}
            className="
              relative
              flex
              h-20
              w-20
              items-center
              justify-center
              overflow-hidden
              rounded-full
              border
              border-cyan-400/20
              bg-black/30
              backdrop-blur-2xl
              shadow-[0_0_40px_rgba(34,211,238,0.25)]
            "
          >
            {/* GRADIENT CORE */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.2),transparent_70%)]" />

            {/* HOLOGRAM GRID */}
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:10px_10px]" />

            {/* ENERGY SHIMMER */}
            <motion.div
              animate={{
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-transparent to-fuchsia-500/10"
            />

            {/* ICON */}
            <motion.div
              animate={{
                scale: isMuted
                  ? [1, 0.92, 1]
                  : [1, 1.08, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              className="relative z-10"
            >
              {isMuted ? (
                <VolumeX className="h-7 w-7 text-fuchsia-300 drop-shadow-[0_0_12px_rgba(217,70,239,0.8)]" />
              ) : (
                <Volume2 className="h-7 w-7 text-cyan-200 drop-shadow-[0_0_14px_rgba(34,211,238,1)]" />
              )}
            </motion.div>

            {/* STATUS TEXT */}
            <div className="absolute bottom-2 text-[9px] uppercase tracking-[0.35em] text-white/40">
              {isMuted
                ? "Muted"
                : "Live"}
            </div>
          </motion.button>
        </motion.div>
      </motion.div>
    </>
  );
}