import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export default function LoginSoundtrack({ src = "/music/login-romantic.mp3", location = "login", className = "moni-login-sound" } = {}) {
  const audioRef = useRef(null);
  const controlRef = useRef(null);
  const mayStart = useRef(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = 0.28;
    const playOnInteraction = (event) => {
      if (!mayStart.current || !audio.paused || controlRef.current?.contains(event.target)) return;
      if (event.type === "keydown" && !["Enter", " "].includes(event.key)) return;
      void audio.play().catch(() => {});
    };
    void audio.play().catch(() => {});
    window.addEventListener("click", playOnInteraction);
    window.addEventListener("keydown", playOnInteraction);
    return () => {
      window.removeEventListener("click", playOnInteraction);
      window.removeEventListener("keydown", playOnInteraction);
      audio.pause();
    };
  }, [src]);

  function toggle() {
    const audio = audioRef.current;
    mayStart.current = false;
    if (audio.paused) void audio.play().catch(() => {});
    else audio.pause();
  }

  return <>
    <audio ref={audioRef} src={src} preload="none" loop
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlaying(false)} />
    <button ref={controlRef} type="button" className={className}
      aria-label={`${playing ? "Pause" : "Play"} ${location} music`}
      onClick={toggle}>
      {playing ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
    </button>
  </>;
}
