import React, { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  Heart,
  Compass,
  Moon,
  Sun,
  Stars,
  ShieldAlert,
  Gift,
  Train,
  Flower2,
  MessageCircle,
  Orbit,
} from "lucide-react";

const MEMORIES = [
  {
    id: 1,
    phase: "beginning",
    arc: "Arc I",
    label: "The Signal",
    title: "The Instagram Approach",
    subtitle: "a hackathon team that never happened",
    description:
      "I approached you for a hackathon team. The hackathon got cancelled, but somehow the conversation stayed. The project disappeared, the connection did not.",
    icon: MessageCircle,
    quote: "Some universes begin accidentally.",
  },
  {
    id: 2,
    phase: "beginning",
    arc: "Arc II",
    label: "First Orbit",
    title: "First Offline Meet",
    subtitle: "awkward, nervous, real",
    description:
      "After first semester vacation, we came back to college and finally met. It was awkward in the cutest way, but slowly we started meeting, talking, sharing things, and showing each other our lives.",
    icon: Compass,
    quote: "Two strangers trying not to look nervous.",
  },
  {
    id: 3,
    phase: "warm",
    arc: "Arc III",
    label: "Shared Gravity",
    title: "Secrets & Small Trust",
    subtitle: "pieces of life exchanged quietly",
    description:
      "We shared stories, secrets, fears, and tiny pieces of ourselves. Somewhere between normal talks and random moments, trust started becoming its own little planet.",
    icon: Sparkles,
    quote: "Some bonds form before they are named.",
  },
  {
    id: 4,
    phase: "warm",
    arc: "Arc IV",
    label: "Forbidden Orbit",
    title: "The Guard Incident",
    subtitle: "gravity forgot the rules",
    description:
      "One day, in the flow of everything, we held hands and got caught by the guard. Somehow we escaped, but that moment stayed as one of our funniest little cosmic crimes.",
    icon: ShieldAlert,
    quote: "Even the universe panicked for a second.",
  },
  {
    id: 5,
    phase: "warm",
    arc: "Arc V",
    label: "Sunday Worlds",
    title: "Company Garden & City Walks",
    subtitle: "exploring Prayagraj together",
    description:
      "We decided Sundays would be for exploring places, because neither of us had properly explored Prayagraj. Company Garden became one of the first worlds we visited together.",
    icon: Sun,
    quote: "We explored a city while discovering each other.",
  },
  {
    id: 6,
    phase: "collapse",
    arc: "Arc VI",
    label: "First Collapse",
    title: "The Confession",
    subtitle: "when the universe went silent",
    description:
      "One evening walk, I told you I liked you. But your answer broke something inside me. The rest of the way felt awkward, heavy, and almost silent. I came back nearly shattered.",
    icon: Moon,
    quote: "For the first time, the stars dimmed.",
  },
  {
    id: 7,
    phase: "distance",
    arc: "Arc VII",
    label: "Waiting Space",
    title: "She Asked For Time",
    subtitle: "hope survived quietly",
    description:
      "Later, you messaged that you wanted time. I tried to give you that space. Things slowly returned to normal, but everything had changed underneath.",
    icon: Orbit,
    quote: "Not every silence is an ending.",
  },
  {
    id: 8,
    phase: "collapse",
    arc: "Arc VIII",
    label: "Blackout",
    title: "The Block",
    subtitle: "distance felt easier than uncertainty",
    description:
      "After waiting and feeling too much, I decided to end it. I blocked you everywhere. It felt like shutting down an entire universe just to stop hearing its echoes.",
    icon: Moon,
    quote: "A universe can collapse without making sound.",
  },
  {
    id: 9,
    phase: "rebuild",
    arc: "Arc IX",
    label: "Emergency Signal",
    title: "The LinkedIn Message",
    subtitle: "blocked universes find strange doors",
    description:
      "You reached me through LinkedIn. You cried. You had bought me a keychain. You said I was full of lust and had no love because I could not wait. That message hit harder than anything.",
    icon: MessageCircle,
    quote: "Even closed doors leak light.",
  },
  {
    id: 10,
    phase: "rebuild",
    arc: "Arc X",
    label: "Repair Sequence",
    title: "The Apology Website",
    subtitle: "pixels, gifts, tears, and a hug",
    description:
      "That evening, I gave you a gift box and made you a website to apologise. You almost cried and hugged me. Somehow, the universe that collapsed began rebuilding itself.",
    icon: Gift,
    quote: "Love returned through pixels and tears.",
  },
  {
    id: 11,
    phase: "love",
    arc: "Arc XI",
    label: "Official Orbit",
    title: "Valentine Week",
    subtitle: "the ring, the proposal, the yes",
    description:
      "We celebrated Valentine week. On Propose Day, I proposed with a ring, and you accepted. That was the moment our orbit finally got a name.",
    icon: Heart,
    quote: "The orbit became official.",
  },
  {
    id: 12,
    phase: "love",
    arc: "Arc XII",
    label: "Soft Gravity",
    title: "First Kiss",
    subtitle: "a tiny pause in time",
    description:
      "On Kiss Day, after my insistence, we had our first kiss. It became one of those moments that does not need noise to be remembered.",
    icon: Heart,
    quote: "The universe paused for a second.",
  },
  {
    id: 13,
    phase: "shadow",
    arc: "Arc XIII",
    label: "Hidden Darkness",
    title: "The NGL Incident",
    subtitle: "when I became my own storm",
    description:
      "Once, through NGL, I wrote negative things about myself and said that guy did not deserve you. You almost cried, though I did not know at first. Later I revealed it was me.",
    icon: Moon,
    quote: "She saw the darkness I hid from myself.",
  },
  {
    id: 14,
    phase: "shadow",
    arc: "Arc XIV",
    label: "Damage",
    title: "The Tears I Caused",
    subtitle: "love also means owning hurt",
    description:
      "There were moments when I hurt you badly and made you cry. I apologised, but those memories matter because love is not only beautiful moments. It is also learning from damage.",
    icon: ShieldAlert,
    quote: "Some stars teach by burning.",
  },
  {
    id: 15,
    phase: "festival",
    arc: "Arc XV",
    label: "Celebrations",
    title: "Holi, Shivratri & Udbhav",
    subtitle: "festivals became memories",
    description:
      "We celebrated festivals like Holi and Shivratri together. We also became part of events like Udbhav and Case Clash. Little by little, ordinary days became archive-worthy.",
    icon: Flower2,
    quote: "Even celebrations became constellations.",
  },
  {
    id: 16,
    phase: "collapse",
    arc: "Arc XVI",
    label: "Biggest Collapse",
    title: "The Almost Breakup",
    subtitle: "distance tested gravity",
    description:
      "After second semester ended, we had our biggest conflict. I felt you were happier with your friend and giving them more time. I insisted on breakup. It almost happened.",
    icon: Moon,
    quote: "The universe almost split in two.",
  },
  {
    id: 17,
    phase: "rebuild",
    arc: "Arc XVII",
    label: "Gravity Wins",
    title: "The Shirt & Photoframe",
    subtitle: "she fought for us",
    description:
      "You made efforts. You bought me a shirt and a beautiful photoframe. My heart melted. We stayed. That moment proved some people fight for love instead of leaving.",
    icon: Gift,
    quote: "Some people become gravity.",
  },
  {
    id: 18,
    phase: "love",
    arc: "Arc XVIII",
    label: "Stillness",
    title: "The Long Hug",
    subtitle: "one hour where the world disappeared",
    description:
      "On the day of that almost-breakup scene, we shared one of our most intimate and emotional moments. That long hug felt like the whole universe stopped moving for us.",
    icon: Heart,
    quote: "For one hour, the universe felt still.",
  },
  {
    id: 19,
    phase: "distance",
    arc: "Arc XIX",
    label: "Departure",
    title: "The Station",
    subtitle: "two routes, same sky",
    description:
      "Then I went to the station as you were heading home and so was I. Now we are both at our homes because of vacation, distant for now, but still connected.",
    icon: Train,
    quote: "Two trains, same sky.",
  },
  {
    id: 20,
    phase: "future",
    arc: "Arc XX",
    label: "Current Arc",
    title: "Vacation Distance",
    subtitle: "temporarily far, permanently connected",
    description:
      "Right now, we are in different places. But MoniVerse exists because some memories deserve a universe of their own. This timeline is not an ending. It is a living archive.",
    icon: Stars,
    quote: "Next memory loading...",
  },
];

const PHASE_STYLES = {
  beginning: {
    bg: "from-indigo-950/30 via-black to-black",
    card: "from-indigo-500/12 via-white/[0.035] to-purple-500/10",
    border: "border-indigo-300/20",
    glow: "shadow-[0_0_45px_rgba(129,140,248,0.13)]",
    tag: "bg-indigo-400/10 text-indigo-200 border-indigo-300/20",
    dot: "bg-indigo-200",
  },
  warm: {
    bg: "from-orange-950/25 via-black to-black",
    card: "from-orange-500/14 via-white/[0.035] to-pink-500/10",
    border: "border-orange-300/20",
    glow: "shadow-[0_0_45px_rgba(251,146,60,0.13)]",
    tag: "bg-orange-400/10 text-orange-200 border-orange-300/20",
    dot: "bg-orange-200",
  },
  collapse: {
    bg: "from-red-950/25 via-[#050107] to-black",
    card: "from-red-500/12 via-white/[0.025] to-purple-800/12",
    border: "border-red-300/20",
    glow: "shadow-[0_0_55px_rgba(239,68,68,0.16)]",
    tag: "bg-red-400/10 text-red-200 border-red-300/20",
    dot: "bg-red-200",
  },
  distance: {
    bg: "from-cyan-950/20 via-black to-black",
    card: "from-cyan-500/10 via-white/[0.03] to-blue-800/10",
    border: "border-cyan-300/20",
    glow: "shadow-[0_0_45px_rgba(34,211,238,0.12)]",
    tag: "bg-cyan-400/10 text-cyan-200 border-cyan-300/20",
    dot: "bg-cyan-200",
  },
  rebuild: {
    bg: "from-emerald-950/20 via-black to-black",
    card: "from-emerald-500/12 via-white/[0.03] to-orange-500/10",
    border: "border-emerald-300/20",
    glow: "shadow-[0_0_45px_rgba(52,211,153,0.13)]",
    tag: "bg-emerald-400/10 text-emerald-200 border-emerald-300/20",
    dot: "bg-emerald-200",
  },
  love: {
    bg: "from-pink-950/25 via-black to-black",
    card: "from-pink-500/14 via-white/[0.035] to-rose-500/12",
    border: "border-pink-300/20",
    glow: "shadow-[0_0_45px_rgba(244,114,182,0.14)]",
    tag: "bg-pink-400/10 text-pink-200 border-pink-300/20",
    dot: "bg-pink-200",
  },
  shadow: {
    bg: "from-purple-950/25 via-black to-black",
    card: "from-purple-600/12 via-white/[0.025] to-slate-900/20",
    border: "border-purple-300/20",
    glow: "shadow-[0_0_45px_rgba(168,85,247,0.13)]",
    tag: "bg-purple-400/10 text-purple-200 border-purple-300/20",
    dot: "bg-purple-200",
  },
  festival: {
    bg: "from-fuchsia-950/20 via-black to-black",
    card: "from-fuchsia-500/12 via-white/[0.035] to-orange-500/10",
    border: "border-fuchsia-300/20",
    glow: "shadow-[0_0_45px_rgba(217,70,239,0.13)]",
    tag: "bg-fuchsia-400/10 text-fuchsia-200 border-fuchsia-300/20",
    dot: "bg-fuchsia-200",
  },
  future: {
    bg: "from-slate-900 via-black to-black",
    card: "from-white/[0.06] via-white/[0.03] to-indigo-500/10",
    border: "border-white/15",
    glow: "shadow-[0_0_45px_rgba(255,255,255,0.08)]",
    tag: "bg-white/10 text-white/75 border-white/15",
    dot: "bg-white",
  },
};

const stars = [
  { top: "6%", left: "12%", size: 1, delay: 0.2 },
  { top: "14%", left: "82%", size: 2, delay: 1.1 },
  { top: "24%", left: "25%", size: 1.5, delay: 0.7 },
  { top: "38%", left: "91%", size: 1, delay: 1.9 },
  { top: "48%", left: "8%", size: 2, delay: 1.4 },
  { top: "63%", left: "78%", size: 1.5, delay: 0.5 },
  { top: "76%", left: "18%", size: 1, delay: 2.3 },
  { top: "88%", left: "64%", size: 2.5, delay: 1.8 },
  { top: "92%", left: "35%", size: 1.4, delay: 0.9 },
];

export default function MemoryTimeline() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [activePhase, setActivePhase] = useState("beginning");

  const { scrollYProgress } = useScroll({
    container: containerRef,
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001,
  });

  const nebulaY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const collapseScale = useTransform(scrollYProgress, [0.32, 0.52, 0.72], [1, 1.25, 1]);
  const collapseOpacity = useTransform(scrollYProgress, [0.35, 0.5, 0.68], [0, 0.55, 0]);

  const currentStyle = PHASE_STYLES[activePhase] || PHASE_STYLES.beginning;

  return (
    <main
      ref={containerRef}
      className="relative h-screen w-screen overflow-y-auto overflow-x-hidden scroll-smooth bg-black text-white selection:bg-orange-400/20"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activePhase}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className={`fixed inset-0 -z-40 bg-gradient-to-b ${currentStyle.bg}`}
        />
      </AnimatePresence>

      <motion.div
        style={{ y: nebulaY }}
        className="pointer-events-none fixed inset-0 -z-30 opacity-70 mix-blend-screen"
      >
        <div className="absolute left-[10%] top-[12%] h-[420px] w-[420px] rounded-full bg-orange-500/10 blur-[130px]" />
        <div className="absolute right-[8%] top-[35%] h-[520px] w-[520px] rounded-full bg-pink-500/10 blur-[150px]" />
        <div className="absolute bottom-[10%] left-[18%] h-[460px] w-[460px] rounded-full bg-indigo-500/10 blur-[150px]" />
      </motion.div>

      <div className="pointer-events-none fixed inset-0 -z-20 opacity-40">
        {stars.map((star) => (
          <motion.span
            key={`${star.top}-${star.left}`}
            className="absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
            }}
            animate={{ opacity: [0.15, 0.9, 0.15], scale: [1, 1.8, 1] }}
            transition={{
              duration: 2.8 + star.size,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <motion.div
        style={{ opacity: collapseOpacity, scale: collapseScale }}
        className="pointer-events-none fixed left-1/2 top-1/2 z-0 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(239,68,68,0.42),rgba(168,85,247,0.18)_35%,transparent_70%)] blur-2xl md:h-[560px] md:w-[560px]"
      />

      <header className="relative z-20 px-4 pb-16 pt-5 text-center sm:px-6 md:pt-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <button
            onClick={() => navigate(`/year/${slug}/home`)}
            className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white/55 backdrop-blur-xl transition hover:border-orange-300/30 hover:text-orange-200"
          >
            <ArrowLeft size={15} className="transition group-hover:-translate-x-0.5" />
            Return Core
          </button>

          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[10px] uppercase tracking-[0.24em] text-orange-100/70 backdrop-blur-xl sm:flex">
            <Stars className="h-3 w-3" />
            MoniVerse Archive
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="mx-auto mt-16 max-w-3xl"
        >
          <p className="text-[10px] uppercase tracking-[0.38em] text-orange-100/55">
            some universes begin accidentally
          </p>

          <h1 className="mt-5 bg-gradient-to-b from-white via-white to-white/35 bg-clip-text text-4xl font-extralight tracking-tight text-transparent sm:text-5xl md:text-7xl">
            Memory Timeline
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm font-light leading-relaxed tracking-wide text-white/50 sm:text-base">
            A living archive of two people slowly becoming gravity for each other.
            Every collapse, every repair, every soft orbit preserved here.
          </p>
        </motion.div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-36 sm:px-6">
        <div className="pointer-events-none absolute bottom-0 left-5 top-0 w-[1px] bg-white/10 md:left-1/2">
          <motion.div
            style={{
              scaleY,
              transformOrigin: "top",
            }}
            className="h-full w-full bg-gradient-to-b from-indigo-300 via-red-300 via-emerald-300 to-orange-200 shadow-[0_0_22px_rgba(251,146,60,0.45)]"
          />
        </div>

        <div className="space-y-14 md:space-y-20">
          {MEMORIES.map((memory, index) => {
            const Icon = memory.icon;
            const isEven = index % 2 === 0;
            const style = PHASE_STYLES[memory.phase];

            return (
              <div key={memory.id} className="relative">
                <motion.div
                  onViewportEnter={() => setActivePhase(memory.phase)}
                  viewport={{ amount: 0.38 }}
                  className="absolute left-5 top-8 z-20 -translate-x-1/2 md:left-1/2"
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.35, 1],
                      boxShadow: [
                        "0 0 0 rgba(255,255,255,0)",
                        "0 0 24px rgba(255,255,255,0.45)",
                        "0 0 0 rgba(255,255,255,0)",
                      ],
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className={`h-3.5 w-3.5 rounded-full border border-white/50 ${style.dot}`}
                  />
                </motion.div>

                <div
                  className={`w-full pl-12 md:w-1/2 md:pl-0 ${
                    isEven ? "md:pr-14 md:text-right" : "md:ml-auto md:pl-14"
                  }`}
                >
                  <motion.article
                    initial={{ opacity: 0, y: 36, x: isEven ? -22 : 22 }}
                    whileInView={{ opacity: 1, y: 0, x: 0 }}
                    viewport={{ once: true, amount: 0.28 }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -5, scale: 1.01 }}
                    className={`group relative overflow-hidden rounded-3xl border ${style.border} bg-gradient-to-br ${style.card} p-5 backdrop-blur-2xl ${style.glow} transition-all duration-500 sm:p-6 md:p-7`}
                  >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.12),transparent_30%)] opacity-60" />
                    <div className="pointer-events-none absolute -bottom-14 -right-14 h-36 w-36 rounded-full bg-white/[0.04] blur-2xl transition group-hover:bg-white/[0.07]" />

                    {memory.phase === "collapse" && (
                      <motion.div
                        animate={{
                          opacity: [0.18, 0.42, 0.18],
                          scale: [1, 1.08, 1],
                        }}
                        transition={{ duration: 2.7, repeat: Infinity }}
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.18),transparent_55%)]"
                      />
                    )}

                    <div
                      className={`relative flex flex-wrap items-center gap-2 ${
                        isEven ? "md:justify-end" : ""
                      }`}
                    >
                      <span className="rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[10px] uppercase tracking-[0.24em] text-white/45">
                        {memory.arc}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.22em] ${style.tag}`}
                      >
                        {memory.label}
                      </span>
                    </div>

                    <div
                      className={`relative mt-4 flex items-center gap-3 ${
                        isEven ? "md:flex-row-reverse" : ""
                      }`}
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
                        <Icon className="h-5 w-5 text-white/80" />
                      </div>

                      <div>
                        <h2 className="text-lg font-light tracking-wide text-white sm:text-xl">
                          {memory.title}
                        </h2>
                        <p className="mt-1 text-xs font-light tracking-[0.12em] text-white/40">
                          {memory.subtitle}
                        </p>
                      </div>
                    </div>

                    <p className="relative mt-4 text-sm font-light leading-relaxed text-white/68">
                      {memory.description}
                    </p>

                    <div className="relative mt-5 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                      <p className="text-xs font-light italic leading-relaxed text-white/45">
                        “{memory.quote}”
                      </p>
                    </div>
                  </motion.article>
                </div>
              </div>
            );
          })}
        </div>

        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9 }}
          onViewportEnter={() => setActivePhase("future")}
          className="mx-auto mt-28 max-w-md text-center"
        >
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-8 backdrop-blur-2xl shadow-[0_0_50px_rgba(255,255,255,0.06)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,146,60,0.12),transparent_60%)]" />

            <div className="relative">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-orange-200/20 bg-orange-300/10">
                <div className="h-2 w-2 rounded-full bg-orange-200 animate-ping" />
              </div>

              <h2 className="mt-5 text-2xl font-extralight tracking-[0.18em] text-white/85">
                To be continued...
              </h2>

              <p className="mt-3 text-[10px] uppercase tracking-[0.35em] text-orange-100/45">
                next memory loading
              </p>
            </div>
          </div>
        </motion.section>
      </section>
    </main>
  );
}