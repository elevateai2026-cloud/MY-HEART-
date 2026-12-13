import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import GlobalMusicPlayer6 from "../musicplayer/GlobalMusicPlayer6";
import {
  Sparkles,
  Star,
  Orbit,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Radio,
  ArrowLeft,
} from "lucide-react";
import LogoutButton from "../components/LogoutButton";
import { CelestialCompass } from "../components/CelestialCardDecoration";
import "./QuestTimeline.css";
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

export default function BirthdayQuest() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const focusQuestion = useCallback(node => node?.focus({preventScroll:true}),[]);
  const focusProceed = useCallback(node => node?.focus({preventScroll:true}),[]);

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
    <MotionConfig reducedMotion="user"><main className="moni-journey moni-birthday-quest" data-stage={gameState}>
      <GlobalMusicPlayer6 />
      <div className="moni-quest-radiance" aria-hidden="true" style={{"--restored-light":bgIntensity}}/>
      <header className="moni-journey-bar">
        <button type="button" className="moni-journey-back" onClick={() => navigate(`/year/${slug}/home`)}><ArrowLeft aria-hidden="true" />Return Core</button>
        <span className="moni-journey-wordmark"><Sparkles aria-hidden="true"/>Star Restoration</span>
        <LogoutButton />
      </header>
      <section className="moni-quest-stage">
        <AnimatePresence mode="wait">
          {gameState === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -26 }}
              transition={{ duration: 0.8 }}
              className="moni-quest-intro flex w-full max-w-3xl flex-col items-center text-center"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/15 bg-white/[0.04] px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-orange-100/70 backdrop-blur-xl">
                <Sparkles className="h-3.5 w-3.5 text-orange-200" />
                Star Restoration
              </div>

              <h1 className="moni-quest-title">
                Birthday Quest
              </h1>

              <div className="moni-quest-compass" aria-hidden="true"><CelestialCompass /></div>

              <p className="moni-quest-description">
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
                className="moni-quest-primary group relative mt-6 overflow-hidden"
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
              <div className="moni-quest-progress mb-4 flex w-full flex-col items-center">
                <div className="flex items-center justify-center">
                  {questions.map((_, index) => {
                    const isActive = index === currentQuestion;
                    const isCompleted = index < restoredCount;

                    return (
                      <div key={index} className="flex items-center">
                        <motion.div
                          animate={
                            !reduceMotion && isActive && !isCompleted
                              ? { scale: [1, 1.16, 1] }
                              : {}
                          }
                          transition={{ repeat: 1, duration: 1.1 }}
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
                              className="h-4 w-4 text-white"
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
                  className="moni-quest-panel relative w-full max-w-xl"
                >
                  <div className="absolute right-0 top-0 p-5 opacity-20">
                    <Sparkles className="h-5 w-5 text-orange-200" />
                  </div>

                  <h2 tabIndex={-1} ref={focusQuestion} className="moni-quest-question">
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
                          type="button"
                          aria-pressed={isSelected}
                          disabled={feedback?.isCorrect}
                          onClick={() => handleOptionClick(option)}
                          data-state={isSelected&&feedback?(feedback.isCorrect?"correct":"wrong"):undefined} className={`moni-quest-option group flex w-full items-center justify-between border text-left ${optionStyle}`}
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
                        role="status" aria-live="polite"
                        initial={{ opacity: 0, y: reduceMotion?0:8 }}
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
                            onClick={handleNext} ref={focusProceed}
                            className="moni-quest-primary moni-quest-proceed ml-auto"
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
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="moni-quest-compass relative mb-4"
              >
                <Sparkles
                  className="h-8 w-8"
                />
              </motion.div>

              <h2 className="moni-quest-title">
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
                className="moni-quest-primary relative overflow-hidden"
              >
                Open Final Surprise
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main></MotionConfig>
  );
}