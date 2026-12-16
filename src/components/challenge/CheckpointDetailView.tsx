"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  List,
  Loader2,
  Lock,
  Pencil,
  Trash2,
  Trophy,
  Video,
  X,
} from "lucide-react";
import { CHALLENGE_DAYS, PROJECT_31_CONFIG } from "@/lib/challenge/config";
import {
  type ChallengeState,
  deleteSubmission,
  getChallengeUser,
  getOrganizerPreviewMode,
  isChallengeOrganizer,
  loadChallengeState,
  saveSubmission,
  setOrganizerPreviewMode,
} from "@/lib/challenge/store";
import {
  formatLocalUnlockTime,
  formatUnlockCountdown,
  getCheckpointUnlockDate,
  getFirstMissingPreviousDay,
  getUserTimeZoneLabel,
  isCheckpointLate,
  isCheckpointUnlocked,
} from "@/lib/challenge/schedule";
import {
  CheckpointStatusBox,
  ParticipantAvatar,
} from "@/components/challenge/ChallengeCoverArt";

export function CheckpointDetailView({ dayNumber }: { dayNumber: number }) {
  const router = useRouter();
  const [state, setState] = useState<ChallengeState | null>(null);
  const [viewMode, setViewMode] = useState<"content" | "submission">("content");
  const [editing, setEditing] = useState(false);
  const [mobileOverviewOpen, setMobileOverviewOpen] = useState(false);

  const [draftContent, setDraftContent] = useState("");
  const [draftProjectUrl, setDraftProjectUrl] = useState("");
  const [draftIsPublic, setDraftIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [now, setNow] = useState(() => new Date());
  const [tzLabel, setTzLabel] = useState("Local Time");
  const [organizerPreview, setOrganizerPreview] = useState(false);

  const clampedDay = Math.min(Math.max(dayNumber, 1), PROJECT_31_CONFIG.totalDays);
  const dayConfig = CHALLENGE_DAYS[clampedDay - 1] || CHALLENGE_DAYS[0];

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
      if (!mounted) return;
      setState(loaded);

      const existing = loaded.submissionsByDay[clampedDay];
      if (existing) {
        setDraftContent(existing.content);
        setDraftProjectUrl(existing.projectUrl || "");
        setDraftIsPublic(existing.isPublic);
        setEditing(false);
        if (!dayConfig.videoUrl && !dayConfig.lessonBody) {
          setViewMode("submission");
        }
      } else {
        setDraftContent("");
        setDraftProjectUrl("");
        setDraftIsPublic(true);
        setEditing(true);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [clampedDay, router]);

  function handleToggleOrganizerPreview() {
    if (!state?.user) return;
    const next = !organizerPreview;
    setOrganizerPreview(next);
    setOrganizerPreviewMode(state.user, next);
  }

  async function handleSaveSubmission(e: React.FormEvent) {
    e.preventDefault();
    if (!state?.user) return;
    setSaving(true);
    setSaveError("");

    const res = await saveSubmission({
      user: state.user,
      day: clampedDay,
      content: draftContent,
      projectUrl: draftProjectUrl,
      isPublic: draftIsPublic,
      organizerOverride: organizerPreview,
    });

    if (res.error) {
      setSaveError(res.error);
      setSaving(false);
      return;
    }

    const refreshed = await loadChallengeState(state.user);
    setState(refreshed);
    setSaving(false);
    setEditing(false);
    setViewMode("submission");
  }

  async function handleDeleteSubmission() {
    if (!state?.user || !state.submissionsByDay[clampedDay]) return;
    if (
      !window.confirm(
        `Delete your Day ${clampedDay} submission? This will update your progress and leaderboard rank.`
      )
    ) {
      return;
    }

    setDeleting(true);
    setSaveError("");
    const res = await deleteSubmission({ day: clampedDay });
    if (res.error) {
      setSaveError(res.error);
      setDeleting(false);
      return;
    }

    if (res.state) {
      setState(res.state);
    } else {
      const refreshed = await loadChallengeState(state.user);
      setState(refreshed);
    }
    setDraftContent("");
    setDraftProjectUrl("");
    setDraftIsPublic(true);
    setDeleting(false);
    setEditing(true);
    setViewMode("content");
  }

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 className="h-5 w-5 animate-spin text-[#6B7280]" />
      </div>
    );
  }

  const isUnlocked = isCheckpointUnlocked(clampedDay, now, organizerPreview);
  const unlockMsLeft = Math.max(
    0,
    getCheckpointUnlockDate(clampedDay).getTime() - now.getTime()
  );
  const countdown = formatUnlockCountdown(unlockMsLeft);

  const currentSub = state.submissionsByDay[clampedDay];
  const isCompleted = Boolean(currentSub);
  const missingPrevDay = !isCompleted
    ? getFirstMissingPreviousDay(clampedDay, state.submissionsByDay)
    : null;
  const willBeLate =
    !isCompleted && isUnlocked && isCheckpointLate(clampedDay, now);
  const hasDayContent = Boolean(dayConfig.videoUrl || dayConfig.lessonBody);
  const activeBuildersCount = state.participants.filter(
    (p) => p.completedDays > 0
  ).length;

  const prevDay =
    clampedDay > 1 && isCheckpointUnlocked(clampedDay - 1, now, organizerPreview)
      ? clampedDay - 1
      : null;
  const nextDay =
    clampedDay < PROJECT_31_CONFIG.totalDays &&
    isCheckpointUnlocked(clampedDay + 1, now, organizerPreview)
      ? clampedDay + 1
      : null;

  const showOrganizerControl = isChallengeOrganizer(state.user);

  return (
    <div className="flex h-screen flex-col bg-white text-[#111111]">
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#EBEBEB] bg-white px-5 sm:px-8">
        <Link
          href={`/challenge/portal/${PROJECT_31_CONFIG.slug}`}
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#111111] transition hover:opacity-75"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{PROJECT_31_CONFIG.title}</span>
        </Link>

        <div className="flex items-center gap-3">
          {showOrganizerControl && (
            <button
              type="button"
              onClick={handleToggleOrganizerPreview}
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold transition sm:inline-flex ${
                organizerPreview
                  ? "border-[#22C55E] bg-[#F0FDF4] text-[#15803D]"
                  : "border-[#E5E7EB] bg-[#FAFAFA] text-[#4B5563]"
              }`}
            >
              {organizerPreview ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>Preview Unlocked: {organizerPreview ? "ON" : "OFF"}</span>
            </button>
          )}

          <span className="hidden text-[12.5px] font-medium text-[#6B7280] sm:inline">
            {Object.keys(state.submissionsByDay).length} / {PROJECT_31_CONFIG.totalDays} days
            completed
          </span>

          <button
            type="button"
            onClick={() => setMobileOverviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] px-3 py-1.5 text-[12.5px] font-semibold text-[#111111] lg:hidden"
          >
            <List className="h-3.5 w-3.5" />
            Overview
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Scrollable Main Pane + Sticky Bottom Footer */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-10 lg:px-14">
            <div className="mx-auto w-full max-w-[920px]">
              {!isUnlocked && !isCompleted ? (
                /* Strict Direct-URL Time Lock Guard */
                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] px-6 py-16 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#111111] shadow-2xs">
                    <Lock className="h-6 w-6" />
                  </div>

                  <span className="mt-5 rounded-full bg-[#F3F4F6] px-3 py-1 text-[12px] font-semibold text-[#4B5563]">
                    Day {clampedDay} · Time-Locked
                  </span>

                  <h1 className="mt-3 text-[24px] font-bold tracking-tight text-[#111111]">
                    This checkpoint hasn&apos;t opened yet
                  </h1>

                  <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#6B7280]">
                    Day {clampedDay} opens on{" "}
                    <strong className="text-[#111111]">
                      {formatLocalUnlockTime(clampedDay)}
                    </strong>{" "}
                    in your local time ({tzLabel}).
                  </p>

                  {/* Live Countdown */}
                  <div className="mt-7 grid w-full max-w-sm grid-cols-4 gap-2.5">
                    {[
                      { label: "Days", value: countdown.days },
                      { label: "Hrs", value: countdown.hours },
                      { label: "Mins", value: countdown.mins },
                      { label: "Secs", value: countdown.secs },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-xl border border-[#E5E7EB] bg-white px-2 py-3"
                      >
                        <p className="text-[20px] font-bold leading-none tabular-nums text-[#111111]">
                          {String(unit.value).padStart(2, "0")}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-[#6B7280]">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href={`/challenge/portal/${PROJECT_31_CONFIG.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#262626]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back to Project 31
                    </Link>
                  </div>
                </div>
              ) : viewMode === "content" ? (
                <>
                  {/* Day Title with green/gray status dot */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          isCompleted ? "bg-[#22C55E]" : "bg-[#D1D5DB]"
                        }`}
                      />
                      <h1 className="text-[26px] font-bold tracking-tight text-[#111111]">
                        {dayConfig.title}
                      </h1>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#6B7280]">
                      <Clock className="h-3.5 w-3.5" />
                      {dayConfig.dateLabel}
                    </span>
                  </div>

                  {hasDayContent ? (
                    <div className="mt-6 space-y-6">
                      {dayConfig.videoUrl && (
                        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
                          <video
                            src={dayConfig.videoUrl}
                            controls
                            className="h-full w-full object-contain"
                          />
                        </div>
                      )}
                      {dayConfig.lessonTitle && (
                        <h2 className="text-[18px] font-bold text-[#111111]">
                          {dayConfig.lessonTitle}
                        </h2>
                      )}
                      {dayConfig.lessonBody && (
                        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#374151]">
                          {dayConfig.lessonBody}
                        </p>
                      )}
                      {dayConfig.resources.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[13px] font-semibold text-[#6B7280]">Resources</p>
                          <div className="flex flex-wrap gap-2">
                            {dayConfig.resources.map((res) => (
                              <a
                                key={res.url}
                                href={res.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] px-3.5 py-2 text-[13px] font-medium text-[#111111] hover:bg-[#F9FAFB]"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-[#6B7280]" />
                                {res.label}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-7 flex flex-col items-center justify-center rounded-2xl bg-[#F8F9FA] px-6 py-20 text-center">
                      <div className="flex items-center gap-4">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D1FAE5] bg-[#ECFDF5] text-[#10B981]">
                          <Video className="h-5 w-5" />
                        </span>
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FEF3C7] bg-[#FFFBEB] text-[#F59E0B]">
                          <Trophy className="h-5 w-5" />
                        </span>
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E0F2FE] bg-[#F0F9FF] text-[#0EA5E9]">
                          <FileText className="h-5 w-5" />
                        </span>
                      </div>
                      <p className="mt-5 text-[15px] font-semibold text-[#111111]">
                        No content added yet
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#6B7280]">
                        Complete your daily progress checkpoint using the button below.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                /* Submission View / Form */
                <div>
                  <div className="flex items-center justify-between">
                    <h1 className="text-[24px] font-bold tracking-tight text-[#111111]">
                      Submission
                    </h1>
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode("content");
                        setEditing(false);
                      }}
                      aria-label="Close submission view"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111111]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-7 text-[15px] font-semibold text-[#1F2937]">
                    {dayConfig.promptQuestion}
                  </p>

                  {!editing && currentSub ? (
                    <div className="mt-3 space-y-4">
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#374151]">
                        {currentSub.content}
                      </p>

                      {currentSub.projectUrl && (
                        <a
                          href={currentSub.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2 text-[13px] font-medium text-[#111111] transition hover:bg-[#F3F4F6]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#6B7280]" />
                          {currentSub.projectUrl}
                        </a>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <p className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#16A34A]">
                          <CheckCircle2 className="h-4 w-4" />
                          Saved to Day {clampedDay} checkpoint
                        </p>
                        {currentSub.isLate && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                            Submitted Late
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditing(true)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-1.5 text-[12.5px] font-semibold text-[#111111] transition hover:bg-[#F9FAFB]"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#4B5563]" />
                          <span>Edit submission</span>
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={handleDeleteSubmission}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-[12.5px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                        >
                          {deleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          <span>{deleting ? "Deleting..." : "Delete submission"}</span>
                        </button>
                      </div>
                    </div>
                  ) : missingPrevDay !== null ? (
                    <div className="mt-4 rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-6">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#6B7280]">
                          <Lock className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-[15px] font-semibold text-[#111111]">
                            Complete Day {missingPrevDay} before submitting Day {clampedDay}
                          </p>
                          <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">
                            Project 31 requires all previous checkpoints to be submitted in sequence.
                          </p>
                          <Link
                            href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${missingPrevDay}`}
                            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#262626]"
                          >
                            Go to Day {missingPrevDay} →
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSaveSubmission} className="mt-4 space-y-4">
                      {willBeLate && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12.5px] font-medium text-amber-800">
                          The next checkpoint window has already opened — submitting now will mark Day {clampedDay} as <strong>Late</strong>.
                        </div>
                      )}

                      {saveError && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                          {saveError}
                        </div>
                      )}

                      <textarea
                        required
                        rows={7}
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                        placeholder="Write what you built, shipped, learned, or debugged today..."
                        className="w-full rounded-2xl border border-[#E5E7EB] bg-white p-4 text-[14.5px] leading-relaxed text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                      />

                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-medium text-[#4B5563]">
                          Live URL / Demo link (optional)
                        </label>
                        <input
                          type="url"
                          value={draftProjectUrl}
                          onChange={(e) => setDraftProjectUrl(e.target.value)}
                          placeholder="https://your-saas-build.vercel.app"
                          className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                        />
                      </div>

                      <p className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-3.5 py-2.5 text-[12.5px] text-[#6B7280]">
                        Your daily check-in counts toward your sprint progress and the live Leaderboard.
                      </p>

                      <div className="flex items-center gap-2.5 pt-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2 text-[13.5px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
                        >
                          {saving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : currentSub ? (
                            "Save Changes"
                          ) : (
                            "Complete Checkpoint"
                          )}
                        </button>
                        {currentSub && (
                          <button
                            type="button"
                            onClick={() => {
                              setDraftContent(currentSub.content);
                              setDraftProjectUrl(currentSub.projectUrl || "");
                              setEditing(false);
                            }}
                            className="rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-[13px] font-medium text-[#4B5563] transition hover:bg-[#F9FAFB]"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Bar */}
          <div className="flex shrink-0 items-center justify-between border-t border-[#EFEFEF] bg-white px-5 py-3 sm:px-8">
            <div className="flex items-center gap-2.5">
              <div className="flex -space-x-2">
                {state.participants.slice(0, 3).map((p) => (
                  <ParticipantAvatar
                    key={p.id}
                    name={p.name}
                    color={p.avatarColor}
                    size="xs"
                  />
                ))}
              </div>
              <span className="hidden text-[12.5px] font-medium text-[#6B7280] sm:inline">
                {activeBuildersCount} {activeBuildersCount === 1 ? "builder" : "builders"} active
              </span>
            </div>

            <div>
              {!isUnlocked && !isCompleted ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-1.5 text-[12.5px] font-semibold text-[#6B7280]">
                  <Lock className="h-3.5 w-3.5" />
                  Locked until {dayConfig.dateLabel}
                </span>
              ) : viewMode === "content" ? (
                isCompleted ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setViewMode("submission");
                    }}
                    className="rounded-full border border-[#E5E7EB] bg-white px-5 py-2 text-[13px] font-semibold text-[#111111] shadow-2xs transition hover:bg-[#F9FAFB]"
                  >
                    View Submission
                  </button>
                ) : missingPrevDay !== null ? (
                  <Link
                    href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${missingPrevDay}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-5 py-2 text-[13px] font-semibold text-[#111111] transition hover:bg-[#F3F4F6]"
                  >
                    <Lock className="h-3.5 w-3.5 text-[#6B7280]" />
                    Complete Day {missingPrevDay} First
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(true);
                      setViewMode("submission");
                    }}
                    className={`rounded-full px-5 py-2 text-[13px] font-semibold text-white transition ${
                      willBeLate
                        ? "bg-amber-500 hover:bg-amber-600"
                        : "bg-[#111111] hover:bg-[#262626]"
                    }`}
                  >
                    {willBeLate ? "Complete Late Checkpoint" : "Complete Checkpoint"}
                  </button>
                )
              ) : !editing && currentSub ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-[13px] font-semibold text-[#111111] shadow-2xs transition hover:bg-[#F9FAFB]"
                  >
                    <span>Edit</span>
                    <Pencil className="h-3.5 w-3.5 text-[#4B5563]" />
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDeleteSubmission}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-[13px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    {deleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    <span>{deleting ? "Deleting..." : "Delete"}</span>
                  </button>
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5">
              {prevDay ? (
                <Link
                  href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${prevDay}`}
                  aria-label={`Previous Day ${prevDay}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#374151] transition hover:bg-[#F3F4F6]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Link>
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F3F4F6] text-[#D1D5DB]">
                  <ChevronLeft className="h-4 w-4" />
                </span>
              )}

              {nextDay ? (
                <Link
                  href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${nextDay}`}
                  aria-label={`Next Day ${nextDay}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#374151] transition hover:bg-[#F3F4F6]"
                >
                  <ChevronRight className="h-4 w-4" />
                </Link>
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F3F4F6] text-[#D1D5DB]">
                  <ChevronRight className="h-4 w-4" />
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Sticky Overview Sidebar (Desktop) */}
        <aside className="hidden w-[340px] shrink-0 flex-col border-l border-[#EFEFEF] bg-white lg:flex xl:w-[360px]">
          <div className="border-b border-[#F3F4F6] px-5 py-4">
            <h2 className="text-[15px] font-bold text-[#111111]">Overview</h2>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 py-2.5">
            <div className="space-y-1">
              {CHALLENGE_DAYS.map((item) => {
                const sub = state.submissionsByDay[item.day];
                const isActive = item.day === clampedDay;
                const itemUnlocked = isCheckpointUnlocked(item.day, now, organizerPreview);

                if (!itemUnlocked) {
                  return (
                    <div
                      key={item.day}
                      aria-disabled="true"
                      className={`flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 opacity-60 ${
                        isActive ? "bg-[#F3F4F6]" : ""
                      }`}
                    >
                      <CheckpointStatusBox completed={false} locked size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-semibold text-[#4B5563]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11.5px] text-[#9CA3AF]">
                          {item.dateLabel}
                        </p>
                      </div>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.day}
                    href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${item.day}`}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                      isActive ? "bg-[#FFF9E6]" : "hover:bg-[#F7F7F8]"
                    }`}
                  >
                    <CheckpointStatusBox
                      completed={Boolean(sub)}
                      isLate={sub?.isLate}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-[#111111]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11.5px] text-[#737373]">
                        {item.dateLabel}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Overview Drawer */}
      {mobileOverviewOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 lg:hidden"
          onClick={() => setMobileOverviewOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-[310px] flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F3F4F6] px-5 py-4">
              <h2 className="text-[15px] font-bold text-[#111111]">Overview</h2>
              <button
                type="button"
                onClick={() => setMobileOverviewOpen(false)}
                className="rounded-full p-1 text-[#6B7280] hover:bg-[#F3F4F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-2.5 py-2.5">
              <div className="space-y-1">
                {CHALLENGE_DAYS.map((item) => {
                  const sub = state.submissionsByDay[item.day];
                  const isActive = item.day === clampedDay;
                  const itemUnlocked = isCheckpointUnlocked(item.day, now, organizerPreview);

                  if (!itemUnlocked) {
                    return (
                      <div
                        key={item.day}
                        className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 opacity-60"
                      >
                        <CheckpointStatusBox completed={false} locked size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-semibold text-[#4B5563]">
                            {item.title}
                          </p>
                          <p className="truncate text-[11.5px] text-[#9CA3AF]">
                            {item.dateLabel}
                          </p>
                        </div>
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.day}
                      href={`/challenge/portal/${PROJECT_31_CONFIG.slug}/day/${item.day}`}
                      onClick={() => setMobileOverviewOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                        isActive ? "bg-[#FFF9E6]" : "hover:bg-[#F7F7F8]"
                      }`}
                    >
                      <CheckpointStatusBox
                        completed={Boolean(sub)}
                        isLate={sub?.isLate}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-semibold text-[#111111]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11.5px] text-[#737373]">
                          {item.dateLabel}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
