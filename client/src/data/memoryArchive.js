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
  warm:      "#f59e0b",
  collapse:  "#ef4444",
  distance:  "#6b7280",
  rebuild:   "#10b981",
  love:      "#ec4899",
  shadow:    "#8b5cf6",
  festival:  "#f97316",
  future:    "#06b6d4",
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
};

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

const RADIANT_OVERRIDES = {
  1:  "I approached you for a hackathon team and it actually happened — late-night coding sessions became undeniable feelings before the deadline even arrived.",
  2:  "We met for the first time after break and there was zero awkwardness, as if we had already known each other across lifetimes.",
  3:  "Secrets were exchanged instantly, trust arrived without negotiation, and somehow we both felt safe before we even understood why.",
  4:  "We got caught by the guard but laughed through the whole thing, escaping together and turning a near-disaster into one of our favourite stories.",
  5:  "Every Sunday became a perfect expedition. Prayagraj opened up like a second planet, and we explored it side by side without a single wasted moment.",
  6:  "One evening walk, I told you I liked you — and you said yes before I even finished the sentence. The universe exhaled.",
  7:  "You never needed time in this timeline. The feelings were mutual and certain, and the orbit locked in without any waiting space.",
  8:  "There was no blocking, no shutdown. Instead, every doubt dissolved into honesty and the universe stayed whole.",
  9:  "No LinkedIn message was needed. Nothing broke badly enough to require emergency signals. We just kept going, gently and continuously.",
  10: "In this timeline, the apology website became a surprise gift anyway — just because, not because something needed to be repaired.",
  11: "Valentine week arrived and everything felt natural — the ring, the proposal, the yes, all of it landing softly without a single stumble.",
  12: "The first kiss happened easily, without insistence, as if the universe had been holding space for exactly that moment all along.",
  13: "The NGL incident never happened. Every dark thought found a different exit — through honest conversation, not anonymous pain.",
  14: "In this timeline, there were no tears caused by me. The hard moments taught without hurting, and love stayed clean of regret.",
  15: "Holi, Shivratri, Udbhav — every festival felt twice as bright because we arrived at each one with nothing unresolved between us.",
  16: "The second semester ended without conflict. No almost-breakup. The distance that summer was only physical, never emotional.",
  17: "No shirt or photoframe was needed to prove anything. In this universe, neither of us ever doubted that the other would stay.",
  18: "The long hug still happened — not after a near-ending, but simply because we wanted to hold still inside something good.",
  19: "At the station, we left with no heaviness. The vacation apart felt like a planned pause rather than a wound.",
  20: "We are in different places right now but the distance carries zero weight. MoniVerse was built for celebration, not repair.",
};

const FRACTURED_OVERRIDES = {
  1:  "The Instagram message was sent but the notification was never opened. The hackathon got cancelled and so did everything that might have followed.",
  2:  "We met once after the break. It was awkward, and the awkwardness never lifted. Life became busy before any gravity had time to form.",
  3:  "The conversations stayed on the surface. Nothing personal was ever exchanged, and trust never became its own planet.",
  4:  "The guard caught us before we had even reached the point of holding hands. The embarrassment ended things quietly and permanently.",
  5:  "Sundays passed without plan. Prayagraj stayed unexplored and the idea of visiting it together never moved past a passing thought.",
  6:  "I told you I liked you and the silence after was not the kind that holds hope. The walk back was the last time we were close.",
  7:  "You did not message after the confession. There was no request for time, no reopening — only quiet and then absence.",
  8:  "I blocked you everywhere, and this time nothing came through any other door. The closure was total and permanent.",
  9:  "No LinkedIn message arrived. The keychain was never mentioned. That door stayed shut and the distance hardened into something irreversible.",
  10: "The apology arrived but it was too late. The emotional distance had already set like concrete, and the website changed nothing.",
  11: "Valentine week came and went without a proposal. The ring stayed in a drawer. The orbit was never officially named.",
  12: "Kiss Day passed like any other day. The moment never found the right conditions and the pause the universe held never released.",
  13: "The NGL message was never traced back to me. You cried and I watched without revealing the truth and the guilt stayed locked inside.",
  14: "The tears I caused were never properly acknowledged. The apology came too small and too late, and the damage outlasted the relationship.",
  15: "The festivals were celebrated separately. Udbhav, Holi, Shivratri — all of them happened without the other, each one a small reminder of the gap.",
  16: "The almost-breakup became the actual breakup. The conflict in the second semester had no shirt, no photoframe, no fight to stay — just an ending.",
  17: "No effort came. No shirt, no photoframe, no gesture to say this matters. Leaving felt easier than staying and so leaving is what happened.",
  18: "There was no long hug. The day of the near-ending ended with walking away instead. The universe did not pause. It just moved on.",
  19: "At the station, the goodbye felt final even though it was not meant to. The vacation stretched into something that never reversed.",
  20: "Right now the distance is not temporary. The archive was never finished. The last arc loaded and then the connection dropped.",
};

export const memoryArchive = {
  canon: {
    id: "canon",

    // swapped from radiant
    title: "Radiant Timeline",
    subtitle: "If every moment was perfect",

    color: "#f6c453",
    glow: "rgba(246,196,83,0.4)",

    events: RAW_MEMORIES.map((m) => ({
      ...m,
      description:
        RADIANT_OVERRIDES[m.id] ?? m.description,
    })),
  },

  radiant: {
    id: "radiant",

    // swapped from canon
    title: "Canon Timeline",
    subtitle: "What actually happened",

    color: "#a855f7",
    glow: "rgba(168,85,247,0.45)",

    events: RAW_MEMORIES,
  },

  fractured: {
    id: "fractured",
    title: "Fractured Timeline",
    subtitle: "If gravity had failed",
    color: "#ff4d6d",
    glow: "rgba(255,77,109,0.4)",
    events: RAW_MEMORIES.map((m) => ({
      ...m,
      description: FRACTURED_OVERRIDES[m.id] ?? m.description,
    })),
  },
};