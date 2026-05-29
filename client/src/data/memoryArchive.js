import {
  MessageCircle, Compass, Sparkles, ShieldAlert, Sun, Moon,
  Orbit, Gift, Heart, Flower2, Train, Stars, Zap, CloudRain,
  Anchor, Wind, Sunrise, Sunset, Navigation,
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
  bloom:     "#34d399",
  drift:     "#94a3b8",
  fracture:  "#f87171",
  void:      "#4b5563",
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
  bloom:     "Bloom",
  drift:     "Drift",
  fracture:  "Fracture",
  void:      "Void",
};

// ─── CANON (20 events, real timeline) ────────────────────────────────────────
export const CANON_EVENTS = [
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

// ─── DYSTOPIAN BRANCHES ────────────────────────────────────────────────────────
// Branch point: Arc VI (The Confession) — Event #6 is where all 3 split

// Shared pre-branch events (same as canon 1-5)
const SHARED_PRE_BRANCH = CANON_EVENTS.slice(0, 5);

// Branch A: She rejected outright — no "time", it ended there
export const DYSTOPIAN_BRANCH_A = [
  ...SHARED_PRE_BRANCH,
  {
    id: 6, phase: "collapse", arc: "Arc VI-A", label: "The Rejection",
    title: "No, Not Like That", subtitle: "the answer that closed the door",
    description: "I told you I liked you on that evening walk. But instead of asking for time, you said no — clearly, finally. The walk back was the longest silence I had ever lived through. I came home and cried alone.",
    icon: Moon, quote: "Some answers leave no room for hope.",
    isDivergent: true,
  },
  {
    id: 7, phase: "distance", arc: "Arc VII-A", label: "The Fade",
    title: "Polite Distance", subtitle: "we became strangers who remembered",
    description: "After the rejection, we still crossed paths in college. Conversations became shorter. Hellos became nods. The warmth that had taken months to build dissolved slowly, like a planet losing its atmosphere.",
    icon: Orbit, quote: "Distance is loneliest when you are still nearby.",
    isDivergent: true,
  },
  {
    id: 8, phase: "void", arc: "Arc VIII-A", label: "The Ghost",
    title: "Invisible in Plain Sight", subtitle: "the hardest kind of ending",
    description: "By the end of the semester, we had become two people who once knew each other. No dramatic goodbye. No final message. Just a quiet erasure. I unfollowed. You moved on. The universe closed this chapter without ceremony.",
    icon: CloudRain, quote: "Some universes end with a whisper, not a bang.",
    isDivergent: true,
  },
  {
    id: 9, phase: "drift", arc: "Arc IX-A", label: "Alone in the Archive",
    title: "Building Without You", subtitle: "grief that looks like productivity",
    description: "I threw myself into work, projects, late nights. Hackathons happened — alone this time. Friends noticed I had changed. I told them I was fine. The memories of Company Garden and secret walks became fossils I carried quietly.",
    icon: Navigation, quote: "Sometimes moving forward just means moving.",
    isDivergent: true,
  },
  {
    id: 10, phase: "future", arc: "Arc X-A", label: "The Archive Remains",
    title: "What Could Have Been", subtitle: "a universe that never got to breathe",
    description: "This timeline closes here. The Instagram message still happened, the first meet still happened, the guard incident still happened. But none of it led anywhere. The warmth was real. The ending was just quieter than it deserved.",
    icon: Stars, quote: "Some arcs end before they become stories.",
    isDivergent: true,
  },
];

// Branch B: After blocking, she doesn't reach back — silence becomes permanent
export const DYSTOPIAN_BRANCH_B = [
  ...SHARED_PRE_BRANCH,
  {
    id: 6, phase: "collapse", arc: "Arc VI-B", label: "First Collapse",
    title: "The Confession", subtitle: "when the universe went silent",
    description: "I told you I liked you. Your answer asked for time. But the waiting grew heavier with each day and I could not carry it quietly.",
    icon: Moon, quote: "For the first time, the stars dimmed.",
    isDivergent: false,
  },
  {
    id: 7, phase: "distance", arc: "Arc VII-B", label: "Waiting Space",
    title: "She Asked For Time", subtitle: "hope survived quietly",
    description: "You said you needed time. I tried to give it. But the uncertainty kept building until I could not hold it anymore.",
    icon: Orbit, quote: "Not every silence is an ending — until it is.",
    isDivergent: false,
  },
  {
    id: 8, phase: "collapse", arc: "Arc VIII-B", label: "Blackout",
    title: "The Block", subtitle: "I shut the universe down",
    description: "I blocked you everywhere. Instagram, WhatsApp, everywhere. I told myself it was closure. But really, I was just too scared to keep waiting and too hurt to keep hoping.",
    icon: Moon, quote: "A universe can collapse without making sound.",
    isDivergent: false,
  },
  {
    id: 9, phase: "void", arc: "Arc IX-B", label: "Permanent Silence",
    title: "No LinkedIn. No Signal.", subtitle: "the door stayed shut",
    description: "In this timeline, no message came through LinkedIn. No keychain, no tears, no second chance. The block held. The silence was mutual and final. You did not reach back. Maybe you were hurt. Maybe you moved on. I will never know.",
    icon: CloudRain, quote: "Some doors, once shut, become walls.",
    isDivergent: true,
  },
  {
    id: 10, phase: "drift", arc: "Arc X-B", label: "The Long Fade",
    title: "February Without Valentine", subtitle: "the week that meant nothing",
    description: "Valentine week arrived. There was no proposal, no ring, no shared warmth. I spent it watching other couples and wondering about a universe where I had waited one more day before blocking you.",
    icon: Sunset, quote: "Regret is a calendar you cannot stop reading.",
    isDivergent: true,
  },
  {
    id: 11, phase: "void", arc: "Arc XI-B", label: "Semester in Silence",
    title: "Two People, Same Campus", subtitle: "proximity without connection",
    description: "We were still in the same college. Same corridors. Same canteen. But the orbit had broken. We moved around each other like two moons that had escaped each other's gravity — close enough to see, too far to feel.",
    icon: Wind, quote: "There is a loneliness reserved for those who remember.",
    isDivergent: true,
  },
  {
    id: 12, phase: "future", arc: "Arc XII-B", label: "The Unlived Archive",
    title: "What the Block Took", subtitle: "a universe lost to impatience",
    description: "This timeline ends in suspension. The LinkedIn message that came in the real timeline, the apology website, the ring, the long hug — all of them exist only as ghosts in this universe. The connection was real. The ending was too early.",
    icon: Stars, quote: "The best timelines are the ones we let breathe.",
    isDivergent: true,
  },
];

// Branch C: Almost-breakup becomes real — no station, no recovery
export const DYSTOPIAN_BRANCH_C = [
  ...CANON_EVENTS.slice(0, 15),
  {
    id: 16, phase: "fracture", arc: "Arc XVI-C", label: "The Real Breakup",
    title: "This Time It Was Final", subtitle: "the argument that broke the orbit",
    description: "After the second semester, the conflict arrived just like in the real timeline. I felt you were giving more time to your friend. I pushed for a breakup. But this time, no shirt came. No photoframe. No effort to stay. The silence said everything.",
    icon: Moon, quote: "Some stars stop fighting to stay in orbit.",
    isDivergent: true,
  },
  {
    id: 17, phase: "void", arc: "Arc XVII-C", label: "No Gravity",
    title: "She Did Not Fight for Us", subtitle: "love needs two forces",
    description: "I waited for a gesture, a message, something that said we were worth saving. It never came. Maybe she was tired. Maybe I had asked for too much too often. The breakup completed quietly, like a door finally deciding to close.",
    icon: CloudRain, quote: "Gravity only works when both sides pull.",
    isDivergent: true,
  },
  {
    id: 18, phase: "drift", arc: "Arc XVIII-C", label: "Home Without Closure",
    title: "Vacation as Recovery", subtitle: "healing from a wound still open",
    description: "There was no station goodbye. No Long Hug. We both went home on separate days, from separate places. Vacation felt like hiding. I told my family I was fine. The photoframe on my shelf in this universe is just a blank frame.",
    icon: Sunset, quote: "Some vacations are just grief with better weather.",
    isDivergent: true,
  },
  {
    id: 19, phase: "drift", arc: "Arc XIX-C", label: "Parallel Recovery",
    title: "Rebuilding Alone", subtitle: "two people healing from the same wound",
    description: "Back home, I rebuilt slowly. Talked to old friends. Slept more. Felt the weight of what was, and slowly, the weight began to lift. I do not know what her recovery looked like. I hope it was gentler than mine.",
    icon: Sunrise, quote: "Healing is not betrayal. It is survival.",
    isDivergent: true,
  },
  {
    id: 20, phase: "future", arc: "Arc XX-C", label: "A Closed Chapter",
    title: "The Archive Ends Here", subtitle: "15 arcs of real, 5 arcs of loss",
    description: "The first fifteen arcs of this timeline are identical to the real one. The joy, the festivals, the first kiss, the proposal — all real. But the almost-breakup that love survived in the canon universe became the ending here. The archive is 20 arcs long, but only 15 of them are full.",
    icon: Stars, quote: "Even incomplete stories deserve to be remembered.",
    isDivergent: true,
  },
];

// ─── UTOPIAN BRANCHES ────────────────────────────────────────────────────────
// Branch point: Arc VI (The Confession) — she says yes instead of "I need time"

// Shared pre-branch (same as canon 1-5)
const UTOPIAN_SHARED_PRE = CANON_EVENTS.slice(0, 5);

// Branch U-A: She says yes at confession — main happy path
export const UTOPIAN_BRANCH_A = [
  ...UTOPIAN_SHARED_PRE,
  {
    id: 6, phase: "love", arc: "Arc VI-U", label: "The Yes",
    title: "She Said Yes — Right Then", subtitle: "the universe exhaled",
    description: "One evening walk, I told you I liked you. And before I even finished the sentence, you smiled and said yes. Not 'I need time.' Not silence. Just yes. The walk home felt like floating.",
    icon: Heart, quote: "The universe exhaled.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 7, phase: "bloom", arc: "Arc VII-U", label: "Official from Day One",
    title: "No Waiting, No Blocking", subtitle: "love without the detour",
    description: "There was no period of uncertainty. No blocking. No LinkedIn emergency. We simply became us — smoothly, naturally, like two planets that had always been meant to share an orbit. The confusion that lasted weeks in the real timeline never existed here.",
    icon: Sunrise, quote: "Some orbits need no correction.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 8, phase: "warm", arc: "Arc VIII-U", label: "Open Season",
    title: "More Sundays, More Worlds", subtitle: "exploring together without weight",
    description: "Sundays became sacred. Every corner of Prayagraj became ours — not just Company Garden but evening markets, rooftops, monsoon walks. Without the shadow of uncertainty, every outing felt twice as bright.",
    icon: Sun, quote: "The city opened up when we did.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 9, phase: "love", arc: "Arc IX-U", label: "Soft Confessions",
    title: "First Kiss — Unhurried", subtitle: "it happened without insistence",
    description: "The first kiss happened naturally, on one of those Sundays, without any pushing or building up. It just found the right moment and took it gently. It was the kind of moment that needed no story to hold it.",
    icon: Heart, quote: "The best moments arrive on their own terms.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 10, phase: "bloom", arc: "Arc X-U", label: "Clean Love",
    title: "No NGL, No Shadows", subtitle: "darkness found another exit",
    description: "There was no NGL incident. The dark thoughts that led me to write those anonymous messages found their exit through honest conversation instead. You knew my fears because I told you them directly — and that made them smaller.",
    icon: Sparkles, quote: "Honesty is the gentler darkness.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 11, phase: "festival", arc: "Arc XI-U", label: "Celebrations Doubled",
    title: "Holi, Shivratri & Udbhav — Whole", subtitle: "festivals without anything unresolved",
    description: "Every festival arrived with nothing between us. Holi was more colour than cloud. Shivratri was spiritual and shared. Udbhav felt like a stage we owned together. When there is no weight, even ordinary days feel like celebrations.",
    icon: Flower2, quote: "Even celebrations became constellations.",
    isDivergent: false,
    isUtopian: true,
  },
  {
    id: 12, phase: "love", arc: "Arc XII-U", label: "Valentine Unhurried",
    title: "Propose Day — No Repair Needed", subtitle: "the ring meant only joy",
    description: "Valentine week arrived with no history of almost-endings. The ring was just a ring — not a symbol of survival. Just a symbol of love, offered cleanly, accepted joyfully. No weight. Just light.",
    icon: Heart, quote: "Some proposals need no backstory.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 13, phase: "bloom", arc: "Arc XIII-U", label: "No Almost-Breakup",
    title: "Second Semester Ends Gently", subtitle: "conflict stayed small enough to solve",
    description: "The jealousy that grew into nearly a breakup in the canon universe surfaced here too — but earlier, smaller, caught before it became a crisis. A conversation instead of a collapse. The shirt and photoframe were never needed as peace offerings.",
    icon: Anchor, quote: "Prevention is quieter than repair.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 14, phase: "love", arc: "Arc XIV-U", label: "The Station",
    title: "The Station — Light Goodbye", subtitle: "a farewell without heaviness",
    description: "At the station, there was no residue of near-endings or long tears. The goodbye was simple and warm. Two people who knew they were coming back to each other, saying see you soon with everything intact.",
    icon: Train, quote: "Two trains, same sky — no weight between them.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 15, phase: "future", arc: "Arc XV-U", label: "Vacation — Present, Not Recovering",
    title: "Vacation Distance — Just Distance", subtitle: "temporarily far, fully at peace",
    description: "Home feels warm. The archive feels light. This universe did not need to survive anything — it just got to be. No repairs, no almost-endings. Just two people who liked each other, said so, and kept going.",
    icon: Stars, quote: "The best love stories are the ones that never needed saving.",
    isDivergent: true,
    isUtopian: true,
  },
];

// Branch U-B: Hackathon actually happens — extra shared adventure before canon split
export const UTOPIAN_BRANCH_B = [
  {
    id: 1, phase: "beginning", arc: "Arc I-UB", label: "The Signal",
    title: "The Instagram Approach", subtitle: "a hackathon team that actually happened",
    description: "I approached you for a hackathon team. And in this universe, the hackathon was not cancelled. We scrambled together a project in 48 hours, argued about code at 2am, and discovered that we worked beautifully under pressure.",
    icon: Zap, quote: "Some universes begin by not being cancelled.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 2, phase: "warm", arc: "Arc II-UB", label: "Hacking Together",
    title: "48 Hours, One Team", subtitle: "the partnership that started everything",
    description: "The hackathon gave us a reason to stay up talking, solving, disagreeing, laughing. By the end, we had not just submitted a project — we had built something harder to name. The connection had a foundation before it had a definition.",
    icon: Sparkles, quote: "The best teams become more than teams.",
    isDivergent: true,
    isUtopian: true,
  },
  ...UTOPIAN_SHARED_PRE.slice(1),
  {
    id: 7, phase: "love", arc: "Arc VII-UB", label: "The Yes",
    title: "She Said Yes — Right Then", subtitle: "the universe exhaled",
    description: "Having built something real together, the confession felt natural. I told you I liked you one evening, and you smiled like you had been waiting for me to say it. Yes arrived easily, like it had always been there.",
    icon: Heart, quote: "The yes was always there.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 8, phase: "bloom", arc: "Arc VIII-UB", label: "Building Together",
    title: "More Projects, More Us", subtitle: "love and code and city walks",
    description: "Being together felt like a natural extension of how we worked. We kept building things — little projects, future plans, Sunday routes through the city. Love and collaboration became the same language.",
    icon: Sun, quote: "What began as a team became a universe.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 9, phase: "love", arc: "Arc IX-UB", label: "Clean Path",
    title: "No Blocking, No Shadows", subtitle: "love without detours",
    description: "This timeline never needed a LinkedIn emergency. Never needed a repair website. There were difficult conversations — love always has those — but they happened face to face, early, while they were still small enough to hold.",
    icon: Anchor, quote: "Good love is also good communication.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 10, phase: "festival", arc: "Arc X-UB", label: "Festivals Full",
    title: "Holi, Shivratri & Udbhav — Whole", subtitle: "every celebration undivided",
    description: "Every festival belonged to both of us. Holi was chaos and colour and her laugh. Shivratri was incense and held hands. Udbhav was a stage we watched together from the crowd, her shoulder against mine.",
    icon: Flower2, quote: "Even celebrations became constellations.",
    isDivergent: false,
    isUtopian: true,
  },
  {
    id: 11, phase: "love", arc: "Arc XI-UB", label: "Official Orbit",
    title: "Valentine Week", subtitle: "the ring, the proposal, the yes",
    description: "Valentine week arrived and everything felt natural. The ring. The proposal. The yes. All of it landing without a single shadow from the past because there were none. Just joy, clean and full.",
    icon: Heart, quote: "The orbit became official.",
    isDivergent: false,
    isUtopian: true,
  },
  {
    id: 12, phase: "bloom", arc: "Arc XII-UB", label: "No Almost-Breakup",
    title: "Second Semester — No Collapse",
    subtitle: "the conflict that never became a crisis",
    description: "Jealousy visited briefly in the second semester. But this timeline caught it early — a quiet conversation, a reassurance, a remembered foundation. The almost-breakup stayed an almost-thought.",
    icon: Sunrise, quote: "Prevention is the quietest kind of love.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 13, phase: "love", arc: "Arc XIII-UB", label: "The Station",
    title: "Platform Goodbye — Light",
    subtitle: "departure without heaviness",
    description: "The station farewell had no residue of near-endings. Just a simple, warm goodbye between two people certain they were returning to each other. The trains pointed different ways. The orbit did not.",
    icon: Train, quote: "Two trains, same sky.",
    isDivergent: true,
    isUtopian: true,
  },
  {
    id: 14, phase: "future", arc: "Arc XIV-UB", label: "Vacation — Full",
    title: "Vacation Distance — Just Distance",
    subtitle: "temporarily far, fully at peace",
    description: "This universe was built on a foundation the real one never had — 48 hours of shared pressure, laughter, and late-night code. Everything that grew from it grew straighter. The archive is not a record of survival. It is a record of joy.",
    icon: Stars, quote: "Some timelines get to just be beautiful.",
    isDivergent: true,
    isUtopian: true,
  },
];

// ─── Final exported structure ─────────────────────────────────────────────────
export const memoryArchive = {
  canon: {
    id: "canon",
    title: "Canon Universe",
    subtitle: "What actually happened — all 20 arcs",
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
    branchPoint: 5,
    branches: [
      {
        id: "dystopian-a",
        label: "Branch Ω-I",
        shortLabel: "Rejected",
        description: "She rejected outright — no time asked, no LinkedIn, it ended at Arc VI",
        color: "#ff6b6b",
        events: DYSTOPIAN_BRANCH_A,
      },
      {
        id: "dystopian-b",
        label: "Branch Ω-II",
        shortLabel: "Silence",
        description: "After blocking, she never reached back — silence became permanent",
        color: "#ff4d6d",
        events: DYSTOPIAN_BRANCH_B,
      },
      {
        id: "dystopian-c",
        label: "Branch Ω-III",
        shortLabel: "Breakup",
        description: "Almost-breakup became real — no shirt, no photoframe, no recovery",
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
    type: "branching",
    branchPoint: 5,
    branches: [
      {
        id: "utopian-a",
        label: "Branch α-I",
        shortLabel: "Perfect Yes",
        description: "She said yes at the confession — no waiting, no blocking, no repair",
        color: "#f6c453",
        events: UTOPIAN_BRANCH_A,
      },
      {
        id: "utopian-b",
        label: "Branch α-II",
        shortLabel: "Hackathon",
        description: "The hackathon actually happened — love built on a shared foundation",
        color: "#34d399",
        events: UTOPIAN_BRANCH_B,
      },
    ],
  },
};