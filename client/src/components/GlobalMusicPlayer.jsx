import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";

export default function GlobalMusicPlayer() {
  const audioRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startMusic = () => {
      if (!started && audioRef.current) {
        audioRef.current.volume = 0.35;

        audioRef.current
          .play()
          .then(() => {
            setStarted(true);
          })
          .catch(() => {});
      }
    };

    window.addEventListener("click", startMusic);

    return () => {
      window.removeEventListener("click", startMusic);
    };
  }, [started]);

  const toggleMute = () => {
    if (!audioRef.current) return;

    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/music/moniverse-theme.mp3"
        loop
        preload="auto"
      />

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleMute}
        className="fixed bottom-5 right-5 z-[999] flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/30 backdrop-blur-xl"
      >
        {isMuted ? (
          <VolumeX className="h-5 w-5 text-white/80" />
        ) : (
          <Volume2 className="h-5 w-5 text-white/80" />
        )}
      </motion.button>
    </>
  );
}