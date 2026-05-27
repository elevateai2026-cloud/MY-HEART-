import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Volume2,
  VolumeX,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

export default function GlobalMusicPlayer() {
  const audioRef =
    useRef<HTMLAudioElement | null>(null);

  const [isMuted, setIsMuted] =
    useState(false);

  const [started, setStarted] =
    useState(false);

  const [hovered, setHovered] =
    useState(false);

  /*
    VISUALIZER DATA
  */
  const bars = useMemo(
    () => Array.from({ length: 40 }),
    []
  );

  /*
    AUTOPLAY INITIALIZER
  */
  useEffect(() => {
    const startMusic = async () => {
      if (!audioRef.current || started)
        return;

      try {
        audioRef.current.volume = 0.25;

        await audioRef.current.play();

        setStarted(true);
      } catch (err) {
        console.log(err);
      }
    };

    window.addEventListener(
      "click",
      startMusic
    );

    window.addEventListener(
      "touchstart",
      startMusic
    );

    return () => {
      window.removeEventListener(
        "click",
        startMusic
      );

      window.removeEventListener(
        "touchstart",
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
        preload="auto"
        loop
      />

      {/* ROOT */}
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.7,
          y: 60,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        transition={{
          duration: 1.4,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="fixed bottom-8 right-8 z-[999]"
      >
        {/* FLOAT */}
        <motion.div
          animate={{
            y: [0, -10, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative flex items-center justify-center"
          onMouseEnter={() =>
            setHovered(true)
          }
          onMouseLeave={() =>
            setHovered(false)
          }
        >
          {/* OUTER COSMIC GLOW */}
          <div className="absolute h-[260px] w-[260px] rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="absolute h-[180px] w-[180px] rounded-full bg-fuchsia-500/10 blur-2xl" />

          {/* RADAR WAVES */}
          {[0, 1].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [0.8, 2.6],
                opacity: [0.4, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                delay: i * 2,
                ease: "linear",
              }}
              className="absolute h-28 w-28 rounded-full border border-cyan-400/20"
            />
          ))}

          {/* OUTER RING */}
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute h-[220px] w-[220px] rounded-full border border-cyan-400/20"
          />

          {/* SEGMENTED RING */}
          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: "linear",
            }}
            className="
              absolute
              h-[180px]
              w-[180px]
              rounded-full
              border-[3px]
              border-transparent
              border-t-cyan-400/60
              border-r-fuchsia-500/50
            "
          />

          {/* HUD MARKERS */}
          {[0, 90, 180, 270].map(
            (deg) => (
              <div
                key={deg}
                className="absolute h-[2px] w-5 bg-cyan-400/70 shadow-[0_0_10px_#22d3ee]"
                style={{
                  transform: `rotate(${deg}deg) translateX(115px)`,
                }}
              />
            )
          )}

          {/* ORBIT PARTICLES */}
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute h-[170px] w-[170px]"
          >
            <div className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_20px_#22d3ee]" />

            <div className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-fuchsia-400 shadow-[0_0_15px_#d946ef]" />
          </motion.div>

          {/* AUDIO VISUALIZER */}
          <div className="absolute flex h-[170px] w-[170px] items-center justify-center">
            {bars.map((_, i) => {
              const rotation =
                (i * 360) / bars.length;

              return (
                <motion.div
                  key={i}
                  className={`
                    absolute
                    bottom-1/2
                    w-[2px]
                    rounded-full
                    origin-bottom
                    ${
                      isMuted
                        ? "bg-fuchsia-500/30"
                        : "bg-gradient-to-t from-cyan-400 to-fuchsia-500"
                    }
                  `}
                  style={{
                    transform: `rotate(${rotation}deg) translateY(-70px)`,
                  }}
                  animate={
                    !isMuted && started
                      ? {
                          height: [
                            10,
                            18 +
                              Math.random() * 25,
                            12,
                          ],
                          opacity: [
                            0.5,
                            1,
                            0.7,
                          ],
                        }
                      : {
                          height: 8,
                          opacity: 0.3,
                        }
                  }
                  transition={{
                    duration:
                      1.2 +
                      (i % 5) * 0.12,
                    repeat: Infinity,
                    repeatType:
                      "mirror",
                    ease: "easeInOut",
                  }}
                />
              );
            })}
          </div>

          {/* MAIN CORE */}
          <motion.button
            onClick={toggleMute}
            whileHover={{
              scale: 1.05,
            }}
            whileTap={{
              scale: 0.94,
            }}
            animate={{
              rotateX: hovered ? 6 : 0,
              rotateY: hovered ? -6 : 0,
            }}
            transition={{
              type: "spring",
              stiffness: 120,
              damping: 10,
            }}
            className={`
              relative
              z-50
              flex
              h-28
              w-28
              flex-col
              items-center
              justify-center
              overflow-hidden
              rounded-full
              border
              backdrop-blur-2xl
              transition-all
              duration-500
              ${
                isMuted
                  ? `
                    border-fuchsia-500/40
                    bg-black/60
                    shadow-[0_0_35px_rgba(217,70,239,0.25)]
                  `
                  : `
                    border-cyan-400/40
                    bg-black/40
                    shadow-[0_0_40px_rgba(34,211,238,0.35)]
                  `
              }
            `}
          >
            {/* INNER CORE */}
            <motion.div
              animate={{
                scale: [1, 1.08, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="
                absolute
                inset-3
                rounded-full
                bg-gradient-to-br
                from-cyan-500/10
                via-transparent
                to-fuchsia-500/10
                blur-xl
              "
            />

            {/* SHIMMER */}
            {!isMuted && (
              <motion.div
                animate={{
                  x: [
                    "-120%",
                    "220%",
                  ],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3,
                  ease: "linear",
                  repeatDelay: 2,
                }}
                className="
                  absolute
                  top-0
                  h-full
                  w-1/3
                  skew-x-12
                  bg-gradient-to-r
                  from-transparent
                  via-cyan-300/20
                  to-transparent
                "
              />
            )}

            {/* ICON */}
            <AnimatePresence mode="wait">
              {isMuted ? (
                <motion.div
                  key="muted"
                  initial={{
                    opacity: 0,
                    scale: 0.5,
                    rotate: -45,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.5,
                    rotate: 45,
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                >
                  <VolumeX className="h-8 w-8 text-fuchsia-400 drop-shadow-[0_0_14px_#d946ef]" />
                </motion.div>
              ) : (
                <motion.div
                  key="active"
                  initial={{
                    opacity: 0,
                    scale: 0.5,
                  }}
                  animate={{
                    opacity: 1,
                    scale: [1, 1.1, 1],
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.5,
                  }}
                  transition={{
                    scale: {
                      repeat:
                        Infinity,
                      duration: 2,
                    },
                    default: {
                      duration: 0.3,
                    },
                  }}
                >
                  <Volume2 className="h-8 w-8 text-cyan-300 drop-shadow-[0_0_18px_#22d3ee]" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* STATUS */}
            <div className="mt-2 flex items-center gap-1">
              <div
                className={`
                  h-1.5
                  w-1.5
                  rounded-full
                  ${
                    isMuted
                      ? "bg-fuchsia-500"
                      : "bg-cyan-400 animate-pulse"
                  }
                `}
              />

              <span
                className={`
                  text-[8px]
                  uppercase
                  tracking-[0.35em]
                  ${
                    isMuted
                      ? "text-fuchsia-400"
                      : "text-cyan-300"
                  }
                `}
              >
                {isMuted
                  ? "mute"
                  : "live"}
              </span>
            </div>

            {/* SUBTEXT */}
            <span className="mt-1 text-[7px] uppercase tracking-[0.2em] text-white/30">
              {started
                ? "system.active"
                : "system.ready"}
            </span>
          </motion.button>

          {/* MICRO PARTICLES */}
          {!isMuted && (
            <>
              <div className="absolute left-10 top-8 h-1 w-1 animate-ping rounded-full bg-cyan-400/70" />

              <div className="absolute bottom-10 right-12 h-[2px] w-[2px] animate-pulse rounded-full bg-fuchsia-400/60" />

              <div className="absolute right-6 top-1/2 h-1 w-1 animate-bounce rounded-full bg-cyan-300/70" />
            </>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}