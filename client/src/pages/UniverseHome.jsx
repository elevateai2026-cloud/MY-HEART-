import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Compass, 
  Mail, 
  Image, 
  Sparkles, 
  Map, 
  Lock, 
  Gift 
} from 'lucide-react';

export default function UniverseHome() {
  const { slug } = useParams();
  const navigate = useNavigate();

  // Static star positions to avoid Math.random() re-render layout shifts
  const stars = [
    { top: '12%', left: '15%', size: 2, delay: 0.2 },
    { top: '22%', left: '85%', size: 3, delay: 0.7 },
    { top: '45%', left: '8%', size: 1.5, delay: 1.2 },
    { top: '78%', left: '12%', size: 2.5, delay: 0.5 },
    { top: '85%', left: '88%', size: 2, delay: 1.8 },
    { top: '18%', left: '48%', size: 2, delay: 2.3 },
    { top: '62%', left: '92%', size: 1.5, delay: 0.9 },
    { top: '70%', left: '40%', size: 3, delay: 1.4 },
  ];

  const worlds = [
    {
      id: 'timeline',
      title: 'Memory Timeline',
      subtitle: 'Where our little universe began.',
      path: 'memories',
      icon: Compass,
      color: 'from-pink-500/20 to-indigo-500/10',
      glow: 'shadow-pink-500/10',
      isLocked: false,
    },
    {
      id: 'vault',
      title: 'Letter Vault',
      subtitle: 'Words waiting behind starlight.',
      path: 'letters',
      icon: Mail,
      color: 'from-purple-500/20 to-pink-500/10',
      glow: 'shadow-purple-500/10',
      isLocked: false,
    },
    {
      id: 'gallery',
      title: 'Constellation Gallery',
      subtitle: 'Photos scattered like stars.',
      path: 'gallery',
      icon: Image,
      color: 'from-indigo-500/20 to-purple-500/10',
      glow: 'shadow-indigo-500/10',
      isLocked: false,
    },
    {
      id: 'things',
      title: 'Tiny Things',
      subtitle: 'The details my heart kept.',
      path: 'tiny-things',
      icon: Sparkles,
      color: 'from-rose-500/20 to-indigo-500/10',
      glow: 'shadow-rose-500/10',
      isLocked: false,
    },
    {
      id: 'quest',
      title: 'Birthday Quest',
      subtitle: 'A small puzzle trail for you.',
      path: 'quiz',
      icon: Map,
      color: 'from-violet-500/20 to-pink-500/10',
      glow: 'shadow-violet-500/10',
      isLocked: false,
    },
    {
      id: 'surprise',
      title: 'Final Surprise',
      subtitle: 'The last door of this year.',
      path: 'final',
      icon: Gift,
      color: 'from-pink-600/30 to-purple-600/20',
      glow: 'shadow-pink-500/20 border-pink-400/30',
      isLocked: true,
    },
  ];

  const handleNavigation = (path) => {
    navigate(`/year/${slug}/${path}`);
  };

  return (
    <div className="relative w-full h-screen min-h-[650px] bg-[#070514] text-slate-100 overflow-hidden flex flex-col justify-between p-6 select-none font-sans">
      
      {/* Cinematic Ambient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#1a103c_0%,#09061a_60%,#03020a_100%)] z-0" />
      
      {/* Soft Pink & Indigo Nebula Glows */}
      <div className="absolute top-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-pink-600/10 blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-10%] right-[15%] w-[45vw] h-[45vw] rounded-full bg-indigo-600/10 blur-[140px] pointer-events-none mix-blend-screen" />

      {/* Gentle Orbital Rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] max-w-[1100px] max-h-[1100px] border border-indigo-500/[0.03] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[65vw] h-[65vw] max-w-[800px] max-h-[800px] border border-pink-500/[0.02] rounded-full pointer-events-none rotate-45" />

      {/* Subtle Fixed Starfield */}
      <div className="absolute inset-0 z-0">
        {stars.map((star, index) => (
          <motion.div
            key={index}
            className="absolute bg-white rounded-full opacity-0"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              boxShadow: star.size > 2 ? '0 0 8px rgba(255,255,255,0.8)' : 'none',
            }}
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{
              duration: 4 + (index % 3),
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Header Section */}
      <header className="relative z-10 w-full text-center pt-2 sm:pt-4 flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/[0.06] border border-pink-500/20 backdrop-blur-md shadow-sm"
        >
          <span className="w-1 h-1 rounded-full bg-pink-400 animate-pulse" />
          <span className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.2em] text-pink-300/90">
            MoniVerse Map
          </span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
          className="mt-3 text-2xl sm:text-3xl font-light tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-slate-100 to-slate-300"
        >
          Choose a world, Moni.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mt-1 text-xs sm:text-sm text-slate-400/80 font-light tracking-wide max-w-md"
        >
          Each one holds a piece of this year’s universe.
        </motion.p>
      </header>

      {/* Cosmic Navigation Grid (Optimized to fit 13" screen beautifully without scrolling) */}
      <main className="relative z-10 w-full max-w-4xl mx-auto my-auto py-4 px-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 lg:gap-5 justify-center items-center">
        {worlds.map((world, index) => {
          const Icon = world.icon;
          return (
            <motion.div
              key={world.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.08, ease: "easeOut" }}
              whileHover={{ 
                y: -4, 
                scale: 1.02,
                transition: { duration: 0.3, ease: "easeOut" }
              }}
              onClick={() => handleNavigation(world.path)}
              className={`group relative p-4 rounded-xl cursor-pointer overflow-hidden border border-slate-700/30 bg-gradient-to-b ${world.color} backdrop-blur-xl shadow-lg ${world.glow} transition-shadow duration-500 flex flex-col justify-between h-32 sm:h-36`}
            >
              {/* Background ambient card glow on hover */}
              <div className="absolute inset-0 bg-white/[0.01] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Top Row: Icon & Status */}
              <div className="flex justify-between items-start">
                <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-700/20 text-slate-300 group-hover:text-pink-300 transition-colors duration-300">
                  <Icon className="w-4 h-4 stroke-[1.5]" />
                </div>
                
                {world.isLocked && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-[10px] text-pink-300 font-light tracking-wider">
                    <Lock className="w-2.5 h-2.5 stroke-[2]" />
                    Locked
                  </span>
                )}
              </div>

              {/* Bottom Row: Text content */}
              <div className="mt-auto space-y-0.5">
                <h3 className="text-sm font-medium tracking-wide text-slate-200 group-hover:text-white transition-colors duration-300 flex items-center gap-1.5">
                  {world.title}
                  <span className="inline-block opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 text-pink-400 text-xs">
                    →
                  </span>
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-400/90 font-light line-clamp-2 leading-relaxed">
                  {world.subtitle}
                </p>
              </div>
            </motion.div>
          );
        })}
      </main>

      {/* Quiet, Cinematic Footer */}
      <footer className="relative z-10 w-full text-center pb-2 sm:pb-4">
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.8 }}
          className="text-[10px] sm:text-xs tracking-[0.15em] text-slate-500 font-light italic"
        >
          “some stars unlock only when the time is right”
        </motion.p>
      </footer>
    </div>
  );
}