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
} from "lucide-react";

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
};

const RAW_MEMORIES = [
  {
    id: 1,
    phase: "beginning",
    arc: "Arc I",
    label: "The Signal",
    title: "The Instagram Approach",
    subtitle: "a hackathon team that never happened",
    description:
      "I approached you for a hackathon team. The hackathon got cancelled, but somehow the conversation stayed.",
    icon: MessageCircle,
    quote: "Some universes begin accidentally.",
  },

  {
    id: 6,
    phase: "collapse",
    arc: "Arc VI",
    label: "First Collapse",
    title: "The Confession",
    subtitle: "when the universe went silent",
    description:
      "One evening walk, I told you I liked you. But your answer broke something inside me.",
    icon: Moon,
    quote: "For the first time, the stars dimmed.",
  },

  {
    id: 8,
    phase: "collapse",
    arc: "Arc VIII",
    label: "Blackout",
    title: "The Block",
    subtitle: "distance felt easier than uncertainty",
    description:
      "After waiting and feeling too much, I blocked you everywhere.",
    icon: Moon,
    quote: "A universe can collapse without making sound.",
  },

  {
    id: 16,
    phase: "collapse",
    arc: "Arc XVI",
    label: "Biggest Collapse",
    title: "The Almost Breakup",
    subtitle: "distance tested gravity",
    description:
      "After second semester ended, we had our biggest conflict.",
    icon: Moon,
    quote: "The universe almost split in two.",
  },

  {
    id: 20,
    phase: "future",
    arc: "Arc XX",
    label: "Current Arc",
    title: "Vacation Distance",
    subtitle: "temporarily far, permanently connected",
    description:
      "We are distant for now, but still connected.",
    icon: Stars,
    quote: "Next memory loading...",
  },
];

/* ──────────────────────────────────────────────
   UTOPIAN TIMELINE
────────────────────────────────────────────── */

const UTOPIAN_OVERRIDES = {
  6: "I confessed and you smiled before I even finished speaking.",
  8: "No blocking ever happened here.",
  16: "No almost-breakup ever happened.",
  20: "Distance never weakened the connection.",
};

/* ──────────────────────────────────────────────
   DYSTOPIAN BRANCH 1
   SHE REJECTED CONFESSION
────────────────────────────────────────────── */

const REJECTION_BRANCH = {
  6: "I confessed and the answer was final. No uncertainty. No second chance.",
  8: "After that night, conversations slowly disappeared.",
  16: "We never reached a stage where there was anything left to save.",
  20: "This universe ended before it ever properly began.",
};

/* ──────────────────────────────────────────────
   DYSTOPIAN BRANCH 2
   BLOCK ENDED EVERYTHING
────────────────────────────────────────────── */

const BLOCK_BRANCH = {
  8: "I blocked you everywhere and this time the silence stayed permanent.",
  16: "No reunion ever happened after the blackout.",
  20: "The archive stopped the moment the block button was pressed.",
};

/* ──────────────────────────────────────────────
   DYSTOPIAN BRANCH 3
   ALMOST BREAKUP BECAME REAL
────────────────────────────────────────────── */

const BREAKUP_BRANCH = {
  16: "The almost-breakup became real. Neither of us could pull gravity back together.",
  20: "The final arc became a memory instead of a future.",
};

export const memoryArchive = {
  canon: {
    id: "canon",

    title: "Canon Timeline",
    subtitle: "What actually happened",

    color: "#a855f7",
    glow: "rgba(168,85,247,0.45)",

    events: RAW_MEMORIES,
  },

  utopian: {
    id: "utopian",

    title: "Utopian Timeline",
    subtitle: "If love never fractured",

    color: "#f6c453",
    glow: "rgba(246,196,83,0.4)",

    events: RAW_MEMORIES.map((m) => ({
      ...m,
      description:
        UTOPIAN_OVERRIDES[m.id] ?? m.description,
    })),
  },

  rejection: {
    id: "rejection",

    title: "Dystopian Branch I",
    subtitle: "The confession was rejected",

    color: "#ff4d6d",
    glow: "rgba(255,77,109,0.4)",

    events: RAW_MEMORIES.map((m) => ({
      ...m,
      description:
        REJECTION_BRANCH[m.id] ?? m.description,
    })),
  },

  blackout: {
    id: "blackout",

    title: "Dystopian Branch II",
    subtitle: "The block ended everything",

    color: "#fb7185",
    glow: "rgba(251,113,133,0.4)",

    events: RAW_MEMORIES.map((m) => ({
      ...m,
      description:
        BLOCK_BRANCH[m.id] ?? m.description,
    })),
  },

  breakup: {
    id: "breakup",

    title: "Dystopian Branch III",
    subtitle: "The breakup actually happened",

    color: "#f43f5e",
    glow: "rgba(244,63,94,0.4)",

    events: RAW_MEMORIES.map((m) => ({
      ...m,
      description:
        BREAKUP_BRANCH[m.id] ?? m.description,
    })),
  },
};