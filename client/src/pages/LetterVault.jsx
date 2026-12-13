import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Lock, LogOut, Sparkle, Unlock, UserRound, Volume2, VolumeX, X } from "lucide-react";
import CelestialCardDecoration from "../components/CelestialCardDecoration";
import "./LetterVault.css";

const messages = [
    {
      id: 1,
      from: "Vanshika",
      relation: "RoomMate",
      title: "A Signal From your Room",
      label: "Warm Transmission",
      status: "open",
      date: "Orbit 01",

      content:
        "Wishing you a very happy birthday Moni.At the beginning you were so quite, I thought you were not interested in talking and all but gradually you became a special person in my life. I will always remember how we gossip about the college, about our dates, as well the time of exams you try to be awake after 12 and it was almost next to impossible. You banged your head on the wall more times than I could remember. We literally copied you and that was so hilarious. Don't get me started on your expressions on every new gossip you get and you are like ohh . Anyways Wishing you a very happy birthday again. Wish you all the very best. And this sem I'll ask for notes so kindly make it in class.",
    },
    {
      id: 2,
      from: "Avilina",
      relation: "Best Friend",
      title: "The Laugh Archive",
      label: "Joy Signal",
      status: "open",
      date: "Orbit 02",

      content:
        "Happy Birthday to my favourite classmate and lifelong friend🍰🥂!!!Nearly a decade of friendship and you're still the kindest , most honest person I know.It feels like yesterday we were sitting in class- sharing laughs , whispering jokes... anyone would be incredibly lucky to have you as a friend..I hope your day is as beautiful as you are❤️best of luck for the future...I know you have amazing things coming ✨✨",
    },
    {
      id: 3,
      from: "Deepika",
      relation: "College BestFriend",
      title: "Tiny Universe Note",
      label: "Soft Signal",
      status: "open",
      date: "Orbit 03",

      content:
        "Hey Moni 💕 Yaad hai jab duet ki practice chal rhi thi and I was very tensed becoz mujhe koi partner nhi mil rhi thi for duet 🥲, this was the first time I met you we did our duet together🤝 although humara duet ekdum kharab gya 🥲😐jiske liye Hemant Sir ne kitna daanta tha hume 💀🤣,.. But it was my luck to meet you 💕 becoz you turned out to be one of my best friends 🫶 you are the only one whom I feel so comfortable and happy in committee 😊✨, also it was only you whom with you shared my secrets 👀💚 soon we became couple dancer in club 😂❤ which is also a lot fun 😝🤗. In the end you are a great friend of mine 🥰 You are beautiful 😍, cute 😘 and funny 😄 Tere sath sach me bahut maja aata hai, I feel very fun and happy with you 🌻💓 and Lysm 🫂💕 You are an amazing girl 💖Deepika...",
    },
    {
  id: 4,
  from: "Shreya",
  relation: "Friend",
  title: "A Wholesome Orbit",
  label: "Heart Signal",
  status: "open",
  date: "Orbit 04",

  content:
    "Happiesttt Bday Moni! A crazy year just passed where we had our first meet and so many meets which turned to be so wholesome so funn I can't express !!! Your first impression was a soft and kind, mature hearted person and later u turned too good as a friend! In many tough situations u never left hope nd thats truly amazing! I hope you have a more wonderful year ahead! Enjoy your day!!",
},
{
  id: 5,
  from: "Chanchal",
  relation: "Friend",
  title: "Pure Soul Transmission",
  label: "Golden Signal",
  status: "open",
  date: "Orbit 05",

  content:
    "Happy Birthday to the purest soul I know 💫\n\nMeeting you through a common friend turned out to be one of my best blessings. You're calm, kind, and selfless in a way that feels rare. I still remember that project where I’d lost all hope, but you were the one holding all of us together with your quiet strength and motivation.\n\nThe first time we met didn’t feel like “first time” at all. From laughing over food to not caring what the world thinks, every moment with you, Aayush, Shreya and the whole gang feels ekdum apun type ka.\n\nThank you for being you — the person who makes everything lighter. I’m so grateful to be part of this group and I can’t wait for more projects, more laughs, and more memories with you guys.\n\nWishing you a year full of the same joy, peace, and love that you give everyone else so effortlessly. Keep shining, you pure soul.\nHappy Birthday! 🎂✨",
},
{
  id: 6,
  from: "Aayush",
  relation: "Boyfriend",
  title: "Soul to Soul Signal",
  label: "Eternal Signal",
  status: "open",
  date: "Orbit 06",


  content: `
Happy Birthday, my love Moni ❤️

It has only been 3 months and 19 days since we started talking, at least till the day I am writing this, but honestly, it feels like I have known you forever. In such a short time, you have become one of the most important parts of my life.

When I first proposed to you and we started our relationship, I think I was the one giving more emotionally while you were still slowly understanding your feelings for me. Maybe at that time you had not fallen for me as deeply yet. But with time, you started loving me harder and harder, and somewhere along the way, I think I unintentionally started detaching a little. Maybe it is true that boys sometimes lose interest after some time without even realizing it.

But ever since our vacation began, something changed inside me. I started falling for you all over again, but this time in a much deeper and more real way. A way where I genuinely cannot imagine my life without you anymore.

My whole life, I searched for a love and a friend who would truly be mine, someone who would make me feel valued, prioritized, understood, and cared for. And you became that person for me. You made something real out of a wish I had carried silently for years.

All the efforts you have made for me, every little thing you do, every small gesture, every moment of care and affection, they mean so much to me. I remember them all, and I honestly do not think I will ever forget them.

I love you very, very much, my darling. More than I can properly put into words sometimes. And I promise I want to spend the rest of my life loving you, supporting you, annoying you, and standing beside you through everything.

Once again, Happy Birthday, my Ardhangini ❤️
`,
},
{
  id: 7,
  from: "Rasika",
  relation: "RoomMate",
  title: "The Hostel Chapter",
  label: "Roomie Signal",
  status: "open",
  date: "Orbit 07",

  content:
    "Pehli baar jab hostel ka kamra badla tha, tabhi meri mulaqat tumse hui thi. Na socha tha 6 mahino me itni aadat ho jayegi, ki room bhi ghar jaisa lagne lagega tumhari wajah se hi.\n\nUmar me thodi badi ho, aur harkaton me kabhi-kabhi humse bhi chhoti. Kabhi mature banke samjha deti ho, aur kabhi deewar se sar takra kar padhte-padhte so jaati ho. 😂\n\nKitni hi baar hum dono ne milkar tumhe uthaya hai, 'Arey padhte-padhte so gayi kya?' ye poocha hai. Par agle din subah wahi insaan hum dono ki alarm clock ban jaata hai.\n\nHamari faltu baatein, hamari bachkani harkatein, hamari endless bakbak aur random dramas, sab kuch bina judge kiye sun leti ho, jaise patience ka koi world record todna ho. 😭\n\nKabhi dost bani, kabhi didi jaisi lagi, kabhi hostel ki most responsible insaan, aur kabhi sabse badi bacchi bhi tum hi lagi.\n\n6 mahine shayad zyada nahi hote, par kuch log waqt se nahi, apni jagah se apne ban jaate hain, aur tum unhi logon me se ek ho.\n\nDua hai ki tumhara har sapna poora ho, har exam me deewar se zyada tumhara dimaag kaam kare, aur subah-subah hume uthane ki zimmedari se bhi kabhi-kabhi tumhe chhutti mil jaye. 😌\n\nJanamdin mubarak ho roomie. ❤️\n\nHostel ki yaadon me agar kabhi sabse sukoon bhara chapter likha gaya, to usme ek hissa tumhara zaroor hoga.",
},
{
  id: 8,
  from: "Anushka",
  relation: "Close Friend",
  title: "The Childhood Constellation",
  label: "Forever Friend Signal",
  status: "open",
  date: "Orbit 08",

  content:
    "My dearest Moni urf Munni 💕🎂,\n\nI wish you a very, very Happy Birthday! 🎉🎈🥳 Today is such a special day, and it makes me so happy to celebrate another year of your beautiful life. 💖✨\n\nIt has been so many years since we spent our childhood together in the same town, and yet it feels like just yesterday. 🥹💕 We have made countless memories together, school days, endless conversations, playing games, doing projects, and of course all those fun moments that still make me smile whenever I think about them. 😆💞\n\nI still remember how we used to take each other along to our birthday celebrations 🎂🎁🎊 and have the best time ever, creating memories that we will cherish forever. Every moment was so special because we were together. 💕✨ Those were some of the happiest days of my life, and I am so grateful to have shared them with you. 🫶🏻🥹\n\nTogether we completed so many school projects and had so much fun 🤗💖. You have always been such a kind, supportive, caring, and motivating person in my life. 🌸✨\n\nAnd now look at you! 🎓🌟 Studying Chemical Engineering and doing so well for yourself. Seeing how far you've come fills me with so much pride and happiness. 💕🥹 I know you have worked incredibly hard to reach where you are today, and I truly believe that even greater achievements are waiting for you in the future. 🚀⭐\n\nI wish you endless happiness 😊🌷, success 🏆✨, good health 🌸💖, and all the love and positivity in the world. 🌈💕\n\nAlso, I want to congratulate you on finding someone who makes you so happy. 🥰💞 You and your boyfriend are such a lovely couple 💑✨, and seeing you smile because of him makes me genuinely happy. 💖 I hope you both continue to create beautiful memories together 🌹📸, support each other through every challenge 🤝💕, and fill each other's lives with laughter, love, and happiness. 😄❤️\n\nMay you both always understand each other, stay strong together, and keep making unforgettable memories along the way. 🌟💑💕 I wish your bond grows stronger with every passing year. 🫶🏻✨\n\nThank you for being such an amazing friend throughout all these years. 🤗💖 Being your friend has truly been one of the greatest blessings in my life. 🌸💕 No matter where life takes us, our memories and friendship will always hold a special place in my heart. 🥹❤️\n\nOnce again, Happy Birthday, darlingg 🎂🎉🎈🥳. May this year bring you countless reasons to smile 😊, dreams that come true 🌠✨, and moments so beautiful that they stay with you forever. 💖🌷\n\nLove you so much 🫶🏻💗💗",
},
  ];


const palettes = ["ember", "amethyst", "sapphire", "rose", "honey", "teal", "emerald", "orchid"];

function LetterSound() {
  const audio = useRef(null);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const player = audio.current;
    player.volume = .35;
    const play = () => {
      if (player.paused) player.play().catch(() => {});
    };
    play();
    window.addEventListener("pointerdown", play, { once: true });
    window.addEventListener("keydown", play, { once: true });
    return () => {
      player.pause();
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("keydown", play);
    };
  }, []);
  return <div className="vault-audio">
    <audio ref={audio} src="/music/letter.mp3" loop preload="none" />
    <button type="button" aria-label={muted ? "Unmute Letter Vault music" : "Mute Letter Vault music"}
      onClick={() => { audio.current.muted = !muted; setMuted(!muted); }}>
      {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
    </button>
  </div>;
}

function LetterReader({ message, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const modal = dialog.current;
    const trigger = document.activeElement;
    modal.showModal();
    return () => {
      modal.close();
      trigger?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="vault-reader"
      aria-labelledby="vault-letter-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <article className="vault-reader-panel">
        <CelestialCardDecoration />
        <button type="button" className="vault-reader-close" aria-label="Close letter" onClick={onClose}><X size={20} aria-hidden="true" /></button>
        <p className="vault-signal">{message.label}</p>
        <h2 id="vault-letter-title">{message.title}</h2>
        <p className="vault-reader-from">From {message.from} · {message.date}</p>
        <div className="vault-reader-content">{message.content}</div>
      </article>
    </dialog>
  );
}

export default function LetterVault() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [lockMessage, setLockMessage] = useState("");
  const lockTimer = useRef(null);
  useEffect(() => () => clearTimeout(lockTimer.current), []);

  function openMessage(message) {
    if (message.status !== "open") {
      clearTimeout(lockTimer.current);
      setLockMessage(message.unlockText || "This signal is still sealed.");
      lockTimer.current = setTimeout(() => setLockMessage(""), 3000);
      return;
    }
    setSelectedMessage(message);
  }

  function logout() {
    localStorage.removeItem("moniverseToken");
    localStorage.removeItem("moniverseYearSlug");
    navigate("/", { replace: true });
  }

  return (
    <main className="letter-vault-page">
      <div className="vault-sky" aria-hidden="true" />
      <LetterSound />
      <div className="vault-shell">
        <nav className="vault-nav" aria-label="Letter Vault navigation">
          <button type="button" className="vault-nav-control" onClick={() => navigate(`/year/${slug}/home`)}>
            <ArrowLeft aria-hidden="true" /> Return Core
          </button>
          <span className="vault-brand"><Sparkle aria-hidden="true" /> MoniVerse Navigation</span>
          <button type="button" className="vault-nav-control" onClick={logout}>
            <LogOut aria-hidden="true" /> Logout
          </button>
        </nav>
        <header className="vault-intro">
          <p className="vault-eyebrow">Letter Vault</p>
          <h1>Voices across her universe.</h1>
          <svg className="vault-crescent" viewBox="0 0 280 92" fill="none" aria-hidden="true">
            <path d="M65 9a28 28 0 1 0 30 47C71 67 50 40 65 9Z" fill="#f8ce8a" fillOpacity=".85" />
            <path d="m99 69 37-3 31-28 31 4 29-16 28 5" stroke="currentColor" strokeOpacity=".67" strokeWidth=".6" />
            <g fill="#ffe3ab"><circle cx="99" cy="69" r="1.4"/><circle cx="136" cy="66" r="1.5"/><circle cx="167" cy="38" r="2"/><circle cx="198" cy="42" r="1.1"/><circle cx="227" cy="26" r="1.5"/><circle cx="255" cy="31" r="2"/><circle cx="114" cy="31" r="1.2"/></g>
          </svg>
        </header>
        <section className="vault-grid" aria-label="Letters across the universe">
          {messages.map((message, index) => {
            const isOpen = message.status === "open";
            const StatusIcon = isOpen ? Unlock : Lock;
            return <article className={`vault-envelope vault-tone-${palettes[index]}`} key={message.id} style={{ "--vault-order": index }}>
              <button className="vault-letter-card" type="button" aria-haspopup={isOpen ? "dialog" : undefined}
                aria-label={`${message.title} from ${message.from}${isOpen ? "" : " (sealed)"}`}
                onClick={() => openMessage(message)}>
                <CelestialCardDecoration />
                <span className="vault-letter-top">
                  <span className="vault-person"><UserRound aria-hidden="true" /></span>
                  <span className="vault-identity"><strong>{message.from}</strong><small>{message.relation}</small></span>
                  <StatusIcon className="vault-status-icon" aria-hidden="true" />
                </span>
                <span className="vault-letter-body">
                  <span className="vault-signal">{message.label}</span>
                  <span className="vault-letter-title">{message.title}</span>
                </span>
                <span className="vault-orbit"><Calendar aria-hidden="true" /> {message.date}</span>
              </button>
            </article>;
          })}
        </section>
        <div className="vault-toast" role="status">{lockMessage && <><Lock size={15} aria-hidden="true" /> {lockMessage}</>}</div>
      </div>
      {selectedMessage && <LetterReader message={selectedMessage} onClose={() => setSelectedMessage(null)} />}
    </main>
  );
}
