import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import GlobalMusicPlayer6 from "../musicplayer/GlobalMusicPlayer6";
import {
  Sparkles,
  Compass,
  Star,
  Orbit,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Radio,
  ArrowLeft,
} from "lucide-react";
import LogoutButton from "../components/LogoutButton";
const questions = [
  {
    question: "Where did our first Sunday exploration begin?",
    options: ["Civil Lines", "Company Garden", "Sangam", "College Canteen"],
    answer: "Company Garden",
  },
  {
    question: "Where did you message me after I blocked you everywhere?",
    options: ["Instagram", "WhatsApp", "LinkedIn", "Telegram"],
    answer: "LinkedIn",
  },
  {
    question: "What did you buy for me after our almost-breakup?",
    options: ["A book", "A shirt and photoframe", "A bracelet", "A diary"],
    answer: "A shirt and photoframe",
  },
  {
    question: "Which event did we participate in together?",
    options: ["Case Clash", "Dance Battle", "Robo Race", "Debate Night"],
    answer: "Case Clash",
  },
  {
    question: "What is this universe called?",
    options: ["MoniVerse", "StarVault", "LoveOS", "MemoryNet"],
    answer: "MoniVerse",
  },
];

const stars = [
  { x: 8, y: 12, size: 1, duration: 3.2, delay: 0.2 },
  { x: 18, y: 72, size: 2, duration: 4.2, delay: 1.1 },
  { x: 28, y: 24, size: 1.5, duration: 3.8, delay: 0.7 },
  { x: 38, y: 84, size: 2.4, duration: 4.6, delay: 1.6 },
  { x: 48, y: 16, size: 1.2, duration: 3.4, delay: 0.9 },
  { x: 58, y: 64, size: 2, duration: 4.1, delay: 1.4 },
  { x: 68, y: 32, size: 1.4, duration: 3.5, delay: 2 },
  { x: 78, y: 76, size: 2.5, duration: 4.8, delay: 0.5 },
  { x: 88, y: 18, size: 1.6, duration: 3.7, delay: 1.9 },
  { x: 92, y: 48, size: 1, duration: 3.3, delay: 0.3 },
  { x: 14, y: 38, size: 1.7, duration: 4.4, delay: 1.2 },
  { x: 32, y: 52, size: 1, duration: 3.9, delay: 2.3 },
  { x: 52, y: 88, size: 1.8, duration: 4.7, delay: 0.8 },
  { x: 72, y: 8, size: 2, duration: 4.3, delay: 1.5 },
  { x: 84, y: 62, size: 1.3, duration: 3.6, delay: 2.1 },
];

export default function BirthdayQuest() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [gameState, setGameState] = useState("intro");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [restoredCount, setRestoredCount] = useState(0);

  const bgIntensity = restoredCount / questions.length;

  const handleOptionClick = (option) => {
    if (feedback?.isCorrect) return;

    setSelectedOption(option);

    if (option === questions[currentQuestion].answer) {
      setFeedback({
        isCorrect: true,
        message:
          currentQuestion % 2 === 0
            ? "Memory restored."
            : "Another star has returned.",
      });

      if (restoredCount === currentQuestion) {
        setRestoredCount((prev) => prev + 1);
      }
    } else {
      setFeedback({
        isCorrect: false,
        message: "not this star... try another one",
      });
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setFeedback(null);

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setGameState("unlocked");
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#030207] text-white">
       <GlobalMusicPlayer6 />
        <LogoutButton />
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: `
            radial-gradient(circle at 20% 30%, rgba(99,102,241,${
              0.12 + bgIntensity * 0.12
            }) 0%, transparent 45%),
            radial-gradient(circle at 80% 70%, rgba(244,63,94,${
              0.08 + bgIntensity * 0.16
            }) 0%, transparent 45%),
            radial-gradient(circle at 50% 50%, rgba(249,115,22,${
              0.03 + bgIntensity * 0.22
            }) 0%, transparent 60%),
            #030207
          `,
        }}
      />

      <div className="absolute inset-0 overflow-hidden">
        {stars.map((star) => (
          <motion.span
            key={`${star.x}-${star.y}`}
            className="absolute rounded-full bg-white"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              boxShadow:
                star.size > 1.8 ? "0 0 10px rgba(255,255,255,0.8)" : "none",
            }}
            animate={{ opacity: [0.12, 1, 0.12], scale: [1, 1.9, 1] }}
            transition={{
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_32%,rgba(0,0,0,0.86)_100%)]" />

      <button
        onClick={() => navigate(`/year/${slug}/home`)}
        className="absolute left-4 top-4 z-30 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white/55 backdrop-blur-xl transition hover:border-orange-300/30 hover:text-orange-200"
      >
        <ArrowLeft size={15} />
        Return Core
      </button>

      <section className="relative z-10 flex h-screen w-full items-center justify-center px-4 py-8">
        <AnimatePresence mode="wait">
          {gameState === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -26 }}
              transition={{ duration: 0.8 }}
              className="flex w-full max-w-3xl flex-col items-center text-center"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/15 bg-white/[0.04] px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-orange-100/70 backdrop-blur-xl">
                <Sparkles className="h-3.5 w-3.5 text-orange-200" />
                Star Restoration
              </div>

              <h1 className="mt-6 bg-gradient-to-b from-white via-white to-white/35 bg-clip-text text-4xl font-extralight tracking-tight text-transparent sm:text-5xl md:text-7xl">
                Birthday Quest
              </h1>

              <div className="relative my-7 flex h-44 w-44 items-center justify-center sm:h-56 sm:w-56">
                <motion.div
                  animate={{ scale: [1, 1.15, 1], rotate: 360 }}
                  transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/25 via-pink-500/25 to-orange-400/25 blur-3xl"
                />

                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                  className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-orange-100/20 bg-white/[0.04] shadow-[0_0_55px_rgba(249,115,22,0.22)] backdrop-blur-2xl sm:h-40 sm:w-40"
                >
                  <div className="absolute inset-3 rounded-full border border-dashed border-white/10" />
                  <Compass className="h-11 w-11 text-orange-100/80" />
                </motion.div>
              </div>

              <p className="max-w-md text-sm font-light leading-relaxed text-white/45">
                Every answer restores another fragment of our universe. Some
                memories faded. Some survived everything. Tonight, we bring them
                back.
              </p>

              <motion.button
                whileHover={{
                  scale: 1.03,
                  boxShadow: "0 0 34px rgba(249,115,22,0.4)",
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setGameState("quiz")}
                className="group relative mt-7 overflow-hidden rounded-full bg-gradient-to-r from-indigo-600 via-pink-600 to-orange-500 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white shadow-lg"
              >
                <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-700 group-hover:translate-x-[120%]" />
                <span className="relative flex items-center gap-2">
                  Begin Restoration <ArrowRight className="h-4 w-4" />
                </span>
              </motion.button>
            </motion.div>
          )}

          {gameState === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -22 }}
              transition={{ duration: 0.55 }}
              className="flex w-full max-w-3xl flex-col items-center"
            >
              <div className="mb-8 flex w-full flex-col items-center">
                <div className="flex items-center justify-center">
                  {questions.map((_, index) => {
                    const isActive = index === currentQuestion;
                    const isCompleted = index < restoredCount;

                    return (
                      <div key={index} className="flex items-center">
                        <motion.div
                          animate={
                            isActive && !isCompleted
                              ? { scale: [1, 1.16, 1] }
                              : {}
                          }
                          transition={{ repeat: Infinity, duration: 2 }}
                          className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md sm:h-10 sm:w-10 ${
                            isCompleted
                              ? "border-orange-200 bg-gradient-to-br from-orange-400 to-pink-500 shadow-[0_0_18px_rgba(249,115,22,0.7)]"
                              : isActive
                              ? "border-indigo-300 bg-indigo-950/70 shadow-[0_0_18px_rgba(129,140,248,0.45)]"
                              : "border-white/10 bg-white/[0.03]"
                          }`}
                        >
                          {isCompleted ? (
                            <Orbit
                              className="h-4 w-4 animate-spin text-white"
                              style={{ animationDuration: "8s" }}
                            />
                          ) : (
                            <Star
                              className={`h-3.5 w-3.5 ${
                                isActive
                                  ? "fill-indigo-200 text-indigo-200"
                                  : "text-white/25"
                              }`}
                            />
                          )}
                        </motion.div>

                        {index < questions.length - 1 && (
                          <div className="relative h-[2px] w-7 overflow-hidden bg-white/10 sm:w-14">
                            <motion.div
                              className="absolute inset-0 bg-gradient-to-r from-orange-300 to-pink-400"
                              initial={{ x: "-100%" }}
                              animate={{
                                x: index < restoredCount ? "0%" : "-100%",
                              }}
                              transition={{ duration: 0.45 }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/38">
                  {restoredCount} / {questions.length} memories restored
                </p>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.35 }}
                  className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-7"
                >
                  <div className="absolute right-0 top-0 p-5 opacity-20">
                    <Sparkles className="h-5 w-5 text-orange-200" />
                  </div>

                  <h2 className="text-center text-lg font-light leading-relaxed text-white/85 sm:text-xl">
                    {questions[currentQuestion].question}
                  </h2>

                  <div className="mt-6 space-y-3">
                    {questions[currentQuestion].options.map((option) => {
                      const isSelected = selectedOption === option;
                      let optionStyle =
                        "border-white/10 bg-white/[0.025] text-white/65 hover:border-white/20 hover:bg-white/[0.055]";

                      if (isSelected && feedback?.isCorrect) {
                        optionStyle =
                          "border-orange-300/45 bg-orange-400/10 text-orange-100 shadow-[0_0_24px_rgba(249,115,22,0.18)]";
                      }

                      if (isSelected && feedback && !feedback.isCorrect) {
                        optionStyle =
                          "border-indigo-300/25 bg-indigo-400/10 text-indigo-100";
                      }

                      return (
                        <button
                          key={option}
                          disabled={feedback?.isCorrect}
                          onClick={() => handleOptionClick(option)}
                          className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-light transition duration-300 sm:text-base ${optionStyle}`}
                        >
                          <span>{option}</span>
                          <span
                            className={`h-2 w-2 rounded-full transition ${
                              isSelected
                                ? "scale-125 bg-orange-300"
                                : "border border-white/25 group-hover:border-orange-200"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className={`mt-5 flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                          feedback.isCorrect
                            ? "border-orange-300/20 bg-orange-400/10 text-orange-100"
                            : "border-white/10 bg-white/[0.025] text-white/45"
                        }`}
                      >
                        {feedback.isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-orange-300" />
                        ) : (
                          <AlertCircle className="h-5 w-5 shrink-0 text-white/35" />
                        )}

                        <span className="text-sm font-light">
                          {feedback.message}
                        </span>

                        {feedback.isCorrect && (
                          <motion.button
                            initial={{ scale: 0.92 }}
                            animate={{ scale: 1 }}
                            onClick={handleNext}
                            className="ml-auto flex items-center gap-1 rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white"
                          >
                            Proceed <Radio className="h-3 w-3 animate-pulse" />
                          </motion.button>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {gameState === "unlocked" && (
            <motion.div
              key="unlocked"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative flex w-full max-w-3xl flex-col items-center text-center"
            >
              <motion.div
                className="absolute h-[500px] w-[500px] rounded-full bg-gradient-to-r from-orange-500/25 via-pink-500/25 to-indigo-500/25 blur-[110px]"
                animate={{ scale: [1, 1.28, 1], opacity: [0.45, 0.9, 0.45] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              />

              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="relative mb-5 rounded-full bg-gradient-to-tr from-orange-500 to-pink-500 p-4 text-white shadow-[0_0_60px_rgba(249,115,22,0.55)]"
              >
                <Sparkles
                  className="h-8 w-8 animate-spin"
                  style={{ animationDuration: "12s" }}
                />
              </motion.div>

              <h2 className="relative bg-gradient-to-b from-white via-orange-100 to-orange-400 bg-clip-text text-4xl font-extralight tracking-tight text-transparent sm:text-5xl md:text-6xl">
                Universe Restored
              </h2>

              <p className="relative mt-4 text-sm font-light uppercase tracking-[0.28em] text-indigo-100/65 sm:text-base">
                One final memory remains.
              </p>

              <div className="relative my-7 h-[1px] w-full max-w-xs bg-gradient-to-r from-transparent via-white/25 to-transparent" />

              <motion.button
                whileHover={{
                  scale: 1.04,
                  boxShadow: "0 0 44px rgba(244,63,94,0.45)",
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/year/${slug}/final`)}
                className="relative overflow-hidden rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-indigo-600 px-8 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-white shadow-xl sm:px-10"
              >
                Open Final Surprise
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}