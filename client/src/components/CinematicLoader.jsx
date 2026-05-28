import { motion } from "framer-motion";

export default function CinematicLoader({ onComplete }) {
  return (
    <motion.div 
      exit={{ opacity: 0 }}
      transition={{ duration: 2.5, ease: "easeInOut" }}
      className="fixed inset-0 z-50 bg-[#030107] flex flex-col justify-center items-center p-6"
    >
      <div className="max-w-xl text-center space-y-8">
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.2em" }}
          animate={{ opacity: [0, 1, 1, 0], letterSpacing: ["0.2em", "0.4em", "0.4em", "0.5em"] }}
          transition={{ duration: 5, times: [0, 0.3, 0.8, 1], ease: "easeInOut" }}
          onAnimationComplete={onComplete}
          className="text-zinc-400 text-sm md:text-base font-light tracking-[0.4em] uppercase font-serif"
        >
          Every choice creates a universe.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: [0, 0.4, 0], width: ["0%", "40%", "100%"] }}
          transition={{ duration: 5, times: [0, 0.4, 1], ease: "easeInOut" }}
          className="h-[1px] bg-purple-300 mx-auto"
        />
      </div>
    </motion.div>
  );
}