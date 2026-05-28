import { useState, useRef } from "react";

export default function AudioController() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef(null);
  const oscillatorRef = useRef(null);

  const toggleSoundscape = () => {
    if (!isPlaying) {
      // Lazy init spatial sub-bass environment node to simulate deep-space void resonances
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(55, ctx.currentTime); // 55Hz Low-Bass Sub Drone
      gain.gain.setValueAtTime(0.08, ctx.currentTime);   // Low atmospheric volume layer

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      audioCtxRef.current = ctx;
      oscillatorRef.current = osc;
      setIsPlaying(true);
    } else {
      oscillatorRef.current.stop();
      audioCtxRef.current.close();
      setIsPlaying(false);
    }
  };

  return (
    <div className="absolute bottom-8 left-8 z-50 flex items-center space-x-3">
      <button 
        onClick={toggleSoundscape}
        className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center hover:border-purple-500/60 transition-colors duration-500 group bg-zinc-950/20 backdrop-blur-sm"
      >
        <div className={`w-2 h-2 rounded-full transition-transform duration-500 ${isPlaying ? "bg-purple-400 scale-110" : "bg-zinc-600 group-hover:bg-zinc-400"}`} />
      </button>
      <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Audio Stream Ambient</span>
    </div>
  );
}