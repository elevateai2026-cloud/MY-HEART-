import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { OrbitControls, Stars, Sparkles } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import {
  RefreshCw,
  Compass,
  ShieldAlert,
  Cpu,
  Radio,
} from "lucide-react";

import HologramCube from "../components/HologramCube";

export default function FinalSurprise() {
  const [bootStage, setBootStage] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    startSequence();
  }, []);

  const startSequence = () => {
    setBootStage(0);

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
        setIsLoaded(true);

        setTimeout(() => {
          setShowContent(true);
        }, 1200);
      }, 5500)
    );

    return () => timers.forEach(clearTimeout);
  };

  const handleReplay = () => {
    setIsLoaded(false);
    setShowContent(false);

    setTimeout(() => {
      startSequence();
    }, 300);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#030207] text-slate-100">

      {/* Scanlines */}
      <div className="pointer-events-none absolute inset-0 z-50 opacity-30 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%)] bg-[length:100%_4px]" />

      {/* Vignette */}
      <div className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(3,2,7,0.95)_100%)]" />

      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-cyan-900/10 blur-[140px]" />

        <div className="absolute bottom-1/4 right-1/4 h-[600px] w-[600px] rounded-full bg-fuchsia-900/10 blur-[180px]" />

        <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
          <ambientLight intensity={0.25} />

          <pointLight
            position={[10, 10, 10]}
            intensity={1}
            color="#67e8f9"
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
            count={80}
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
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#030207]/90 px-6"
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

      {/* Main Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-between py-12">

        {/* Header */}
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

        {/* Hologram */}
        <div className="absolute inset-0 z-0">

          {isLoaded && (
            <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>

              <ambientLight intensity={0.5} />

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

              <HologramCube />

              <OrbitControls
                enableZoom={false}
                enablePan={false}
                autoRotate
                autoRotateSpeed={0.6}
              />
            </Canvas>
          )}
        </div>

        {/* Message */}
        <div className="relative z-20 mb-20 flex flex-col items-center px-6 text-center">

          <AnimatePresence>
            {showContent && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.8 }}
                className="space-y-6"
              >
                <h2 className="text-sm uppercase tracking-[0.35em] text-cyan-400">
                  Transmission Complete
                </h2>

                <p className="max-w-2xl bg-gradient-to-b from-slate-100 to-slate-400 bg-clip-text text-3xl font-extralight leading-relaxed text-transparent md:text-5xl">
                  “No matter how large the universe becomes,
                  you remain my favorite place in it.”
                </p>

                {/* Buttons */}
                <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">

                  <button
                    onClick={handleReplay}
                    className="flex items-center justify-center gap-2 rounded-full border border-cyan-500/20 bg-slate-950/40 px-8 py-3 text-xs uppercase tracking-[0.2em] text-cyan-300 backdrop-blur-xl transition hover:border-cyan-400/60"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Replay
                  </button>

                  <button
                    onClick={() => window.location.reload()}
                    className="flex items-center justify-center gap-2 rounded-full border border-fuchsia-500/20 bg-slate-950/40 px-8 py-3 text-xs uppercase tracking-[0.2em] text-fuchsia-300 backdrop-blur-xl transition hover:border-fuchsia-400/60"
                  >
                    <Compass className="h-4 w-4" />
                    Return
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={showContent ? { opacity: 0.4 } : { opacity: 0 }}
          transition={{ duration: 2 }}
          className="relative z-20 text-[9px] tracking-[0.3em] text-slate-600"
        >
          CORE // NODE_SECURE_AUTH_0x7EF9A
        </motion.div>
      </div>
    </div>
  );
}