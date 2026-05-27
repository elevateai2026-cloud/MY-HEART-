import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  Sparkles,
  Float,
} from "@react-three/drei";

import * as THREE from "three";

import {
  RefreshCw,
  Compass,
  ShieldAlert,
  Cpu,
  Radio,
  Volume2,
  VolumeX,
  Play,
} from "lucide-react";

/*
  FINAL SURPRISE PAGE
  -------------------
  Fixes:
  ✔ Removed giant glowing orb covering video
  ✔ Video audio now works
  ✔ Dedicated PLAY button for video audio
  ✔ Background universe music with mute toggle
  ✔ Single Canvas only (important)
  ✔ Optimized rendering
  ✔ Cleaner structure

  Humans really looked at "nested WebGL canvases"
  and said "surely this will not explode".
*/

function HologramVideo({ playVideo }) {
  const groupRef = useRef();
  const videoRef = useRef(null);
  const textureRef = useRef(null);

  useEffect(() => {
    const video = document.createElement("video");

    video.src = "/videos/moni-message.mp4";
    video.crossOrigin = "anonymous";
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";

    if (playVideo) {
      video.muted = false;

      video
        .play()
        .catch(() => console.log("Video playback blocked"));
    } else {
      video.pause();
    }

    videoRef.current = video;

    const texture = new THREE.VideoTexture(video);

    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.format = THREE.RGBAFormat;

    textureRef.current = texture;

    return () => {
      video.pause();

      if (textureRef.current) {
        textureRef.current.dispose();
      }
    };
  }, [playVideo]);

  return (
    <Float
      speed={2}
      rotationIntensity={0.2}
      floatIntensity={0.7}
    >
      <group ref={groupRef}>

        {/* Hologram Wireframe Cube */}
        <mesh rotation={[0.2, 0.4, 0]}>
          <boxGeometry args={[3.4, 3.4, 3.4]} />

          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={1.5}
            transparent
            opacity={0.08}
            wireframe
          />
        </mesh>

        {/* Video Screen */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[2.4, 1.4]} />

          {textureRef.current && (
            <meshBasicMaterial
              map={textureRef.current}
              toneMapped={false}
            />
          )}
        </mesh>
      </group>
    </Float>
  );
}

export default function FinalSurprise() {
  const [bootStage, setBootStage] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showContent, setShowContent] = useState(false);

  const [playVideo, setPlayVideo] = useState(false);

  const [musicMuted, setMusicMuted] = useState(false);

  const bgMusicRef = useRef(null);

  useEffect(() => {
    startSequence();

    return () => {
      if (bgMusicRef.current) {
        bgMusicRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (!bgMusicRef.current) return;

    bgMusicRef.current.muted = musicMuted;
  }, [musicMuted]);

  const startSequence = () => {
    setBootStage(0);

    setTimeout(() => setBootStage(1), 1200);

    setTimeout(() => setBootStage(2), 2600);

    setTimeout(() => setBootStage(3), 4000);

    setTimeout(() => {
      setIsLoaded(true);

      setTimeout(() => {
        setShowContent(true);
      }, 1000);
    }, 5200);
  };

  const handleReplay = () => {
    window.location.reload();
  };

  const startVideoPlayback = async () => {
    setPlayVideo(true);

    /*
      User interaction unlocks audio.
      Browser autoplay policies:
      the internet's favorite passive-aggressive bureaucracy.
    */

    if (bgMusicRef.current) {
      try {
        await bgMusicRef.current.play();
      } catch (e) {
        console.log(e);
      }
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#030207] text-white">

      {/* BACKGROUND MUSIC */}
      <audio
        ref={bgMusicRef}
        src="/music/universe.mp3"
        loop
        autoPlay
      />

      {/* Scanlines */}
      <div className="pointer-events-none absolute inset-0 z-50 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.02)_50%,rgba(0,0,0,0.12)_50%)] bg-[length:100%_4px]" />

      {/* Vignette */}
      <div className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.92)_100%)]" />

      {/* Background Canvas */}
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
            intensity={1.4}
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
            count={70}
            scale={8}
            size={2}
            speed={0.4}
            color="#67e8f9"
          />

          <Sparkles
            count={40}
            scale={6}
            size={2}
            speed={0.2}
            color="#c084fc"
          />

          {isLoaded && (
            <HologramVideo playVideo={playVideo} />
          )}

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>

      {/* Boot Screen */}
      <AnimatePresence mode="wait">
        {!isLoaded && (
          <motion.div
            key="boot"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(20px)" }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#030207]/92 px-6"
          >
            <div className="w-full max-w-md space-y-8">

              <div className="flex justify-center">
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.5,
                  }}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-950/20"
                >
                  <Radio className="h-5 w-5 animate-pulse text-cyan-400" />
                </motion.div>
              </div>

              <div className="space-y-4 font-mono text-xs tracking-[0.2em]">

                <div className="flex items-center gap-3">
                  <Cpu className="h-4 w-4 text-cyan-400" />

                  <p className="text-cyan-400">
                    INITIALIZING MONIVERSE...
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Compass
                    className={`h-4 w-4 ${
                      bootStage >= 1
                        ? "text-indigo-400"
                        : "text-slate-600"
                    }`}
                  />

                  <p
                    className={
                      bootStage >= 1
                        ? "text-indigo-400"
                        : "text-slate-600"
                    }
                  >
                    RESTORING MEMORY FRAGMENTS
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldAlert
                    className={`h-4 w-4 ${
                      bootStage >= 2
                        ? "text-fuchsia-400"
                        : "text-slate-600"
                    }`}
                  />

                  <p
                    className={
                      bootStage >= 2
                        ? "text-fuchsia-400"
                        : "text-slate-600"
                    }
                  >
                    QUANTUM LINK ESTABLISHED
                  </p>
                </div>
              </div>

              {/* Progress */}
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-slate-800">

                <motion.div
                  initial={{ width: "0%" }}
                  animate={{
                    width:
                      bootStage === 0
                        ? "25%"
                        : bootStage === 1
                        ? "65%"
                        : bootStage === 2
                        ? "92%"
                        : "100%",
                  }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main UI */}
      <div className="relative z-20 flex h-full flex-col items-center justify-between py-10">

        {/* Top */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={
            showContent
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: -20 }
          }
          transition={{ duration: 1 }}
          className="text-center"
        >
          <p className="text-[10px] uppercase tracking-[0.4em] text-cyan-400/80">
            Deep Space Archive
          </p>

          <h1 className="mt-2 text-2xl font-light tracking-[0.3em] text-slate-100">
            MoniVerse
          </h1>
        </motion.div>

        {/* Center Text */}
        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.6 }}
              className="pointer-events-none absolute bottom-36 mx-auto max-w-2xl px-6 text-center"
            >
              <h2 className="mb-5 text-sm uppercase tracking-[0.35em] text-cyan-400">
                Transmission Complete
              </h2>

              <p className="text-2xl font-extralight leading-relaxed text-slate-200 md:text-4xl">
                “No matter how large the universe becomes,
                you remain my favorite place in it.”
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls */}
        {showContent && (
          <div className="z-30 mb-6 flex flex-wrap items-center justify-center gap-4">

            {/* PLAY VIDEO */}
            <button
              onClick={startVideoPlayback}
              className="group flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-7 py-3 text-xs uppercase tracking-[0.25em] text-cyan-300 transition hover:border-cyan-400 hover:bg-cyan-400/10"
            >
              <Play className="h-4 w-4" />
              Play Message
            </button>

            {/* MUSIC TOGGLE */}
            <button
              onClick={() => setMusicMuted(!musicMuted)}
              className="group flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-7 py-3 text-xs uppercase tracking-[0.25em] text-fuchsia-300 transition hover:border-fuchsia-400 hover:bg-fuchsia-400/10"
            >
              {musicMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}

              {musicMuted ? "Unmute Music" : "Mute Music"}
            </button>

            {/* REPLAY */}
            <button
              onClick={handleReplay}
              className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-7 py-3 text-xs uppercase tracking-[0.25em] text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
            >
              <RefreshCw className="h-4 w-4" />
              Replay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}