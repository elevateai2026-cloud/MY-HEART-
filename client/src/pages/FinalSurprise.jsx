import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { OrbitControls, Stars, Sparkles } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { RefreshCw, Compass, ShieldAlert, Cpu, Radio } from "lucide-react";
import HologramCube from "../components/HologramCube";

export default function FinalSurprise() {
  const [bootStage, setBootStage] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const bootSequence = [
      { delay: 1200, stage: 1 },
      { delay: 2600, stage: 2 },
      { delay: 4000, stage: 3 },
    ];

    bootSequence.forEach((step) => {
      setTimeout(() => setBootStage(step.stage), step.delay);
    });

    const completionTimer = setTimeout(() => {
      setIsLoaded(true);
      setTimeout(() => setShowContent(true), 1500);
    }, 5500);

    return () => clearTimeout(completionTimer);
  }, []);

  const handleReplay = () => {
    setIsLoaded(false);
    setShowContent(false);
    setBootStage(0);
    
    const bootSequence = [
      { delay: 1200, stage: 1 },
      { delay: 2600, stage: 2 },
      { delay: 4000, stage: 3 },
    ];

    bootSequence.forEach((step) => {
      setTimeout(() => setBootStage(step.stage), step.delay);
    });

    const completionTimer = setTimeout(() => {
      setIsLoaded(true);
      setTimeout(() => setShowContent(true), 1500);
    }, 5500);
  };

  return (
    <div className="relative w-full h-screen bg-[#030207] text-slate-100 overflow-hidden font-sans select-none flex items-center justify-center">
      {/* Cinematic Scanlines & Vignette */}
      <div className="absolute inset-0 pointer-events-none z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_4px,3px_100%] opacity-40" />
      <div className="absolute inset-0 pointer-events-none z-40 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(3,2,7,0.95)_100%)]" />

      {/* Deep Cosmic Background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[140px] animate-pulse duration-[8000ms]" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-cyan-900/10 rounded-full blur-[180px] animate-pulse duration-[12000ms]" />
        
        <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
          <ambientLight intensity={0.2} />
          <pointLight position={[10, 10, 10]} intensity={0.5} />
          <Stars radius={100} depth={50} count={1500} factor={4} saturation={0.5} fade speed={1} />
          <Sparkles count={80} scale={6} size={1.5} speed={0.4} color="#67e8f9" />
          <Sparkles count={50} scale={8} size={2} speed={0.2} color="#c084fc" />
        </Canvas>
      </div>

      {/* Stage 1: Boot Sequence */}
      <AnimatePresence mode="wait">
        {!isLoaded && (
          <motion.div
            key="boot-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(20px)" }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 flex flex-col items-center justify-center z-30 bg-[#030207]/90 px-6 backdrop-blur-[2px]"
          >
            <div className="w-full max-w-md space-y-8 relative">
              <motion.div 
                animate={{ opacity: [0.4, 1, 0.4] }} 
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="flex justify-center"
              >
                <div className="w-12 h-12 rounded-full border border-cyan-500/30 flex items-center justify-center bg-cyan-950/20 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
                  <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
                </div>
              </motion.div>

              <div className="space-y-3 font-mono text-xs tracking-[0.2em] text-slate-400">
                <div className="flex items-center gap-3">
                  <Cpu className={`w-3.5 h-3.5 ${bootStage >= 0 ? "text-cyan-400 animate-spin" : "text-slate-600"}`} />
                  <p className={bootStage >= 0 ? "text-cyan-400 font-medium" : "text-slate-600"}>
                    {bootStage >= 0 ? ">> INITIALIZING MONIVERSE TRANSMISSION..." : "WAITING..."}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Compass className={`w-3.5 h-3.5 ${bootStage >= 1 ? "text-indigo-400 animate-pulse" : "text-slate-600"}`} />
                  <p className={bootStage >= 1 ? "text-indigo-400 font-medium" : "text-slate-600"}>
                    {bootStage >= 1 ? ">> RESTORING MEMORY FRAGMENTS [94%]" : "STALLED"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldAlert className={`w-3.5 h-3.5 ${bootStage >= 2 ? "text-fuchsia-400" : "text-slate-600"}`} />
                  <p className={bootStage >= 2 ? "text-fuchsia-400 font-medium" : "text-slate-600"}>
                    {bootStage >= 2 ? ">> SIGNAL LOCKED // QUANTUM COHERENCE ESTABLISHED" : "STALLED"}
                  </p>
                </div>
              </div>

              {/* Progress Bar Container */}
              <div className="h-[2px] w-full bg-slate-800/60 rounded-full overflow-hidden relative">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ 
                    width: bootStage === 0 ? "30%" : bootStage === 1 ? "70%" : bootStage === 2 ? "95%" : "100%" 
                  }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                  className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                />
              </div>

              <motion.p 
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-[10px] tracking-[0.3em] uppercase text-center text-slate-500 font-mono"
              >
                Secure Quantum Link Terminal
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stage 2 & 3: Hologram & Final Message Overlays */}
      <div className="w-full h-full flex flex-col items-center justify-between py-12 px-6 z-10 relative">
        
        {/* Top Branding Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={showContent ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="text-center space-y-1 z-20 pointer-events-none"
        >
          <span className="text-[10px] font-mono tracking-[0.4em] uppercase text-cyan-400/80 drop-shadow-[0_0_8px_rgba(34,211,238,0.3)]">
            Deep Space Archive
          </span>
          <h2 className="text-xl md:text-2xl font-light tracking-[0.25em] uppercase text-slate-200">
            Moni<span className="text-slate-400 font-thin">Verse</span>
          </h2>
        </motion.div>

        {/* Center Canvas Area for HologramCube */}
        <div className="absolute inset-0 w-full h-full z-0 flex items-center justify-center">
          <AnimatePresence>
            {isLoaded && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                transition={{ duration: 2.5, ease: "scale" }}
                className="w-full h-full cursor-grab active:cursor-grabbing"
              >
                <Canvas camera={{ position: [0, 0, 3.5], fof: 45 }}>
                  <ambientLight intensity={0.6} />
                  <pointLight position={[5, 5, 5]} intensity={0.8} color="#06b6d4" />
                  <pointLight position={[-5, -5, -5]} intensity={0.5} color="#d946ef" />
                  <HologramCube />
                  <OrbitControls 
                    enableZoom={false} 
                    enablePan={false}
                    autoRotate
                    autoRotateSpeed={0.6}
                    maxPolarAngle={Math.PI / 1.8}
                    minPolarAngle={Math.PI / 2.5}
                  />
                </Canvas>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Content Overlay Framework */}
        <div className="w-full max-w-2xl text-center space-y-12 z-20 flex flex-col items-center mt-auto">
          <AnimatePresence>
            {showContent && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.8, delay: 0.2, ease: "easeOut" }}
                className="space-y-6 px-4 pointer-events-none"
              >
                <div className="space-y-2">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.5, delay: 0.6 }}
                    className="h-[1px] w-12 bg-gradient-to-r from-transparent to-cyan-500 mx-auto mb-4"
                  />
                  <h1 className="text-sm font-mono tracking-[0.35em] text-cyan-400/90 uppercase drop-shadow-[0_0_10px_rgba(34,211,238,0.4)]">
                    Transmission Complete
                  </h1>
                </div>

                <p className="text-2xl md:text-4xl font-extralight tracking-wide leading-relaxed text-slate-200 text-transparent bg-clip-text bg-gradient-to-b from-slate-100 via-slate-200 to-slate-400/80 drop-shadow-sm max-w-xl mx-auto">
                  “No matter how large the universe becomes, you remain my favorite place in it.”
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <AnimatePresence>
            {showContent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.5, delay: 1.2, ease: "easeOut" }}
                className="flex flex-col sm:flex-row gap-4 w-full justify-center px-6"
              >
                <button
                  onClick={handleReplay}
                  className="group relative flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs font-mono tracking-[0.2em] uppercase transition-all duration-500 overflow-hidden border border-slate-700/50 bg-slate-950/40 backdrop-blur-md hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 shadow-[0_4px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.2)]"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-cyan-500/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <RefreshCw className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-180" />
                  Replay Transmission
                </button>

                <button
                  onClick={() => window.location.reload()}
                  className="group relative flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs font-mono tracking-[0.2em] uppercase transition-all duration-500 overflow-hidden border border-slate-700/50 bg-slate-950/40 backdrop-blur-md hover:border-fuchsia-500/50 text-slate-300 hover:text-fuchsia-400 shadow-[0_4px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_0_25px_rgba(217,70,239,0.2)]"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-fuchsia-500/0 via-fuchsia-500/5 to-fuchsia-500/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <Compass className="w-3.5 h-3.5 transition-transform duration-500 group-hover:scale-110" />
                  Return To Universe
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Ambient Footer Detail */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={showContent ? { opacity: 0.4 } : { opacity: 0 }}
          transition={{ duration: 2, delay: 2 }}
          className="text-[9px] font-mono tracking-[0.3em] text-slate-600 z-20 pointer-events-none mt-6"
        >
          CORE // NODE_SECURE_AUTH_0x7EF9A
        </motion.div>
      </div>
    </div>
  );
}