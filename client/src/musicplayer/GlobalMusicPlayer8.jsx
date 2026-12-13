import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";

export default function GlobalMusicPlayer8({ paused = false }) {
  const audioRef = useRef(null);

  const [isMuted, setIsMuted] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return;
    if (paused) { audio.pause(); return; }

    audio.volume = 0.35;

    // Try autoplay immediately
    const attemptPlay = async () => {
      try {
        await audio.play();
        setStarted(true);
      } catch {
        // Browser blocked autoplay
        console.log("Autoplay blocked");
      }
    };

    attemptPlay();

    // Backup: first interaction starts audio
    const unlockAudio = async () => {
      if (!started) {
        try {
          await audio.play();
          setStarted(true);
        } catch { /* The browser may still require a user gesture. */ }
      }
    };

    window.addEventListener("pointerdown", unlockAudio, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
    };
  }, [paused, started]);

  const toggleMute = () => {
    if (!audioRef.current) return;

    audioRef.current.muted = !audioRef.current.muted;
    setIsMuted(audioRef.current.muted);
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/music/love.mp3"
        loop
        preload="none"
      />

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        type="button"
        aria-label={isMuted ? "Unmute background music" : "Mute background music"}
        aria-pressed={isMuted}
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