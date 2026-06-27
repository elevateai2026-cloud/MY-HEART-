import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Rocket,
  Star,
} from "lucide-react";
import api from "../lib/api";
import GlobalMusicPlayer1 from "../musicplayer/GlobalMusicPlayer1";

export default function FutureOrbit() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const fetchPlans = async () => {
    try {
      const res = await api.get("/future-plans");
      setPlans(res.data.plans || []);
    } catch (error) {
      console.error("Failed to fetch future plans:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const today = new Date();

  const nextPlan = useMemo(() => {
    return plans.find((plan) => new Date(plan.date) >= today && !plan.completed);
  }, [plans]);

  const completedCount = plans.filter((plan) => plan.completed).length;

  const spaceshipProgress = plans.length
    ? Math.min((completedCount / plans.length) * 100, 100)
    : 0;

  const getCountdown = () => {
    if (!nextPlan) return "All known missions completed";

    const target = new Date(nextPlan.date);
    const diff = target - today;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days <= 0) return "Mission day has arrived";
    return `${days} day${days === 1 ? "" : "s"} until ${nextPlan.title}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const updatePlan = async (id, data) => {
    try {
      setSavingId(id);

      const res = await api.patch(`/future-plans/${id}`, data);

      setPlans((prev) =>
        prev.map((plan) => (plan._id === id ? res.data.plan : plan))
      );
    } catch (error) {
      console.error("Failed to update future plan:", error);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#03020a] text-white">
      <GlobalMusicPlayer1 />

      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,#123c47_0%,#080318_42%,#020106_100%)]" />
      <div className="fixed left-[10%] top-[8%] h-[360px] w-[360px] rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="fixed bottom-[10%] right-[8%] h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[150px]" />

      <section className="relative z-10 mx-auto max-w-6xl px-5 py-6">
        <header className="mb-10 flex items-center justify-between">
          <button
            onClick={() => navigate(`/year/${slug}`)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.2em] text-cyan-100/80 backdrop-blur-xl transition hover:bg-white/[0.08]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="rounded-full border border-cyan-300/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.24em] text-cyan-100/70 backdrop-blur-xl">
            Future Orbit
          </div>
        </header>

        <div className="mb-14 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-4 py-2 text-xs uppercase tracking-[0.24em] text-emerald-100/80"
            >
              <Rocket className="h-4 w-4" />
              Mission roadmap
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-6xl"
            >
              Future places waiting to become memories.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-5 max-w-2xl text-sm leading-7 text-white/60 sm:text-base"
            >
              A cinematic mission path of the places still ahead. Each stop is a
              coordinate in the orbit, waiting to be reached, reviewed, and
              turned into another tiny universe.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-6 shadow-[0_0_80px_rgba(34,211,238,0.12)] backdrop-blur-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-cyan-100/50">
                  Next Orbit
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  {nextPlan ? nextPlan.title : "Orbit Complete"}
                </h2>
              </div>

              <div className="rounded-full border border-cyan-200/10 bg-cyan-300/10 p-4">
                <Rocket className="h-7 w-7 text-cyan-100" />
              </div>
            </div>

            <p className="text-sm text-white/60">{getCountdown()}</p>

            <div className="mt-7">
              <div className="mb-2 flex justify-between text-xs uppercase tracking-[0.2em] text-white/40">
                <span>Mission progress</span>
                <span>{Math.round(spaceshipProgress)}%</span>
              </div>

              <div className="relative h-3 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${spaceshipProgress}%` }}
                  transition={{ duration: 1 }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500"
                />
              </div>

              <motion.div
                animate={{ left: `${spaceshipProgress}%` }}
                transition={{ duration: 1 }}
                className="relative mt-3 -translate-x-1/2"
              >
                <Rocket className="h-6 w-6 rotate-45 text-cyan-200 drop-shadow-[0_0_16px_rgba(34,211,238,0.9)]" />
              </motion.div>
            </div>
          </motion.div>
        </div>

        {loading ? (
          <div className="py-24 text-center text-sm uppercase tracking-[0.3em] text-white/40">
            Loading future coordinates...
          </div>
        ) : (
          <div className="relative mx-auto max-w-4xl">
            <div className="absolute left-6 top-0 hidden h-full w-px bg-gradient-to-b from-cyan-400/0 via-cyan-300/30 to-cyan-400/0 sm:block" />

            <div className="space-y-8">
              {plans.map((plan, index) => {
                const isPast = new Date(plan.date) < today;
                const isNext = nextPlan?._id === plan._id;

                return (
                  <motion.article
                    key={plan._id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.06 }}
                    className={`relative overflow-hidden rounded-[2rem] border bg-white/[0.045] backdrop-blur-2xl ${
                      isNext
                        ? "border-cyan-300/30 shadow-[0_0_60px_rgba(34,211,238,0.14)]"
                        : "border-white/10"
                    }`}
                  >
                    <div className="grid gap-0 md:grid-cols-[260px_1fr]">
                      <div className="relative h-64 md:h-full">
                        <img
                          src={plan.image}
                          alt={plan.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent md:bg-gradient-to-r" />

                        <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/75 backdrop-blur-xl">
                          Mission {index + 1}
                        </div>
                      </div>

                      <div className="p-6 sm:p-7">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-2 rounded-full border border-cyan-200/10 bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100/80">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {formatDate(plan.date)}
                          </span>

                          {plan.isRecurring && (
                            <span className="rounded-full border border-emerald-200/10 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-100/80">
                              Recurring
                            </span>
                          )}

                          {plan.completed ? (
                            <span className="rounded-full border border-green-200/10 bg-green-300/10 px-3 py-1 text-xs text-green-100/80">
                              Completed
                            </span>
                          ) : isPast ? (
                            <span className="rounded-full border border-orange-200/10 bg-orange-300/10 px-3 py-1 text-xs text-orange-100/80">
                              Awaiting Review
                            </span>
                          ) : (
                            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/60">
                              Upcoming
                            </span>
                          )}
                        </div>

                        <h2 className="text-2xl font-semibold text-white">
                          {plan.title}
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-white/60">
                          {plan.missionLine}
                        </p>

                        {plan.recurringText && (
                          <p className="mt-2 text-xs uppercase tracking-[0.18em] text-emerald-100/50">
                            {plan.recurringText}
                          </p>
                        )}

                        <div className="mt-6 flex flex-wrap gap-3">
                          <a
                            href={plan.mapUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-cyan-100"
                          >
                            <MapPin className="h-4 w-4" />
                            Open Map
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>

                          <button
                            onClick={() =>
                              updatePlan(plan._id, {
                                completed: !plan.completed,
                                review: plan.review,
                              })
                            }
                            disabled={savingId === plan._id}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                              plan.completed
                                ? "border-green-300/20 bg-green-300/10 text-green-100"
                                : "border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.08]"
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {plan.completed ? "Completed" : "Mark Complete"}
                          </button>
                        </div>

                        <div className="mt-6">
                          <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-white/35">
                            Mission Review
                          </label>

                          <textarea
                            value={plan.review || ""}
                            onChange={(e) =>
                              setPlans((prev) =>
                                prev.map((item) =>
                                  item._id === plan._id
                                    ? { ...item, review: e.target.value }
                                    : item
                                )
                              )
                            }
                            onBlur={() =>
                              updatePlan(plan._id, {
                                completed: plan.completed,
                                review: plan.review,
                              })
                            }
                            placeholder="Write what happened here after the mission..."
                            className="min-h-[90px] w-full resize-none rounded-2xl border border-white/10 bg-black/25 p-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-cyan-300/30"
                          />
                        </div>
                      </div>
                    </div>

                    {isNext && (
                      <div className="absolute right-5 top-5 rounded-full border border-cyan-200/10 bg-cyan-300/10 p-2">
                        <Star className="h-4 w-4 text-cyan-100" />
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}