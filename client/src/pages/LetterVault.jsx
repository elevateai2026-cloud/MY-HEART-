import React, { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import GlobalMusicPlayer4 from "../musicplayer/GlobalMusicPlayer4";
import {
  ArrowLeft,
  Lock,
  Unlock,
  Sparkles,
  X,
  Mail,
  Calendar,
  Compass,
  Radio,
  UserRound,
  Heart,
} from "lucide-react";
import LogoutButton from "../components/LogoutButton";

export default function LetterVault() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [lockMessage, setLockMessage] = useState("");

  const messages = [
    {
      id: 1,
      from: "Vanshika",
      relation: "RoomMate",
      title: "A Signal From your Room",
      label: "Warm Transmission",
      status: "open",
      date: "Orbit 01",
      color: "from-orange-500/20 via-pink-500/10 to-transparent",
      ring: "border-orange-300/25",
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
      color: "from-pink-500/20 via-purple-500/10 to-transparent",
      ring: "border-pink-300/25",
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
      color: "from-indigo-500/20 via-cyan-500/10 to-transparent",
      ring: "border-indigo-300/25",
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
  color: "from-rose-500/20 via-orange-500/10 to-transparent",
  ring: "border-rose-300/25",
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
  color: "from-yellow-500/20 via-orange-500/10 to-transparent",
  ring: "border-yellow-300/25",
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

  color:
    "from-sky-500/20 via-indigo-500/10 to-transparent",

  ring: "border-sky-300/25",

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
  color: "from-emerald-500/20 via-teal-500/10 to-transparent",
  ring: "border-emerald-300/25",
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
  color: "from-fuchsia-500/20 via-pink-500/10 to-transparent",
  ring: "border-fuchsia-300/25",
  content:
    "My dearest Moni urf Munni 💕🎂,\n\nI wish you a very, very Happy Birthday! 🎉🎈🥳 Today is such a special day, and it makes me so happy to celebrate another year of your beautiful life. 💖✨\n\nIt has been so many years since we spent our childhood together in the same town, and yet it feels like just yesterday. 🥹💕 We have made countless memories together, school days, endless conversations, playing games, doing projects, and of course all those fun moments that still make me smile whenever I think about them. 😆💞\n\nI still remember how we used to take each other along to our birthday celebrations 🎂🎁🎊 and have the best time ever, creating memories that we will cherish forever. Every moment was so special because we were together. 💕✨ Those were some of the happiest days of my life, and I am so grateful to have shared them with you. 🫶🏻🥹\n\nTogether we completed so many school projects and had so much fun 🤗💖. You have always been such a kind, supportive, caring, and motivating person in my life. 🌸✨\n\nAnd now look at you! 🎓🌟 Studying Chemical Engineering and doing so well for yourself. Seeing how far you've come fills me with so much pride and happiness. 💕🥹 I know you have worked incredibly hard to reach where you are today, and I truly believe that even greater achievements are waiting for you in the future. 🚀⭐\n\nI wish you endless happiness 😊🌷, success 🏆✨, good health 🌸💖, and all the love and positivity in the world. 🌈💕\n\nAlso, I want to congratulate you on finding someone who makes you so happy. 🥰💞 You and your boyfriend are such a lovely couple 💑✨, and seeing you smile because of him makes me genuinely happy. 💖 I hope you both continue to create beautiful memories together 🌹📸, support each other through every challenge 🤝💕, and fill each other's lives with laughter, love, and happiness. 😄❤️\n\nMay you both always understand each other, stay strong together, and keep making unforgettable memories along the way. 🌟💑💕 I wish your bond grows stronger with every passing year. 🫶🏻✨\n\nThank you for being such an amazing friend throughout all these years. 🤗💖 Being your friend has truly been one of the greatest blessings in my life. 🌸💕 No matter where life takes us, our memories and friendship will always hold a special place in my heart. 🥹❤️\n\nOnce again, Happy Birthday, darlingg 🎂🎉🎈🥳. May this year bring you countless reasons to smile 😊, dreams that come true 🌠✨, and moments so beautiful that they stay with you forever. 💖🌷\n\nLove you so much 🫶🏻💗💗",
},
  ];

  const stars = useMemo(
    () => [
      { top: "7%", left: "12%", size: 1, delay: 0.2 },
      { top: "15%", left: "78%", size: 2, delay: 1.1 },
      { top: "28%", left: "32%", size: 1.5, delay: 0.7 },
      { top: "42%", left: "91%", size: 1, delay: 1.9 },
      { top: "55%", left: "8%", size: 2, delay: 1.4 },
      { top: "68%", left: "74%", size: 1.5, delay: 0.5 },
      { top: "82%", left: "18%", size: 1, delay: 2.3 },
      { top: "89%", left: "64%", size: 2.5, delay: 1.8 },
      { top: "36%", left: "62%", size: 1.4, delay: 0.9 },
      { top: "73%", left: "42%", size: 2, delay: 1.3 },
    ],
    []
  );

  const handleCardClick = (message) => {
    if (message.status === "locked") {
      setLockMessage("this signal is still sealed");
      setTimeout(() => setLockMessage(""), 2600);
      return;
    }

    setSelectedMessage(message);
  };

  return (
    <main className="relative h-screen w-screen overflow-y-auto overflow-x-hidden bg-[#03000a] text-purple-100 selection:bg-pink-500/30 selection:text-white">
      <GlobalMusicPlayer4 />    
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_30%,#1a0b2e_0%,#03000a_70%)]" />

      <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-45">
        {stars.map((star) => (
          <motion.div
            key={`${star.top}-${star.left}`}
            className="absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              boxShadow: "0 0 10px rgba(255,255,255,0.8)",
            }}
            animate={{ opacity: [0.18, 1, 0.18], scale: [0.9, 1.8, 0.9] }}
            transition={{
              duration: 3.2 + star.size,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="pointer-events-none fixed left-[8%] top-[20%] h-[460px] w-[460px] rounded-full bg-orange-600/10 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-[12%] right-[5%] h-[560px] w-[560px] rounded-full bg-indigo-600/10 blur-[140px]" />
      <div className="pointer-events-none fixed left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-600/5 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <header className="mb-12 flex flex-col gap-8 md:mb-16">
          <div className="flex w-full items-center justify-between">
  <motion.button
    onClick={() => navigate(`/year/${slug}/home`)}
    whileHover={{ x: -4 }}
    whileTap={{ scale: 0.98 }}
    className="group flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-widest text-purple-300 backdrop-blur-xl transition hover:border-pink-500/30 hover:bg-white/10 hover:text-white"
  >
    <ArrowLeft size={14} className="group-hover:text-pink-400" />
    Return Core
  </motion.button>

  <LogoutButton />
</div>

          <div className="max-w-2xl space-y-4">

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="bg-gradient-to-r from-white via-purple-100 to-pink-200 bg-clip-text text-4xl font-extralight tracking-tight text-transparent md:text-5xl"
            >
              Voices across her universe.
            </motion.h1>

          </div>
        </header>

        <div className="w-full">
          <div className="relative space-y-6">
            <div className="pointer-events-none absolute -inset-4 hidden rounded-[2rem] border border-dashed border-purple-500/10 md:block">
              <div className="absolute left-0 top-1/2 h-[1px] w-full bg-gradient-to-r from-transparent via-purple-500/10 to-transparent" />
              <div className="absolute left-1/3 top-0 h-full w-[1px] bg-gradient-to-b from-transparent via-purple-500/10 to-transparent" />
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">
              {messages.map((message, index) => {
                const isOpen = message.status === "open";
                const isSelected = selectedMessage?.id === message.id;

                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: index * 0.09 }}
                    className="relative"
                  >
                    <motion.div
                      onClick={() =>
  setSelectedMessage(
    selectedMessage?.id === message.id ? null : message
  )
}
                      whileHover={isOpen ? { y: -6, scale: 1.02 } : {}}
                      animate={!isOpen ? { opacity: [0.48, 0.68, 0.48] } : {}}
                      transition={
                        !isOpen
                          ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
                          : { duration: 0.25 }
                      }
                      className={`group relative flex min-h-[235px] cursor-pointer flex-col justify-between overflow-hidden rounded-[2rem] border p-6 backdrop-blur-2xl transition-all duration-500 ${
                        isOpen
                          ? `bg-gradient-to-br ${message.color} border-white/10 hover:border-pink-400/35 hover:shadow-[0_0_35px_rgba(236,72,153,0.16)]`
                          : "cursor-not-allowed border-purple-950/50 bg-black/40"
                      } ${
                        isSelected
                          ? "border-pink-400/60 bg-white/[0.07] shadow-[0_0_45px_rgba(236,72,153,0.22)]"
                          : ""
                      }`}
                    >
                      <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-gradient-to-bl from-purple-500/12 to-transparent" />

                      <div>
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-11 w-11 items-center justify-center rounded-full border ${message.ring} bg-black/25`}
                            >
                              <UserRound size={18} className="text-pink-100/75" />
                            </div>

                            <div>
                              <p className="text-sm font-medium tracking-wide text-white/90">
                                {message.from}
                              </p>
                              <p className="text-[10px] uppercase tracking-[0.18em] text-purple-200/45">
                                {message.relation}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`rounded-full p-2 ${
                              isOpen
                                ? "bg-white/5 text-pink-300 group-hover:bg-pink-500/10"
                                : "bg-neutral-950 text-purple-700"
                            }`}
                          >
                            {isOpen ? <Unlock size={14} /> : <Lock size={14} />}
                          </div>
                        </div>

                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.22em] ${
                            isOpen
                              ? "border-pink-300/20 bg-purple-950/40 text-pink-200"
                              : "border-purple-950 bg-black text-purple-500"
                          }`}
                        >
                          {message.label}
                        </span>

                        <h3
                          className={`mt-4 text-lg font-light tracking-wide transition ${
                            isOpen
                              ? "text-white group-hover:text-pink-50"
                              : "text-purple-400/45"
                          }`}
                        >
                          {message.title}
                        </h3>
                        <AnimatePresence>
  {selectedMessage?.id === message.id && (
    <motion.div
      initial={{ opacity: 0, height: 0, marginTop: 0 }}
      animate={{ opacity: 1, height: "auto", marginTop: 20 }}
      exit={{ opacity: 0, height: 0, marginTop: 0 }}
      transition={{ duration: 0.35 }}
      className="overflow-hidden"
    >
      <div className="rounded-2xl border border-white/10 bg-black/20 p-4 backdrop-blur-xl">
        <p className="whitespace-pre-line text-sm font-light leading-relaxed text-purple-100/78">
          {message.content}
        </p>
      </div>
    </motion.div>
  )}
</AnimatePresence>
                      </div>

                      <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-4">
                        <span className="flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-purple-300/40">
                          <Calendar size={12} />
                          {message.date}
                        </span>

                        {isOpen ? (
                          <span className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-pink-300 opacity-0 transition group-hover:opacity-100">
                            Open Signal <Compass size={10} />
                          </span>
                        ) : (
                          <span className="max-w-[120px] truncate text-right font-mono text-[10px] text-orange-300/60">
                            {message.unlockText}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>

            <AnimatePresence>
              {lockMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 10, x: "-50%" }}
                  animate={{ opacity: 1, y: 0, x: "-50%" }}
                  exit={{ opacity: 0, y: -10, x: "-50%" }}
                  className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-orange-500/30 bg-black/80 px-4 py-2 text-xs uppercase tracking-widest text-orange-300 shadow-[0_0_20px_rgba(249,115,22,0.1)] backdrop-blur-xl"
                >
                  <Lock size={12} className="text-orange-400" />
                  <span>{lockMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(236, 72, 153, 0.18);
          border-radius: 9999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(236, 72, 153, 0.35);
        }
      `}</style>
    </main>
  );
}