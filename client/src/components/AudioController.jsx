import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";

export default function AudioController() {
  const audioRef  = useRef(null);
  const [isMuted, setIsMuted]   = useState(false);
  const [started, setStarted]   = useState(false);
  const [visible, setVisible]   = useState(false);

  // Fade in the button after a short delay
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 800);
    return () => clearTimeout(t);
  }, []);

  // Start on first user interaction
  useEffect(() => {
    const startMusic = () => {
      if (!started && audioRef.current) {
        audioRef.current.volume = 0.3;
        audioRef.current.play().then(() => setStarted(true)).catch(() => {});
      }
    };
    window.addEventListener("click", startMusic, { once: true });
    return () => window.removeEventListener("click", startMusic);
  }, [started]);

  const toggleMute = () => {
    if (!audioRef.current) return;
    const next = !isMuted;
    audioRef.current.muted = next;
    setIsMuted(next);
  };

  return (
    <>
      <audio ref={audioRef} src="/music/moniverse-theme.mp3" loop preload="auto" />

      <motion.button
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.85 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        onClick={toggleMute}
        className="fixed bottom-5 right-5 z-[999] flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/40 backdrop-blur-xl transition-colors hover:border-white/20"
        title={isMuted ? "Unmute ambient music" : "Mute ambient music"}
      >
        {isMuted
          ? <VolumeX size={16} className="text-white/60" />
          : <Volume2 size={16} className="text-white/80" />
        }
      </motion.button>
    </>
  );
}