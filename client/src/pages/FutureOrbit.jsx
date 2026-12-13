import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Heart,
  Lock,
  MapPin,
  Pencil,
  Plus,
  X,
  Rocket,
  Sparkles,
  Star,
} from "lucide-react";

import { useMoniAccess } from "../lib/moni-access";
import { futurePlansApi } from "../lib/api";
import MissionMedia from "../components/MissionMedia";
import GlobalMusicPlayer8 from "../musicplayer/GlobalMusicPlayer8";

export default function FutureOrbit() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const isAdmin=useMoniAccess().role==="admin";

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingPlan, setCreatingPlan] = useState(false);
  const [createError, setCreateError] = useState("");
  const [newPlan, setNewPlan] = useState({
    title: "",
    date: "",
    mapUrl: "",
    image: "",
    missionLine: "",
    isRecurring: false,
    recurringText: "",
  });

  const today = new Date();

  useEffect(() => {
    let cancelled = false;

    futurePlansApi
      .list()
      .then((res) => {
        if (!cancelled) setPlans(res.plans || []);
      })
      .catch((error) => {
        console.error("Failed to fetch future plans:", error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const canInteractWithPlan = (date) => {
    const planDate = new Date(date);
    const todayOnly = new Date();

    planDate.setHours(0, 0, 0, 0);
    todayOnly.setHours(0, 0, 0, 0);

    return planDate <= todayOnly;
  };

  const nextPlan = plans.find(
    (plan) => new Date(plan.date) >= today && !plan.completed
  );

  const completedCount = plans.filter((plan) => plan.completed).length;

  const spaceshipProgress = plans.length
    ? Math.min((completedCount / Math.max(plans.length - 1, 1)) * 100, 100)
    : 0;

  const getCountdown = () => {
    if (!nextPlan) return "Every planned orbit has become a memory.";

    const target = new Date(nextPlan.date);
    const diff = target - today;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days <= 0) return "Today is mission day. Go make the universe jealous.";

    return `${days} day${days === 1 ? "" : "s"} until ${nextPlan.title}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const createPlan = async (event) => {
    event.preventDefault();
    setCreateError("");

    if (!newPlan.title.trim() || !newPlan.date || !newPlan.mapUrl.trim() ||
        !newPlan.image.trim() || !newPlan.missionLine.trim()) {
      setCreateError("Title, date, map, image, and mission line are required.");
      return;
    }

    const selectedDate = new Date(`${newPlan.date}T00:00:00`);
    const todayOnly = new Date();
    todayOnly.setHours(0, 0, 0, 0);

    if (Number.isNaN(selectedDate.getTime()) || selectedDate < todayOnly) {
      setCreateError("Choose today or a future date.");
      return;
    }

    try {
      setCreatingPlan(true);

      const res = await futurePlansApi.create({
        title: newPlan.title.trim(),
        date: selectedDate.toISOString(),
        mapUrl: newPlan.mapUrl.trim(),
        image: newPlan.image.trim(),
        missionLine: newPlan.missionLine.trim(),
        isRecurring: newPlan.isRecurring,
        recurringText: newPlan.isRecurring ? newPlan.recurringText.trim() : "",
      });

      setPlans((prev) =>
        [...prev, res.plan].sort((a, b) => new Date(a.date) - new Date(b.date))
      );

      setNewPlan({
        title: "",
        date: "",
        mapUrl: "",
        image: "",
        missionLine: "",
        isRecurring: false,
        recurringText: "",
      });
      setShowCreateModal(false);
    } catch (error) {
      console.error("Failed to create future plan:", error);
      setCreateError(error.message || "Failed to create future plan.");
    } finally {
      setCreatingPlan(false);
    }
  };

  const updatePlan = async (id, data) => {
    try {
      setSavingId(id);

      const res = await futurePlansApi.update(id, data);

      setPlans((prev) =>
        prev.map((plan) => (plan._id === id ? res.plan : plan))
      );
    } catch (error) {
      console.error("Failed to update future plan:", error);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05020b] text-white">
      <GlobalMusicPlayer8 />

      {/* BACKGROUND */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,#321238_0%,#12071f_42%,#030106_100%)]" />
      <div className="fixed left-[8%] top-[8%] h-[360px] w-[360px] rounded-full bg-pink-500/15 blur-[130px]" />
      <div className="fixed bottom-[8%] right-[8%] h-[420px] w-[420px] rounded-full bg-fuchsia-500/15 blur-[150px]" />
      <div className="fixed left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-[170px]" />

      {/* TINY STARS */}
      <div className="pointer-events-none fixed inset-0 opacity-70">
        {[...Array(35)].map((_, index) => (
          <motion.span
            key={index}
            className="absolute h-1 w-1 rounded-full bg-white"
            style={{
              left: `${(index * 29) % 100}%`,
              top: `${(index * 47) % 100}%`,
            }}
            animate={{
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.7, 1],
            }}
            transition={{
              duration: 2.8 + (index % 4),
              repeat: Infinity,
              delay: index * 0.12,
            }}
          />
        ))}
      </div>

      <section className="relative z-10 mx-auto max-w-6xl px-5 py-6">
        {/* HEADER */}
        <header className="mb-10 flex items-center justify-between">
          <button
            onClick={() => navigate(`/year/${slug}/home`)}
            className="flex items-center gap-2 rounded-full border border-pink-200/15 bg-white/[0.05] px-4 py-2 text-xs uppercase tracking-[0.2em] text-pink-100/80 backdrop-blur-xl transition hover:bg-white/[0.09]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="flex items-center gap-2">
{isAdmin && (
            <button
              type="button"
              onClick={() => {
                setCreateError("");
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-pink-200/15 bg-pink-300/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-pink-100 transition hover:bg-pink-300/20"
            >
              <Plus className="h-4 w-4" />
              Add Orbit
            </button>
)}

            <div className="flex items-center gap-2 rounded-full border border-pink-300/15 bg-white/[0.05] px-4 py-2 text-xs uppercase tracking-[0.24em] text-pink-100/75 backdrop-blur-xl">
              <Heart className="h-3.5 w-3.5 text-pink-200" />
              Future Orbit
            </div>
          </div>
        </header>

        {/* HERO */}
        <div className="mb-14 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-pink-300/20 bg-pink-300/[0.08] px-4 py-2 text-xs uppercase tracking-[0.24em] text-pink-100/85"
            >
              <Sparkles className="h-4 w-4" />
              Love mission roadmap
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-6xl"
            >
              Places we haven’t reached yet, but the universe already knows.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-5 max-w-2xl text-sm leading-7 text-pink-50/65 sm:text-base"
            >
              A soft little space route of future dates, cafés, rooftops,
              markets, and memories waiting to happen. Ridiculously dramatic for
              a plan list, which means it is correct.
            </motion.p>
          </div>

          {/* COUNTDOWN CARD */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="rounded-[2rem] border border-pink-200/15 bg-white/[0.06] p-6 shadow-[0_0_90px_rgba(236,72,153,0.18)] backdrop-blur-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-pink-100/50">
                  Next love orbit
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  {nextPlan ? nextPlan.title : "Orbit Complete"}
                </h2>
              </div>

              <div className="rounded-full border border-pink-200/15 bg-pink-300/10 p-4">
                <Rocket className="h-7 w-7 rotate-45 text-pink-100" />
              </div>
            </div>

            <p className="text-sm text-pink-50/65">{getCountdown()}</p>

            <div className="mt-7">
              <div className="mb-2 flex justify-between text-xs uppercase tracking-[0.2em] text-white/40">
                <span>Memory progress</span>
                <span>{Math.round(spaceshipProgress)}%</span>
              </div>

              <div className="relative h-3 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${spaceshipProgress}%` }}
                  transition={{ duration: 1 }}
                  className="h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-400 to-cyan-300"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="py-24 text-center text-sm uppercase tracking-[0.3em] text-white/40">
            Loading future love coordinates...
          </div>
        ) : (
          <div className="relative mx-auto max-w-5xl">
            {/* LEFT VERTICAL LINE */}
            <div className="absolute left-5 top-0 hidden h-full w-px bg-gradient-to-b from-pink-400/0 via-pink-300/40 to-cyan-300/0 sm:block" />

            {/* MOVING ROCKET */}
            <motion.div
              animate={{ top: `${spaceshipProgress}%` }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
              className="absolute left-5 z-30 hidden -translate-x-1/2 sm:block"
            >
              <div className="rounded-full border border-pink-200/25 bg-pink-300/10 p-3 shadow-[0_0_35px_rgba(244,114,182,0.65)] backdrop-blur-xl">
                <Rocket className="h-6 w-6 rotate-90 text-pink-100" />
              </div>
            </motion.div>

            <div className="space-y-8 pl-0 sm:pl-16">
              {plans.map((plan, index) => {
                const isPast = new Date(plan.date) < today;
                const isNext = nextPlan?._id === plan._id;
                const canInteract = canInteractWithPlan(plan.date);
                const canEdit = isAdmin && canInteract;
                const hasReview = Boolean(plan.review?.trim());
                const isReviewEditing =
                  canEdit && (!hasReview || editingReviewId === plan._id);

                return (
                  <motion.article
                    key={plan._id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.06 }}
                    className={`relative overflow-hidden rounded-[2rem] border bg-white/[0.055] backdrop-blur-2xl ${
                      isNext
                        ? "border-pink-300/35 shadow-[0_0_70px_rgba(236,72,153,0.18)]"
                        : "border-white/10"
                    }`}
                  >
                    {/* NODE DOT */}
                    <div className="absolute -left-[52px] top-10 hidden h-4 w-4 rounded-full border border-pink-200/30 bg-[#12071f] shadow-[0_0_20px_rgba(244,114,182,0.7)] sm:block">
                      <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-300" />
                    </div>

                    <div className="grid gap-0 md:grid-cols-[260px_1fr]">
                      {/* IMAGE */}
                      <div className="relative h-64 md:h-full">
                        <img
                          src={plan.image}
                          alt={plan.title}
                          className="h-full w-full object-cover"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent md:bg-gradient-to-r" />

                        <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/75 backdrop-blur-xl">
                          Mission {index + 1}
                        </div>

                        {isNext && (
                          <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-pink-200/20 bg-pink-300/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-pink-100 backdrop-blur-xl">
                            <Star className="h-3.5 w-3.5" />
                            Next stop
                          </div>
                        )}
                      </div>

                      {/* DETAILS */}
                      <div className="p-6 sm:p-7">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-2 rounded-full border border-pink-200/15 bg-pink-300/10 px-3 py-1 text-xs text-pink-100/85">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {formatDate(plan.date)}
                          </span>

                          {plan.isRecurring && (
                            <span className="rounded-full border border-cyan-200/15 bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100/80">
                              Recurring
                            </span>
                          )}

                          {plan.completed ? (
                            <span className="rounded-full border border-green-200/15 bg-green-300/10 px-3 py-1 text-xs text-green-100/85">
                              Completed
                            </span>
                          ) : !canInteract ? (
                            <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/45">
                              <Lock className="h-3 w-3" />
                              Locked
                            </span>
                          ) : isPast ? (
                            <span className="rounded-full border border-orange-200/15 bg-orange-300/10 px-3 py-1 text-xs text-orange-100/85">
                              Awaiting Review
                            </span>
                          ) : (
                            <span className="rounded-full border border-fuchsia-200/15 bg-fuchsia-300/10 px-3 py-1 text-xs text-fuchsia-100/85">
                              Mission Day
                            </span>
                          )}
                        </div>

                        <h2 className="text-2xl font-semibold text-white">
                          {plan.title}
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-pink-50/65">
                          {plan.missionLine}
                        </p>

                        {plan.recurringText && (
                          <p className="mt-2 text-xs uppercase tracking-[0.18em] text-cyan-100/55">
                            {plan.recurringText}
                          </p>
                        )}

                        <div className="mt-6 flex flex-wrap gap-3">
                          <a
                            href={plan.mapUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-pink-100"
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
                            disabled={savingId === plan._id || !canEdit}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                              !canInteract
                                ? "cursor-not-allowed border-white/5 bg-white/[0.025] text-white/30"
                                : plan.completed
                                ? "border-green-300/20 bg-green-300/10 text-green-100"
                                : "border-pink-200/15 bg-pink-300/10 text-pink-100 hover:bg-pink-300/15"
                            }`}
                          >
                            {canInteract ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <Lock className="h-4 w-4" />
                            )}

                            {!canInteract
                              ? "Locked Until Date"
                              : plan.completed
                              ? "Completed"
                              : "Mark Complete"}
                          </button>
                        </div>

                        <div className="mt-6">
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <label
                              htmlFor={`review-${plan._id}`}
                              className="block text-xs uppercase tracking-[0.2em] text-white/35"
                            >
                              Mission Review
                            </label>

                            {canEdit && hasReview && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingReviewId((currentId) =>
                                    currentId === plan._id ? null : plan._id
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-full border border-pink-200/15 bg-pink-300/10 px-3 py-1.5 text-xs text-pink-100 transition hover:bg-pink-300/15"
                                aria-label={
                                  isReviewEditing
                                    ? "Lock mission review"
                                    : "Edit mission review"
                                }
                              >
                                {isReviewEditing ? (
                                  <Lock className="h-3.5 w-3.5" />
                                ) : (
                                  <Pencil className="h-3.5 w-3.5" />
                                )}
                                {isReviewEditing ? "Lock" : "Edit"}
                              </button>
                            )}
                          </div>

                          <textarea
                            id={`review-${plan._id}`}
                            value={plan.review || ""}
                            disabled={!isReviewEditing}
                            onChange={(e) =>
                              setPlans((prev) =>
                                prev.map((item) =>
                                  item._id === plan._id
                                    ? { ...item, review: e.target.value }
                                    : item
                                )
                              )
                            }
                            onBlur={async () => {
                              if (!isReviewEditing) return;

                              await updatePlan(plan._id, {
                                completed: plan.completed,
                                review: plan.review,
                              });

                              if (plan.review?.trim()) {
                                setEditingReviewId(null);
                              }
                            }}
                            placeholder={
                              canInteract
                                ? "Write what happened here after the mission..."
                                : "Review unlocks on the mission date..."
                            }
                            className={`min-h-[90px] w-full resize-none rounded-2xl border p-4 text-sm outline-none placeholder:text-white/30 ${
                              isReviewEditing
                                ? "border-white/10 bg-black/25 text-white focus:border-pink-300/35"
                                : "cursor-not-allowed border-white/5 bg-black/10 text-white/35"
                            }`}
                          />
                        </div>

                        <MissionMedia
                          plan={plan}
                          canInteract={canEdit}
                          onUploaded={(updatedPlan) =>
                            setPlans((previousPlans) =>
                              previousPlans.map((previousPlan) =>
                                previousPlan._id === updatedPlan._id
                                  ? updatedPlan
                                  : previousPlan
                              )
                            )
                          }
                        />
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        )}

        {isAdmin && showCreateModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !creatingPlan) {
                setShowCreateModal(false);
              }
            }}
          >
            <motion.form
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              onSubmit={createPlan}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-pink-200/15 bg-[#12071f]/95 p-6 shadow-[0_0_100px_rgba(236,72,153,0.25)] backdrop-blur-2xl sm:p-8"
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-pink-100/45">
                    New coordinate
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">
                    Add Future Orbit
                  </h2>
                  <p className="mt-2 text-sm text-pink-50/55">
                    Create the next mission without touching the seed file.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={creatingPlan}
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-full border border-white/10 bg-white/[0.05] p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close add future orbit"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["title", "Mission title", "e.g. Sunset Cafe", "text"],
                  ["date", "Mission date", "", "date"],
                  ["mapUrl", "Google Maps URL", "https://maps.app.goo.gl/...", "url"],
                  ["image", "Image URL / public path", "/future/L.png", "text"],
                ].map(([name, label, placeholder, type]) => (
                  <label key={name} className="block">
                    <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-white/40">
                      {label}
                    </span>
                    <input
                      type={type}
                      required
                      value={newPlan[name]}
                      onChange={(event) =>
                        setNewPlan((prev) => ({
                          ...prev,
                          [name]: event.target.value,
                        }))
                      }
                      placeholder={placeholder}
                      className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-pink-300/35"
                    />
                  </label>
                ))}

                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-white/40">
                    Mission line
                  </span>
                  <textarea
                    required
                    value={newPlan.missionLine}
                    onChange={(event) =>
                      setNewPlan((prev) => ({
                        ...prev,
                        missionLine: event.target.value,
                      }))
                    }
                    placeholder="A short description of what this coordinate means..."
                    className="min-h-[90px] w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-pink-300/35"
                  />
                </label>

                <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={newPlan.isRecurring}
                    onChange={(event) =>
                      setNewPlan((prev) => ({
                        ...prev,
                        isRecurring: event.target.checked,
                        recurringText: event.target.checked
                          ? prev.recurringText
                          : "",
                      }))
                    }
                    className="h-4 w-4 accent-pink-400"
                  />
                  <span className="text-sm text-pink-50/75">
                    This is a recurring orbit
                  </span>
                </label>

                {newPlan.isRecurring && (
                  <label className="block sm:col-span-2">
                    <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-white/40">
                      Recurring text
                    </span>
                    <input
                      type="text"
                      value={newPlan.recurringText}
                      onChange={(event) =>
                        setNewPlan((prev) => ({
                          ...prev,
                          recurringText: event.target.value,
                        }))
                      }
                      placeholder="Every 2nd Wednesday of each month"
                      className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-pink-300/35"
                    />
                  </label>
                )}
              </div>

              {createError && (
                <p className="mt-4 rounded-2xl border border-red-300/15 bg-red-300/10 px-4 py-3 text-sm text-red-100">
                  {createError}
                </p>
              )}

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  disabled={creatingPlan}
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-full border border-white/10 bg-white/[0.05] px-5 py-2.5 text-sm text-white/70 transition hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingPlan}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {creatingPlan ? "Adding..." : "Add Orbit"}
                </button>
              </div>
            </motion.form>
          </div>
        )}

      </section>
    </main>
  );
}
