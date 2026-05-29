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
  Hourglass,
  Eclipse,
  Brain,
  ScrollText,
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
  1,
  6,
  8,
  16,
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
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_DRY = withMeta(
  [
    ...SHARED_PRE_BRANCH,

    {
      id: 6,
      phase: "drift",
      arc: "Arc VI-Ω",
      label: "Fading Signals",
      title: "The Conversations Slow Down",
      subtitle: "effort quietly losing momentum",
      description:
        "At first I kept initiating conversations the way I always had. But slowly your replies became shorter, slower, and less emotionally present. Eventually I stopped trying as hard too.",
      icon: Hourglass,
      quote: "Some connections disappear gradually instead of breaking suddenly.",
      isDivergent: true,
    },

    {
      id: 7,
      phase: "distance",
      arc: "Arc VII-Ω",
      label: "Mutual Silence",
      title: "The Drift",
      subtitle: "two people slowly exiting each other’s orbit",
      description:
        "Neither of us officially ended anything because nothing had technically begun yet. The conversations simply became less frequent until one day there was nothing left to continue.",
      icon: CloudRain,
      quote: "Not every ending receives closure.",
      isDivergent: true,
    },

    {
      id: 8,
      phase: "void",
      arc: "Arc VIII-Ω",
      label: "Inactive Timeline",
      title: "Just Another Batchmate",
      subtitle: "a universe erased by silence",
      description:
        "Eventually we became ordinary classmates with a few old chats buried somewhere in our phones. The connection dissolved so quietly that it almost felt imaginary afterward.",
      icon: Ghost,
      quote: "Some universes vanish without anybody noticing.",
      isDivergent: true,
    },
  ],
  "dystopian-dry"
);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN Ω-II
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_BROTHER = withMeta(
  [
    ...SHARED_PRE_BRANCH,

    {
      id: 6,
      phase: "fracture",
      arc: "Arc VI-ΩII",
      label: "Misread Gravity",
      title: "The Brother Sentence",
      subtitle: "one answer collapsed the orbit instantly",
      description:
        "When you said you once saw me as a brother, something inside me shut down immediately. Embarrassment replaced hope so fast that I could barely process the rest of the conversation.",
      icon: Eclipse,
      quote: "Some sentences end universes before they begin.",
      isDivergent: true,
    },

    {
      id: 7,
      phase: "distance",
      arc: "Arc VII-ΩII",
      label: "Immediate Withdrawal",
      title: "No Reply. No Return.",
      subtitle: "pride disguised as moving on",
      description:
        "After that conversation, I stopped responding to your messages completely. Instead of staying vulnerable long enough to understand your confusion, I disappeared emotionally and blocked you before the bond had the chance to become real.",
      icon: ScrollText,
      quote: "Sometimes people leave before the story can explain itself.",
      isDivergent: true,
    },

    {
      id: 8,
      phase: "void",
      arc: "Arc VIII-ΩII",
      label: "Unformed Universe",
      title: "The Bond That Never Happened",
      subtitle: "a connection erased before becoming love",
      description:
        "Eventually life moved on normally for both of us. No apology website. No rebuilding. No Valentine Week. Just two people who briefly approached each other before fear permanently interrupted the timeline.",
      icon: Ghost,
      quote: "The quietest tragedies are the unfinished ones.",
      isDivergent: true,
    },
  ],
  "dystopian-brother"
);

// ─────────────────────────────────────────────────────────────
// DYSTOPIAN Ω-III
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_EGO = withMeta(
  [
    ...RAW_CANON_EVENTS.slice(0, 8),

    {
      id: 9,
      phase: "silence",
      arc: "Arc IX-ΩIII",
      label: "The Unanswered Door",
      title: "The LinkedIn Message",
      subtitle: "both sides trapped behind pride",
      description:
        "You reached out through LinkedIn after I blocked you everywhere else. I saw the message, but my ego convinced me staying silent would protect me from getting hurt again. At the same time, you made no further effort after sending that one message. Both of us waited for the other person to cross the distance first.",
      icon: CloudRain,
      quote: "Sometimes ego disguises itself as self-respect.",
      isDivergent: true,
    },

    {
      id: 10,
      phase: "distance",
      arc: "Arc X-ΩIII",
      label: "Mutual Silence",
      title: "The Days That Passed Anyway",
      subtitle: "time continued without resolution",
      description:
        "Days slowly became weeks. Neither apology nor anger arrived. The relationship remained suspended in unfinished emotion, where both people secretly cared but refused to become vulnerable first.",
      icon: Hourglass,
      quote: "Silence grows heavier when both people are waiting.",
      isDivergent: true,
    },

    {
      id: 11,
      phase: "void",
      arc: "Arc XI-ΩIII",
      label: "Permanent Blackout",
      title: "A Universe Left Unfinished",
      subtitle: "love abandoned by timing and pride",
      description:
        "Eventually life moved forward around the silence. We became two people carrying memories that never received closure, replaying old conversations privately while pretending the universe had ended naturally.",
      icon: Moon,
      quote: "Some relationships end long before feelings do.",
      isDivergent: true,
    },
  ],
  "dystopian-ego"
);
// ─────────────────────────────────────────────────────────────
// DYSTOPIAN Ω-IV
// ─────────────────────────────────────────────────────────────

export const DYSTOPIAN_JEALOUSY = withMeta(
  [
    ...RAW_CANON_EVENTS.slice(0, 15),

    {
      id: 16,
      phase: "ego",
      arc: "Arc XVI-ΩIV",
      label: "Uneven Gravity",
      title: "The Small Jealousies",
      subtitle: "tiny doubts becoming permanent weather",
      description:
        "The relationship slowly became filled with recurring jealousy from both sides. Sometimes she felt uncomfortable when I talked too closely with female friends. Sometimes I felt invisible when she gave more emotional energy to her friends, avoided sharing things with me, or made me feel emotionally secondary.",
      icon: Brain,
      quote: "Love weakens when reassurance becomes inconsistent.",
      isDivergent: true,
    },

    {
      id: 17,
      phase: "fracture",
      arc: "Arc XVII-ΩIV",
      label: "Emotional Accounting",
      title: "Every Conversation Becomes Evidence",
      subtitle: "trust slowly replaced by interpretation",
      description:
        "Instead of talking openly, both of us started silently collecting emotional evidence. Delayed replies felt personal. Missing details felt suspicious. Attention started being measured instead of naturally shared.",
      icon: ScrollText,
      quote: "Overthinking can turn ordinary moments into accusations.",
      isDivergent: true,
    },

    {
      id: 18,
      phase: "collapse",
      arc: "Arc XVIII-ΩIV",
      label: "Reassurance Fatigue",
      title: "Love Becomes Exhaustion",
      subtitle: "survival replacing softness",
      description:
        "Slowly the relationship stopped feeling emotionally safe. Every disagreement reopened older insecurities instead of healing them. Reassurance became repetitive, heavy, and emotionally draining for both people.",
      icon: Wind,
      quote: "A relationship cannot survive forever in defense mode.",
      isDivergent: true,
    },

    {
      id: 19,
      phase: "void",
      arc: "Arc XIX-ΩIV",
      label: "Emotional Distance",
      title: "Still Together, But Tired",
      subtitle: "love surviving without peace",
      description:
        "Neither of us fully left, but the relationship lost warmth. Conversations became careful instead of natural. The love still existed, but it no longer felt light enough to breathe inside.",
      icon: Sunset,
      quote: "Some universes collapse slowly instead of suddenly.",
      isDivergent: true,
    },
  ],
  "dystopian-jealousy"
);

// ─────────────────────────────────────────────────────────────
// UTOPIAN U-I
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
        "The difficult conversations still existed, but they happened before silence became dangerous. We learned to explain feelings before they mutated into fear.",
      icon: Sunrise,
      quote: "Some universes survive because people speak sooner.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 8,
      phase: "rebuild",
      arc: "Arc VIII-UI",
      label: "Transparent Gravity",
      title: "The Waiting Became Gentle",
      subtitle: "uncertainty without destruction",
      description:
        "Even while you needed time, nothing collapsed emotionally. We kept talking honestly, slowly understanding what we meant to each other without forcing the answer.",
      icon: Orbit,
      quote: "Patience became an act of trust instead of fear.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 9,
      phase: "love",
      arc: "Arc IX-UI",
      label: "Official Orbit",
      title: "The Earlier Yes",
      subtitle: "love arrived without surviving disaster first",
      description:
        "By the time Valentine Week arrived, the relationship already felt emotionally safe. The proposal became confirmation instead of repair.",
      icon: Gift,
      quote: "Some universes do not need collapse to discover love.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 10,
      phase: "love",
      arc: "Arc X-UI",
      label: "Soft Gravity",
      title: "Small Things Felt Bigger",
      subtitle: "comfort replaced uncertainty",
      description:
        "Moments like hand-holding, city walks, random campus roaming, and the first kiss felt calmer and more natural because fear was no longer controlling the relationship underneath.",
      icon: Heart,
      quote: "Peace became part of the orbit.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 11,
      phase: "festival",
      arc: "Arc XI-UI",
      label: "Golden Semester",
      title: "The Memory-Rich Timeline",
      subtitle: "ordinary days became sacred faster",
      description:
        "Festivals, campus events, tea stalls, walks, jokes, accidental eye contact, late-night conversations. Without emotional collapses interrupting things, memories accumulated faster and softer.",
      icon: Flower2,
      quote: "The happiest universes are built from ordinary days repeated gently.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 12,
      phase: "honesty",
      arc: "Arc XII-UI",
      label: "Stable Communication",
      title: "The Jealousy Conversation",
      subtitle: "insecurity discussed before damage",
      description:
        "The insecurities still appeared sometimes, but instead of escalating into emotional warfare, they became long honest conversations. Reassurance arrived before exhaustion.",
      icon: Sparkles,
      quote: "Understanding arrived faster than fear.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 13,
      phase: "love",
      arc: "Arc XIII-UI",
      label: "Stillness",
      title: "The Long Hug",
      subtitle: "comfort instead of crisis",
      description:
        "The long emotional hug still happened, but not because the relationship was collapsing. It happened because both of us realised how safe we had become for each other.",
      icon: Heart,
      quote: "Some universes hold each other without falling apart first.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 14,
      phase: "future",
      arc: "Arc XIV-UI",
      label: "Distance Without Fear",
      title: "The Vacation Timeline",
      subtitle: "absence stopped feeling dangerous",
      description:
        "When vacation finally arrived, distance felt temporary instead of threatening. Calls became routines. Missing each other felt warm instead of terrifying.",
      icon: Train,
      quote: "Love became stable enough to survive silence.",
      isDivergent: true,
      isUtopian: true,
    },

    {
      id: 15,
      phase: "future",
      arc: "Arc XV-UI",
      label: "Radiant Universe",
      title: "MoniVerse Without Scars",
      subtitle: "a universe shaped more by growth than repair",
      description:
        "In this universe, love still required effort, patience, and emotional maturity. But the relationship evolved through understanding instead of repeated collapse.",
      icon: Stars,
      quote: "The brightest universes are not perfect. Only honest.",
      isDivergent: true,
      isUtopian: true,
    },
  ],
  "utopian-honest"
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
    title: "Radiant Universe",
    subtitle: "A timeline where honesty arrived earlier",
    type: "single",
    color: "#22c55e",
    glow: "rgba(34,197,94,0.35)",
    law: "Communication stabilises love",
    events: UTOPIAN_HONEST,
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