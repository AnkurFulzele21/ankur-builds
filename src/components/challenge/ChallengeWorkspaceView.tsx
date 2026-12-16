"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BarChart2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  Info,
  ListChecks,
  Loader2,
  Lock,
  MessageSquare,
  Pin,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { CHALLENGE_DAYS, PROJECT_31_CONFIG } from "@/lib/challenge/config";
import {
  type ChallengeState,
  askOrganizerQuestion,
  commentOnFeedPost,
  createFeedPost,
  deleteFeedComment,
  deleteFeedPost,
  deleteSubmission,
  getChallengeUser,
  getOrganizerPreviewMode,
  isChallengeOrganizer,
  loadChallengeState,
  resetMySubmissions,
  setOrganizerPreviewMode,
  subscribeToChallengeUpdates,
  toggleFeedReaction,
  voteOnPoll,
} from "@/lib/challenge/store";
import {
  formatLocalUnlockTime,
  formatUnlockCountdown,
  getFirstMissingPreviousDay,
  getNextLockedCheckpoint,
  getUnlockedCount,
  getUserTimeZoneLabel,
  isCheckpointLate,
  isCheckpointUnlocked,
} from "@/lib/challenge/schedule";
import { ChallengeTopBar } from "@/components/challenge/ChallengeTopBar";
import {
  CheckpointStatusBox,
  ParticipantAvatar,
  Project31CoverArt,
} from "@/components/challenge/ChallengeCoverArt";
import { ChallengeLightboxModal } from "@/components/challenge/ChallengeLightboxModal";

type WorkspaceTab = "progress" | "feed" | "participants" | "about";
type CheckpointFilter = "all" | "unlocked" | "completed" | "locked";

function formatShortDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function ChallengeWorkspaceView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = useState<ChallengeState | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("progress");
  const [checkpointFilter, setCheckpointFilter] = useState<CheckpointFilter>("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [feedDayFilter, setFeedDayFilter] = useState<number | "all" | "general">("all");
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postDay, setPostDay] = useState<string>("");
  const [postLinkUrl, setPostLinkUrl] = useState("");
  const [postPinned, setPostPinned] = useState(false);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [postError, setPostError] = useState("");
  const [feedError, setFeedError] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentSendingId, setCommentSendingId] = useState<string | null>(null);
  const [participantQuery, setParticipantQuery] = useState("");
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [questionSending, setQuestionSending] = useState(false);
  const [questionFeedback, setQuestionFeedback] = useState("");
  const [now, setNow] = useState(() => new Date());
  const [tzLabel, setTzLabel] = useState("Local Time");
  const [organizerPreview, setOrganizerPreview] = useState(false);
  const [untickingDay, setUntickingDay] = useState<number | null>(null);
  const [resettingAll, setResettingAll] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    setTzLabel(getUserTimeZoneLabel());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "feed" || t === "participants" || t === "about" || t === "progress") {
      setActiveTab(t);
    }
  }, [searchParams]);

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

  async function handleUntickDay(e: React.MouseEvent, day: number) {
    e.preventDefault();
    e.stopPropagation();
    if (!state?.user) return;
    setUntickingDay(day);
    setActionError("");
    const res = await deleteSubmission({ day });
    if (res.error) {
      setActionError(res.error);
      setUntickingDay(null);
      return;
    }
    if (res.state) {
      setState(res.state);
    } else {
      await refreshState();
    }
    setUntickingDay(null);
  }

  async function handleResetAllMySubmissions() {
    if (!state?.user || completedCount === 0) return;
    if (
      !window.confirm(
        `Reset all ${completedCount} completed checkpoint${completedCount === 1 ? "" : "s"} back to 0?`
      )
    ) {
      return;
    }
    setResettingAll(true);
    setActionError("");
    const res = await resetMySubmissions();
    if (res.error) {
      setActionError(res.error);
      setResettingAll(false);
      return;
    }
    if (res.state) {
      setState(res.state);
    } else {
      await refreshState();
    }
    setResettingAll(false);
  }

  const totalDays = PROJECT_31_CONFIG.totalDays;
  const completedCount = state ? Object.keys(state.submissionsByDay).length : 0;
  const unlockedCount = getUnlockedCount(now, organizerPreview);
  const lockedCount = totalDays - unlockedCount;
  const nextLocked = getNextLockedCheckpoint(now);
  const nextCountdown = nextLocked ? formatUnlockCountdown(nextLocked.msLeft) : null;

  const filteredCheckpoints = useMemo(() => {
    return CHALLENGE_DAYS.filter((item) => {
      const isUnlocked = isCheckpointUnlocked(item.day, now, organizerPreview);
      const isDone = Boolean(state?.submissionsByDay[item.day]);
      if (checkpointFilter === "unlocked") return isUnlocked;
      if (checkpointFilter === "completed") return isDone;
      if (checkpointFilter === "locked") return !isUnlocked;
      return true;
    });
  }, [checkpointFilter, now, organizerPreview, state]);

  const filteredFeed = useMemo(() => {
    if (!state) return [];
    if (feedDayFilter === "all") return state.feed;
    if (feedDayFilter === "general") {
      return state.feed.filter((item) => item.day === null);
    }
    return state.feed.filter((item) => item.day === feedDayFilter);
  }, [state, feedDayFilter]);

  const filteredParticipants = useMemo(() => {
    if (!state) return [];
    const q = participantQuery.trim().toLowerCase();
    if (!q) return state.participants;
    return state.participants.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        Boolean(p.email && p.email.toLowerCase().includes(q))
    );
  }, [state, participantQuery]);

  async function handleCelebrate(submissionId: string, celebratedByMe: boolean) {
    if (!state?.user) return;
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        feed: prev.feed.map((item) =>
          item.id === submissionId
            ? {
                ...item,
                celebratedByMe: !celebratedByMe,
                celebrateCount: Math.max(0, item.celebrateCount + (celebratedByMe ? -1 : 1)),
              }
            : item
        ),
      };
    });
    await toggleFeedReaction({
      user: state.user,
      submissionId,
      currentlyCelebrated: celebratedByMe,
    });
  }

  async function handlePublishFeedPost(e: React.FormEvent) {
    e.preventDefault();
    if (!postContent.trim()) return;
    setPostSubmitting(true);
    setPostError("");
    try {
      const res = await createFeedPost({
        title: postTitle,
        content: postContent,
        day: postDay ? Number(postDay) : null,
        linkUrl: postLinkUrl,
        pinned: postPinned,
      });
      if (!res.ok) {
        setPostError(res.error || "Unable to publish post.");
        return;
      }
      setPostTitle("");
      setPostContent("");
      setPostDay("");
      setPostLinkUrl("");
      setPostPinned(false);
      await refreshState();
    } finally {
      setPostSubmitting(false);
    }
  }

  async function handleDeleteFeedPost(postId: string) {
    setFeedError("");
    const res = await deleteFeedPost(postId);
    if (!res.ok) {
      setFeedError(res.error || "Unable to delete announcement.");
      return;
    }
    await refreshState();
  }

  async function handleAddComment(e: React.FormEvent, postId: string) {
    e.preventDefault();
    const draft = (commentDrafts[postId] || "").trim();
    if (!draft) return;
    setCommentSendingId(postId);
    setFeedError("");
    try {
      const res = await commentOnFeedPost({ postId, content: draft });
      if (!res.ok) {
        setFeedError(res.error || "Unable to post comment.");
        return;
      }
      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
      await refreshState();
    } finally {
      setCommentSendingId(null);
    }
  }

  async function handleDeleteComment(commentId: string) {
    setFeedError("");
    const res = await deleteFeedComment(commentId);
    if (!res.ok) {
      setFeedError(res.error || "Unable to delete comment.");
      return;
    }
    await refreshState();
  }

  async function handleVotePoll(postId: string, optionId: string) {
    setFeedError("");
    const res = await voteOnPoll({ postId, optionId });
    if (!res.ok) {
      setFeedError(res.error || "Unable to submit poll vote.");
      return;
    }
    await refreshState();
  }

  async function handleAskQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!questionText.trim()) return;
    setQuestionSending(true);
    setQuestionFeedback("");
    const res = await askOrganizerQuestion({
      user: state?.user || null,
      question: questionText,
    });
    setQuestionSending(false);
    if (res.ok) {
      setQuestionText("");
      setQuestionFeedback("Question sent to Ankur!");
      await refreshState();
      setTimeout(() => setQuestionFeedback(""), 4000);
    } else {
      setQuestionFeedback(res.error || "Unable to send question.");
    }
  }

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 className="h-5 w-5 animate-spin text-[#6B7280]" />
      </div>
    );
  }

  const participantCount = state.participants.length;

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <ChallengeTopBar
        user={state.user}
        inbox={state.inbox}
        onInboxRead={refreshState}
        onProfileUpdated={refreshState}
        showMyProgressPill={false}
        organizerPreview={organizerPreview}
        onToggleOrganizerPreview={handleToggleOrganizerPreview}
      />

      {/* Full-Width Dark Hero Header */}
      <section className="bg-[#111111] text-white">
        <div className="mx-auto max-w-[1360px] px-5 pt-10 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-8 pb-8 lg:grid-cols-[1fr_460px]">
            {/* Left Stats Column */}
            <div>
              <h1 className="text-[30px] font-bold tracking-[-0.02em] text-white sm:text-[36px]">
                {PROJECT_31_CONFIG.title}
              </h1>

              <div className="mt-7 flex flex-wrap items-start gap-10">
                <div>
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-[30px] font-bold leading-none text-white">
                      {completedCount}
                    </span>
                    <span className="text-[14px] font-medium text-white/45">/{totalDays}</span>
                  </div>
                  <div className="mt-2 h-[3px] w-16 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-[#22C55E] transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((completedCount / totalDays) * 100))}%`,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[12.5px] font-medium text-white/60">Completed</p>
                </div>

                <div>
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-[30px] font-bold leading-none text-white">
                      {unlockedCount}
                    </span>
                    <span className="text-[14px] font-medium text-white/45">/{totalDays}</span>
                  </div>
                  <div className="mt-2 h-[3px] w-16 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-white/65 transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((unlockedCount / totalDays) * 100))}%`,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[12.5px] font-medium text-white/60">
                    Checkpoints Open
                  </p>
                </div>

                {nextLocked && nextCountdown && !organizerPreview && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-white/45">
                      Next Unlock · Day {nextLocked.day}
                    </p>
                    <p className="mt-0.5 text-[15px] font-semibold tabular-nums text-white">
                      {nextCountdown.compact}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Clickable Media Card (1/2 VSL Video -> 2/2 Poster Image) */}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open Project 31 intro video and media"
              className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#1B1B1E] text-left shadow-xl focus:outline-none"
            >
              {PROJECT_31_CONFIG.heroVideoUrl ? (
                <video
                  src={`${PROJECT_31_CONFIG.heroVideoUrl}#t=0.5`}
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              ) : PROJECT_31_CONFIG.heroVideoPosterUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={PROJECT_31_CONFIG.heroVideoPosterUrl}
                  alt="Project 31 Kickoff Preview"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <Project31CoverArt compact />
              )}

              <div className="absolute inset-0 bg-black/25 transition group-hover:bg-black/15" />

              <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs ring-1 ring-white/25 transition group-hover:scale-105 group-hover:bg-black/75">
                <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
              </span>

              <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-semibold text-white/90">
                Watch VSL
              </span>

              <span className="absolute bottom-3 right-3 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white/90">
                1/2
              </span>
            </button>
          </div>

          {/* Flush 4-Tab Bar */}
          <nav className="flex items-center gap-7 overflow-x-auto border-t border-white/10 pt-1 text-[13.5px] font-medium">
            <button
              type="button"
              onClick={() => setActiveTab("progress")}
              className={`relative flex shrink-0 items-center gap-2 py-3.5 transition ${
                activeTab === "progress" ? "text-white" : "text-white/55 hover:text-white/85"
              }`}
            >
              <BarChart2 className="h-4 w-4" />
              <span>My Progress</span>
              {activeTab === "progress" && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("feed")}
              className={`relative flex shrink-0 items-center gap-2 py-3.5 transition ${
                activeTab === "feed" ? "text-white" : "text-white/55 hover:text-white/85"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Feed</span>
              {activeTab === "feed" && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("participants")}
              className={`relative flex shrink-0 items-center gap-2 py-3.5 transition ${
                activeTab === "participants" ? "text-white" : "text-white/55 hover:text-white/85"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Participants</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white/90">
                {participantCount.toLocaleString()}
              </span>
              {activeTab === "participants" && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("about")}
              className={`relative flex shrink-0 items-center gap-2 py-3.5 transition ${
                activeTab === "about" ? "text-white" : "text-white/55 hover:text-white/85"
              }`}
            >
              <Info className="h-4 w-4" />
              <span>About</span>
              {activeTab === "about" && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white" />
              )}
            </button>
          </nav>
        </div>
      </section>

      {/* Full-Width Tab Content */}
      <main className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8 lg:px-10">
        {activeTab === "progress" && (
          <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_360px]">
            {/* Left Primary Column: Status Banner + Checkpoints List */}
            <div className="min-w-0">
              {/* Schedule Status Card */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAEAEA] bg-white px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[16px] font-semibold text-[#111111]">
                    {organizerPreview
                      ? "Organizer Preview Active — All 31 checkpoints temporarily unlocked"
                      : unlockedCount === 0 && nextLocked && nextCountdown
                        ? `Starts Jan 1, 2027 · Day 1 opens in ${nextCountdown.compact}`
                        : completedCount === totalDays
                          ? "All 31 checkpoints completed — You finished Project 31!"
                          : `${unlockedCount} of ${totalDays} checkpoints unlocked · ${completedCount} completed`}
                  </p>
                  <p className="mt-1 text-[13px] text-[#6B7280]">
                    Checkpoints unlock strictly on your local clock ({tzLabel}): Day 1 at 12:00 PM,
                    Days 2–31 at 6:30 PM.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {isChallengeOrganizer(state.user) && completedCount > 0 && (
                    <button
                      type="button"
                      disabled={resettingAll}
                      onClick={handleResetAllMySubmissions}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-[12.5px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                    >
                      {resettingAll ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3.5 w-3.5" />
                      )}
                      <span>Reset my progress to 0</span>
                    </button>
                  )}

                  {nextLocked && !organizerPreview && (
                    <div className="shrink-0 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-2 text-left sm:text-right">
                      <p className="text-[11px] font-medium text-[#6B7280]">
                        Next: Day {nextLocked.day}
                      </p>
                      <p className="text-[13px] font-semibold text-[#111111]">
                        {formatLocalUnlockTime(nextLocked.day)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {actionError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                  {actionError}
                </div>
              )}

              {/* Checkpoints Header + Filter Pills */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[18px] font-bold text-[#111111]">Checkpoints</h2>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: `All (${totalDays})` },
                      { id: "unlocked", label: `Unlocked (${unlockedCount})` },
                      { id: "completed", label: `Completed (${completedCount})` },
                      { id: "locked", label: `Locked (${lockedCount})` },
                    ] as const
                  ).map((tab) => {
                    const active = checkpointFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCheckpointFilter(tab.id)}
                        className={`rounded-full px-3.5 py-1 text-[12px] font-semibold transition ${
                          active
                            ? "bg-[#111111] text-white"
                            : "border border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F9FAFB]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 31 Checkpoint Rows */}
              <div className="mt-4 divide-y divide-[#F3F4F6] rounded-2xl border border-[#EAEAEA] bg-white">
                {filteredCheckpoints.length === 0 ? (
                  <div className="px-6 py-12 text-center text-[13.5px] text-[#6B7280]">
                    No checkpoints match this filter right now.
                  </div>
                ) : (
                  filteredCheckpoints.map((dayItem) => {
                    const sub = state.submissionsByDay[dayItem.day];
                    const isDone = Boolean(sub);
                    const isUnlocked = isCheckpointUnlocked(dayItem.day, now, organizerPreview);
                    const missingPrevDay = !isDone
                      ? getFirstMissingPreviousDay(dayItem.day, state.submissionsByDay)
                      : null;
                    const isPastWindow =
                      !isDone && isUnlocked && isCheckpointLate(dayItem.day, now);

                    if (!isUnlocked && !isDone) {
                      return (
                        <div
                          key={dayItem.day}
                          aria-disabled="true"
                          className="flex cursor-not-allowed items-center justify-between gap-3 px-4 py-3.5 opacity-70"
                        >
                          <div className="flex items-center gap-3.5">
                            <CheckpointStatusBox completed={false} locked size="md" />
                            <div>
                              <p className="text-[15px] font-semibold text-[#374151]">
                                {dayItem.title}
                              </p>
                              <p className="text-[12.5px] font-normal text-[#737373]">
                                Opens {dayItem.dateLabel} ({tzLabel})
                              </p>
                            </div>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-1.5 text-[12px] font-semibold text-[#6B7280]">
                            <Lock className="h-3 w-3" />
                            Locked
                          </span>
                        </div>
                      );
                    }

                    if (!isDone && missingPrevDay !== null) {
                      return (
                        <div
                          key={dayItem.day}
                          className="flex items-center justify-between gap-3 px-4 py-3.5 opacity-85"
                        >
                          <div className="flex items-center gap-3.5">
                            <CheckpointStatusBox completed={false} locked size="md" />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[15px] font-semibold text-[#374151]">
                                  {dayItem.title}
                                </p>
                                {isPastWindow && (
                                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700">
                                    Late window
                                  </span>
                                )}
                              </div>
                              <p className="text-[12.5px] font-normal text-[#737373]">
                                Complete Day {missingPrevDay} first to unlock submission
                              </p>
                            </div>
                          </div>

                          <Link
                            href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${missingPrevDay}`}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-1.5 text-[12px] font-semibold text-[#111111] transition hover:bg-[#F3F4F6]"
                          >
                            Finish Day {missingPrevDay} →
                          </Link>
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={dayItem.day}
                        href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${dayItem.day}`}
                        className="group flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-[#F7F7F8]"
                      >
                        <div className="flex items-center gap-3.5">
                          <CheckpointStatusBox
                            completed={isDone}
                            isLate={sub?.isLate}
                            size="md"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-semibold text-[#111111]">
                                {dayItem.title}
                              </p>
                              {isDone && sub?.isLate && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700">
                                  Late
                                </span>
                              )}
                              {!isDone && isPastWindow && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700">
                                  Late
                                </span>
                              )}
                            </div>
                            <p className="text-[12.5px] font-normal text-[#737373]">
                              {dayItem.dateLabel}
                              {!isDone && !isPastWindow && dayItem.day < totalDays
                                ? ` · On-time until Day ${dayItem.day + 1} opens`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {isDone && (
                            <button
                              type="button"
                              disabled={untickingDay === dayItem.day}
                              onClick={(e) => handleUntickDay(e, dayItem.day)}
                              aria-label={`Untick Day ${dayItem.day}`}
                              className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[12px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                            >
                              {untickingDay === dayItem.day ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                              <span>Untick</span>
                            </button>
                          )}
                          <span
                            className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition ${
                              isDone
                                ? "bg-[#F3F4F6] text-[#111111] group-hover:bg-[#E5E7EB]"
                                : isPastWindow
                                  ? "bg-amber-500 text-white group-hover:bg-amber-600"
                                  : "bg-[#111111] text-white group-hover:bg-[#262626]"
                            }`}
                          >
                            {isDone ? "View" : isPastWindow ? "Submit Late" : "Start"}
                          </span>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Sticky Sidebar */}
            <aside className="space-y-5 xl:sticky xl:top-20">
              {/* Exclusive Offer */}
              <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
                <p className="text-[14px] font-bold text-[#111111]">Exclusive offer</p>
                <div className="mt-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5 transition hover:border-[#D4D4D8]">
                  <a
                    href={PROJECT_31_CONFIG.exclusiveOffer.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5"
                  >
                    <div className="flex h-16 w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-[#0E1B2A] px-1.5 text-center">
                      <span className="rounded-full bg-[#F04E18] px-2 py-0.5 text-[8px] font-extrabold tracking-wider text-white uppercase">
                        FREE PDF
                      </span>
                      <span className="mt-1 text-[10px] font-extrabold leading-tight text-white">
                        BLUEPRINT
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#F04E18]">
                        {PROJECT_31_CONFIG.exclusiveOffer.category}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-[#111111] hover:underline">
                        {PROJECT_31_CONFIG.exclusiveOffer.title}
                      </p>
                      <p className="mt-1 text-[12px] font-semibold text-[#16A34A]">
                        {PROJECT_31_CONFIG.exclusiveOffer.priceLabel}
                      </p>
                    </div>
                  </a>

                  <div className="mt-3 flex items-center gap-2 border-t border-[#EAEAEA] pt-3">
                    <a
                      href={PROJECT_31_CONFIG.exclusiveOffer.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-center text-[12px] font-semibold text-[#111111] transition hover:bg-[#F3F4F6]"
                    >
                      Open Guide
                    </a>
                    <a
                      href={PROJECT_31_CONFIG.exclusiveOffer.href}
                      download={PROJECT_31_CONFIG.exclusiveOffer.downloadFilename}
                      className="flex-1 rounded-lg bg-[#111111] px-3 py-1.5 text-center text-[12px] font-semibold text-white transition hover:bg-[#262626]"
                    >
                      Download PDF ↓
                    </a>
                  </div>
                </div>
              </div>

              {/* Timezone Lock Policy Card */}
              <div className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-5">
                <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#111111]">
                  <Clock className="h-4 w-4 text-[#16A34A]" />
                  <span>Local Unlock Schedule</span>
                </div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#6B7280]">
                  Detected timezone: <strong className="text-[#111111]">{tzLabel}</strong>
                </p>
                <ul className="mt-3 space-y-1.5 text-[12.5px] text-[#4B5563]">
                  <li>• Day 1: 01 Jan 2027, 12:00 PM</li>
                  <li>• Days 2–31: 02–31 Jan 2027, 06:30 PM</li>
                  <li>• Each day stays on-time until the next day opens; later logs are marked Late.</li>
                  <li>• All previous days must be submitted in order before submitting the next day.</li>
                </ul>
              </div>
            </aside>
          </div>
        )}

        {activeTab === "feed" && (
          <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_320px]">
            <div>
              {/* Admin-Only Announcement & Instruction Composer */}
              {isChallengeOrganizer(state.user) && (
                <form
                  onSubmit={handlePublishFeedPost}
                  className="mb-6 rounded-2xl border border-[#111111]/15 bg-[#FAFAFA] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-white">
                        <Plus className="h-4 w-4" />
                      </span>
                      <p className="text-[14.5px] font-bold text-[#111111]">
                        Post Instructions or Announcement
                      </p>
                    </div>
                    <Link
                      href="/admin/challenge"
                      className="rounded-full bg-[#111111] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#F04E18]"
                    >
                      Manage Posts &amp; Polls in Admin →
                    </Link>
                  </div>

                  {postError && (
                    <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] font-medium text-red-700">
                      {postError}
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_170px]">
                    <input
                      type="text"
                      maxLength={140}
                      value={postTitle}
                      onChange={(e) => setPostTitle(e.target.value)}
                      placeholder="Headline (e.g., Day 1 Kickoff Instructions)"
                      className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                    />

                    <select
                      value={postDay}
                      onChange={(e) => setPostDay(e.target.value)}
                      aria-label="Associate with checkpoint day"
                      className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-[13px] font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                    >
                      <option value="">General Update</option>
                      {CHALLENGE_DAYS.map((d) => (
                        <option key={d.day} value={String(d.day)}>
                          Day {d.day}
                        </option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    required
                    rows={4}
                    maxLength={5000}
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="Share daily instructions, Loom links, resources, or challenge reminders with everyone..."
                    className="mt-3 w-full rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-[13.5px] leading-relaxed text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                  />

                  <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <input
                      type="url"
                      value={postLinkUrl}
                      onChange={(e) => setPostLinkUrl(e.target.value)}
                      placeholder="Optional resource link (https://...)"
                      className="h-9 flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                    />

                    <div className="flex items-center justify-between gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-[#374151]">
                        <input
                          type="checkbox"
                          checked={postPinned}
                          onChange={(e) => setPostPinned(e.target.checked)}
                          className="h-4 w-4 rounded border-[#D1D5DB] accent-[#111111]"
                        />
                        Pin to top
                      </label>

                      <button
                        type="submit"
                        disabled={postSubmitting || !postContent.trim()}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
                      >
                        {postSubmitting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        Publish to Feed
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[12.5px] text-[#374151]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#6B7280]" />
                  <select
                    value={String(feedDayFilter)}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "all" || val === "general") {
                        setFeedDayFilter(val);
                      } else {
                        setFeedDayFilter(Number(val));
                      }
                    }}
                    aria-label="Filter feed by topic"
                    className="bg-transparent font-medium text-[#111111] focus:outline-none"
                  >
                    <option value="all">All Announcements</option>
                    <option value="general">General Updates</option>
                    {CHALLENGE_DAYS.map((d) => (
                      <option key={d.day} value={d.day}>
                        Day {d.day}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="text-[12.5px] text-[#6B7280]">
                  {filteredFeed.length} {filteredFeed.length === 1 ? "post" : "posts"}
                </span>
              </div>

              {feedError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                  {feedError}
                </div>
              )}

              {filteredFeed.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] py-20 text-center">
                  <svg
                    width="156"
                    height="112"
                    viewBox="0 0 156 112"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M39 39C39 31 46 25 54 27C62 29 66 37 64 46L61 62C59 70 50 74 42 70C36 67 35 58 37 49L39 39Z"
                      fill="#93C5FD"
                      stroke="#111111"
                      strokeWidth="1.5"
                    />
                    <circle cx="48" cy="43" r="2" fill="#111111" />
                    <circle cx="56" cy="44" r="2" fill="#111111" />
                    <path
                      d="M49 50C51 52 54 52 56 50"
                      stroke="#111111"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M66 56C66 47 75 41 84 44L93 47C101 50 104 60 99 69L94 79C89 87 79 89 71 84C64 80 63 70 65 62L66 56Z"
                      fill="#FDE047"
                      stroke="#111111"
                      strokeWidth="1.5"
                    />
                    <circle cx="77" cy="60" r="2" fill="#111111" />
                    <circle cx="86" cy="61" r="2" fill="#111111" />
                    <path
                      d="M78 67C80 69 83 69 85 67"
                      stroke="#111111"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M95 36C97 28 106 24 114 27C121 30 124 39 120 47L116 58C112 66 103 69 96 65C89 61 90 52 93 44L95 36Z"
                      fill="#F9A8D4"
                      stroke="#111111"
                      strokeWidth="1.5"
                    />
                    <circle cx="104" cy="41" r="2" fill="#111111" />
                    <circle cx="112" cy="42" r="2" fill="#111111" />
                    <path
                      d="M105 48C107 50 110 50 112 48"
                      stroke="#111111"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  <h3 className="mt-4 text-[17px] font-bold text-[#111111]">
                    No organizer updates yet
                  </h3>
                  <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-[#6B7280]">
                    Daily instructions, kickoff links, and challenge announcements from Ankur will
                    appear here. React and drop your questions in the comments!
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {filteredFeed.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#E5E7EB] bg-[#111111]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={entry.authorAvatarUrl}
                              alt={entry.authorName}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[14px] font-semibold text-[#111111]">
                                {entry.authorName}
                              </span>
                              <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                                Organizer
                              </span>
                              {entry.postType && entry.postType !== "announcement" && (
                                <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10.5px] font-semibold text-[#F04E18]">
                                  {entry.postType === "instructions"
                                    ? "Instructions"
                                    : entry.postType === "poll"
                                      ? "Live Poll"
                                      : "Resource"}
                                </span>
                              )}
                              {entry.pinned && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">
                                  <Pin className="h-2.5 w-2.5" />
                                  Pinned
                                </span>
                              )}
                              {entry.day !== null && (
                                <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#374151]">
                                  Day {entry.day}
                                </span>
                              )}
                            </div>
                            <p className="text-[12px] text-[#9CA3AF]">
                              {formatShortDate(entry.createdAt)}
                            </p>
                          </div>
                        </div>

                        {isChallengeOrganizer(state.user) && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteFeedPost(entry.id)}
                            aria-label="Delete announcement"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {entry.title && (
                        <h3 className="mt-4 text-[17px] font-bold text-[#111111]">
                          {entry.title}
                        </h3>
                      )}

                      {entry.content && (
                        <p className="mt-2.5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-[#1F2937]">
                          {entry.content}
                        </p>
                      )}

                      {entry.poll && (
                        <div className="mt-4 rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[14.5px] font-bold text-[#111111]">
                              {entry.poll.question}
                            </p>
                            <span className="text-[12px] font-medium text-[#6B7280] tabular-nums">
                              {entry.poll.totalVotes}{" "}
                              {entry.poll.totalVotes === 1 ? "vote" : "votes"}
                            </span>
                          </div>

                          <div className="mt-3 space-y-2">
                            {entry.poll.options.map((opt) => {
                              const voted = entry.poll?.userVotedOptionId === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => void handleVotePoll(entry.id, opt.id)}
                                  className={`relative w-full overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition ${
                                    voted
                                      ? "border-[#16A34A] bg-white"
                                      : "border-[#E5E7EB] bg-white hover:border-[#111111]"
                                  }`}
                                >
                                  <div
                                    className={`absolute inset-y-0 left-0 transition-all ${
                                      voted ? "bg-emerald-50" : "bg-[#F3F4F6]"
                                    }`}
                                    style={{ width: `${opt.pct}%` }}
                                  />
                                  <div className="relative flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#111111]">
                                      {voted && (
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
                                      )}
                                      {opt.label}
                                    </span>
                                    <span className="text-[12px] font-semibold text-[#4B5563] tabular-nums">
                                      {opt.pct}% ({opt.votes})
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {entry.linkUrl && (
                        <a
                          href={entry.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2 text-[12.5px] font-medium text-[#111111] transition hover:bg-[#F3F4F6]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#6B7280]" />
                          {entry.linkUrl}
                        </a>
                      )}

                      {/* Reactions & Comment Count Bar */}
                      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#F3F4F6] pt-3">
                        <button
                          type="button"
                          onClick={() => handleCelebrate(entry.id, entry.celebratedByMe)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-medium transition ${
                            entry.celebratedByMe
                              ? "border-[#22C55E] bg-[#F0FDF4] text-[#15803D]"
                              : "border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F9FAFB]"
                          }`}
                        >
                          <span>👏</span>
                          <span>React</span>
                          {entry.celebrateCount > 0 && (
                            <span className="font-semibold tabular-nums">
                              {entry.celebrateCount}
                            </span>
                          )}
                        </button>

                        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6B7280]">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {entry.comments.length}{" "}
                          {entry.comments.length === 1 ? "comment" : "comments"}
                        </span>
                      </div>

                      {/* Participant Comments Thread */}
                      <div className="mt-4 space-y-2.5 border-t border-[#F3F4F6] pt-4">
                        {entry.comments.map((comment) => (
                          <div
                            key={comment.id}
                            className="flex items-start justify-between gap-3 rounded-xl bg-[#FAFAFA] px-3.5 py-2.5"
                          >
                            <div className="flex min-w-0 items-start gap-2.5">
                              <ParticipantAvatar
                                name={comment.authorName}
                                color={comment.avatarColor}
                                size="xs"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[12.5px] font-semibold text-[#111111]">
                                    {comment.authorName}
                                  </span>
                                  <span className="text-[11px] text-[#9CA3AF]">
                                    {formatShortDate(comment.createdAt)}
                                  </span>
                                </div>
                                <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-[#374151]">
                                  {comment.content}
                                </p>
                              </div>
                            </div>

                            {comment.canDelete && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteComment(comment.id)}
                                aria-label="Delete comment"
                                className="shrink-0 rounded-md p-1 text-[#9CA3AF] transition hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}

                        <form
                          onSubmit={(e) => handleAddComment(e, entry.id)}
                          className="flex items-center gap-2 pt-1"
                        >
                          <input
                            type="text"
                            maxLength={1000}
                            value={commentDrafts[entry.id] || ""}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [entry.id]: e.target.value,
                              }))
                            }
                            placeholder="Write a comment or reply to this update..."
                            className="h-9 flex-1 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 text-[13px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={
                              commentSendingId === entry.id ||
                              !(commentDrafts[entry.id] || "").trim()
                            }
                            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#111111] px-3.5 text-[12.5px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-50"
                          >
                            {commentSendingId === entry.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              "Post"
                            )}
                          </button>
                        </form>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <aside className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
              <p className="text-[14px] font-bold text-[#111111]">About This Feed</p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#6B7280]">
                Official daily instructions, announcements, and starter links are posted here by
                Ankur. Daily checkpoint completions update your{" "}
                <strong className="text-[#111111]">Leaderboard</strong> rank automatically, while
                you can react and ask follow-ups under each update below.
              </p>
            </aside>
          </div>
        )}

        {activeTab === "participants" && (
          <div>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[20px] font-bold text-[#111111]">
                  {participantCount.toLocaleString()} Leaderboard{" "}
                  {participantCount === 1 ? "Participant" : "Participants"}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-700">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                  </span>
                  Live
                </span>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="text"
                  value={participantQuery}
                  onChange={(e) => setParticipantQuery(e.target.value)}
                  placeholder="Search builders..."
                  className="h-9 w-full rounded-full border border-[#E5E7EB] bg-[#FAFAFA] pl-9 pr-3.5 text-[13px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {filteredParticipants.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[#E5E7EB] bg-[#FAFAFA] px-6 py-12 text-center">
                <p className="text-[14px] font-semibold text-[#111111]">
                  {participantQuery.trim()
                    ? "No verified builders match your search."
                    : "No verified participants yet."}
                </p>
                <p className="mt-1 text-[12.5px] text-[#6B7280]">
                  Verified builders automatically appear here and climb the leaderboard as they complete checkpoints.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-2.5">
                {filteredParticipants.map((person) => {
                  const pct = Math.round((person.completedDays / totalDays) * 100);
                  const isTop3 = person.rank <= 3;

                  return (
                    <div
                      key={person.id}
                      className={`flex flex-col justify-between gap-4 rounded-2xl border px-4 py-3.5 transition sm:flex-row sm:items-center sm:px-5 ${
                        person.isCurrentUser
                          ? "border-[#111111] bg-[#FAFAFA]"
                          : "border-[#EAEAEA] bg-white"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums ${
                            person.rank === 1
                              ? "bg-[#FEF3C7] text-[#B45309]"
                              : isTop3
                                ? "bg-[#111111] text-white"
                                : "bg-[#F3F4F6] text-[#6B7280]"
                          }`}
                        >
                          #{person.rank}
                        </span>

                        <ParticipantAvatar
                          name={person.name}
                          color={person.avatarColor}
                          size="md"
                        />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-[14.5px] font-semibold text-[#111111]">
                              {person.name}
                            </p>
                            {person.isCurrentUser && (
                              <span className="inline-block rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[10.5px] font-semibold text-[#16A34A]">
                                You
                              </span>
                            )}
                          </div>
                          {person.email && (
                            <p className="truncate text-[12px] text-[#6B7280]">
                              {person.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="w-36 sm:w-44">
                          <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-[#6B7280] tabular-nums">
                            <span>Progress</span>
                            <span className="font-semibold text-[#111111]">{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                            <div
                              className="h-full rounded-full bg-[#16A34A] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="min-w-[78px] text-right tabular-nums">
                          <p className="text-[14px] font-bold text-[#111111]">
                            {person.completedDays}{" "}
                            <span className="font-normal text-[#9CA3AF]">/ {totalDays}</span>
                          </p>
                          <p className="text-[11px] text-[#737373]">Completed</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "about" && (
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.45fr_0.55fr]">
            <div className="divide-y divide-[#EFEFEF]">
              <div className="grid grid-cols-1 gap-4 py-7 first:pt-0 md:grid-cols-[200px_1fr]">
                <h2 className="text-[15px] font-semibold text-[#111111]">About Challenge</h2>
                <div>
                  <div className="space-y-4 text-[14.5px] leading-relaxed text-[#374151]">
                    {(aboutExpanded
                      ? PROJECT_31_CONFIG.aboutParagraphs
                      : PROJECT_31_CONFIG.aboutParagraphs.slice(0, 3)
                    ).map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setAboutExpanded((v) => !v)}
                    className="mt-3 text-[13.5px] font-semibold text-[#111111] underline underline-offset-4"
                  >
                    {aboutExpanded ? "Show Less" : "Show More"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 py-7 md:grid-cols-[200px_1fr]">
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[#111111]">
                  <ListChecks className="h-4 w-4 text-[#6B7280]" />
                  <span>Instructions</span>
                </div>
                <p className="text-[14.5px] leading-relaxed text-[#374151]">
                  {PROJECT_31_CONFIG.instructions}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 py-7 md:grid-cols-[200px_1fr]">
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[#111111]">
                  <Gift className="h-4 w-4 text-[#6B7280]" />
                  <span>Rewards</span>
                </div>
                <p className="text-[14.5px] leading-relaxed text-[#374151]">
                  {PROJECT_31_CONFIG.rewards}
                </p>
              </div>
            </div>

            <aside className="rounded-2xl border border-[#EAEAEA] bg-white p-5 lg:sticky lg:top-20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded-full border border-[#E5E7EB] bg-[#111111]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PROJECT_31_CONFIG.organizer.avatarUrl}
                    alt={PROJECT_31_CONFIG.organizer.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-[11.5px] text-[#6B7280]">Challenge by</p>
                  <p className="text-[14px] font-semibold text-[#111111]">
                    {PROJECT_31_CONFIG.organizer.name}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleAskQuestion}
                className="mt-4 flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5"
              >
                <input
                  type="text"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Ask a question"
                  className="flex-1 bg-transparent text-[13px] text-[#111111] placeholder:text-[#9CA3AF] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={questionSending}
                  aria-label="Send question"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B7280] transition hover:bg-white hover:text-[#111111] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>

              {questionFeedback && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#16A34A]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {questionFeedback}
                </p>
              )}
            </aside>
          </div>
        )}
      </main>

      <ChallengeLightboxModal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
