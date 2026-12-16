"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart2,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  CHALLENGE_DAYS,
  CHALLENGE_HUB_CONFIG,
  PROJECT_31_CONFIG,
} from "@/lib/challenge/config";
import {
  type ChallengeState,
  getChallengeUser,
  getOrganizerPreviewMode,
  loadChallengeState,
  setOrganizerPreviewMode,
  subscribeToChallengeUpdates,
} from "@/lib/challenge/store";
import {
  formatLocalUnlockTime,
  formatUnlockCountdown,
  getNextLockedCheckpoint,
  getUnlockedCount,
  getUserTimeZoneLabel,
  isCheckpointUnlocked,
} from "@/lib/challenge/schedule";
import { ChallengeTopBar } from "@/components/challenge/ChallengeTopBar";
import {
  ParticipantAvatar,
  Project31CoverArt,
} from "@/components/challenge/ChallengeCoverArt";
import { PortalNewsletterCta } from "@/components/challenge/PortalNewsletterCta";

export function ChallengeHubView() {
  const router = useRouter();
  const [state, setState] = useState<ChallengeState | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [tzLabel, setTzLabel] = useState("Local Time");
  const [organizerPreview, setOrganizerPreview] = useState(false);
  const [progressModalOpen, setProgressModalOpen] = useState(false);

  useEffect(() => {
    setTzLabel(getUserTimeZoneLabel());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      const user = await getChallengeUser();
      if (!mounted) return;
      if (!user) {
        router.replace("/challenge/auth");
        return;
      }
      setOrganizerPreview(getOrganizerPreviewMode(user));
      const loaded = await loadChallengeState(user);
      if (mounted) setState(loaded);
    }
    init();
    const unsubscribe = subscribeToChallengeUpdates(() => {
      void (async () => {
        const user = await getChallengeUser();
        if (!mounted || !user) return;
        const loaded = await loadChallengeState(user);
        if (mounted) setState(loaded);
      })();
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [router]);

  async function refreshState() {
    const user = await getChallengeUser();
    if (!user) return;
    const loaded = await loadChallengeState(user);
    setState(loaded);
  }

  function handleToggleOrganizerPreview() {
    if (!state?.user) return;
    const next = !organizerPreview;
    setOrganizerPreview(next);
    setOrganizerPreviewMode(state.user, next);
  }

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="h-5 w-5 animate-spin text-[#6B7280]" />
      </div>
    );
  }

  const fullName = state.user?.name || "Builder";
  const firstName = fullName.trim().split(/\s+/)[0] || "Builder";
  const completedCount = Object.keys(state.submissionsByDay).length;
  const progressPct = Math.round((completedCount / PROJECT_31_CONFIG.totalDays) * 100);
  const unlockedCount = getUnlockedCount(now, organizerPreview);
  const nextLocked = getNextLockedCheckpoint(now);
  const nextCountdown = nextLocked ? formatUnlockCountdown(nextLocked.msLeft) : null;
  const myParticipant = state.participants.find((p) => p.isCurrentUser);
  const myRank = myParticipant?.rank || 1;
  const totalParticipants = state.participants.length;
  const recentLoggedDays = Object.values(state.submissionsByDay).sort(
    (a, b) => b.day - a.day
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <ChallengeTopBar
        user={state.user}
        inbox={state.inbox}
        onInboxRead={refreshState}
        onProfileUpdated={refreshState}
        onOpenMyProgress={() => setProgressModalOpen(true)}
        showMyProgressPill
        organizerPreview={organizerPreview}
        onToggleOrganizerPreview={handleToggleOrganizerPreview}
      />

      <main className="flex min-h-[calc(100vh-3.5rem)] w-full max-w-full flex-col justify-center px-5 py-8 sm:px-8 lg:px-10">
        {/* Personalized Hub Banner + Identity Header */}
        <section className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          {/* Dark Personalized Hero Banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#122C34] via-[#173D47] to-[#0B1922] px-6 py-10 text-center sm:px-10 sm:py-12">
            {CHALLENGE_HUB_CONFIG.bannerUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={CHALLENGE_HUB_CONFIG.bannerUrl}
                alt={CHALLENGE_HUB_CONFIG.name}
                className="absolute inset-0 h-full w-full object-cover opacity-40"
              />
            ) : null}

            <div className="relative z-10 mx-auto max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-white/85 uppercase backdrop-blur-xs">
                <Sparkles className="h-3 w-3 text-emerald-300" />
                Inaction is slow death · {PROJECT_31_CONFIG.dateRange}
              </span>

              <h1 className="mt-4 text-[26px] font-bold tracking-tight text-white sm:text-[34px]">
                Welcome, <span className="text-emerald-300">{fullName}</span>
              </h1>

              <p className="mt-2 text-[14px] text-white/80 sm:text-[15px]">
                {completedCount === 0
                  ? `Your 31-day SaaS sprint begins Jan 1. Commit 2 focused hours daily and ship in public.`
                  : `You have logged ${completedCount} of ${PROJECT_31_CONFIG.totalDays} checkpoints (${progressPct}%) and currently rank #${myRank} out of ${totalParticipants}.`}
              </p>

              {/* Interactive Personal Stats Strip */}
              <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setProgressModalOpen(true)}
                  className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-xs transition hover:bg-white/15"
                >
                  <p className="text-[11px] font-medium text-white/65 uppercase">
                    Days Shipped
                  </p>
                  <p className="mt-1 text-[20px] font-bold text-white tabular-nums">
                    {completedCount}{" "}
                    <span className="text-[13px] font-normal text-white/60">
                      / {PROJECT_31_CONFIG.totalDays}
                    </span>
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setProgressModalOpen(true)}
                  className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-xs transition hover:bg-white/15"
                >
                  <p className="text-[11px] font-medium text-white/65 uppercase">
                    Completion
                  </p>
                  <p className="mt-1 text-[20px] font-bold text-emerald-300 tabular-nums">
                    {progressPct}%
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setProgressModalOpen(true)}
                  className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-xs transition hover:bg-white/15"
                >
                  <p className="text-[11px] font-medium text-white/65 uppercase">
                    Challenge Rank
                  </p>
                  <p className="mt-1 text-[20px] font-bold text-white tabular-nums">
                    #{myRank}{" "}
                    <span className="text-[13px] font-normal text-white/60">
                      of {totalParticipants}
                    </span>
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setProgressModalOpen(true)}
                  className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-xs transition hover:bg-white/15"
                >
                  <p className="text-[11px] font-medium text-white/65 uppercase">
                    Unlocked
                  </p>
                  <p className="mt-1 text-[20px] font-bold text-white tabular-nums">
                    {unlockedCount}{" "}
                    <span className="text-[13px] font-normal text-white/60">
                      / {PROJECT_31_CONFIG.totalDays}
                    </span>
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Separated Clean Identity Row */}
          <div className="flex flex-col justify-between gap-5 border-t border-[#EAEAEA] bg-white px-6 py-5 sm:flex-row sm:items-center sm:px-8 sm:py-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#0D1624] p-2 shadow-2xs sm:h-16 sm:w-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={CHALLENGE_HUB_CONFIG.logoUrl}
                  alt={CHALLENGE_HUB_CONFIG.name}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-[20px] font-bold tracking-tight text-[#111111] sm:text-[22px]">
                    {CHALLENGE_HUB_CONFIG.name}
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700">
                    {CHALLENGE_HUB_CONFIG.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-[13.5px] text-[#6B7280]">
                  <span className="font-medium text-[#111111]">{firstName}</span>&apos;s workspace ·{" "}
                  {completedCount} of {PROJECT_31_CONFIG.totalDays} daily logs saved
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setProgressModalOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-5 py-3 text-[13.5px] font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-[#F9FAFB] sm:flex-initial"
              >
                <BarChart2 className="h-4 w-4 text-[#16A34A]" />
                My Progress
              </button>

              <Link
                href={`/challenge/portal/${PROJECT_31_CONFIG.slug}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-[13.5px] font-semibold text-white shadow-xs transition hover:bg-[#262626] sm:flex-initial"
              >
                Go to Project 31
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Focused Two-Column Portal Overview */}
        <section className="mt-7 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.45fr_1fr]">
          {/* Personalized Project 31 Card with 31-Day Visual Tracker */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Link
                href={`/challenge/portal/${PROJECT_31_CONFIG.slug}`}
                className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#111111] sm:h-[138px] sm:w-[220px]"
              >
                <Project31CoverArt compact />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Active Member · Rank #{myRank}
                  </span>
                  <span className="text-[12.5px] font-medium text-[#6B7280]">
                    {unlockedCount}/31 unlocked
                  </span>
                </div>

                <h3 className="mt-1.5 text-[19px] font-bold tracking-tight text-[#111111]">
                  {PROJECT_31_CONFIG.title}: {firstName}&apos;s 31-Day Sprint
                </h3>

                <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-[#6B7280]">
                  <Calendar className="h-3.5 w-3.5 text-[#9CA3AF]" />
                  {PROJECT_31_CONFIG.dateRange}
                </p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium">
                    <span className="text-[#4B5563]">Your completion bar</span>
                    <span className="font-semibold text-[#111111]">
                      {completedCount} / {PROJECT_31_CONFIG.totalDays} ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                    <div
                      className="h-full rounded-full bg-[#16A34A] transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Compact 31-Day Checkpoint Dots Strip */}
            <div className="mt-5 rounded-xl border border-[#F3F4F6] bg-[#FAFAFA] p-3.5">
              <div className="mb-2 flex items-center justify-between text-[11.5px] font-medium text-[#6B7280]">
                <span>31-Day Checkpoint Map</span>
                <button
                  type="button"
                  onClick={() => setProgressModalOpen(true)}
                  className="font-semibold text-[#111111] hover:underline"
                >
                  Inspect all days →
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CHALLENGE_DAYS.map((d) => {
                  const done = Boolean(state.submissionsByDay[d.day]);
                  const unlocked = isCheckpointUnlocked(d.day, now, organizerPreview);
                  return (
                    <span
                      key={d.day}
                      title={`Day ${d.day}: ${
                        done ? "Completed" : unlocked ? "Unlocked" : "Locked"
                      }`}
                      className={`flex h-6 w-6 items-center justify-center rounded-md text-[10.5px] font-semibold tabular-nums ${
                        done
                          ? "bg-[#16A34A] text-white"
                          : unlocked
                            ? "border border-[#111111] bg-white text-[#111111]"
                            : "border border-[#E5E7EB] bg-white text-[#9CA3AF]"
                      }`}
                    >
                      {d.day}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F4F6] pt-4">
              <div className="inline-flex items-center gap-2 text-[13px] text-[#4B5563]">
                <Users className="h-4 w-4 text-[#6B7280]" />
                <span>
                  <strong className="font-semibold text-[#111111]">
                    {state.participants.length}
                  </strong>{" "}
                  verified builders in this challenge
                </span>
              </div>

              <Link
                href={`/challenge/portal/${PROJECT_31_CONFIG.slug}`}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#111111] transition hover:underline"
              >
                Go to Project 31
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Unlock Schedule & Countdown Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#111111]" />
                <h3 className="text-[16px] font-bold text-[#111111]">
                  Unlock Schedule ({tzLabel})
                </h3>
              </div>

              <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#4B5563]">
                Every daily checkpoint unlocks automatically on your local clock.
              </p>

              <ul className="mt-4 space-y-2 text-[13px] text-[#374151]">
                <li className="flex items-center justify-between rounded-xl bg-[#FAFAFA] px-3.5 py-2.5">
                  <span className="font-medium text-[#6B7280]">Day 1 Opens</span>
                  <span className="font-semibold text-[#111111]">01 Jan 2027 · 12:00 PM</span>
                </li>
                <li className="flex items-center justify-between rounded-xl bg-[#FAFAFA] px-3.5 py-2.5">
                  <span className="font-medium text-[#6B7280]">Days 2–31 Open</span>
                  <span className="font-semibold text-[#111111]">Daily · 06:30 PM</span>
                </li>
              </ul>
            </div>

            <div className="mt-5 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3.5">
              {nextLocked && nextCountdown ? (
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="font-medium text-[#6B7280]">
                    Next unlock: <strong className="text-[#111111]">Day {nextLocked.day}</strong>
                  </span>
                  <span className="font-semibold tabular-nums text-[#111111]">
                    {nextCountdown.compact}
                  </span>
                </div>
              ) : (
                <p className="text-[13px] font-semibold text-emerald-700">
                  All 31 checkpoints are unlocked!
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      <PortalNewsletterCta user={state.user} />

      {/* Interactive "My Progress" Modal */}
      {progressModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setProgressModalOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-[660px] flex-col overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#F1F1F1] px-6 py-4">
              <div className="flex items-center gap-3">
                <ParticipantAvatar
                  name={fullName}
                  color={state.user?.avatarColor || "#111111"}
                  size="md"
                />
                <div>
                  <h2 className="text-[17px] font-bold text-[#111111]">
                    {firstName}&apos;s Progress
                  </h2>
                  <p className="text-[12.5px] text-[#6B7280]">{state.user?.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProgressModalOpen(false)}
                aria-label="Close progress view"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {/* 4 Stat Tiles */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
                  <p className="text-[11px] font-medium text-[#6B7280] uppercase">Completed</p>
                  <p className="mt-1 text-[20px] font-bold text-[#111111] tabular-nums">
                    {completedCount}/31
                  </p>
                </div>
                <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
                  <p className="text-[11px] font-medium text-[#6B7280] uppercase">Progress</p>
                  <p className="mt-1 text-[20px] font-bold text-[#16A34A] tabular-nums">
                    {progressPct}%
                  </p>
                </div>
                <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
                  <p className="text-[11px] font-medium text-[#6B7280] uppercase">
                    Leaderboard
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[20px] font-bold text-[#111111] tabular-nums">
                    <Trophy className="h-4 w-4 text-[#D97706]" />#{myRank}
                  </p>
                </div>
                <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
                  <p className="text-[11px] font-medium text-[#6B7280] uppercase">Unlocked</p>
                  <p className="mt-1 text-[20px] font-bold text-[#111111] tabular-nums">
                    {unlockedCount}/31
                  </p>
                </div>
              </div>

              {/* Interactive 31-Day Grid */}
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[14px] font-bold text-[#111111]">
                    All 31 Daily Checkpoints
                  </h3>
                  <div className="flex items-center gap-3 text-[11.5px] text-[#6B7280]">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" /> Done
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-xs border border-[#111111] bg-white" />{" "}
                      Open
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-xs border border-[#E5E7EB] bg-[#F3F4F6]" />{" "}
                      Locked
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                  {CHALLENGE_DAYS.map((dayItem) => {
                    const done = Boolean(state.submissionsByDay[dayItem.day]);
                    const unlocked = isCheckpointUnlocked(
                      dayItem.day,
                      now,
                      organizerPreview
                    );

                    if (!unlocked && !done) {
                      return (
                        <div
                          key={dayItem.day}
                          title={`Day ${dayItem.day} unlocks ${formatLocalUnlockTime(
                            dayItem.day
                          )} (${tzLabel})`}
                          className="flex h-12 cursor-not-allowed flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F9FAFB] text-[#9CA3AF]"
                        >
                          <span className="text-[11.5px] font-semibold tabular-nums">
                            D{dayItem.day}
                          </span>
                          <Lock className="mt-0.5 h-3 w-3" />
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={dayItem.day}
                        href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${dayItem.day}`}
                        onClick={() => setProgressModalOpen(false)}
                        className={`flex h-12 flex-col items-center justify-center rounded-xl border transition ${
                          done
                            ? "border-[#16A34A] bg-[#16A34A] text-white hover:bg-[#15803D]"
                            : "border-[#111111] bg-white text-[#111111] hover:bg-[#F3F4F6]"
                        }`}
                      >
                        <span className="text-[12px] font-bold tabular-nums">
                          D{dayItem.day}
                        </span>
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-3 w-3" />
                        ) : (
                          <span className="text-[9.5px] font-semibold uppercase">Open</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Recent Logged Checkpoints */}
              <div>
                <h3 className="text-[14px] font-bold text-[#111111]">
                  Your Recent Check-ins
                </h3>
                {recentLoggedDays.length === 0 ? (
                  <div className="mt-2.5 rounded-xl border border-dashed border-[#E5E7EB] bg-[#FAFAFA] p-4 text-[13px] text-[#6B7280]">
                    No checkpoints logged yet. Day 1 opens{" "}
                    <strong className="text-[#111111]">01 Jan 2027 at 12:00 PM</strong> ({tzLabel}).
                  </div>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {recentLoggedDays.slice(0, 5).map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${sub.day}`}
                        onClick={() => setProgressModalOpen(false)}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 transition hover:border-[#111111]"
                      >
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-[#16A34A] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                            Day {sub.day}
                          </span>
                          <p className="mt-1.5 line-clamp-2 text-[13px] text-[#374151]">
                            {sub.content}
                          </p>
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#6B7280]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#F1F1F1] bg-[#FAFAFA] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setProgressModalOpen(false)}
                className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-[13px] font-semibold text-[#111111] transition hover:bg-[#F3F4F6]"
              >
                Close
              </button>

              <Link
                href={`/challenge/portal/${PROJECT_31_CONFIG.slug}`}
                onClick={() => setProgressModalOpen(false)}
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#262626]"
              >
                Open Project 31
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
