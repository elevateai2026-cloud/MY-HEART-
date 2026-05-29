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
  XCircle,
  AlertTriangle,
  Flame
} from "lucide-react";

export const PHASE_COLORS = {
  beginning: "#818cf8",
  warm:      "#f59e0b",
  collapse:  "#ef4444",
  distance:  "#6b7280",
  rebuild:   "#10b981",
  love:      "#ec4899",
  shadow:    "#8b5cf6",
  festival:  "#f97316",
  future:    "#06b6d4",
  dystopian_end: "#ff0055",
};

export const PHASE_LABELS = {
  beginning: "Origin",
  warm:      "Warmth",
  collapse:  "Collapse",
  distance:  "Distance",
  rebuild:   "Rebuild",
  love:      "Love",
  shadow:    "Shadow",
  festival:  "Festival",
  future:    "Future",
  dystopian_end: "Abrupt Halt"
};

// ── CANON TIMELINE (What Actually Happened) ──────────────────────────────────
const RAW_MEMORIES = [
  {
    id: 1, phase: "beginning", arc: "Arc I", label: "The Signal",
    title: "The Instagram Approach", subtitle: "a hackathon team that never happened",
    description: "I approached you for a hackathon team. The hackathon got cancelled, but somehow the conversation stayed. The project disappeared, the connection did not.",
    icon: MessageCircle, quote: "Some universes begin accidentally.",
  },
  {
    id: 2, phase: "beginning", arc: "Arc II", label: "First Orbit",
    title: "First Offline Meet", subtitle: "awkward, nervous, real",
    description: "After first semester vacation, we came back to college and finally met. It was awkward in the cutest way, but slowly we started meeting, talking, sharing things, and showing each other our lives.",
    icon: Compass, quote: "Two strangers trying not to look nervous.",
  },
  {
    id: 3, phase: "warm", arc: "Arc III", label: "Shared Gravity",
    title: "Secrets & Small Trust", subtitle: "pieces of life exchanged quietly",
    description: "We shared stories, secrets, fears, and tiny pieces of ourselves. Somewhere between normal talks and random moments, trust started becoming its own little planet.",
    icon: Sparkles, quote: "Some bonds form before they are named.",
  },
  {
    id: 4, phase: "warm", arc: "Arc IV", label: "Forbidden Orbit",
    title: "The Guard Incident", subtitle: "gravity forgot the rules",
    description: "One day, in the flow of everything, we held hands and got caught by the guard. Somehow we escaped, but that moment stayed as one of our funniest little cosmic crimes.",
    icon: ShieldAlert, quote: "Even the universe panicked for a second.",
  },
  {
    id: 5, phase: "warm", arc: "Arc V", label: "Sunday Worlds",
    title: "Company Garden & City Walks", subtitle: "exploring Prayagraj together",
    description: "We decided Sundays would be for exploring places, because neither of us had properly explored Prayagraj. Company Garden became one of the first worlds we visited together.",
    icon: Sun, quote: "We explored a city while discovering each other.",
  },
  {
    id: 6, phase: "collapse", arc: "Arc VI", label: "First Collapse",
    title: "The Confession", subtitle: "when the universe went silent",
    description: "One evening walk, I told you I liked you. But your answer broke something inside me. The rest of the way felt awkward, heavy, and almost silent. I came back nearly shattered.",
    icon: Moon, quote: "For the first time, the stars dimmed.",
  },
  {
    id: 7, phase: "distance", arc: "Arc VII", label: "Waiting Space",
    title: "She Asked For Time", subtitle: "hope survived quietly",
    description: "Later, you messaged that you wanted time. I tried to give you that space. Things slowly returned to normal, but everything had changed underneath.",
    icon: Orbit, quote: "Not every silence is an ending.",
  },
  {
    id: 8, phase: "collapse", arc: "Arc VIII", label: "Blackout",
    title: "The Block", subtitle: "distance felt easier than uncertainty",
    description: "After waiting and feeling too much, I decided to end it. I blocked you everywhere. It felt like shutting down an entire universe just to stop hearing its echoes.",
    icon: Moon, quote: "A universe can collapse without making sound.",
  },
  {
    id: 9, phase: "rebuild", arc: "Arc IX", label: "Emergency Signal",
    title: "The LinkedIn Message", subtitle: "blocked universes find strange doors",
    description: "You reached me through LinkedIn. You cried. You had bought me a keychain. You said I was full of lust and had no love because I could not wait. That message hit harder than anything.",
    icon: MessageCircle, quote: "Even closed doors leak light.",
  },
  {
    id: 10, phase: "rebuild", arc: "Arc X", label: "Repair Sequence",
    title: "The Apology Website", subtitle: "pixels, gifts, tears, and a hug",
    description: "That evening, I gave you a gift box and made you a website to apologise. You almost cried and hugged me. Somehow, the universe that collapsed began rebuilding itself.",
    icon: Gift, quote: "Love returned through pixels and tears.",
  },
  {
    id: 11, phase: "love", arc: "Arc XI", label: "Official Orbit",
    title: "Valentine Week", subtitle: "the ring, the proposal, the yes",
    description: "We celebrated Valentine week. On Propose Day, I proposed with a ring, and you accepted. That was the moment our orbit finally got a name.",
    icon: Heart, quote: "The orbit became official.",
  },
  {
    id: 12, phase: "love", arc: "Arc XII", label: "Soft Gravity",
    title: "First Kiss", subtitle: "a tiny pause in time",
    description: "On Kiss Day, after my insistence, we had our first kiss. It became one of those moments that does not need noise to be remembered.",
    icon: Heart, quote: "The universe paused for a second.",
  },
  {
    id: 13, phase: "shadow", arc: "Arc XIII", label: "Hidden Darkness",
    title: "The NGL Incident", subtitle: "when I became my own storm",
    description: "Once, through NGL, I wrote negative things about myself and said that guy did not deserve you. You almost cried, though I did not know at first. Later I revealed it was me.",
    icon: Moon, quote: "She saw the darkness I hid from myself.",
  },
  {
    id: 14, phase: "shadow", arc: "Arc XIV", label: "Damage",
    title: "The Tears I Caused", subtitle: "love also means owning hurt",
    description: "There were moments when I hurt you badly and made you cry. I apologised, but those memories matter because love is not only beautiful moments. It is also learning from damage.",
    icon: ShieldAlert, quote: "Some stars teach by burning.",
  },
  {
    id: 15, phase: "festival", arc: "Arc XV", label: "Celebrations",
    title: "Holi, Shivratri & Udbhav", subtitle: "festivals became memories",
    description: "We celebrated festivals like Holi and Shivratri together. We also became part of events like Udbhav and Case Clash. Little by little, ordinary days became archive-worthy.",
    icon: Flower2, quote: "Even celebrations became constellations.",
  },
  {
    id: 16, phase: "collapse", arc: "Arc XVI", label: "Biggest Collapse",
    title: "The Almost Breakup", subtitle: "distance tested gravity",
    description: "After second semester ended, we had our biggest conflict. I felt you were happier with your friend and giving them more time. I insisted on breakup. It almost happened.",
    icon: Moon, quote: "The universe almost split in two.",
  },
  {
    id: 17, phase: "rebuild", arc: "Arc XVII", label: "Gravity Wins",
    title: "The Shirt & Photoframe", subtitle: "she fought for us",
    description: "You made efforts. You bought me a shirt and a beautiful photoframe. My heart melted. We stayed. That moment proved some people fight for love instead of leaving.",
    icon: Gift, quote: "Some people become gravity.",
  },
  {
    id: 18, phase: "love", arc: "Arc XVIII", label: "Stillness",
    title: "The Long Hug", subtitle: "one hour where the world disappeared",
    description: "On the day of that almost-breakup scene, we shared one of our most intimate and emotional moments. That long hug felt like the whole universe stopped moving for us.",
    icon: Heart, quote: "For one hour, the universe felt still.",
  },
  {
    id: 19, phase: "distance", arc: "Arc XIX", label: "Departure",
    title: "The Station", subtitle: "two routes, same sky",
    description: "Then I went to the station as you were heading home and so was I. Now we are both at our homes because of vacation, distant for now, but still connected.",
    icon: Train, quote: "Two trains, same sky.",
  },
  {
    id: 20, phase: "future", arc: "Arc XX", label: "Current Arc",
    title: "Vacation Distance", subtitle: "temporarily far, permanently connected",
    description: "Right now, we are in different places. But MoniVerse exists because some memories deserve a universe of their own. This timeline is not an ending. It is a living archive.",
    icon: Stars, quote: "Next memory loading...",
  },
];

// ── RADIANT / UTOPIAN OVERRIDES ──────────────────────────────────────────────
const RADIANT_OVERRIDES = {
  1:  "I approached you for a hackathon team and it actually happened — late-night coding sessions became undeniable feelings before the deadline even arrived.",
  2:  "We met for the first time after break and there was zero awkwardness, as if we had already known each other across lifetimes.",
  3:  "Secrets were exchanged instantly, trust arrived without negotiation, and somehow we both felt safe before we even understood why.",
  4:  "We got caught by the guard but laughed through the whole thing, escaping together and turning a near-disaster into one of our favourite stories.",
  5:  "Every Sunday became a perfect expedition. Prayagraj opened up like a second planet, and we explored it side by side without a single wasted moment.",
  6:  "One evening walk, I told you I liked you — and you said yes immediately. There was no need for time or hesitation. The universe exhaled.",
  7:  "You never needed to ask for time. The feelings were mutually certain right there. No space, no waiting, just immediate unity.",
  8:  "Since there was no waiting anxiety, the block never happened. Communication flowed endlessly without a single cosmic transmission blackout.",
  9:  "No LinkedIn fallback signal was ever required. Nothing broke badly enough to require corporate-app rescue paths. We just kept talking gracefully.",
  10: "The website wasn't an apology; it was a pure celebration registry. A beautiful digital vault of sweet inside jokes built out of love, not damage control.",
  11: "Valentine week arrived as an absolute coronation of what we already knew. The ring slipped on perfectly, a golden orbit realized.",
  12: "The first kiss happened smoothly and naturally underneath the twilight, with no hesitation or insistence required from either side.",
  13: "The NGL incident never existed. Deep inner fears were whispered face-to-face, wrapped in absolute understanding instead of anonymous pain.",
  14: "Zero tears were shed in grief. The difficult college schedules only reinforced our core stability. We learned and grew without scarring.",
  15: "Holi colors were brighter, Shivratri felt sacred, and Udbhav was a shared triumph. We attended every festival hand-in-hand without heavy hearts.",
  16: "The second semester drew to a close with absolute reassurance. No projection, no jealousy, and no almost-breakup ever cast a shadow over us.",
  17: "The shirt and frame were unexpected gifts of spontaneous romance, not anchors thrown out to save a sinking ship from hitting the rocks.",
  18: "The long hug happened under a completely starlit sky of safety. An hour of total tranquility, thanking the universe for making it this easy.",
  19: "We went to the station together, smiling. The departure wasn't a sad pause, but an exciting countdown to seeing each other again.",
  20: "Though physical distance exists during this vacation, our minds exist in a shared sanctuary. The archive is flawless, expansive, and glowing.",
};

// ── BUILD OUT EXPORTABLE ARCHIVE OBJECT ──────────────────────────────────────
export const memoryArchive = {
  // 1) CANON TIMELINE
  canon: {
    id: "canon",
    title: "Canon Universe",
    subtitle: "The Primary Real Timeline",
    color: "#a855f7", // Deep purple cosmic theme
    glow: "rgba(168,85,247,0.45)",
    badge: "🌌 ORIGINAL CHRONOLOGY",
    events: RAW_MEMORIES.map(m => ({ ...m, isAltered: false }))
  },

  // 2) UTOPIAN TIMELINE
  radiant: {
    id: "radiant",
    title: "Utopian Universe",
    subtitle: "Absolute Alignment & Harmony",
    color: "#10b981", // Emerald green reality
    glow: "rgba(16,185,129,0.4)",
    badge: "✨ RADIANT HARMONY Realized",
    events: RAW_MEMORIES.map((m) => {
      const isAltered = !!RADIANT_OVERRIDES[m.id];
      return {
        ...m,
        isAltered: isAltered,
        title: isAltered ? `${m.title} [Utopian Realignment]` : m.title,
        description: RADIANT_OVERRIDES[m.id] ?? m.description,
        quote: isAltered ? "The path smooths out completely." : m.quote
      };
    }),
  },
fractured: {
  id: "fractured",
  title: "Fractured Universes",
  subtitle: "Collapsed Alternate Outcomes",
  color: "#ef4444",
  glow: "rgba(239,68,68,0.45)",
  badge: "⚠️ MULTIPLE COLLAPSED BRANCHES",
  events: [
    {
      id: "fracture-preview",
      phase: "dystopian_end",
      arc: "Ω",
      label: "Timeline Split",
      title: "Branching Catastrophe",
      subtitle: "Three possible collapse routes detected",
      description:
        "This dimension contains unstable alternate futures generated from critical emotional divergence points.",
      icon: AlertTriangle,
      quote: "Some universes survive. Others fork into grief.",
      isAltered: true,
    },
  ],
},
  // 3) DYSTOPIAN BRANCHING TIMELINES
  // Dynamically constructed depending on which sub-branch option user expands!
  fractured_branch_1: {
    id: "fractured_branch_1",
    title: "Fractured Universe [Branch I]",
    subtitle: "The Rejected Proposal Scenario",
    color: "#ef4444", 
    glow: "rgba(239,68,68,0.45)",
    badge: "⚠️ ALTERNATE TIMELINE COLLAPSE",
    events: [
      ...RAW_MEMORIES.slice(0, 5), // Events 1 to 5 stay identical
      {
        id: 6,
        phase: "dystopian_end",
        arc: "Arc VI-Ω",
        label: "Final Fracture",
        title: "The Cry & Absolute Termination",
        subtitle: "Instead of asking for time, gravity shattered",
        description: "One evening walk, I confessed my love. You flatly rejected my proposal. Instead of keeping composure or asking for time, I broke down crying right there. The pain was too sudden, the weight too heavy. The connection severed immediately on the path back to the hostel.",
        icon: XCircle,
        quote: "The story ended before the universe could even form.",
        isAltered: true,
        isTerminal: true
      }
      // Everything forward from event 7 wiped completely
    ]
  },

  fractured_branch_2: {
    id: "fractured_branch_2",
    title: "Fractured Universe [Branch II]",
    subtitle: "The Eternal Silence Scenario",
    color: "#f43f5e",
    glow: "rgba(244,63,94,0.45)",
    badge: "⚠️ ALTERNATE TIMELINE COLLAPSE",
    events: [
      ...RAW_MEMORIES.slice(0, 7), // Events 1 to 7 are identical
      {
        id: 8,
        phase: "dystopian_end",
        arc: "Arc VIII-Ω",
        label: "Permanent Blackout",
        title: "The Unresponsive Void",
        subtitle: "The blocks remained permanent structures",
        description: "After the overwhelming weight, I blocked you everywhere. In this dark dimension, you didn't seek out alternative doorways. No messages were dispatched. No keychain was bought. You accepted the wall of silence, and the universe crystallized into eternal distance.",
        icon: AlertTriangle,
        quote: "A dead signal that never looked for light.",
        isAltered: true,
        isTerminal: true
      }
      // Events 9 onwards wiped completely
    ]
  },

  fractured_branch_3: {
    id: "fractured_branch_3",
    title: "Fractured Universe [Branch III]",
    subtitle: "The Ultimate Breakup Realization",
    color: "#b91c1c",
    glow: "rgba(185,28,28,0.5)",
    badge: "⚠️ ALTERNATE TIMELINE COLLAPSE",
    events: [
      ...RAW_MEMORIES.slice(0, 15), // Events 1 to 15 remain identical
      {
        id: 16,
        phase: "collapse",
        arc: "Arc XVI-Δ",
        label: "The Ultimate Severance",
        title: "The Almost Breakup Becomes Absolute",
        subtitle: "The fabric ripped beyond repair",
        description: "The second semester conflict was too jagged. My insistence on breaking up became an irreversible decision. There was no recovery mechanism left to hold us together.",
        icon: Flame,
        quote: "Gravity completely let go.",
        isAltered: true
      },
      {
        id: 17,
        phase: "dystopian_end",
        arc: "Arc XVII-Ω",
        label: "Trauma Recovery Sequence",
        title: "The Isolated Return Home",
        subtitle: "No station farewells, just silent scars",
        description: "Because the split was final, I skipped going to the railway station with you entirely. We travelled separate routes back to our hometowns for summer break. No gifts exchanged, no long hugs, no MoniVerse archive. Just a long, quiet vacation spent trying to recover from individual trauma.",
        icon: XCircle,
        quote: "Archival connection: Terminated.",
        isAltered: true,
        isTerminal: true
      }
    ]
  }
};