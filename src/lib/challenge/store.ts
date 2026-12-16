import { createClient } from "@/lib/supabase/client";
import { ORGANIZER_EMAIL } from "@/lib/challenge/config";

export interface ChallengeUser {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  mode: "supabase" | "session" | "demo";
}

export interface CheckpointSubmission {
  id: string;
  userId: string;
  day: number;
  content: string;
  projectUrl: string | null;
  isPublic: boolean;
  isLate: boolean;
  completedAt: string;
  updatedAt: string;
}

export type FeedPostType = "announcement" | "instructions" | "poll" | "resource";

export interface FeedPollOption {
  id: string;
  label: string;
  votes: number;
  pct: number;
}

export interface FeedPoll {
  question: string;
  totalVotes: number;
  userVotedOptionId: string | null;
  options: FeedPollOption[];
}

export interface FeedComment {
  id: string;
  userId: string;
  authorName: string;
  avatarColor: string;
  content: string;
  createdAt: string;
  canDelete?: boolean;
}

export interface FeedEntry {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl: string;
  postType: FeedPostType;
  title: string;
  day: number | null;
  content: string;
  linkUrl: string | null;
  pinned: boolean;
  poll?: FeedPoll | null;
  createdAt: string;
  celebrateCount: number;
  celebratedByMe: boolean;
  comments: FeedComment[];
}

export interface ParticipantRow {
  id: string;
  rank: number;
  name: string;
  email?: string;
  avatarColor: string;
  completedDays: number;
  lastCompletedAt?: string | null;
  joinedAt?: string;
  isCurrentUser?: boolean;
}

export interface InboxMessage {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface ChallengeQuestionRecord {
  id: string;
  authorName: string;
  question: string;
  createdAt: string;
}

export interface ChallengeState {
  user: ChallengeUser | null;
  submissionsByDay: Record<number, CheckpointSubmission>;
  feed: FeedEntry[];
  participants: ParticipantRow[];
  inbox: InboxMessage[];
  questions: ChallengeQuestionRecord[];
  updatedAt?: string;
  storageBackend?: string;
}

const DEMO_USER_KEY = "project31_demo_user_v1";
const ORGANIZER_PREVIEW_KEY = "project31_organizer_preview_v1";

export function isChallengeOrganizer(user: ChallengeUser | null): boolean {
  return Boolean(user?.email && user.email.toLowerCase() === ORGANIZER_EMAIL);
}

export function getOrganizerPreviewMode(user: ChallengeUser | null): boolean {
  if (!isChallengeOrganizer(user) || typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(ORGANIZER_PREVIEW_KEY) === "true";
  } catch {
    return false;
  }
}

export function setOrganizerPreviewMode(user: ChallengeUser | null, enabled: boolean) {
  if (!isChallengeOrganizer(user) || typeof window === "undefined") return;
  try {
    if (enabled) {
      window.sessionStorage.setItem(ORGANIZER_PREVIEW_KEY, "true");
    } else {
      window.sessionStorage.removeItem(ORGANIZER_PREVIEW_KEY);
    }
  } catch {
    // Ignore
  }
}

export async function getChallengeUser(): Promise<ChallengeUser | null> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(DEMO_USER_KEY);
  }
  try {
    const res = await fetch("/api/challenge/auth", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { user?: ChallengeUser | null };
      if (data.user) {
        return data.user;
      }
    }
  } catch {
    // Unauthenticated
  }

  return null;
}

export async function signUpWithEmail(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{ needsConfirmation?: boolean; email?: string; user?: ChallengeUser; error?: string }> {
  const cleanName = params.name.trim() || params.email.split("@")[0];
  const cleanEmail = params.email.trim().toLowerCase();

  try {
    const res = await fetch("/api/challenge/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "signup",
        name: cleanName,
        email: cleanEmail,
        password: params.password,
      }),
    });

    const data = (await res.json()) as {
      needsConfirmation?: boolean;
      email?: string;
      user?: ChallengeUser;
      error?: string;
    };
    if (!res.ok) {
      return { error: data.error || "Unable to create account right now." };
    }

    if (data.needsConfirmation) {
      return { needsConfirmation: true, email: data.email || cleanEmail };
    }

    if (data.user) {
      return { user: data.user };
    }

    return { error: "Unable to create account right now." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to create account right now.",
    };
  }
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
}): Promise<{ user?: ChallengeUser; unverified?: boolean; error?: string }> {
  const cleanEmail = params.email.trim().toLowerCase();
  try {
    const res = await fetch("/api/challenge/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "login",
        email: cleanEmail,
        password: params.password,
      }),
    });

    const data = (await res.json()) as {
      user?: ChallengeUser;
      unverified?: boolean;
      error?: string;
    };
    if (!res.ok || !data.user) {
      return {
        error: data.error || "Invalid email or password.",
        unverified: Boolean(data.unverified),
      };
    }

    return { user: data.user };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to sign in right now.",
    };
  }
}

export async function resendConfirmationEmail(
  email: string
): Promise<{ ok?: boolean; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  try {
    const res = await fetch("/api/challenge/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resend", email: cleanEmail }),
    });
    const data = (await res.json()) as { needsConfirmation?: boolean; error?: string };
    if (!res.ok) {
      return { error: data.error || "Unable to resend confirmation email." };
    }
    return { ok: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to resend confirmation email.",
    };
  }
}

export async function requestPasswordReset(
  email: string
): Promise<{ ok?: boolean; message?: string; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  try {
    const res = await fetch("/api/challenge/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "forgot", email: cleanEmail }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    if (!res.ok) {
      return { error: data.error || "Unable to send reset link." };
    }
    return { ok: true, message: data.message };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to send reset link.",
    };
  }
}

export async function resetPasswordWithToken(params: {
  token: string;
  password: string;
}): Promise<{ user?: ChallengeUser; error?: string }> {
  try {
    const res = await fetch("/api/challenge/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reset",
        token: params.token,
        password: params.password,
      }),
    });
    const data = (await res.json()) as { user?: ChallengeUser; error?: string };
    if (!res.ok || !data.user) {
      return { error: data.error || "Unable to reset password." };
    }
    return { user: data.user };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to reset password.",
    };
  }
}

export async function updateChallengeProfile(params: {
  name: string;
}): Promise<{ user?: ChallengeUser; error?: string }> {
  const cleanName = params.name.trim();
  if (!cleanName || cleanName.length > 60) {
    return { error: "Name must be between 1 and 60 characters." };
  }

  try {
    const res = await fetch("/api/challenge/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_profile",
        name: cleanName,
      }),
    });
    const data = (await res.json()) as { user?: ChallengeUser; error?: string };
    if (!res.ok || !data.user) {
      return { error: data.error || "Unable to update profile." };
    }
    return { user: data.user };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to update profile.",
    };
  }
}

export async function signOutChallenge() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(DEMO_USER_KEY);
    window.sessionStorage.removeItem(ORGANIZER_PREVIEW_KEY);
  }
  try {
    await fetch("/api/challenge/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
  } catch {
    // Safe fallback
  }
}

export async function loadChallengeState(user: ChallengeUser | null): Promise<ChallengeState> {
  if (!user) {
    return {
      user: null,
      submissionsByDay: {},
      feed: [],
      participants: [],
      inbox: [],
      questions: [],
    };
  }

  try {
    const res = await fetch("/api/challenge/state", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as ChallengeState;
      return {
        user: data.user || user,
        submissionsByDay: data.submissionsByDay || {},
        feed: Array.isArray(data.feed) ? data.feed : [],
        participants: Array.isArray(data.participants) ? data.participants : [],
        inbox: Array.isArray(data.inbox) ? data.inbox : [],
        questions: Array.isArray(data.questions) ? data.questions : [],
        updatedAt: data.updatedAt,
        storageBackend: data.storageBackend,
      };
    }
  } catch {
    // Return minimal verified self-state on temporary network drop (no dummy data)
  }

  return {
    user,
    submissionsByDay: {},
    feed: [],
    participants: [
      {
        id: user.id,
        rank: 1,
        name: user.name,
        email: user.email,
        avatarColor: user.avatarColor,
        completedDays: 0,
        isCurrentUser: true,
      },
    ],
    inbox: [],
    questions: [],
  };
}

export async function saveSubmission(params: {
  user: ChallengeUser;
  day: number;
  content: string;
  projectUrl?: string;
  isPublic?: boolean;
  isLate?: boolean;
  organizerOverride?: boolean;
}): Promise<{ submission?: CheckpointSubmission; error?: string }> {
  const cleanContent = params.content.trim();
  if (!cleanContent) {
    return { error: "Please write what you worked on today before submitting." };
  }

  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submit",
        day: params.day,
        content: cleanContent,
        projectUrl: params.projectUrl?.trim() || null,
        isPublic: params.isPublic ?? true,
        tzOffsetMinutes:
          typeof window !== "undefined" ? new Date().getTimezoneOffset() : 0,
        organizerOverride: Boolean(
          params.organizerOverride && isChallengeOrganizer(params.user)
        ),
      }),
    });

    const data = (await res.json()) as {
      submission?: CheckpointSubmission;
      error?: string;
    };

    if (!res.ok || !data.submission) {
      return { error: data.error || "Unable to save checkpoint submission." };
    }

    return { submission: data.submission };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to save checkpoint submission.",
    };
  }
}

export async function deleteSubmission(params: {
  day: number;
}): Promise<{ ok?: boolean; state?: ChallengeState; error?: string }> {
  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_submission",
        day: params.day,
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      state?: ChallengeState;
      error?: string;
    };
    if (!res.ok) {
      return { error: data.error || "Unable to delete checkpoint submission." };
    }
    return { ok: true, state: data.state };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to delete checkpoint submission.",
    };
  }
}

export async function resetMySubmissions(): Promise<{
  ok?: boolean;
  state?: ChallengeState;
  error?: string;
}> {
  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reset_my_submissions",
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      state?: ChallengeState;
      error?: string;
    };
    if (!res.ok) {
      return { error: data.error || "Unable to reset checkpoint submissions." };
    }
    return { ok: true, state: data.state };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Unable to reset checkpoint submissions.",
    };
  }
}

export async function markAllInboxRead(_userId: string) {
  try {
    await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_inbox_read" }),
    });
  } catch {
    // Ignore
  }
}

export async function toggleFeedReaction(params: {
  user: ChallengeUser;
  submissionId: string;
  currentlyCelebrated: boolean;
}) {
  try {
    await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "react",
        postId: params.submissionId,
      }),
    });
  } catch {
    // Ignore
  }
}

export async function createFeedPost(params: {
  postType?: FeedPostType;
  title?: string;
  content: string;
  day?: number | null;
  linkUrl?: string;
  pinned?: boolean;
  pollQuestion?: string;
  pollOptions?: string[];
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_feed_post",
        postType: params.postType || "announcement",
        title: params.title?.trim() || "",
        content: params.content,
        day: params.day ?? null,
        linkUrl: params.linkUrl?.trim() || null,
        pinned: Boolean(params.pinned),
        pollQuestion: params.pollQuestion?.trim() || null,
        pollOptions: params.pollOptions || [],
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || "Unable to publish post." };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to publish post.",
    };
  }
}

export async function voteOnPoll(params: {
  postId: string;
  optionId: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "vote_poll",
        postId: params.postId,
        optionId: params.optionId,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || "Unable to submit vote." };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to submit vote.",
    };
  }
}

export async function deleteFeedPost(
  postId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_feed_post",
        postId,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || "Unable to delete post." };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to delete post.",
    };
  }
}

export async function commentOnFeedPost(params: {
  postId: string;
  content: string;
}): Promise<{ ok: boolean; error?: string }> {
  const clean = params.content.trim();
  if (!clean) return { ok: false, error: "Please write a comment first." };
  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "comment_feed_post",
        postId: params.postId,
        content: clean,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || "Unable to add comment." };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to add comment.",
    };
  }
}

export async function deleteFeedComment(
  commentId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_feed_comment",
        commentId,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || "Unable to delete comment." };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to delete comment.",
    };
  }
}

export async function askOrganizerQuestion(params: {
  user: ChallengeUser | null;
  question: string;
}): Promise<{ ok: boolean; error?: string }> {
  const clean = params.question.trim();
  if (!clean) return { ok: false, error: "Please write a question first." };

  try {
    const res = await fetch("/api/challenge/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "question",
        question: clean,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || "Unable to send question." };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to send question.",
    };
  }
}

export function subscribeToChallengeUpdates(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  let active = true;
  const trigger = () => {
    if (active) onUpdate();
  };

  let supabaseChannel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
    null;
  let supabaseClient: ReturnType<typeof createClient> | null = null;

  try {
    supabaseClient = createClient();
    supabaseChannel = supabaseClient
      .channel("project-31-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "challenge_profiles" },
        trigger
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "challenge_submissions" },
        trigger
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "challenge_reactions" },
        trigger
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "site_settings",
          filter: "id=eq.project_31_state",
        },
        trigger
      )
      .subscribe();
  } catch {
    // Fallback to live polling below when Realtime isn't enabled
  }

  const intervalId = window.setInterval(() => {
    if (document.visibilityState === "visible") {
      trigger();
    }
  }, 5000);

  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      trigger();
    }
  };

  window.addEventListener("focus", trigger);
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    active = false;
    window.clearInterval(intervalId);
    window.removeEventListener("focus", trigger);
    document.removeEventListener("visibilitychange", onVisibility);
    if (supabaseChannel && supabaseClient) {
      try {
        void supabaseClient.removeChannel(supabaseChannel);
      } catch {
        // Ignore cleanup errors
      }
    }
  };
}
