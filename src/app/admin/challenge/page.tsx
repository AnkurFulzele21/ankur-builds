"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Link2,
  ListChecks,
  Loader2,
  Mail,
  Megaphone,
  MessageSquare,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { ParticipantAvatar } from "@/components/challenge/ChallengeCoverArt";
import { CHALLENGE_DAYS } from "@/lib/challenge/config";

type FeedPostType = "announcement" | "instructions" | "poll" | "resource";

interface AdminPoll {
  question: string;
  totalVotes: number;
  options: Array<{
    id: string;
    label: string;
    votes: number;
    pct: number;
  }>;
}

interface AdminFeedPost {
  id: string;
  postType: FeedPostType;
  title: string;
  content: string;
  day: number | null;
  linkUrl: string | null;
  pinned: boolean;
  createdAt: string;
  celebrateCount: number;
  poll: AdminPoll | null;
  comments: Array<{
    id: string;
    authorName: string;
    avatarColor: string;
    content: string;
    createdAt: string;
  }>;
}

interface ChallengeAdminData {
  summary: {
    totalSignedUp: number;
    verifiedParticipants: number;
    pendingVerification: number;
    totalCheckins: number;
    activeBuilders: number;
    finishers31: number;
    avgCheckpoints: number;
    newsletterConversions: number;
    challengeSubscribersActive: number;
    questionsCount: number;
    feedPostsCount: number;
    storageBackend: string;
    updatedAt: string;
  };
  feedPosts: AdminFeedPost[];
  signupTrend: Array<{ key: string; label: string; count: number }>;
  dayBreakdown: Array<{ day: number; count: number }>;
  participants: Array<{
    id: string;
    name: string;
    email: string;
    verified: boolean;
    avatarColor: string;
    completedDays: number;
    progressPct: number;
    lastCompletedAt: string | null;
    joinedAt: string;
    newsletterSubscribed: boolean;
  }>;
  challengeSubscribers: Array<{
    id: string;
    email: string;
    name: string | null;
    status: string;
    source: string;
    tags: string[];
    subscribedAt: string;
  }>;
  recentSubmissions: Array<{
    id: string;
    userId: string;
    authorName: string;
    authorEmail: string;
    avatarColor: string;
    day: number;
    content: string;
    projectUrl: string | null;
    isPublic: boolean;
    isLate: boolean;
    completedAt: string;
  }>;
  questions: Array<{
    id: string;
    authorName: string;
    question: string;
    createdAt: string;
  }>;
}

type MonitorTab =
  | "feed"
  | "participants"
  | "subscribers"
  | "submissions"
  | "questions";
type ParticipantFilter = "all" | "verified" | "pending" | "newsletter" | "active";

const POST_TYPES: Array<{
  id: FeedPostType;
  label: string;
  icon: typeof Megaphone;
}> = [
  { id: "announcement", label: "Announcement", icon: Megaphone },
  { id: "instructions", label: "Daily Instructions", icon: BookOpen },
  { id: "poll", label: "Live Poll", icon: BarChart3 },
  { id: "resource", label: "Resource Drop", icon: Link2 },
];

function formatShort(iso: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function getPostTypeLabel(type: FeedPostType) {
  if (type === "instructions") return "Daily Instructions";
  if (type === "poll") return "Live Poll";
  if (type === "resource") return "Resource";
  return "Announcement";
}

export default function AdminChallengePage() {
  const composerRef = useRef<HTMLFormElement | null>(null);

  const [data, setData] = useState<ChallengeAdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [activeTab, setActiveTab] = useState<MonitorTab>("feed");
  const [searchQuery, setSearchQuery] = useState("");
  const [participantFilter, setParticipantFilter] = useState<ParticipantFilter>("all");

  // Composer state for creating Feed Posts & Polls
  const [postType, setPostType] = useState<FeedPostType>("announcement");
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postDay, setPostDay] = useState("");
  const [postLinkUrl, setPostLinkUrl] = useState("");
  const [postPinned, setPostPinned] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState("");
  const [publishError, setPublishError] = useState("");

  const loadInsights = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch("/api/admin/challenge", { cache: "no-store" });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setError(json.error || "Unable to load Project 31 insights.");
        return;
      }
      const json = (await res.json()) as ChallengeAdminData;
      setData(json);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load Project 31 insights.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadInsights(false);
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadInsights(false);
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [loadInsights]);

  async function handlePublishPost(e: React.FormEvent) {
    e.preventDefault();
    setPublishing(true);
    setPublishError("");
    setPublishMessage("");

    try {
      const res = await fetch("/api/admin/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_feed_post",
          postType,
          title: postTitle,
          content: postContent,
          day: postDay ? Number(postDay) : null,
          linkUrl: postLinkUrl,
          pinned: postPinned,
          pollQuestion: postType === "poll" ? pollQuestion : null,
          pollOptions: postType === "poll" ? pollOptions : [],
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        insights?: ChallengeAdminData;
      };
      if (!res.ok || !json.ok) {
        setPublishError(json.error || "Unable to publish to feed.");
        return;
      }
      if (json.insights) setData(json.insights);
      setPostTitle("");
      setPostContent("");
      setPostDay("");
      setPostLinkUrl("");
      setPostPinned(false);
      setPollQuestion("");
      setPollOptions(["", ""]);
      setPublishMessage(
        postType === "poll"
          ? "Live Poll published to Project 31 Feed!"
          : "Post published to Project 31 Feed!"
      );
      window.setTimeout(() => setPublishMessage(""), 4000);
    } finally {
      setPublishing(false);
    }
  }

  async function handleTogglePin(postId: string) {
    const res = await fetch("/api/admin/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_pin", postId }),
    });
    const json = (await res.json()) as { insights?: ChallengeAdminData };
    if (res.ok && json.insights) setData(json.insights);
  }

  async function handleDeletePost(postId: string) {
    const res = await fetch("/api/admin/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_feed_post", postId }),
    });
    const json = (await res.json()) as { insights?: ChallengeAdminData };
    if (res.ok && json.insights) setData(json.insights);
  }

  async function handleDeleteComment(commentId: string) {
    const res = await fetch("/api/admin/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_feed_comment", commentId }),
    });
    const json = (await res.json()) as { insights?: ChallengeAdminData };
    if (res.ok && json.insights) setData(json.insights);
  }

  async function handleDeleteSubmission(userId: string, day: number, authorName: string) {
    if (!window.confirm(`Delete ${authorName}'s Day ${day} submission?`)) {
      return;
    }
    setActionError("");
    const res = await fetch("/api/admin/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_submission", userId, day }),
    });
    const json = (await res.json()) as { insights?: ChallengeAdminData; error?: string };
    if (!res.ok) {
      setActionError(json.error || "Unable to delete submission.");
      return;
    }
    if (json.insights) setData(json.insights);
  }

  async function handleResetUserSubmissions(userId: string, authorName: string) {
    if (
      !window.confirm(
        `Reset all checkpoint submissions for ${authorName} back to 0/31?`
      )
    ) {
      return;
    }
    setActionError("");
    const res = await fetch("/api/admin/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_user_submissions", userId }),
    });
    const json = (await res.json()) as { insights?: ChallengeAdminData; error?: string };
    if (!res.ok) {
      setActionError(json.error || "Unable to reset participant submissions.");
      return;
    }
    if (json.insights) setData(json.insights);
  }

  const filteredParticipants = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.participants.filter((p) => {
      if (participantFilter === "verified" && !p.verified) return false;
      if (participantFilter === "pending" && p.verified) return false;
      if (participantFilter === "newsletter" && !p.newsletterSubscribed) return false;
      if (participantFilter === "active" && p.completedDays === 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      );
    });
  }, [data, searchQuery, participantFilter]);

  const filteredSubscribers = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.challengeSubscribers;
    return data.challengeSubscribers.filter(
      (s) =>
        s.email.toLowerCase().includes(q) ||
        Boolean(s.name && s.name.toLowerCase().includes(q)) ||
        s.source.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  function handleExportCsv() {
    if (!data) return;
    const headers = [
      "Name",
      "Email",
      "Verified",
      "Newsletter Subscribed",
      "Completed Days",
      "Progress %",
      "Last Completed",
      "Joined At",
    ];
    const rows = data.participants.map((p) =>
      [
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.email.replace(/"/g, '""')}"`,
        p.verified ? "Yes" : "Pending",
        p.newsletterSubscribed ? "Yes" : "No",
        String(p.completedDays),
        `${p.progressPct}%`,
        p.lastCompletedAt || "",
        p.joinedAt,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `project-31-participants-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const maxSignup = Math.max(1, ...(data?.signupTrend.map((d) => d.count) || [1]));
  const maxDayCount = Math.max(1, ...(data?.dayBreakdown.map((d) => d.count) || [1]));

  return (
    <AdminShell title="Project 31">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-[12.5px] text-[#6E6D6A]">
              Project 31 · Feed Studio, Challenge Insights &amp; Subscribers
            </p>
            {data?.summary.storageBackend && (
              <span className="rounded-full border border-[#EAE8E3] bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#6E6D6A]">
                {data.summary.storageBackend}
              </span>
            )}
          </div>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-[#0E1B2A] sm:text-3xl">
            31-Day SaaS Challenge Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("feed");
              window.setTimeout(() => {
                composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 50);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F04E18] px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#D93D0B]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Post / Poll
          </button>

          <button
            type="button"
            onClick={() => void loadInsights(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE8E3] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#0E1B2A] transition hover:bg-[#FAF9F6] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data || data.participants.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE8E3] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#0E1B2A] transition hover:bg-[#FAF9F6] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <Link
            href="/challenge/portal/project-31"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E1B2A] px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#1E293B]"
          >
            Open Portal
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-10 flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-[#6E6D6A]" />
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-[13.5px] font-medium text-red-700">
          {error}
        </div>
      ) : data ? (
        <>
          {actionError && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-[13px] font-medium text-red-700">
              {actionError}
            </div>
          )}
          {/* 4 KPI Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6D6A]">
                <span>Verified Builders</span>
                <Users className="h-4 w-4 text-[#0E1B2A]" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#0E1B2A] tabular-nums">
                {data.summary.verifiedParticipants}
              </p>
              <p className="mt-1 text-[11.5px] text-[#6E6D6A]">
                {data.summary.totalSignedUp} total signups · {data.summary.pendingVerification}{" "}
                pending verification
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6D6A]">
                <span>Daily Check-ins</span>
                <ListChecks className="h-4 w-4 text-[#16A34A]" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#0E1B2A] tabular-nums">
                {data.summary.totalCheckins}
              </p>
              <p className="mt-1 text-[11.5px] text-[#6E6D6A]">
                {data.summary.activeBuilders} active builders · avg{" "}
                {data.summary.avgCheckpoints} days
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6D6A]">
                <span>Newsletter Subscribers</span>
                <Mail className="h-4 w-4 text-[#F04E18]" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#0E1B2A] tabular-nums">
                {data.summary.challengeSubscribersActive}
              </p>
              <p className="mt-1 text-[11.5px] text-[#6E6D6A]">
                {data.summary.newsletterConversions} converted from portal CTA
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6D6A]">
                <span>Feed Posts &amp; 31/31 Finishers</span>
                <Trophy className="h-4 w-4 text-[#D97706]" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#0E1B2A] tabular-nums">
                {data.summary.feedPostsCount}
                <span className="ml-2 text-base font-semibold text-[#6E6D6A]">
                  posts
                </span>
              </p>
              <p className="mt-1 text-[11.5px] text-[#6E6D6A]">
                {data.summary.finishers31} finishers · {data.summary.questionsCount} questions
              </p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[15px] font-bold text-[#0E1B2A]">
                    14-Day Challenge Signups
                  </h2>
                  <p className="text-[12px] text-[#6E6D6A]">
                    Accounts created over the last 14 days
                  </p>
                </div>
                <span className="text-[12px] font-semibold text-[#0E1B2A] tabular-nums">
                  {data.summary.totalSignedUp} total
                </span>
              </div>

              <div className="mt-5 flex h-32 items-end gap-1.5">
                {data.signupTrend.map((item) => {
                  const pct = Math.max(6, Math.round((item.count / maxSignup) * 100));
                  return (
                    <div
                      key={item.key}
                      className="group flex flex-1 flex-col items-center gap-1"
                      title={`${item.label}: ${item.count}`}
                    >
                      <span className="text-[10px] font-semibold text-[#6E6D6A] opacity-0 transition group-hover:opacity-100">
                        {item.count}
                      </span>
                      <div
                        className={`w-full rounded-t-md transition ${
                          item.count > 0 ? "bg-[#F04E18]" : "bg-[#EFECE6]"
                        }`}
                        style={{ height: `${item.count > 0 ? pct : 6}%` }}
                      />
                      <span className="hidden text-[9.5px] text-[#8C8B87] sm:block">
                        {item.label.split(" ")[1]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[15px] font-bold text-[#0E1B2A]">
                    Day 1–31 Completion Funnel
                  </h2>
                  <p className="text-[12px] text-[#6E6D6A]">
                    Submissions recorded across each checkpoint day
                  </p>
                </div>
                <span className="text-[12px] font-semibold text-[#16A34A] tabular-nums">
                  {data.summary.totalCheckins} logs
                </span>
              </div>

              <div className="mt-5 flex h-32 items-end gap-1">
                {data.dayBreakdown.map((item) => {
                  const pct = Math.max(6, Math.round((item.count / maxDayCount) * 100));
                  return (
                    <div
                      key={item.day}
                      className="group flex flex-1 flex-col items-center gap-1"
                      title={`Day ${item.day}: ${item.count} check-in(s)`}
                    >
                      <div
                        className={`w-full rounded-t-sm transition ${
                          item.count > 0 ? "bg-[#0E1B2A]" : "bg-[#EFECE6]"
                        }`}
                        style={{ height: `${item.count > 0 ? pct : 6}%` }}
                      />
                      {item.day % 5 === 1 || item.day === 31 ? (
                        <span className="text-[9px] font-medium text-[#8C8B87]">
                          {item.day}
                        </span>
                      ) : (
                        <span className="text-[9px] text-transparent">.</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tabs Container */}
          <div className="mt-6 rounded-2xl border border-[#EAE8E3] bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-[#EAE8E3] px-5 py-4 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    {
                      id: "feed",
                      label: `Feed & Polls (${data.feedPosts.length})`,
                    },
                    {
                      id: "participants",
                      label: `Participants (${data.participants.length})`,
                    },
                    {
                      id: "subscribers",
                      label: `Subscribers (${data.challengeSubscribers.length})`,
                    },
                    {
                      id: "submissions",
                      label: `Recent Check-ins (${data.recentSubmissions.length})`,
                    },
                    {
                      id: "questions",
                      label: `Questions (${data.questions.length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                      activeTab === tab.id
                        ? "bg-[#0E1B2A] text-white"
                        : "bg-[#F5F4F0] text-[#6E6D6A] hover:text-[#0E1B2A]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {(activeTab === "participants" || activeTab === "subscribers") && (
                <div className="relative w-full lg:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C8B87]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by name or email..."
                    className="h-9 w-full rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] pl-8.5 pr-3 text-[12.5px] text-[#0E1B2A] placeholder:text-[#8C8B87] focus:border-[#0E1B2A] focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* FEED & POLLS STUDIO TAB */}
            {activeTab === "feed" && (
              <div className="grid grid-cols-1 gap-6 p-5 xl:grid-cols-[440px_1fr]">
                {/* Create Post / Poll Form */}
                <form
                  ref={composerRef}
                  onSubmit={handlePublishPost}
                  className="h-fit rounded-2xl border border-[#EAE8E3] bg-[#FAF9F6] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15.5px] font-bold text-[#0E1B2A]">
                      Create Feed Post or Poll
                    </h2>
                    <span className="rounded-full bg-[#0E1B2A] px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                      Live in Portal
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#6E6D6A]">
                    Published directly to the Project 31 Feed where builders can react, vote, and comment.
                  </p>

                  {/* Post Type Selector */}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {POST_TYPES.map((t) => {
                      const Icon = t.icon;
                      const active = postType === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setPostType(t.id);
                            setPublishError("");
                          }}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-[12.5px] font-semibold transition ${
                            active
                              ? "border-[#0E1B2A] bg-[#0E1B2A] text-white"
                              : "border-[#E5E3DC] bg-white text-[#6E6D6A] hover:text-[#0E1B2A]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {publishError && (
                    <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700">
                      {publishError}
                    </div>
                  )}

                  {publishMessage && (
                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] font-medium text-emerald-700">
                      {publishMessage}
                    </div>
                  )}

                  <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_140px]">
                      <input
                        type="text"
                        maxLength={140}
                        value={postTitle}
                        onChange={(e) => setPostTitle(e.target.value)}
                        placeholder={
                          postType === "poll"
                            ? "Optional short label"
                            : "Headline (e.g., Day 1 Instructions)"
                        }
                        className="h-10 rounded-xl border border-[#E5E3DC] bg-white px-3 text-[13px] text-[#0E1B2A] placeholder:text-[#8C8B87] focus:border-[#0E1B2A] focus:outline-none"
                      />

                      <select
                        value={postDay}
                        onChange={(e) => setPostDay(e.target.value)}
                        aria-label="Tag checkpoint day"
                        className="h-10 rounded-xl border border-[#E5E3DC] bg-white px-2.5 text-[12.5px] font-medium text-[#0E1B2A] focus:border-[#0E1B2A] focus:outline-none"
                      >
                        <option value="">General Update</option>
                        {CHALLENGE_DAYS.map((d) => (
                          <option key={d.day} value={String(d.day)}>
                            Day {d.day}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Conditional Poll Builder */}
                    {postType === "poll" && (
                      <div className="space-y-2.5 rounded-xl border border-[#E5E3DC] bg-white p-3.5">
                        <div>
                          <label className="mb-1 block text-[11.5px] font-semibold text-[#0E1B2A]">
                            Poll Question
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={220}
                            value={pollQuestion}
                            onChange={(e) => setPollQuestion(e.target.value)}
                            placeholder="What stack are you building your SaaS with?"
                            className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 text-[13px] text-[#0E1B2A] placeholder:text-[#8C8B87] focus:border-[#0E1B2A] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-[11.5px] font-semibold text-[#0E1B2A]">
                            Options ({pollOptions.length}/6)
                          </label>
                          {pollOptions.map((opt, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="text"
                                required
                                maxLength={120}
                                value={opt}
                                onChange={(e) =>
                                  setPollOptions((prev) =>
                                    prev.map((v, i) => (i === idx ? e.target.value : v))
                                  )
                                }
                                placeholder={`Option ${idx + 1}`}
                                className="h-9 flex-1 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 text-[13px] text-[#0E1B2A] placeholder:text-[#8C8B87] focus:border-[#0E1B2A] focus:bg-white focus:outline-none"
                              />
                              {pollOptions.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPollOptions((prev) =>
                                      prev.filter((_, i) => i !== idx)
                                    )
                                  }
                                  aria-label="Remove option"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8C8B87] hover:bg-red-50 hover:text-red-600"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          ))}

                          {pollOptions.length < 6 && (
                            <button
                              type="button"
                              onClick={() => setPollOptions((prev) => [...prev, ""])}
                              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#F04E18] hover:underline"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Add Option
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    <textarea
                      required={postType !== "poll"}
                      rows={postType === "poll" ? 2 : 5}
                      maxLength={5000}
                      value={postContent}
                      onChange={(e) => setPostContent(e.target.value)}
                      placeholder={
                        postType === "poll"
                          ? "Optional context or note above your poll..."
                          : postType === "instructions"
                            ? "Write clear step-by-step instructions for today's sprint..."
                            : "Share challenge announcements, kickoff times, or links..."
                      }
                      className="w-full rounded-xl border border-[#E5E3DC] bg-white p-3 text-[13px] leading-relaxed text-[#0E1B2A] placeholder:text-[#8C8B87] focus:border-[#0E1B2A] focus:outline-none"
                    />

                    <input
                      type="url"
                      value={postLinkUrl}
                      onChange={(e) => setPostLinkUrl(e.target.value)}
                      placeholder="Optional resource link (https://...)"
                      className="h-9 w-full rounded-xl border border-[#E5E3DC] bg-white px-3 text-[12.5px] text-[#0E1B2A] placeholder:text-[#8C8B87] focus:border-[#0E1B2A] focus:outline-none"
                    />

                    <div className="flex items-center justify-between pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[#0E1B2A]">
                        <input
                          type="checkbox"
                          checked={postPinned}
                          onChange={(e) => setPostPinned(e.target.checked)}
                          className="h-4 w-4 rounded border-[#D1D5DB] accent-[#0E1B2A]"
                        />
                        Pin to top of Feed
                      </label>

                      <button
                        type="submit"
                        disabled={publishing}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#F04E18] px-4 text-[13px] font-semibold text-white transition hover:bg-[#D93D0B] disabled:opacity-60"
                      >
                        {publishing ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        {postType === "poll" ? "Publish Poll" : "Publish to Feed"}
                      </button>
                    </div>
                  </div>
                </form>

                {/* Published Posts & Live Poll Results */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-[14.5px] font-bold text-[#0E1B2A]">
                      Published Feed Posts &amp; Live Polls ({data.feedPosts.length})
                    </h3>
                  </div>

                  {data.feedPosts.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#E5E3DC] bg-[#FAF9F6] px-6 py-16 text-center">
                      <p className="text-[14px] font-semibold text-[#0E1B2A]">
                        No Feed posts published yet
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#6E6D6A]">
                        Use the composer on the left to publish your first announcement, daily instructions, resource drop, or live poll.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {data.feedPosts.map((post) => (
                        <div
                          key={post.id}
                          className="rounded-2xl border border-[#EAE8E3] bg-[#FAF9F6] p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-[#0E1B2A] px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                                {getPostTypeLabel(post.postType)}
                              </span>
                              {post.pinned && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800">
                                  <Pin className="h-2.5 w-2.5" />
                                  Pinned
                                </span>
                              )}
                              {post.day !== null && (
                                <span className="rounded-full border border-[#E5E3DC] bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0E1B2A]">
                                  Day {post.day}
                                </span>
                              )}
                              <span className="text-[11.5px] text-[#6E6D6A]">
                                {formatShort(post.createdAt)} · 👏 {post.celebrateCount} · 💬{" "}
                                {post.comments.length}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleTogglePin(post.id)}
                                title={post.pinned ? "Unpin" : "Pin to top"}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E3DC] bg-white px-2.5 text-[11.5px] font-semibold text-[#0E1B2A] hover:bg-[#F5F4F0]"
                              >
                                {post.pinned ? (
                                  <>
                                    <PinOff className="h-3 w-3" />
                                    Unpin
                                  </>
                                ) : (
                                  <>
                                    <Pin className="h-3 w-3" />
                                    Pin
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeletePost(post.id)}
                                title="Delete post"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E3DC] bg-white text-[#8C8B87] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {post.title && (
                            <h4 className="mt-3 text-[15.5px] font-bold text-[#0E1B2A]">
                              {post.title}
                            </h4>
                          )}

                          {post.content && (
                            <p className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-[#1F2937]">
                              {post.content}
                            </p>
                          )}

                          {post.poll && (
                            <div className="mt-3 rounded-xl border border-[#EAE8E3] bg-white p-3.5">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[13.5px] font-bold text-[#0E1B2A]">
                                  {post.poll.question}
                                </p>
                                <span className="text-[11.5px] font-semibold text-[#6E6D6A] tabular-nums">
                                  {post.poll.totalVotes}{" "}
                                  {post.poll.totalVotes === 1 ? "vote" : "votes"}
                                </span>
                              </div>
                              <div className="mt-2.5 space-y-2">
                                {post.poll.options.map((opt) => (
                                  <div key={opt.id} className="space-y-1">
                                    <div className="flex items-center justify-between text-[12.5px]">
                                      <span className="font-medium text-[#0E1B2A]">
                                        {opt.label}
                                      </span>
                                      <span className="font-semibold text-[#6E6D6A] tabular-nums">
                                        {opt.votes} ({opt.pct}%)
                                      </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                                      <div
                                        className="h-full rounded-full bg-[#F04E18] transition-all"
                                        style={{ width: `${opt.pct}%` }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {post.linkUrl && (
                            <a
                              href={post.linkUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#F04E18] hover:underline"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              {post.linkUrl}
                            </a>
                          )}

                          {post.comments.length > 0 && (
                            <div className="mt-3 space-y-1.5 border-t border-[#EAE8E3] pt-3">
                              {post.comments.map((c) => (
                                <div
                                  key={c.id}
                                  className="flex items-start justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[12.5px]"
                                >
                                  <div>
                                    <span className="font-semibold text-[#0E1B2A]">
                                      {c.authorName}:
                                    </span>{" "}
                                    <span className="text-[#374151]">{c.content}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteComment(c.id)}
                                    aria-label="Delete comment"
                                    className="text-[#8C8B87] hover:text-red-600"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "participants" && (
              <div className="p-5">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "verified", label: "Verified" },
                      { id: "pending", label: "Pending" },
                      { id: "newsletter", label: "On Newsletter" },
                      { id: "active", label: "Active (1+ Days)" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setParticipantFilter(f.id)}
                      className={`rounded-full border px-3 py-1 text-[11.5px] font-semibold transition ${
                        participantFilter === f.id
                          ? "border-[#0E1B2A] bg-[#0E1B2A] text-white"
                          : "border-[#E5E3DC] bg-white text-[#6E6D6A] hover:text-[#0E1B2A]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filteredParticipants.length === 0 ? (
                  <p className="py-10 text-center text-[13px] text-[#6E6D6A]">
                    No participants match the current filter.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-[#EAE8E3] text-[11.5px] font-semibold text-[#6E6D6A] uppercase">
                          <th className="pb-3 pr-4">Builder</th>
                          <th className="pb-3 pr-4">Status</th>
                          <th className="pb-3 pr-4">SaaS Vibes Newsletter</th>
                          <th className="pb-3 pr-4">Progress</th>
                          <th className="pb-3 text-right">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2F0EB]">
                        {filteredParticipants.map((p) => (
                          <tr key={p.id} className="hover:bg-[#FAF9F6]">
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-3">
                                <ParticipantAvatar
                                  name={p.name}
                                  color={p.avatarColor}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#0E1B2A]">{p.name}</p>
                                  <p className="text-[12px] text-[#6E6D6A]">{p.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 pr-4">
                              {p.verified ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Verified
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-amber-700">
                                  Pending
                                </span>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              {p.newsletterSubscribed ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#F04E18]">
                                  <Mail className="h-3 w-3" />
                                  Subscribed
                                </span>
                              ) : (
                                <span className="text-[12px] text-[#8C8B87]">Not yet</span>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-3">
                                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#EFECE6]">
                                  <div
                                    className="h-full rounded-full bg-[#16A34A]"
                                    style={{ width: `${p.progressPct}%` }}
                                  />
                                </div>
                                <span className="font-semibold text-[#0E1B2A] tabular-nums">
                                  {p.completedDays}/31
                                </span>
                                {p.completedDays > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handleResetUserSubmissions(p.id, p.name)}
                                    className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-100"
                                  >
                                    Reset to 0
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-3 text-right text-[12px] text-[#6E6D6A]">
                              {formatShort(p.joinedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "subscribers" && (
              <div className="p-5">
                {filteredSubscribers.length === 0 ? (
                  <p className="py-10 text-center text-[13px] text-[#6E6D6A]">
                    No challenge-sourced newsletter subscribers yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[660px] text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-[#EAE8E3] text-[11.5px] font-semibold text-[#6E6D6A] uppercase">
                          <th className="pb-3 pr-4">Subscriber</th>
                          <th className="pb-3 pr-4">Source</th>
                          <th className="pb-3 pr-4">Tags</th>
                          <th className="pb-3 pr-4">Status</th>
                          <th className="pb-3 text-right">Subscribed</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2F0EB]">
                        {filteredSubscribers.map((sub) => (
                          <tr key={sub.id} className="hover:bg-[#FAF9F6]">
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-[#0E1B2A]">{sub.email}</p>
                              {sub.name && (
                                <p className="text-[12px] text-[#6E6D6A]">{sub.name}</p>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              <span className="rounded-md bg-[#F5F4F0] px-2 py-0.5 font-mono text-[11.5px] text-[#0E1B2A]">
                                {sub.source}
                              </span>
                            </td>
                            <td className="py-3 pr-4">
                              <div className="flex flex-wrap gap-1">
                                {sub.tags.map((t) => (
                                  <span
                                    key={t}
                                    className="rounded-full border border-[#E5E3DC] px-2 py-0.5 text-[10.5px] text-[#6E6D6A]"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                                  sub.status === "active"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-zinc-100 text-zinc-600"
                                }`}
                              >
                                {sub.status}
                              </span>
                            </td>
                            <td className="py-3 text-right text-[12px] text-[#6E6D6A]">
                              {formatShort(sub.subscribedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "submissions" && (
              <div className="p-5">
                {data.recentSubmissions.length === 0 ? (
                  <p className="py-10 text-center text-[13px] text-[#6E6D6A]">
                    No daily checkpoint submissions logged yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.recentSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="rounded-xl border border-[#EAE8E3] bg-[#FAF9F6] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <ParticipantAvatar
                              name={sub.authorName}
                              color={sub.avatarColor}
                              size="sm"
                            />
                            <div>
                              <span className="text-[13.5px] font-semibold text-[#0E1B2A]">
                                {sub.authorName}
                              </span>
                              {sub.authorEmail && (
                                <span className="ml-2 text-[12px] text-[#6E6D6A]">
                                  {sub.authorEmail}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#0E1B2A] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                              Day {sub.day}
                            </span>
                            {sub.isLate && (
                              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                                Late
                              </span>
                            )}
                            <span className="text-[11.5px] text-[#8C8B87]">
                              {formatShort(sub.completedAt)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSubmission(sub.userId, sub.day, sub.authorName)}
                              aria-label={`Delete Day ${sub.day} submission by ${sub.authorName}`}
                              className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </button>
                          </div>
                        </div>

                        <p className="mt-2.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-[#1F2937]">
                          {sub.content}
                        </p>

                        {sub.projectUrl && (
                          <a
                            href={sub.projectUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#F04E18] hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {sub.projectUrl}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "questions" && (
              <div className="p-5">
                {data.questions.length === 0 ? (
                  <p className="py-10 text-center text-[13px] text-[#6E6D6A]">
                    No questions asked by challenge participants yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.questions.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-[#EAE8E3] bg-[#FAF9F6] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0E1B2A]">
                            <MessageSquare className="h-3.5 w-3.5 text-[#F04E18]" />
                            {q.authorName}
                          </span>
                          <span className="text-[11.5px] text-[#8C8B87]">
                            {formatShort(q.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 text-[13.5px] text-[#374151]">{q.question}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      ) : null}
    </AdminShell>
  );
}
