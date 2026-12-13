import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  Sparkles,
  Orbit,
  Compass,
  KeyRound,
  Heart,
  Moon,
} from "lucide-react";
import { accessApi } from "../lib/api";
import GlobalMusicPlayer from "../musicplayer/GlobalMusicPlayer";

export default function YearLogin() {
  const navigate = useNavigate();

  const [roleOptions,setRoleOptions]=useState(false);
  const [mode,setMode]=useState("admin");
  const [username,setUsername]=useState("");
  useEffect(()=>{
    const c=new AbortController();
    accessApi.options(c.signal).then(x=>setRoleOptions(x.rolesEnabled)).catch(()=>{});
    return ()=>c.abort();
  },[]);
  const [birthdayId, setBirthdayId] = useState("");
  const [secretCode, setSecretCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!birthdayId.trim() || !secretCode.trim() || (mode==="member"&&!username.trim())) {
    setError("Both stars are needed to open MoniVerse.");
    return;
  }

  setIsLoading(true);
  setError("");

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          yearId: birthdayId.trim(),
          password: secretCode,
          ...(mode==="member"?{username:username.trim()}:{}),
        }),
      }
    );

    let data = {};

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      throw new Error(
        data.error || "That key does not open this universe."
      );
    }

    const slug = data.yearSlug || data.yearId;

    if (!slug) {
      throw new Error("Missing year slug from server.");
    }

    localStorage.setItem("moniverseToken", data.token);
    localStorage.setItem("moniverseYearSlug", slug);

    navigate(`/year/${slug}/${data.role==="member"?"home":"landing"}`, {
      replace: true,
    });
  } catch (err) {
    setError(
      err.message || "The portal flickered. Try once more."
    );
    setIsLoading(false);
  }
};
useEffect(() => {
  const token = localStorage.getItem("moniverseToken");
  const yearSlug = localStorage.getItem("moniverseYearSlug");

  if (
    token &&
    yearSlug &&
    yearSlug !== "undefined" &&
    yearSlug !== "null"
  ) {
    navigate(`/year/${yearSlug}/landing`, {
      replace: true,
    });
  }
}, [navigate]);
  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#02010a] text-white">
      <GlobalMusicPlayer />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(129,140,248,0.22),transparent_32%),radial-gradient(circle_at_80%_70%,rgba(236,72,153,0.1),transparent_28%),radial-gradient(circle_at_20%_80%,rgba(168,85,247,0.1),transparent_32%)]" />

      <div className="absolute inset-0 opacity-45">
        {Array.from({ length: 32 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-[2px] w-[2px] rounded-full bg-white"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{ opacity: [0.12, 0.9, 0.12], scale: [1, 1.7, 1] }}
            transition={{
              duration: 2 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-indigo-300/10 sm:h-[520px] sm:w-[520px]"
      />

      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 85, repeat: Infinity, ease: "linear" }}
        className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-purple-300/5 sm:h-[680px] sm:w-[680px]"
      />

      <section className="relative z-10 flex h-screen items-center justify-center px-4">
        <div className="w-full max-w-[390px]">
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 text-center sm:mb-5"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-pink-200/10 bg-white/[0.04] px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-pink-100/80 backdrop-blur-xl sm:mb-4">
               <Moon className="h-3 w-3 text-pink-200" />
              Moni birthday portal
            </div>

            <h1 className="text-3xl font-extralight tracking-tight sm:text-4xl md:text-[42px]">
              Enter{" "}
              <span className="bg-gradient-to-r from-indigo-100 via-pink-100 to-purple-100 bg-clip-text font-light text-transparent">
                MoniVerse
              </span>
            </h1>

            <p className="mx-auto mt-2 max-w-[280px] text-xs font-light leading-relaxed text-white/50 sm:text-[13px]">
              A small universe, folded in starlight, waiting for the right key.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75 }}
            className="relative rounded-[1.5rem] border border-white/10 bg-white/[0.045] p-5 shadow-[0_0_60px_rgba(99,102,241,0.14)] backdrop-blur-2xl sm:p-6"
          >
            <div className="absolute -inset-px rounded-[1.5rem] bg-gradient-to-b from-white/15 via-transparent to-transparent opacity-35" />

            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-white/35">
                    Access key
                  </p>
                  <p className="mt-1 text-xs text-white/65">
                    {roleOptions ? "Sign in to your MoniVerse account." : "Only Moni gets this door."}
                  </p>
                </div>

                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-pink-200/10 bg-pink-200/5"
                >
                  <Heart className="h-4 w-4 text-pink-200" />
                </motion.div>
              </div>

              {roleOptions && <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/25 p-1" aria-label="Sign-in type">
                {["admin","member"].map(role => <button key={role} type="button" aria-pressed={mode===role} disabled={isLoading} className={`rounded-lg px-3 py-2 text-xs ${mode===role?"bg-fuchsia-300/20 text-white":"text-white/55"}`} onClick={()=>{setMode(role);setSecretCode("");setError("");}}>{role==="admin"?"Admin":"Member"}</button>)}
              </div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/45">
                    <Compass className="h-3 w-3 text-indigo-200" />
                    Birthday ID
                  </label>

                  <input
                    value={birthdayId}
                    onChange={(e) => setBirthdayId(e.target.value)}
                    disabled={isLoading}
                    placeholder="moni-2026"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-indigo-200/40 focus:bg-black/50 focus:ring-2 focus:ring-indigo-300/10 sm:text-sm"
                  />

                  <p className="mt-1.5 text-[10px] text-white/30">
                    Selects the birthday universe for that year.
                  </p>
                </div>

                {mode==="member" && <label className="block text-[10px] uppercase tracking-[0.2em] text-white/55">Username
                  <input autoComplete="username" required maxLength={40} value={username} onChange={e=>setUsername(e.target.value)} disabled={isLoading} className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm normal-case tracking-normal text-white outline-none focus:border-purple-200/40"/>
                </label>}
                <div>
                  <label className="mb-1.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/45">
                    <KeyRound className="h-3 w-3 text-pink-200" />
                    {mode==="member"?"Password":"Secret Code"}
                  </label>

                 <div className="relative">
                   <input
                      autoComplete="current-password"
                      value={secretCode}
                      onChange={(e) => setSecretCode(e.target.value)}
                      disabled={isLoading}
                      type={showPassword ? "text" : "password"}
                      placeholder={mode==="member"?"Password supplied by your admin":"Your admin secret code"}
                      className="w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 pr-10 text-xs text-white placeholder:text-white/20 outline-none transition-all duration-300 focus:border-pink-200/40 focus:bg-black/50 focus:ring-2 focus:ring-pink-300/10 sm:text-sm"
                     />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/70"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="rounded-xl border border-pink-300/15 bg-pink-500/5 px-3.5 py-2.5 text-[11px] leading-relaxed text-pink-100/80"
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={!isLoading ? { scale: 1.012 } : {}}
                  whileTap={!isLoading ? { scale: 0.988 } : {}}
                  disabled={isLoading}
                  className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-4 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white shadow-[0_0_24px_rgba(168,85,247,0.22)] disabled:opacity-70 sm:text-xs"
                >
                  <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-700 group-hover:translate-x-[120%]" />

                  {isLoading ? (
                    <span className="relative flex items-center justify-center gap-2">
                      <Orbit className="h-4 w-4 animate-spin" />
                      Opening MoniVerse
                    </span>
                  ) : (
                    <span className="relative flex items-center justify-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      Open the universe
                    </span>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>

          <p className="mt-4 text-center text-[10px] uppercase tracking-[0.3em] text-white/25 sm:mt-5">
            Built only for Moni
          </p>
        </div>
      </section>
    </main>
  );
}