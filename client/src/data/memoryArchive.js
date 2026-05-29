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
  Anchor,
  Wind,
  Sunrise,
  Sunset,
  Navigation,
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
// CANON UNIVERSE
// ─────────────────────────────────────────────────────────────
const RAW_CANON_EVENTS = [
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
    icon: CloudRain,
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
    icon: Navigation,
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
    icon: Zap,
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
    icon: Wind,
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

export const CANON_EVENTS = withMeta(
  RAW_CANON_EVENTS,
  "canon"
);

// ─────────────────────────────────────────────────────────────
// SHARED PRE-BRANCH EVENTS
// ─────────────────────────────────────────────────────────────
const SHARED_PRE_BRANCH = RAW_CANON_EVENTS.slice(0, 5);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN BRANCH A
// ─────────────────────────────────────────────────────────────
export const DYSTOPIAN_BRANCH_A = withMeta(
  [
    ...SHARED_PRE_BRANCH,
    {
      id: 6,
      phase: "collapse",
      arc: "Arc VI-A",
      label: "The Rejection",
      title: "No, Not Like That",
      subtitle: "the answer that closed the door",
      description:
        "I told you I liked you on that evening walk. But instead of asking for time, you said no clearly and finally. The walk back was the longest silence I had ever lived through.",
      icon: Moon,
      quote: "Some answers leave no room for hope.",
      isDivergent: true,
    },
    {
      id: 7,
      phase: "distance",
      arc: "Arc VII-A",
      label: "The Fade",
      title: "Polite Distance",
      subtitle: "we became strangers who remembered",
      description:
        "After the rejection, conversations became shorter. Hellos became nods. The warmth dissolved slowly.",
      icon: Orbit,
      quote: "Distance is loneliest when you are still nearby.",
      isDivergent: true,
    },
    {
      id: 8,
      phase: "void",
      arc: "Arc VIII-A",
      label: "The Ghost",
      title: "Invisible in Plain Sight",
      subtitle: "the hardest kind of ending",
      description:
        "By the end of the semester, we had become two people who once knew each other.",
      icon: CloudRain,
      quote: "Some universes end with a whisper.",
      isDivergent: true,
    },
  ],
  "dystopian-a"
);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN BRANCH B
// ─────────────────────────────────────────────────────────────
export const DYSTOPIAN_BRANCH_B = withMeta(
  [
    ...SHARED_PRE_BRANCH,
    {
      id: 6,
      phase: "collapse",
      arc: "Arc VI-B",
      label: "First Collapse",
      title: "The Confession",
      subtitle: "when the universe went silent",
      description:
        "You asked for time, but the waiting grew heavier each day.",
      icon: Moon,
      quote: "For the first time, the stars dimmed.",
    },
    {
      id: 7,
      phase: "distance",
      arc: "Arc VII-B",
      label: "Waiting Space",
      title: "She Asked For Time",
      subtitle: "hope survived quietly",
      description:
        "I tried to give space, but uncertainty kept building.",
      icon: Orbit,
      quote: "Not every silence is an ending.",
    },
    {
      id: 8,
      phase: "collapse",
      arc: "Arc VIII-B",
      label: "Blackout",
      title: "The Block",
      subtitle: "I shut the universe down",
      description:
        "I blocked you everywhere and called it closure.",
      icon: CloudRain,
      quote: "A universe can collapse without sound.",
    },
  ],
  "dystopian-b"
);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN BRANCH C
// ─────────────────────────────────────────────────────────────
export const DYSTOPIAN_BRANCH_C = withMeta(
  [
    ...RAW_CANON_EVENTS.slice(0, 15),
    {
      id: 16,
      phase: "fracture",
      arc: "Arc XVI-C",
      label: "The Real Breakup",
      title: "This Time It Was Final",
      subtitle: "the argument that broke the orbit",
      description:
        "This time, the breakup actually happened.",
      icon: Sunset,
      quote: "Some stars stop fighting to stay in orbit.",
      isDivergent: true,
    },
    {
      id: 17,
      phase: "void",
      arc: "Arc XVII-C",
      label: "No Gravity",
      title: "She Did Not Fight for Us",
      subtitle: "love needs two forces",
      description:
        "No shirt. No photoframe. No attempt to stay.",
      icon: CloudRain,
      quote: "Gravity only works when both sides pull.",
      isDivergent: true,
    },
  ],
  "dystopian-c"
);

// ─────────────────────────────────────────────────────────────
// UTOPIAN BRANCH
// ─────────────────────────────────────────────────────────────
export const UTOPIAN_BRANCH_A = withMeta(
  [
    ...SHARED_PRE_BRANCH,
    {
      id: 6,
      phase: "love",
      arc: "Arc VI-U",
      label: "The Yes",
      title: "She Said Yes Immediately",
      subtitle: "the universe exhaled",
      description:
        "Before I even finished confessing, you smiled and said yes.",
      icon: Heart,
      quote: "The universe exhaled.",
      isDivergent: true,
      isUtopian: true,
    },
    {
      id: 7,
      phase: "bloom",
      arc: "Arc VII-U",
      label: "Official from Day One",
      title: "No Waiting. No Blocking.",
      subtitle: "love without detours",
      description:
        "There was no uncertainty. We simply became us.",
      icon: Sunrise,
      quote: "Some orbits need no correction.",
      isDivergent: true,
      isUtopian: true,
    },
    {
      id: 8,
      phase: "future",
      arc: "Arc VIII-U",
      label: "Soft Future",
      title: "Vacation Without Weight",
      subtitle: "distance without fear",
      description:
        "Home felt warm. Distance felt temporary, never threatening.",
      icon: Stars,
      quote: "The best timelines never needed repair.",
      isDivergent: true,
      isUtopian: true,
    },
  ],
  "utopian"
);

// ─────────────────────────────────────────────────────────────
// MASTER ARCHIVE
// ─────────────────────────────────────────────────────────────
export const memoryArchive = {
  canon: {
    id: "canon",
    title: "Canon Universe",
    subtitle: "What actually happened",
    color: "#a855f7",
    glow: "rgba(168,85,247,0.45)",
    type: "single",
    events: CANON_EVENTS,
  },

  dystopian: {
    id: "dystopian",
    title: "Fractured Universe",
    subtitle: "If gravity had failed",
    color: "#ff4d6d",
    glow: "rgba(255,77,109,0.4)",
    type: "branching",

    // divergence starts AFTER event 5
    branchPoint: 5,

    branches: [
      {
        id: "dystopian-a",
        label: "Branch Ω-I",
        shortLabel: "Rejected",
        description:
          "She rejected outright",
        color: "#ff6b6b",
        events: DYSTOPIAN_BRANCH_A,
      },
      {
        id: "dystopian-b",
        label: "Branch Ω-II",
        shortLabel: "Silence",
        description:
          "After blocking, she never reached back",
        color: "#ff4d6d",
        events: DYSTOPIAN_BRANCH_B,
      },
      {
        id: "dystopian-c",
        label: "Branch Ω-III",
        shortLabel: "Breakup",
        description:
          "The almost-breakup became real",
        color: "#c0392b",
        events: DYSTOPIAN_BRANCH_C,
      },
    ],
  },

  utopian: {
    id: "utopian",
    title: "Radiant Universe",
    subtitle: "If every orbit aligned perfectly",
    color: "#f6c453",
    glow: "rgba(246,196,83,0.4)",
    type: "single",

    // FIXED
    events: UTOPIAN_BRANCH_A,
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