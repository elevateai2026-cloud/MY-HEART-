import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  Sparkles,
  Float,
} from "@react-three/drei";

import * as THREE from "three";

import {
  Play,
  Volume2,
  VolumeX,
  RefreshCw,
} from "lucide-react";

/*
  FINAL SURPRISE
  --------------
  ✔ Video stays fixed
  ✔ Hologram rotates separately
  ✔ Video audio works
  ✔ Video mute button works
  ✔ Background music separate
  ✔ Single Canvas only
  ✔ Optimized
  ✔ No extra text
*/

function HologramVideo({
  playVideo,
  videoMuted,
}) {
  const hologramRef = useRef();

  const videoElement = useMemo(() => {
    const video = document.createElement("video");

    video.src = "/videos/moni-message.mp4";

    video.crossOrigin = "anonymous";
    video.loop = true;
    video.preload = "auto";
    video.playsInline = true;

    return video;
  }, []);

  const videoTexture = useMemo(() => {
    const texture = new THREE.VideoTexture(videoElement);

    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;

    return texture;
  }, [videoElement]);

  useEffect(() => {
    videoElement.muted = videoMuted;

    if (playVideo) {
      videoElement
        .play()
        .catch(() => console.log("Playback blocked"));
    } else {
      videoElement.pause();
    }
  }, [playVideo, videoMuted, videoElement]);

  useEffect(() => {
    return () => {
      videoElement.pause();
      videoTexture.dispose();
    };
  }, [videoElement, videoTexture]);

  useFrame(() => {
    if (!hologramRef.current) return;

    hologramRef.current.rotation.y += 0.003;
    hologramRef.current.rotation.x += 0.001;
  });

  return (
    <Float
      speed={1.5}
      rotationIntensity={0}
      floatIntensity={0.5}
    >
      <group>

        {/* ROTATING HOLOGRAM */}
        <group ref={hologramRef}>
          <mesh>
            <boxGeometry args={[3.5, 3.5, 3.5]} />

            <meshStandardMaterial
              color="#67e8f9"
              emissive="#22d3ee"
              emissiveIntensity={1.4}
              transparent
              opacity={0.08}
              wireframe
            />
          </mesh>
        </group>

        {/* FIXED VIDEO */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[2.4, 1.4]} />

          <meshBasicMaterial
            map={videoTexture}
            toneMapped={false}
          />
        </mesh>
      </group>
    </Float>
  );
}

export default function FinalSurprise() {
  const [bootFinished, setBootFinished] = useState(false);

  const [playVideo, setPlayVideo] = useState(false);

  const [videoMuted, setVideoMuted] = useState(false);

  const [musicMuted, setMusicMuted] = useState(false);

  const bgMusicRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setBootFinished(true);
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!bgMusicRef.current) return;

    bgMusicRef.current.muted = musicMuted;
  }, [musicMuted]);

  const handlePlay = async () => {
    setPlayVideo(true);

    try {
      if (bgMusicRef.current) {
        await bgMusicRef.current.play();
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleReplay = () => {
    window.location.reload();
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#030207]">

      {/* BACKGROUND MUSIC */}
      <audio
        ref={bgMusicRef}
        src="/music/universe.mp3"
        loop
      />

      {/* SCANLINES */}
      <div className="pointer-events-none absolute inset-0 z-40 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.02)_50%,rgba(0,0,0,0.12)_50%)] bg-[length:100%_4px]" />

      {/* VIGNETTE */}
      <div className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.95)_100%)]" />

      {/* BOOT SCREEN */}
      <AnimatePresence>
        {!bootFinished && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              filter: "blur(20px)",
            }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#030207]"
          >
            <motion.div
              animate={{
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                repeat: Infinity,
                duration: 2,
              }}
              className="h-16 w-16 rounded-full border border-cyan-500/30"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CANVAS */}
      <div className="absolute inset-0 z-0">

        <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>

          <ambientLight intensity={0.35} />

          <pointLight
            position={[5, 5, 5]}
            intensity={2}
            color="#22d3ee"
          />

          <pointLight
            position={[-5, -5, -5]}
            intensity={1.5}
            color="#d946ef"
          />

          <Stars
            radius={100}
            depth={50}
            count={1800}
            factor={4}
            fade
            speed={1}
          />

          <Sparkles
            count={60}
            scale={8}
            size={2}
            speed={0.3}
            color="#67e8f9"
          />

          <Sparkles
            count={30}
            scale={6}
            size={2}
            speed={0.2}
            color="#c084fc"
          />

          {bootFinished && (
            <HologramVideo
              playVideo={playVideo}
              videoMuted={videoMuted}
            />
          )}

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}
          />
        </Canvas>
      </div>

      {/* BUTTONS */}
      {bootFinished && (
        <div className="absolute bottom-10 left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-4">

          {/* PLAY */}
          <button
            onClick={handlePlay}
            className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-6 py-3 text-xs uppercase tracking-[0.25em] text-cyan-300 transition hover:border-cyan-400 hover:bg-cyan-400/10"
          >
            <Play className="h-4 w-4" />
            Play
          </button>

          {/* VIDEO MUTE */}
          <button
            onClick={() => setVideoMuted(!videoMuted)}
            className="flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-6 py-3 text-xs uppercase tracking-[0.25em] text-fuchsia-300 transition hover:border-fuchsia-400 hover:bg-fuchsia-400/10"
          >
            {videoMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}

            Video
          </button>

          {/* MUSIC MUTE */}
          <button
            onClick={() => setMusicMuted(!musicMuted)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-xs uppercase tracking-[0.25em] text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            {musicMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}

            Music
          </button>

          {/* REPLAY */}
          <button
            onClick={handleReplay}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-xs uppercase tracking-[0.25em] text-slate-300 transition hover:border-fuchsia-400/30 hover:text-fuchsia-300"
          >
            <RefreshCw className="h-4 w-4" />
            Replay
          </button>
        </div>
      )}
    </div>
  );
}