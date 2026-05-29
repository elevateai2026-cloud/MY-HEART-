import {
  MessageCircle,
  Compass,
  Sparkles,
  ShieldAlert,
  Sun,
  Moon,
  Orbit,
  Gift,
  Heart,
  Flower2,
  Train,
  Stars,
  Zap,
  CloudRain,
  Navigation,
  Wind,
  Sunrise,
  Sunset,
  Ghost,
  Flame,
  Hourglass,
  Eclipse,
  Brain,
  ScrollText,
  PenTool,
  Telescope,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// PHASE COLORS
// ─────────────────────────────────────────────────────────────

export const PHASE_COLORS = {
  beginning: "#818cf8",
  warm: "#f59e0b",
  collapse: "#ef4444",
  distance: "#6b7280",
  rebuild: "#10b981",
  love: "#ec4899",
  shadow: "#8b5cf6",
  festival: "#f97316",
  future: "#06b6d4",
  bloom: "#34d399",
  drift: "#94a3b8",
  fracture: "#f87171",
  void: "#4b5563",
  ego: "#dc2626",
  silence: "#64748b",
  honesty: "#22c55e",
  creation: "#14b8a6",
};

export const PHASE_LABELS = {
  beginning: "Origin",
  warm: "Warmth",
  collapse: "Collapse",
  distance: "Distance",
  rebuild: "Rebuild",
  love: "Love",
  shadow: "Shadow",
  festival: "Festival",
  future: "Future",
  bloom: "Bloom",
  drift: "Drift",
  fracture: "Fracture",
  void: "Void",
  ego: "Ego",
  silence: "Silence",
  honesty: "Honesty",
  creation: "Creation",
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

const withMeta = (events, universeId) =>
  events.map((event, index) => ({
    ...event,
    order: index + 1,
    uniqueId: `${universeId}-${event.id}`,
  }));

// ─────────────────────────────────────────────────────────────
// CRITICAL DIVERGENCE IDS
// ─────────────────────────────────────────────────────────────

export const CRITICAL_DIVERGENCES = [
  1, // Hackathon signal
  6, // Confession
  8, // Block
  16, // Almost breakup
];

// ─────────────────────────────────────────────────────────────
// CANON UNIVERSE
// ─────────────────────────────────────────────────────────────

const RAW_CANON_EVENTS = [
  {
    id: 1,
    phase: "beginning",
    arc: "Arc I",
    label: "The Signal",
    title: "The Instagram Approach",
    subtitle: "a week-long hackathon that altered reality",
    description:
      "I approached you because of a week-long home-based data science hackathon with a few other members. At first the conversations were awkward and dry. I kept initiating anyway. Slowly, messages stopped feeling formal and started feeling personal.",
    icon: MessageCircle,
    quote: "Some universes begin because someone keeps texting first.",
    criticalDivergence: true,
  },

  {
    id: 2,
    phase: "beginning",
    arc: "Arc II",
    label: "First Orbit",
    title: "First Offline Meet",
    subtitle: "awkward, nervous, real",
    description:
      "After semester break, we finally met offline. It was awkward in the most human way possible. But slowly we started roaming around campus together again and again until people began noticing there was something unusual about us.",
    icon: Compass,
    quote: "Two strangers pretending not to orbit each other.",
  },

  {
    id: 3,
    phase: "warm",
    arc: "Arc III",
    label: "Shared Gravity",
    title: "Secrets & Small Trust",
    subtitle: "pieces of life exchanged quietly",
    description:
      "We started sharing fears, stories, routines, random thoughts, and vulnerable parts of ourselves. Somewhere between awkward conversations and repeated presence, trust formed its own gravity.",
    icon: Sparkles,
    quote: "Some bonds form before they are understood.",
  },

  {
    id: 4,
    phase: "warm",
    arc: "Arc IV",
    label: "Forbidden Orbit",
    title: "The Guard Incident",
    subtitle: "gravity forgot the rules",
    description:
      "One day we held hands and got caught by the guard. Somehow we escaped the situation, but the panic and laughter became one of those memories that permanently attached itself to us.",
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
      "We made Sundays ours. We explored places around Prayagraj because neither of us had truly explored the city before. Somewhere between roads, parks, tea stalls, and long walks, we became part of each other’s routine.",
    icon: Sun,
    quote: "We explored a city while discovering each other.",
  },

  {
    id: 6,
    phase: "collapse",
    arc: "Arc VI",
    label: "First Collapse",
    title: "The Confession",
    subtitle: "when the universe lost balance",
    description:
      "One evening walk, I confessed that I liked you. You said you had once seen me as a brother and everything inside me collapsed instantly. The walk back felt painfully awkward. Later on WhatsApp, you said everything felt too sudden and that you needed time.",
    icon: Moon,
    quote: "For the first time, the stars dimmed.",
    criticalDivergence: true,
  },

  {
    id: 7,
    phase: "distance",
    arc: "Arc VII",
    label: "Waiting Space",
    title: "Time & Overthinking",
    subtitle: "hope survived quietly",
    description:
      "You asked for time. I tried to wait, but overthinking kept poisoning silence. Conversations returned slowly, but underneath everything was fear, uncertainty, and emotional imbalance.",
    icon: Orbit,
    quote: "Not every silence is an ending.",
  },

  {
    id: 8,
    phase: "collapse",
    arc: "Arc VIII",
    label: "Blackout",
    title: "The Block",
    subtitle: "ego disguised as closure",
    description:
      "After waiting and overthinking too much, I blocked you everywhere except LinkedIn. Ironically, LinkedIn only existed because I had once asked for your ID on Instagram long ago. A hidden emergency door created accidentally.",
    icon: CloudRain,
    quote: "A universe can collapse without making sound.",
    criticalDivergence: true,
  },

  {
    id: 9,
    phase: "rebuild",
    arc: "Arc IX",
    label: "Emergency Signal",
    title: "The LinkedIn Message",
    subtitle: "the universe found a loophole",
    description:
      "One day I noticed your LinkedIn message. You cried. You said I lacked patience and confused fear with love. You had bought me a keychain. That conversation hit harder than the breakup itself.",
    icon: Navigation,
    quote: "Even closed universes leak light.",
  },

  {
    id: 10,
    phase: "rebuild",
    arc: "Arc X",
    label: "Repair Sequence",
    title: "The Apology Website",
    subtitle: "pixels, tears, and repair",
    description:
      "I apologised through a website and a gift box. You almost cried and hugged me. Somehow technology became emotional infrastructure. A broken universe started rebuilding itself through effort instead of pride.",
    icon: Gift,
    quote: "Love returned through pixels and tears.",
  },

  {
    id: 11,
    phase: "love",
    arc: "Arc XI",
    label: "Official Orbit",
    title: "Valentine Week",
    subtitle: "the yes that renamed everything",
    description:
      "During Valentine Week, I proposed with a ring and you accepted. After all the uncertainty, the orbit finally became official.",
    icon: Heart,
    quote: "The orbit became official.",
  },

  {
    id: 12,
    phase: "love",
    arc: "Arc XII",
    label: "Soft Gravity",
    title: "First Kiss",
    subtitle: "a tiny pause in reality",
    description:
      "On Kiss Day, after a lot of hesitation and insistence, we shared our first kiss. Time felt strangely quiet afterward.",
    icon: Heart,
    quote: "The universe paused for a second.",
  },

  {
    id: 13,
    phase: "shadow",
    arc: "Arc XIII",
    label: "Hidden Darkness",
    title: "The NGL Incident",
    subtitle: "self-destruction disguised as honesty",
    description:
      "Through anonymous messages, I insulted myself and implied you deserved someone better. You almost cried before discovering it was me. That moment exposed how badly insecurity can mutate love.",
    icon: Zap,
    quote: "She saw the darkness I hid from myself.",
  },

  {
    id: 14,
    phase: "shadow",
    arc: "Arc XIV",
    label: "Damage",
    title: "The Tears I Caused",
    subtitle: "love learning through mistakes",
    description:
      "There were moments where my overthinking, insecurity, and jealousy hurt you deeply. Some memories matter not because they were beautiful, but because they forced growth.",
    icon: ShieldAlert,
    quote: "Some stars teach by burning.",
  },

  {
    id: 15,
    phase: "festival",
    arc: "Arc XV",
    label: "Constellations",
    title: "Holi, Shivratri & Udbhav",
    subtitle: "ordinary days became mythology",
    description:
      "Festivals, events, competitions, campus moments. Holi, Shivratri, Udbhav, Case Clash. Slowly even ordinary days became archive-worthy.",
    icon: Flower2,
    quote: "Even celebrations became constellations.",
  },

  {
    id: 16,
    phase: "collapse",
    arc: "Arc XVI",
    label: "Biggest Collapse",
    title: "The Almost Breakup",
    subtitle: "insecurity versus endurance",
    description:
      "After second semester ended, my jealousy and overthinking exploded. I felt you were emotionally prioritising someone else. I pushed for breakup because leaving felt easier than feeling insecure anymore. But you cried, fought for us, and refused to let go until eventually I softened.",
    icon: Wind,
    quote: "The universe almost split in two.",
    criticalDivergence: true,
  },

  {
    id: 17,
    phase: "rebuild",
    arc: "Arc XVII",
    label: "Gravity Wins",
    title: "The Shirt & Photoframe",
    subtitle: "love choosing to stay",
    description:
      "You bought me a shirt and a photoframe. Tiny objects somehow carried enormous emotional weight. That moment proved some people fight for love instead of escaping difficulty.",
    icon: Gift,
    quote: "Some people become gravity.",
  },

  {
    id: 18,
    phase: "love",
    arc: "Arc XVIII",
    label: "Stillness",
    title: "The Long Hug",
    subtitle: "the hour the world stopped moving",
    description:
      "That long emotional hug after the near-breakup felt larger than language. Like two collapsing worlds stabilising each other in real time.",
    icon: Heart,
    quote: "For one hour, the universe felt still.",
  },

  {
    id: 19,
    phase: "distance",
    arc: "Arc XIX",
    label: "Departure",
    title: "The Station",
    subtitle: "two routes under the same sky",
    description:
      "Then came vacation. Different trains. Different homes. Temporary distance replacing physical presence.",
    icon: Train,
    quote: "Two trains. Same sky.",
  },

  {
    id: 20,
    phase: "future",
    arc: "Arc XX",
    label: "Current Arc",
    title: "MoniVerse",
    subtitle: "a living archive",
    description:
      "Now we are physically distant for a while, but the story continues. MoniVerse exists because some memories become too meaningful to leave undocumented.",
    icon: Stars,
    quote: "Next memory loading...",
  },
];

export const CANON_EVENTS = withMeta(
  RAW_CANON_EVENTS,
  "canon"
);

// ─────────────────────────────────────────────────────────────
// SHARED PRE-BRANCH EVENTS
// ─────────────────────────────────────────────────────────────

const SHARED_PRE_BRANCH = RAW_CANON_EVENTS.slice(0, 5);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN Ω-I
// THE DRY TIMELINE
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_DRY = withMeta(
  [
    ...SHARED_PRE_BRANCH,

    {
      id: 6,
      phase: "drift",
      arc: "Arc VI-Ω",
      label: "Signal Loss",
      title: "The Messages Slow Down",
      subtitle: "nobody tries hard enough",
      description:
        "One day I stopped initiating conversations just to see if you would. The silence stretched longer each time.",
      icon: Hourglass,
      quote: "Some universes die quietly.",
      isDivergent: true,
    },

    {
      id: 7,
      phase: "void",
      arc: "Arc VII-Ω",
      label: "Inactive Timeline",
      title: "Just Another Batchmate",
      subtitle: "a universe that never activated",
      description:
        "We stayed polite. Familiar. Forgettable. Years later we would barely remember how close this universe came to existing.",
      icon: Ghost,
      quote: "The saddest universes are the ones that never begin.",
      isDivergent: true,
    },
  ],
  "dystopian-dry"
);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN Ω-II
// THE BROTHER TIMELINE
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_BROTHER = withMeta(
  [
    ...SHARED_PRE_BRANCH,

    {
      id: 6,
      phase: "fracture",
      arc: "Arc VI-ΩII",
      label: "Misalignment",
      title: "The Brother Sentence",
      subtitle: "one line changed everything",
      description:
        "When you said you once saw me as a brother, embarrassment replaced courage instantly.",
      icon: Eclipse,
      quote: "Some words permanently alter gravity.",
      isDivergent: true,
    },

    {
      id: 7,
      phase: "distance",
      arc: "Arc VII-ΩII",
      label: "Emotional Withdrawal",
      title: "Polite Conversations",
      subtitle: "vulnerability never recovered",
      description:
        "I kept talking normally, but emotionally I never fully returned. Pride slowly replaced honesty.",
      icon: ScrollText,
      quote: "Ego often wears the mask of dignity.",
      isDivergent: true,
    },

    {
      id: 8,
      phase: "void",
      arc: "Arc VIII-ΩII",
      label: "Faded Orbit",
      title: "Almost Something",
      subtitle: "the relationship became a ghost",
      description:
        "Eventually we became two people who once almost mattered deeply to each other.",
      icon: Ghost,
      quote: "Some universes survive physically but die emotionally.",
      isDivergent: true,
    },
  ],
  "dystopian-brother"
);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN Ω-III
// THE EGO TIMELINE
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_EGO = withMeta(
  [
    ...RAW_CANON_EVENTS.slice(0, 8),

    {
      id: 9,
      phase: "silence",
      arc: "Arc IX-ΩIII",
      label: "No Signal",
      title: "The Message Never Came",
      subtitle: "both sides waited",
      description:
        "I convinced myself you stopped caring. You convinced yourself I stopped loving. Neither of us broke the silence.",
      icon: CloudRain,
      quote: "Silence is sometimes just mutual fear.",
      isDivergent: true,
    },

    {
      id: 10,
      phase: "void",
      arc: "Arc X-ΩIII",
      label: "Permanent Blackout",
      title: "A Closed Universe",
      subtitle: "love lost to timing",
      description:
        "Months later, we became strangers carrying unfinished emotions neither of us knew how to reopen.",
      icon: Moon,
      quote: "Not all endings are loud.",
      isDivergent: true,
    },
  ],
  "dystopian-ego"
);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN Ω-IV
// THE JEALOUSY TIMELINE
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_JEALOUSY = withMeta(
  [
    ...RAW_CANON_EVENTS.slice(0, 15),

    {
      id: 16,
      phase: "ego",
      arc: "Arc XVI-ΩIV",
      label: "Emotional Exhaustion",
      title: "The Fight Never Ends",
      subtitle: "reassurance became survival",
      description:
        "Instead of softening during the almost-breakup, I kept pushing my insecurities harder and harder until every conversation felt like emotional damage control.",
      icon: Brain,
      quote: "Insecurity can turn love into exhaustion.",
      isDivergent: true,
    },

    {
      id: 17,
      phase: "fracture",
      arc: "Arc XVII-ΩIV",
      label: "Last Attempt",
      title: "She Got Tired",
      subtitle: "love needs rest too",
      description:
        "Eventually she stopped fighting, not because love disappeared, but because she became emotionally exhausted from carrying both people.",
      icon: Sunset,
      quote: "Even gravity has limits.",
      isDivergent: true,
    },
  ],
  "dystopian-jealousy"
);

// ─────────────────────────────────────────────────────────────
// UTOPIAN U-I
// THE HONEST TIMELINE
// ─────────────────────────────────────────────────────────────

export const UTOPIAN_HONEST = withMeta(
  [
    ...SHARED_PRE_BRANCH,

    {
      id: 6,
      phase: "honesty",
      arc: "Arc VI-UI",
      label: "Emotional Honesty",
      title: "The Confession Continues",
      subtitle: "fear explained instead of hidden",
      description:
        "Instead of collapsing inward after the confession, I admitted openly that waiting scared me because I overthink too much.",
      icon: Heart,
      quote: "Honesty stabilised the orbit early.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 7,
      phase: "love",
      arc: "Arc VII-UI",
      label: "Mutual Vulnerability",
      title: "No Blocking. No Blackout.",
      subtitle: "communication prevented collapse",
      description:
        "The difficult conversations still existed, but they happened before silence became dangerous.",
      icon: Sunrise,
      quote: "Some universes survive because people speak sooner.",
      isDivergent: true,
      isUtopian: true,
    },
  ],
  "utopian-honest"
);

// ─────────────────────────────────────────────────────────────
// UTOPIAN U-II
// THE BUILDER TIMELINE
// ─────────────────────────────────────────────────────────────

export const UTOPIAN_BUILDER = withMeta(
  [
    ...RAW_CANON_EVENTS.slice(0, 10),

    {
      id: 11,
      phase: "creation",
      arc: "Arc XI-UII",
      label: "Creative Orbit",
      title: "The Builder Era",
      subtitle: "projects became love language",
      description:
        "The apology website accidentally became the beginning of something bigger. We started building projects, participating in events, and becoming known as a creative duo around campus.",
      icon: PenTool,
      quote: "Some couples build memories. Others build worlds.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 12,
      phase: "future",
      arc: "Arc XII-UII",
      label: "Shared Future",
      title: "The Collaborative Universe",
      subtitle: "love evolved into partnership",
      description:
        "Our relationship stopped being defined by survival and started being defined by creation.",
      icon: Telescope,
      quote: "The universe expanded because both people kept building it.",
      isDivergent: true,
      isUtopian: true,
    },
  ],
  "utopian-builder"
);

// ─────────────────────────────────────────────────────────────
// MASTER ARCHIVE
// ─────────────────────────────────────────────────────────────

export const memoryArchive = {
  canon: {
    id: "canon",
    title: "Canon Universe",
    subtitle: "The universe that survived itself",
    type: "single",
    color: "#a855f7",
    glow: "rgba(168,85,247,0.45)",
    law: "Love survives damage",
    events: CANON_EVENTS,
  },

  dystopian: {
    id: "dystopian",
    title: "Fractured Universes",
    subtitle: "Timelines where gravity failed",
    type: "branching",
    color: "#ef4444",
    glow: "rgba(239,68,68,0.4)",

    branches: [
      {
        id: "dystopian-dry",
        label: "Branch Ω-I",
        shortLabel: "Dry Timeline",
        description: "The relationship never truly begins",
        law: "Some love dies from lack of initiation",
        color: "#94a3b8",
        events: DYSTOPIAN_DRY,
      },

      {
        id: "dystopian-brother",
        label: "Branch Ω-II",
        shortLabel: "Brother Timeline",
        description: "Embarrassment kills vulnerability",
        law: "Pride destroys honesty",
        color: "#64748b",
        events: DYSTOPIAN_BROTHER,
      },

      {
        id: "dystopian-ego",
        label: "Branch Ω-III",
        shortLabel: "Ego Timeline",
        description: "The silence never breaks",
        law: "Timing can destroy love",
        color: "#dc2626",
        events: DYSTOPIAN_EGO,
      },

      {
        id: "dystopian-jealousy",
        label: "Branch Ω-IV",
        shortLabel: "Jealousy Timeline",
        description: "Insecurity exhausts the relationship",
        law: "Love collapses under emotional exhaustion",
        color: "#b91c1c",
        events: DYSTOPIAN_JEALOUSY,
      },
    ],
  },

  utopian: {
    id: "utopian",
    title: "Radiant Universes",
    subtitle: "Timelines where communication evolved faster",
    type: "branching",
    color: "#f6c453",
    glow: "rgba(246,196,83,0.4)",

    branches: [
      {
        id: "utopian-honest",
        label: "Branch U-I",
        shortLabel: "Honest Timeline",
        description: "Communication prevents collapse",
        law: "Honesty stabilises love",
        color: "#22c55e",
        events: UTOPIAN_HONEST,
      },

      {
        id: "utopian-builder",
        label: "Branch U-II",
        shortLabel: "Builder Timeline",
        description: "Love evolves into creation",
        law: "Shared creation strengthens connection",
        color: "#14b8a6",
        events: UTOPIAN_BUILDER,
      },
    ],
  },
};

// ─────────────────────────────────────────────────────────────
// OPTIONAL EXPORTS
// ─────────────────────────────────────────────────────────────

export const ALL_UNIVERSES = [
  memoryArchive.canon,
  memoryArchive.dystopian,
  memoryArchive.utopian,
];

export default memoryArchive;
