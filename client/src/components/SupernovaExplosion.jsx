import { motion } from "framer-motion";

export default function SupernovaExplosion({
  supernovaParticles,
}) {
  return (
    <>
      {/* Massive Flash */}
      <motion.div
        initial={{ opacity: 0, scale: 0.45 }}
        animate={{ opacity: [0, 0.85, 0], scale: [0.45, 3.8] }}
        transition={{ duration: 2.5, ease: "easeOut" }}
        className="absolute z-0 h-[520px] w-[520px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,153,51,0.5) 22%, rgba(168,85,247,0.28) 46%, transparent 78%)",
        }}
      />

      {/* Shockwave Rings */}
      {[0, 1, 2, 3].map((ring) => (
        <motion.div
          key={ring}
          initial={{ opacity: 0.9, scale: 0.2 }}
          animate={{
            opacity: [0.9, 0.35, 0],
            scale: [0.2, 2.3 + ring * 0.85],
          }}
          transition={{
            duration: 2.1,
            delay: ring * 0.14,
            ease: "easeOut",
          }}
          className="absolute z-10 h-[170px] w-[170px] rounded-full border border-orange-100/50 shadow-[0_0_45px_rgba(251,146,60,0.7)]"
        />
      ))}

      {/* Particle Burst */}
      {supernovaParticles.map((particle) => (
        <motion.div
          key={particle.id}
          initial={{
            x: 0,
            y: 0,
            opacity: 1,
            scale: 1,
          }}
          animate={{
            x: particle.x,
            y: particle.y,
            opacity: [1, 1, 0],
            scale: [1, 2.3, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: "easeOut",
          }}
          className="absolute z-30 rounded-full bg-orange-100 shadow-[0_0_14px_rgba(255,237,213,1)]"
          style={{
            width: particle.size,
            height: particle.size,
          }}
        />
      ))}

      {/* White Core Burst */}
      <motion.div
        initial={{ opacity: 0, scale: 0.55 }}
        animate={{
          opacity: [0, 1, 0.8, 0],
          scale: [0.55, 1.6, 3.4, 6],
        }}
        transition={{
          duration: 2.15,
          ease: "easeOut",
        }}
        className="absolute z-20 h-[68%] w-[68%] rounded-full bg-white blur-md mix-blend-screen"
      />
    </>
  );
}