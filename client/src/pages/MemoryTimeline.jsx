import { useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, useScroll, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowDown, Sparkles, Heart, Compass, Moon, Sun, Stars, ShieldAlert, Gift, Train, Flower2, MessageCircle, Orbit } from "lucide-react";
import LogoutButton from "../components/LogoutButton";
import GlobalMusicPlayer7 from "../musicplayer/GlobalMusicPlayer7";
import "./QuestTimeline.css";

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

export default function MemoryTimeline() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const endRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ container:scrollRef });

  return <main ref={scrollRef} className="moni-journey moni-memory-timeline">
    <GlobalMusicPlayer7 />
    <header className="moni-journey-bar">
      <button type="button" className="moni-journey-back" onClick={() => navigate(`/year/${slug}/home`)}><ArrowLeft aria-hidden="true"/>Return Core</button>
      <span className="moni-journey-wordmark"><Sparkles aria-hidden="true"/>MoniVerse Archive</span>
      <LogoutButton />
    </header>
    <header className="moni-timeline-hero">
      <div className="moni-timeline-emblem" aria-hidden="true"><Orbit /></div>
      <p className="moni-journey-kicker">Some universes begin accidentally</p>
      <h1>Memory Timeline</h1>
      <p>A living archive of two people slowly becoming gravity for each other. Every collapse, every repair, every soft orbit preserved here.</p>
      <div className="moni-timeline-index"><span>{MEMORIES.length} recorded arcs</span><button type="button" onClick={() => {endRef.current?.scrollIntoView({behavior:reduceMotion?"instant":"smooth",block:"center"});endRef.current?.focus({preventScroll:true});}}>To be continued <ArrowDown aria-hidden="true" /></button></div>
    </header>
    <section className="moni-timeline-archive" aria-label="Memory timeline arcs">
      <div className="moni-timeline-track" aria-hidden="true"><motion.div style={{scaleY:scrollYProgress}}/></div>
      <ol className="moni-timeline-list">
        {MEMORIES.map((memory,index)=>{
          const Icon=memory.icon;
          return <li className="moni-timeline-entry" key={memory.id} data-phase={memory.phase} data-side={index%2===0?"left":"right"}>
            <span className="moni-timeline-pin" aria-hidden="true"><Icon/></span>
            <motion.article className="moni-timeline-paper" initial={reduceMotion?false:{opacity:0,y:12}} whileInView={reduceMotion?undefined:{opacity:1,y:0}} viewport={{once:true,amount:.14}} transition={{duration:.42,ease:"easeOut"}}>
              <div className="moni-timeline-tags"><span>{memory.arc}</span><span>{memory.label}</span></div>
              <h2>{memory.title}</h2>
              <p className="moni-timeline-subtitle">{memory.subtitle}</p>
              <p className="moni-timeline-story">{memory.description}</p>
              <blockquote>“{memory.quote}”</blockquote>
            </motion.article>
          </li>;
        })}
      </ol>
      <section className="moni-timeline-end" tabIndex={-1} ref={endRef}>
        <Sparkles aria-hidden="true"/><h2>To be continued...</h2><p>next memory loading</p>
      </section>
    </section>
  </main>;
}
