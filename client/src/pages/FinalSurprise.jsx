import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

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
  Square,
  Volume2,
  VolumeX,
  RefreshCw,
  Radio,
  Cpu,
  Compass,
  ShieldAlert,
} from "lucide-react";

/*
  FINAL SURPRISE - FULL FIXED VERSION
  ----------------------------------
  FIXED:
  ✔ Original loading screen restored
  ✔ Video stays fixed
  ✔ Only hologram rotates
  ✔ Video audio mute/unmute works
  ✔ Background music mute/unmute works
  ✔ Separate controls
  ✔ Stop button added
  ✔ Single Canvas only
  ✔ No nested canvases
  ✔ Optimized cleanup
  ✔ Better autoplay handling

  Humanity discovered GPU rendering
  and immediately used it to build
  emotionally dramatic hologram menus.
*/

function HologramVideo({
  playVideo,
  stopSignal,
  videoMuted,
  videoVolume,
}) {
  const hologramRef = useRef();

  /*
    Create video ONCE
  */
  const video = useMemo(() => {
    const vid = document.createElement("video");

    vid.src = "/videos/moni-message.mp4";

    vid.crossOrigin = "anonymous";

    vid.loop = true;

    vid.preload = "auto";

    vid.playsInline = true;

    return vid;
  }, []);

  /*
    Video Texture
  */
  const texture = useMemo(() => {
    const tex = new THREE.VideoTexture(video);

    tex.minFilter = THREE.LinearFilter;

    tex.magFilter = THREE.LinearFilter;

    tex.generateMipmaps = false;

    return tex;
  }, [video]);

  /*
    Handle Play / Pause
  */
  useEffect(() => {
    if (playVideo) {
      video
        .play()
        .catch((err) =>
          console.log("Playback blocked:", err)
        );
    } else {
      video.pause();
    }
  }, [playVideo, video]);

  /*
    Handle Stop
  */
  useEffect(() => {
    if (!stopSignal) return;

    video.pause();

    video.currentTime = 0;
  }, [stopSignal, video]);

  /*
    Handle Mute + Volume
  */
  useEffect(() => {
    video.muted = videoMuted;

    video.volume = videoVolume;
  }, [videoMuted, videoVolume, video]);

  /*
    Cleanup
  */
  useEffect(() => {
    return () => {
      video.pause();

      texture.dispose();
    };
  }, [video, texture]);

  /*
    Rotate ONLY hologram
  */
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
              emissiveIntensity={1.5}
              transparent
              opacity={0.08}
              wireframe
            />
          </mesh>
        </group>

        {/* FIXED VIDEO */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[2.5, 1.45]} />

          <meshBasicMaterial
            map={texture}
            toneMapped={false}
          />
        </mesh>
      </group>
    </Float>
  );
}

export default function FinalSurprise() {
  const [bootStage, setBootStage] =
    useState(0);

  const [bootFinished, setBootFinished] =
    useState(false);

  const [playVideo, setPlayVideo] =
    useState(false);

  const [stopSignal, setStopSignal] =
    useState(false);

  const [videoMuted, setVideoMuted] =
    useState(false);

  const [musicMuted, setMusicMuted] =
    useState(false);

  const bgMusicRef = useRef(null);

  /*
    Loading Sequence
  */
  useEffect(() => {
    const timers = [];

    timers.push(
      setTimeout(() => setBootStage(1), 1200)
    );

    timers.push(
      setTimeout(() => setBootStage(2), 2600)
    );

    timers.push(
      setTimeout(() => setBootStage(3), 4000)
    );

    timers.push(
      setTimeout(() => {
        setBootFinished(true);
      }, 5200)
    );

    return () => {
      timers.forEach(clearTimeout);

      if (bgMusicRef.current) {
        bgMusicRef.current.pause();
      }
    };
  }, []);

  /*
    Background Music Mute
  */
  useEffect(() => {
    if (!bgMusicRef.current) return;

    bgMusicRef.current.muted = musicMuted;
  }, [musicMuted]);

  /*
    Play Video + Music
  */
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

  /*
    Stop Everything
  */
  const handleStop = () => {
    setPlayVideo(false);

    setStopSignal((prev) => !prev);

    if (bgMusicRef.current) {
      bgMusicRef.current.pause();

      bgMusicRef.current.currentTime = 0;
    }
  };

  /*
    Replay Entire Experience
  */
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
      <div className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.96)_100%)]" />

      {/* MAIN CANVAS */}
      <div className="absolute inset-0 z-0">
        <Canvas
          camera={{
            position: [0, 0, 7],
            fov: 45,
          }}
        >
          {/* LIGHTS */}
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

          {/* STARS */}
          <Stars
            radius={100}
            depth={50}
            count={1800}
            factor={4}
            fade
            speed={1}
          />

          {/* PARTICLES */}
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

          {/* VIDEO */}
          {bootFinished && (
            <HologramVideo
              playVideo={playVideo}
              stopSignal={stopSignal}
              videoMuted={videoMuted}
              videoVolume={1}
            />
          )}

          {/* CAMERA CONTROLS */}
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}
          />
        </Canvas>
      </div>

      {/* LOADING SCREEN */}
      <AnimatePresence mode="wait">
        {!bootFinished && (
          <motion.div
            key="boot"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              filter: "blur(20px)",
            }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#030207]/95 px-6"
          >
            <div className="w-full max-w-md space-y-8">
              {/* CENTER ICON */}
              <div className="flex justify-center">
                <motion.div
                  animate={{
                    opacity: [0.4, 1, 0.4],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.5,
                  }}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-950/20"
                >
                  <Radio className="h-5 w-5 animate-pulse text-cyan-400" />
                </motion.div>
              </div>

              {/* STATUS */}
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

              {/* PROGRESS */}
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

          {/* STOP */}
          <button
            onClick={handleStop}
            className="flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-6 py-3 text-xs uppercase tracking-[0.25em] text-red-300 transition hover:border-red-400 hover:bg-red-400/10"
          >
            <Square className="h-4 w-4" />
            Stop
          </button>

          {/* VIDEO AUDIO */}
          <button
            onClick={() =>
              setVideoMuted(!videoMuted)
            }
            className="flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-6 py-3 text-xs uppercase tracking-[0.25em] text-fuchsia-300 transition hover:border-fuchsia-400 hover:bg-fuchsia-400/10"
          >
            {videoMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}

            Video Audio
          </button>

          {/* MUSIC AUDIO */}
          <button
            onClick={() =>
              setMusicMuted(!musicMuted)
            }
            className="flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-6 py-3 text-xs uppercase tracking-[0.25em] text-indigo-300 transition hover:border-indigo-400 hover:bg-indigo-400/10"
          >
            {musicMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}

            Background Music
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