import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { promises as fs } from "node:fs";
import { randomBytes } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import {
  ORGANIZER_EMAIL,
  PROJECT_31_CONFIG,
  pickAvatarColor,
} from "@/lib/challenge/config";
import type { ApiChallengeUser } from "@/lib/challenge/session";

const DB_FILE_PATH = "/tmp/p31_challenge_db.json";
const LEGACY_ACCOUNTS_PATH = "/tmp/p31_challenge_accounts.json";
const SETTINGS_ROW_ID = "project_31_state";

export interface ChallengeDbAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  verified: boolean;
  avatarColor: string;
  createdAt: string;
}

export interface ChallengeDbSubmission {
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

export interface ChallengeDbReaction {
  id: string;
  submissionId: string;
  userId: string;
  createdAt: string;
}

export interface ChallengeDbQuestion {
  id: string;
  userId: string | null;
  authorName: string;
  question: string;
  createdAt: string;
}

export interface ChallengeDbInboxMessage {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export type ChallengeFeedPostType =
  | "announcement"
  | "instructions"
  | "poll"
  | "resource";

export interface ChallengeDbPollOption {
  id: string;
  label: string;
}

export interface ChallengeDbFeedPost {
  id: string;
  authorId: string;
  authorName: string;
  postType: ChallengeFeedPostType;
  day: number | null;
  title: string;
  content: string;
  linkUrl: string | null;
  pinned: boolean;
  pollQuestion: string | null;
  pollOptions: ChallengeDbPollOption[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChallengeDbFeedComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  avatarColor: string;
  content: string;
  createdAt: string;
}

export interface ChallengeDbSnapshot {
  accounts: Record<string, ChallengeDbAccount>; // keyed by lowercased email
  submissions: Record<string, ChallengeDbSubmission>; // keyed by `${userId}:${day}`
  reactions: Record<string, ChallengeDbReaction>; // keyed by `${postId}:${userId}`
  feedPosts: ChallengeDbFeedPost[];
  feedComments: ChallengeDbFeedComment[];
  pollVotes: Record<string, string>; // keyed by `${postId}:${userId}` -> optionId
  questions: ChallengeDbQuestion[];
  inboxByUser: Record<string, ChallengeDbInboxMessage[]>;
  updatedAt: string;
}

interface LegacyStoredAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  verified?: boolean;
  createdAt?: string;
}

export type StorageBackend = "supabase-tables" | "supabase-settings" | "server-file";

function emptySnapshot(): ChallengeDbSnapshot {
  return {
    accounts: {},
    submissions: {},
    reactions: {},
    feedPosts: [],
    feedComments: [],
    pollVotes: {},
    questions: [],
    inboxByUser: {},
    updatedAt: new Date().toISOString(),
  };
}

function isMissingTableError(
  err: { code?: string; message?: string; status?: number } | null
): boolean {
  if (!err) return false;
  const code = err.code || "";
  const msg = (err.message || "").toLowerCase();
  return (
    err.status === 404 ||
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache") ||
    msg.includes("not found")
  );
}

async function getServerSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (supabaseUrl && serviceRoleKey) {
    return {
      client: createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      }),
      hasServiceRole: true,
    };
  }
  return {
    client: await createClient(),
    hasServiceRole: false,
  };
}

function normalizeSnapshot(raw: Partial<ChallengeDbSnapshot> | null | undefined): ChallengeDbSnapshot {
  const base = emptySnapshot();
  if (!raw || typeof raw !== "object") return base;

  const accounts: Record<string, ChallengeDbAccount> = {};
  if (raw.accounts && typeof raw.accounts === "object") {
    for (const [k, val] of Object.entries(raw.accounts)) {
      if (!val || typeof val !== "object" || !val.email) continue;
      const cleanEmail = String(val.email || k).trim().toLowerCase();
      accounts[cleanEmail] = {
        id: String(val.id || `p31-${randomBytes(8).toString("hex")}`),
        name: String(val.name || cleanEmail.split("@")[0]),
        email: cleanEmail,
        passwordHash: String(val.passwordHash || ""),
        verified: Boolean(val.verified),
        avatarColor: String(val.avatarColor || pickAvatarColor(cleanEmail)),
        createdAt: String(val.createdAt || new Date().toISOString()),
      };
    }
  }

  const normalizedPosts: ChallengeDbFeedPost[] = Array.isArray(raw.feedPosts)
    ? raw.feedPosts.map((p) => ({
        id: String(p.id),
        authorId: String(p.authorId || ""),
        authorName: String(p.authorName || PROJECT_31_CONFIG.organizer.name),
        postType:
          p.postType === "instructions" ||
          p.postType === "poll" ||
          p.postType === "resource"
            ? p.postType
            : "announcement",
        day: typeof p.day === "number" ? p.day : null,
        title: String(p.title || ""),
        content: String(p.content || ""),
        linkUrl: p.linkUrl ? String(p.linkUrl) : null,
        pinned: Boolean(p.pinned),
        pollQuestion: p.pollQuestion ? String(p.pollQuestion) : null,
        pollOptions: Array.isArray(p.pollOptions) ? p.pollOptions : null,
        createdAt: String(p.createdAt || base.updatedAt),
        updatedAt: String(p.updatedAt || p.createdAt || base.updatedAt),
      }))
    : [];

  return {
    accounts,
    submissions:
      raw.submissions && typeof raw.submissions === "object" ? raw.submissions : {},
    reactions:
      raw.reactions && typeof raw.reactions === "object" ? raw.reactions : {},
    feedPosts: normalizedPosts,
    feedComments: Array.isArray(raw.feedComments) ? raw.feedComments : [],
    pollVotes:
      raw.pollVotes && typeof raw.pollVotes === "object" ? raw.pollVotes : {},
    questions: Array.isArray(raw.questions) ? raw.questions : [],
    inboxByUser:
      raw.inboxByUser && typeof raw.inboxByUser === "object" ? raw.inboxByUser : {},
    updatedAt: String(raw.updatedAt || base.updatedAt),
  };
}

function mergeSnapshots(a: ChallengeDbSnapshot, b: ChallengeDbSnapshot): ChallengeDbSnapshot {
  const mergedAccounts: Record<string, ChallengeDbAccount> = { ...a.accounts };
  for (const [email, accB] of Object.entries(b.accounts)) {
    const accA = mergedAccounts[email];
    if (!accA) {
      mergedAccounts[email] = accB;
    } else {
      mergedAccounts[email] = {
        id: accA.id || accB.id,
        name: accB.name || accA.name,
        email,
        passwordHash: accB.passwordHash || accA.passwordHash,
        verified: accA.verified || accB.verified,
        avatarColor: accA.avatarColor || accB.avatarColor || pickAvatarColor(email),
        createdAt:
          new Date(accA.createdAt).getTime() <= new Date(accB.createdAt).getTime()
            ? accA.createdAt
            : accB.createdAt,
      };
    }
  }

  const mergedSubs: Record<string, ChallengeDbSubmission> = { ...a.submissions };
  for (const [key, subB] of Object.entries(b.submissions)) {
    const subA = mergedSubs[key];
    if (!subA) {
      mergedSubs[key] = subB;
    } else {
      const tA = new Date(subA.updatedAt || subA.completedAt).getTime();
      const tB = new Date(subB.updatedAt || subB.completedAt).getTime();
      mergedSubs[key] = tB >= tA ? subB : subA;
    }
  }

  const mergedReactions: Record<string, ChallengeDbReaction> = {
    ...a.reactions,
    ...b.reactions,
  };

  const postsMap = new Map<string, ChallengeDbFeedPost>();
  for (const p of [...a.feedPosts, ...b.feedPosts]) {
    if (!p?.id) continue;
    const prev = postsMap.get(p.id);
    if (!prev) {
      postsMap.set(p.id, p);
    } else {
      const tPrev = new Date(prev.updatedAt || prev.createdAt).getTime();
      const tNext = new Date(p.updatedAt || p.createdAt).getTime();
      postsMap.set(p.id, tNext >= tPrev ? p : prev);
    }
  }
  const mergedFeedPosts = Array.from(postsMap.values()).sort((x, y) => {
    if (x.pinned !== y.pinned) return x.pinned ? -1 : 1;
    return new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime();
  });

  const commentsMap = new Map<string, ChallengeDbFeedComment>();
  for (const c of [...a.feedComments, ...b.feedComments]) {
    if (c?.id) commentsMap.set(c.id, c);
  }
  const mergedFeedComments = Array.from(commentsMap.values()).sort(
    (x, y) => new Date(x.createdAt).getTime() - new Date(y.createdAt).getTime()
  );

  const questionsMap = new Map<string, ChallengeDbQuestion>();
  for (const q of [...a.questions, ...b.questions]) {
    if (q?.id) questionsMap.set(q.id, q);
  }
  const mergedQuestions = Array.from(questionsMap.values())
    .sort((x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime())
    .slice(0, 50);

  const mergedInbox: Record<string, ChallengeDbInboxMessage[]> = { ...a.inboxByUser };
  for (const [uid, msgs] of Object.entries(b.inboxByUser)) {
    const existingMap = new Map<string, ChallengeDbInboxMessage>();
    for (const m of mergedInbox[uid] || []) {
      existingMap.set(m.id, m);
    }
    for (const m of msgs || []) {
      const prev = existingMap.get(m.id);
      existingMap.set(m.id, prev ? { ...m, read: prev.read || m.read } : m);
    }
    mergedInbox[uid] = Array.from(existingMap.values())
      .sort((x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime())
      .slice(0, 30);
  }

  const mergedPollVotes: Record<string, string> = {
    ...a.pollVotes,
    ...b.pollVotes,
  };

  return {
    accounts: mergedAccounts,
    submissions: mergedSubs,
    reactions: mergedReactions,
    feedPosts: mergedFeedPosts,
    feedComments: mergedFeedComments,
    pollVotes: mergedPollVotes,
    questions: mergedQuestions,
    inboxByUser: mergedInbox,
    updatedAt: new Date().toISOString(),
  };
}

async function readLocalDbFile(): Promise<ChallengeDbSnapshot> {
  try {
    const raw = await fs.readFile(DB_FILE_PATH, "utf8");
    return normalizeSnapshot(JSON.parse(raw) as Partial<ChallengeDbSnapshot>);
  } catch {
    return emptySnapshot();
  }
}

async function readLegacyAccountsFile(): Promise<Record<string, ChallengeDbAccount>> {
  try {
    const raw = await fs.readFile(LEGACY_ACCOUNTS_PATH, "utf8");
    const parsed = JSON.parse(raw) as Record<string, LegacyStoredAccount>;
    const out: Record<string, ChallengeDbAccount> = {};
    for (const [k, v] of Object.entries(parsed || {})) {
      if (!v || !v.email) continue;
      const cleanEmail = String(v.email || k).trim().toLowerCase();
      out[cleanEmail] = {
        id: String(v.id || `p31-${randomBytes(8).toString("hex")}`),
        name: String(v.name || cleanEmail.split("@")[0]),
        email: cleanEmail,
        passwordHash: String(v.passwordHash || ""),
        verified: Boolean(v.verified),
        avatarColor: pickAvatarColor(cleanEmail),
        createdAt: String(v.createdAt || new Date().toISOString()),
      };
    }
    return out;
  } catch {
    return {};
  }
}

async function writeLocalDbFiles(snapshot: ChallengeDbSnapshot) {
  try {
    await fs.writeFile(DB_FILE_PATH, JSON.stringify(snapshot, null, 2), "utf8");
  } catch {
    // Non-fatal in read-only runtimes
  }
  try {
    // Keep legacy accounts file synced so older readers never diverge
    await fs.writeFile(
      LEGACY_ACCOUNTS_PATH,
      JSON.stringify(snapshot.accounts, null, 2),
      "utf8"
    );
  } catch {
    // Non-fatal
  }
}

async function tryReadSettingsSnapshot(): Promise<{
  snapshot: ChallengeDbSnapshot | null;
  reachable: boolean;
}> {
  try {
    const { client } = await getServerSupabase();
    const { data, error } = await client
      .from("site_settings")
      .select("bio")
      .eq("id", SETTINGS_ROW_ID)
      .maybeSingle();
    if (error) {
      return { snapshot: null, reachable: !isMissingTableError(error) };
    }
    if (!data?.bio) {
      return { snapshot: null, reachable: true };
    }
    return {
      snapshot: normalizeSnapshot(JSON.parse(String(data.bio)) as Partial<ChallengeDbSnapshot>),
      reachable: true,
    };
  } catch {
    return { snapshot: null, reachable: false };
  }
}

async function tryWriteSettingsSnapshot(snapshot: ChallengeDbSnapshot): Promise<boolean> {
  try {
    const { client } = await getServerSupabase();
    const payload = {
      id: SETTINGS_ROW_ID,
      owner_name: "Project 31",
      owner_handle: "project-31",
      location: "project-31-realtime-state",
      bio: JSON.stringify(snapshot),
      publication_name: "SaaS Vibes",
      publication_tagline: "Project 31 Cohort State",
      sender_name: "SaaS Vibes",
      sender_email: "hello@ankurfulzele.in",
      twitter_url: "https://x.com/AnkurBuilds",
      updated_at: snapshot.updatedAt,
    };
    const { error } = await client
      .from("site_settings")
      .upsert(payload, { onConflict: "id" });
    return !error;
  } catch {
    return false;
  }
}

async function tryReadDedicatedTables(): Promise<{
  available: boolean;
  snapshot?: ChallengeDbSnapshot;
}> {
  try {
    const { client } = await getServerSupabase();
    const [
      profilesRes,
      subsRes,
      reactionsRes,
      questionsRes,
      feedPostsRes,
      feedCommentsRes,
      pollVotesRes,
    ] = await Promise.all([
      client.from("challenge_profiles").select("*"),
      client
        .from("challenge_submissions")
        .select("*")
        .eq("challenge_slug", PROJECT_31_CONFIG.slug),
      client.from("challenge_reactions").select("*"),
      client
        .from("challenge_questions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      client
        .from("challenge_feed_posts")
        .select("*")
        .order("created_at", { ascending: false }),
      client
        .from("challenge_feed_comments")
        .select("*")
        .order("created_at", { ascending: true }),
      client.from("challenge_poll_votes").select("*"),
    ]);

    if (profilesRes.error && isMissingTableError(profilesRes.error)) {
      return { available: false };
    }
    if (profilesRes.error || subsRes.error) {
      return { available: false };
    }

    const accounts: Record<string, ChallengeDbAccount> = {};
    for (const row of profilesRes.data || []) {
      const email = String(row.email || "").trim().toLowerCase();
      if (!email) continue;
      accounts[email] = {
        id: String(row.id),
        name: String(row.display_name || email.split("@")[0]),
        email,
        passwordHash: String(row.password_hash || ""),
        verified: row.verified !== false,
        avatarColor: String(row.avatar_color || pickAvatarColor(email)),
        createdAt: String(row.joined_at || new Date().toISOString()),
      };
    }

    const submissions: Record<string, ChallengeDbSubmission> = {};
    for (const row of subsRes.data || []) {
      const key = `${row.user_id}:${row.day_number}`;
      submissions[key] = {
        id: String(row.id),
        userId: String(row.user_id),
        day: Number(row.day_number),
        content: String(row.content || ""),
        projectUrl: row.project_url ? String(row.project_url) : null,
        isPublic: row.is_public !== false,
        isLate: Boolean(row.is_late),
        completedAt: String(row.completed_at || row.updated_at || new Date().toISOString()),
        updatedAt: String(row.updated_at || row.completed_at || new Date().toISOString()),
      };
    }

    const reactions: Record<string, ChallengeDbReaction> = {};
    for (const row of reactionsRes.data || []) {
      const key = `${row.submission_id}:${row.user_id}`;
      reactions[key] = {
        id: String(row.id),
        submissionId: String(row.submission_id),
        userId: String(row.user_id),
        createdAt: String(row.created_at || new Date().toISOString()),
      };
    }

    const questions: ChallengeDbQuestion[] = (questionsRes.data || []).map((row) => ({
      id: String(row.id),
      userId: row.user_id ? String(row.user_id) : null,
      authorName: String(row.author_name || "Participant"),
      question: String(row.question || ""),
      createdAt: String(row.created_at || new Date().toISOString()),
    }));

    const feedPosts: ChallengeDbFeedPost[] = !feedPostsRes.error
      ? (feedPostsRes.data || []).map((row) => ({
          id: String(row.id),
          authorId: String(row.author_id || ""),
          authorName: String(row.author_name || PROJECT_31_CONFIG.organizer.name),
          postType:
            row.post_type === "instructions" ||
            row.post_type === "poll" ||
            row.post_type === "resource"
              ? row.post_type
              : "announcement",
          day:
            typeof row.day_number === "number" ? Number(row.day_number) : null,
          title: row.title ? String(row.title) : "",
          content: String(row.content || ""),
          linkUrl: row.link_url ? String(row.link_url) : null,
          pinned: Boolean(row.pinned),
          pollQuestion: row.poll_question ? String(row.poll_question) : null,
          pollOptions: Array.isArray(row.poll_options)
            ? (row.poll_options as ChallengeDbPollOption[])
            : null,
          createdAt: String(row.created_at || new Date().toISOString()),
          updatedAt: String(
            row.updated_at || row.created_at || new Date().toISOString()
          ),
        }))
      : [];

    const feedComments: ChallengeDbFeedComment[] = !feedCommentsRes.error
      ? (feedCommentsRes.data || []).map((row) => ({
          id: String(row.id),
          postId: String(row.post_id),
          userId: String(row.user_id),
          authorName: String(row.author_name || "Builder"),
          avatarColor: String(row.avatar_color || "#111111"),
          content: String(row.content || ""),
          createdAt: String(row.created_at || new Date().toISOString()),
        }))
      : [];

    const pollVotes: Record<string, string> = {};
    if (!pollVotesRes.error && pollVotesRes.data) {
      for (const row of pollVotesRes.data) {
        if (row.post_id && row.user_id && row.option_id) {
          pollVotes[`${row.post_id}:${row.user_id}`] = String(row.option_id);
        }
      }
    }

    return {
      available: true,
      snapshot: {
        accounts,
        submissions,
        reactions,
        feedPosts,
        feedComments,
        pollVotes,
        questions,
        inboxByUser: {},
        updatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { available: false };
  }
}

async function loadUnifiedSnapshot(): Promise<{
  snapshot: ChallengeDbSnapshot;
  backend: StorageBackend;
  dedicatedAvailable: boolean;
}> {
  const [localFile, legacyAccounts, settingsRes, dedicatedRes] = await Promise.all([
    readLocalDbFile(),
    readLegacyAccountsFile(),
    tryReadSettingsSnapshot(),
    tryReadDedicatedTables(),
  ]);

  let snapshot: ChallengeDbSnapshot;
  let backend: StorageBackend = "server-file";

  if (dedicatedRes.available && dedicatedRes.snapshot) {
    // Dedicated tables hold authoritative state; carry over inbox notifications if present
    snapshot = {
      ...dedicatedRes.snapshot,
      inboxByUser:
        settingsRes.snapshot?.inboxByUser &&
        Object.keys(settingsRes.snapshot.inboxByUser).length > 0
          ? settingsRes.snapshot.inboxByUser
          : localFile.inboxByUser,
    };
    backend = "supabase-tables";
  } else if (settingsRes.snapshot) {
    // Supabase site_settings is authoritative when reachable so deletions never resurrect from /tmp
    snapshot = settingsRes.snapshot;
    backend = "supabase-settings";
  } else {
    snapshot =
      Object.keys(legacyAccounts).length > 0
        ? mergeSnapshots(localFile, {
            ...emptySnapshot(),
            accounts: legacyAccounts,
          })
        : localFile;
    backend = "server-file";
  }

  return {
    snapshot,
    backend,
    dedicatedAvailable: dedicatedRes.available,
  };
}

async function persistSnapshot(snapshot: ChallengeDbSnapshot): Promise<StorageBackend> {
  await writeLocalDbFiles(snapshot);
  const wroteSettings = await tryWriteSettingsSnapshot(snapshot);
  return wroteSettings ? "supabase-settings" : "server-file";
}

function assertDurableWrite(
  dedicatedAvailable: boolean,
  backend: StorageBackend,
  action: string
) {
  if (process.env.VERCEL === "1" && !dedicatedAvailable && backend !== "supabase-settings") {
    throw new Error(
      `Unable to save ${action} to Supabase right now. Please sign in at /login or configure SUPABASE_SERVICE_ROLE_KEY.`
    );
  }
}

export async function getChallengeAccountByEmail(
  email: string
): Promise<ChallengeDbAccount | null> {
  const cleanEmail = email.trim().toLowerCase();
  const { snapshot } = await loadUnifiedSnapshot();
  return snapshot.accounts[cleanEmail] || null;
}

export async function upsertChallengeAccount(params: {
  id?: string;
  name: string;
  email: string;
  passwordHash?: string;
  verified: boolean;
  createdAt?: string;
}): Promise<ChallengeDbAccount> {
  const cleanEmail = params.email.trim().toLowerCase();
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const existing = snapshot.accounts[cleanEmail];

  const account: ChallengeDbAccount = {
    id: existing?.id || params.id || `p31-${randomBytes(8).toString("hex")}`,
    name: params.name.trim() || existing?.name || cleanEmail.split("@")[0],
    email: cleanEmail,
    passwordHash:
      params.passwordHash !== undefined
        ? params.passwordHash
        : existing?.passwordHash || "",
    verified: params.verified || Boolean(existing?.verified),
    avatarColor: existing?.avatarColor || pickAvatarColor(cleanEmail),
    createdAt: existing?.createdAt || params.createdAt || new Date().toISOString(),
  };

  snapshot.accounts[cleanEmail] = account;
  snapshot.updatedAt = new Date().toISOString();

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client.from("challenge_profiles").upsert(
        {
          id: account.id,
          display_name: account.name,
          email: account.email,
          password_hash: account.passwordHash || null,
          verified: account.verified,
          avatar_color: account.avatarColor,
          joined_at: account.createdAt,
        },
        { onConflict: "email" }
      );
    } catch {
      // Snapshot fallback below always retains it
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "account");
  return account;
}

export async function getUserFirstMissingPreviousDay(
  user: ApiChallengeUser,
  day: number
): Promise<number | null> {
  if (day <= 1) return null;
  const { snapshot } = await loadUnifiedSnapshot();
  const cleanEmail = user.email.trim().toLowerCase();
  const resolvedUserId = snapshot.accounts[cleanEmail]?.id || user.id;

  for (let d = 1; d < day; d++) {
    const key = `${resolvedUserId}:${d}`;
    if (!snapshot.submissions[key]) {
      return d;
    }
  }
  return null;
}

export async function upsertChallengeSubmission(params: {
  user: ApiChallengeUser;
  day: number;
  content: string;
  projectUrl: string | null;
  isPublic: boolean;
  isLate: boolean;
}): Promise<ChallengeDbSubmission> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const cleanEmail = params.user.email.trim().toLowerCase();

  // Ensure verified participant profile exists in snapshot
  if (!snapshot.accounts[cleanEmail]) {
    snapshot.accounts[cleanEmail] = {
      id: params.user.id,
      name: params.user.name,
      email: cleanEmail,
      passwordHash: "",
      verified: true,
      avatarColor: params.user.avatarColor || pickAvatarColor(cleanEmail),
      createdAt: new Date().toISOString(),
    };
  }
  const resolvedUserId = snapshot.accounts[cleanEmail].id;
  const key = `${resolvedUserId}:${params.day}`;
  const existing = snapshot.submissions[key];
  const nowIso = new Date().toISOString();

  const submission: ChallengeDbSubmission = {
    id: existing?.id || `sub-${randomBytes(8).toString("hex")}`,
    userId: resolvedUserId,
    day: params.day,
    content: params.content,
    projectUrl: params.projectUrl,
    isPublic: params.isPublic,
    isLate: existing ? existing.isLate : params.isLate,
    completedAt: existing?.completedAt || nowIso,
    updatedAt: nowIso,
  };

  snapshot.submissions[key] = submission;

  const userInbox = snapshot.inboxByUser[resolvedUserId] || [];
  snapshot.inboxByUser[resolvedUserId] = [
    {
      id: `chk-${params.day}-${Date.now()}`,
      title: existing ? `Day ${params.day} updated` : `Day ${params.day} completed`,
      body: existing
        ? "Your checkpoint submission edits were saved to Project 31."
        : "Your daily build log was saved to the live Project 31 leaderboard.",
      createdAt: nowIso,
      read: false,
    },
    ...userInbox,
  ].slice(0, 30);

  snapshot.updatedAt = nowIso;

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      const acc = snapshot.accounts[cleanEmail];
      await client.from("challenge_profiles").upsert(
        {
          id: acc.id,
          display_name: acc.name,
          email: acc.email,
          password_hash: acc.passwordHash || null,
          verified: true,
          avatar_color: acc.avatarColor,
          joined_at: acc.createdAt,
        },
        { onConflict: "email" }
      );
      await client.from("challenge_submissions").upsert(
        {
          id: submission.id,
          user_id: resolvedUserId,
          challenge_slug: PROJECT_31_CONFIG.slug,
          day_number: params.day,
          content: submission.content,
          project_url: submission.projectUrl,
          is_public: submission.isPublic,
          is_late: submission.isLate,
          completed_at: submission.completedAt,
          updated_at: submission.updatedAt,
        },
        { onConflict: "user_id,challenge_slug,day_number" }
      );
    } catch {
      // Snapshot still persists
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "submission");
  return submission;
}

export async function deleteChallengeSubmission(params: {
  user: ApiChallengeUser;
  day: number;
  targetUserId?: string;
}): Promise<void> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const cleanEmail = params.user.email.trim().toLowerCase();
  const isOrganizer = cleanEmail === ORGANIZER_EMAIL.toLowerCase();
  const resolvedUserId =
    params.targetUserId && isOrganizer
      ? params.targetUserId
      : snapshot.accounts[cleanEmail]?.id || params.user.id;

  const removedIds = new Set<string>();
  const directKey = `${resolvedUserId}:${params.day}`;
  if (snapshot.submissions[directKey]) {
    removedIds.add(snapshot.submissions[directKey].id);
    delete snapshot.submissions[directKey];
  }
  for (const [k, sub] of Object.entries(snapshot.submissions)) {
    if (sub && sub.userId === resolvedUserId && sub.day === params.day) {
      removedIds.add(sub.id);
      delete snapshot.submissions[k];
    }
  }

  if (removedIds.size > 0) {
    for (const [rKey, reaction] of Object.entries(snapshot.reactions)) {
      if (reaction && removedIds.has(reaction.submissionId)) {
        delete snapshot.reactions[rKey];
      }
    }
  }

  if (Array.isArray(snapshot.inboxByUser[resolvedUserId])) {
    snapshot.inboxByUser[resolvedUserId] = snapshot.inboxByUser[resolvedUserId].filter(
      (msg) => !String(msg.id || "").startsWith(`chk-${params.day}-`)
    );
  }

  snapshot.updatedAt = new Date().toISOString();

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client
        .from("challenge_submissions")
        .delete()
        .eq("user_id", resolvedUserId)
        .eq("challenge_slug", PROJECT_31_CONFIG.slug)
        .eq("day_number", params.day);
    } catch {
      // Snapshot still persists
    }
  }

  const backend = await persistSnapshot(snapshot);
  if (!dedicatedAvailable && backend !== "supabase-settings") {
    throw new Error(
      "Unable to persist deletion to Supabase. Please sign in at /login or configure SUPABASE_SERVICE_ROLE_KEY."
    );
  }
}

export async function resetUserSubmissions(params: {
  user: ApiChallengeUser;
  targetUserId?: string;
}): Promise<void> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const cleanEmail = params.user.email.trim().toLowerCase();
  const isOrganizer = cleanEmail === ORGANIZER_EMAIL.toLowerCase();
  const resolvedUserId =
    params.targetUserId && isOrganizer
      ? params.targetUserId
      : snapshot.accounts[cleanEmail]?.id || params.user.id;

  const removedIds = new Set<string>();
  for (const [k, sub] of Object.entries(snapshot.submissions)) {
    if (k.startsWith(`${resolvedUserId}:`) || sub?.userId === resolvedUserId) {
      if (sub?.id) removedIds.add(sub.id);
      delete snapshot.submissions[k];
    }
  }

  if (removedIds.size > 0) {
    for (const [rKey, reaction] of Object.entries(snapshot.reactions)) {
      if (reaction && removedIds.has(reaction.submissionId)) {
        delete snapshot.reactions[rKey];
      }
    }
  }

  if (Array.isArray(snapshot.inboxByUser[resolvedUserId])) {
    snapshot.inboxByUser[resolvedUserId] = snapshot.inboxByUser[resolvedUserId].filter(
      (msg) => !String(msg.id || "").startsWith("chk-")
    );
  }

  snapshot.updatedAt = new Date().toISOString();

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client
        .from("challenge_submissions")
        .delete()
        .eq("user_id", resolvedUserId)
        .eq("challenge_slug", PROJECT_31_CONFIG.slug);
    } catch {
      // Snapshot still persists
    }
  }

  const backend = await persistSnapshot(snapshot);
  if (!dedicatedAvailable && backend !== "supabase-settings") {
    throw new Error(
      "Unable to persist reset to Supabase. Please sign in at /login or configure SUPABASE_SERVICE_ROLE_KEY."
    );
  }
}

export async function toggleChallengeReaction(params: {
  user: ApiChallengeUser;
  submissionId: string;
}): Promise<void> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const cleanEmail = params.user.email.trim().toLowerCase();
  const userId = snapshot.accounts[cleanEmail]?.id || params.user.id;
  const key = `${params.submissionId}:${userId}`;

  if (snapshot.reactions[key]) {
    delete snapshot.reactions[key];
    if (dedicatedAvailable) {
      try {
        const { client } = await getServerSupabase();
        await client
          .from("challenge_reactions")
          .delete()
          .eq("submission_id", params.submissionId)
          .eq("user_id", userId);
      } catch {
        // Ignore
      }
    }
  } else {
    const reaction: ChallengeDbReaction = {
      id: `rx-${randomBytes(8).toString("hex")}`,
      submissionId: params.submissionId,
      userId,
      createdAt: new Date().toISOString(),
    };
    snapshot.reactions[key] = reaction;
    if (dedicatedAvailable) {
      try {
        const { client } = await getServerSupabase();
        await client.from("challenge_reactions").insert({
          id: reaction.id,
          submission_id: reaction.submissionId,
          user_id: reaction.userId,
          created_at: reaction.createdAt,
        });
      } catch {
        // Ignore
      }
    }
  }

  snapshot.updatedAt = new Date().toISOString();
  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "reaction");
}

export async function addChallengeQuestion(params: {
  user: ApiChallengeUser;
  question: string;
}): Promise<ChallengeDbQuestion> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const cleanEmail = params.user.email.trim().toLowerCase();
  const userId = snapshot.accounts[cleanEmail]?.id || params.user.id;
  const authorName = snapshot.accounts[cleanEmail]?.name || params.user.name;

  const entry: ChallengeDbQuestion = {
    id: `q-${randomBytes(8).toString("hex")}`,
    userId,
    authorName,
    question: params.question.trim(),
    createdAt: new Date().toISOString(),
  };

  snapshot.questions = [entry, ...snapshot.questions].slice(0, 50);
  snapshot.updatedAt = new Date().toISOString();

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client.from("challenge_questions").insert({
        id: entry.id,
        user_id: entry.userId,
        author_name: entry.authorName,
        question: entry.question,
        created_at: entry.createdAt,
      });
    } catch {
      // Ignore
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "question");
  return entry;
}

export async function markChallengeInboxRead(user: ApiChallengeUser): Promise<void> {
  const { snapshot } = await loadUnifiedSnapshot();
  const cleanEmail = user.email.trim().toLowerCase();
  const userId = snapshot.accounts[cleanEmail]?.id || user.id;
  const list = snapshot.inboxByUser[userId] || [];
  if (list.length === 0) return;

  snapshot.inboxByUser[userId] = list.map((m) => ({ ...m, read: true }));
  snapshot.updatedAt = new Date().toISOString();
  await persistSnapshot(snapshot);
}

export async function createAdminFeedPost(params: {
  user: ApiChallengeUser;
  postType?: ChallengeFeedPostType;
  title?: string;
  content: string;
  day?: number | null;
  linkUrl?: string | null;
  pinned?: boolean;
  pollQuestion?: string | null;
  pollOptions?: string[];
}): Promise<ChallengeDbFeedPost> {
  if (params.user.email.trim().toLowerCase() !== ORGANIZER_EMAIL.toLowerCase()) {
    throw new Error("Only the organizer can publish feed posts.");
  }

  const postType: ChallengeFeedPostType =
    params.postType === "instructions" ||
    params.postType === "poll" ||
    params.postType === "resource"
      ? params.postType
      : "announcement";

  const cleanOptions = Array.isArray(params.pollOptions)
    ? params.pollOptions.map((o) => String(o || "").trim()).filter(Boolean).slice(0, 6)
    : [];

  let pollQuestion: string | null = null;
  let pollOptions: ChallengeDbPollOption[] | null = null;

  if (postType === "poll") {
    const q = (params.pollQuestion || params.title || "").trim();
    if (!q) {
      throw new Error("Please enter a poll question.");
    }
    if (cleanOptions.length < 2) {
      throw new Error("Polls must have at least 2 options.");
    }
    pollQuestion = q;
    pollOptions = cleanOptions.map((label, idx) => ({
      id: `opt-${idx + 1}`,
      label,
    }));
  }

  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const cleanEmail = params.user.email.trim().toLowerCase();
  const acc = snapshot.accounts[cleanEmail];
  const nowIso = new Date().toISOString();

  const post: ChallengeDbFeedPost = {
    id: `post-${randomBytes(8).toString("hex")}`,
    authorId: acc?.id || params.user.id,
    authorName: acc?.name || PROJECT_31_CONFIG.organizer.name,
    postType,
    day:
      typeof params.day === "number" && params.day >= 1 && params.day <= 31
        ? params.day
        : null,
    title: (params.title || "").trim(),
    content: params.content.trim(),
    linkUrl: params.linkUrl?.trim() || null,
    pinned: Boolean(params.pinned),
    pollQuestion,
    pollOptions,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  snapshot.feedPosts = [post, ...snapshot.feedPosts];
  snapshot.updatedAt = nowIso;

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client.from("challenge_feed_posts").insert({
        id: post.id,
        author_id: post.authorId,
        author_name: post.authorName,
        post_type: post.postType,
        day_number: post.day,
        title: post.title || null,
        content: post.content,
        link_url: post.linkUrl,
        pinned: post.pinned,
        poll_question: post.pollQuestion,
        poll_options: post.pollOptions,
        created_at: post.createdAt,
        updated_at: post.updatedAt,
      });
    } catch {
      // Snapshot still persists cleanly
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "feed post");
  return post;
}

export async function toggleAdminFeedPin(params: {
  user: ApiChallengeUser;
  postId: string;
}): Promise<boolean> {
  if (params.user.email.trim().toLowerCase() !== ORGANIZER_EMAIL.toLowerCase()) {
    throw new Error("Only the organizer can pin feed posts.");
  }

  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const target = snapshot.feedPosts.find((p) => p.id === params.postId);
  if (!target) {
    throw new Error("Feed post not found.");
  }
  const nowIso = new Date().toISOString();
  target.pinned = !target.pinned;
  target.updatedAt = nowIso;
  snapshot.updatedAt = nowIso;

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client
        .from("challenge_feed_posts")
        .update({ pinned: target.pinned, updated_at: nowIso })
        .eq("id", target.id);
    } catch {
      // Ignore
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "feed pin");
  return target.pinned;
}

export async function voteOnFeedPoll(params: {
  user: ApiChallengeUser;
  postId: string;
  optionId: string;
}): Promise<void> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const post = snapshot.feedPosts.find((p) => p.id === params.postId);
  if (!post || post.postType !== "poll" || !post.pollOptions) {
    throw new Error("Poll not found.");
  }
  const validOption = post.pollOptions.some((o) => o.id === params.optionId);
  if (!validOption) {
    throw new Error("Invalid poll option.");
  }

  const cleanEmail = params.user.email.trim().toLowerCase();
  const userId = snapshot.accounts[cleanEmail]?.id || params.user.id;
  const nowIso = new Date().toISOString();

  snapshot.pollVotes[`${params.postId}:${userId}`] = params.optionId;
  snapshot.updatedAt = nowIso;

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client.from("challenge_poll_votes").upsert(
        {
          id: `pv-${randomBytes(8).toString("hex")}`,
          post_id: params.postId,
          user_id: userId,
          option_id: params.optionId,
          created_at: nowIso,
        },
        { onConflict: "post_id,user_id" }
      );
    } catch {
      // Ignore
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "poll vote");
}

export async function deleteAdminFeedPost(params: {
  user: ApiChallengeUser;
  postId: string;
}): Promise<void> {
  if (params.user.email.trim().toLowerCase() !== ORGANIZER_EMAIL.toLowerCase()) {
    throw new Error("Only the organizer can delete feed posts.");
  }

  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  snapshot.feedPosts = snapshot.feedPosts.filter((p) => p.id !== params.postId);
  snapshot.feedComments = snapshot.feedComments.filter((c) => c.postId !== params.postId);
  for (const key of Object.keys(snapshot.reactions)) {
    if (snapshot.reactions[key]?.submissionId === params.postId) {
      delete snapshot.reactions[key];
    }
  }
  for (const key of Object.keys(snapshot.pollVotes)) {
    if (key.startsWith(`${params.postId}:`)) {
      delete snapshot.pollVotes[key];
    }
  }
  snapshot.updatedAt = new Date().toISOString();

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client.from("challenge_feed_posts").delete().eq("id", params.postId);
    } catch {
      // Ignore
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "feed post deletion");
}

export async function addFeedComment(params: {
  user: ApiChallengeUser;
  postId: string;
  content: string;
}): Promise<ChallengeDbFeedComment> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const postExists = snapshot.feedPosts.some((p) => p.id === params.postId);
  if (!postExists) {
    throw new Error("Feed post not found.");
  }

  const cleanEmail = params.user.email.trim().toLowerCase();
  const acc = snapshot.accounts[cleanEmail];
  const userId = acc?.id || params.user.id;
  const authorName = acc?.name || params.user.name;
  const avatarColor = acc?.avatarColor || params.user.avatarColor;
  const nowIso = new Date().toISOString();

  const comment: ChallengeDbFeedComment = {
    id: `cmt-${randomBytes(8).toString("hex")}`,
    postId: params.postId,
    userId,
    authorName,
    avatarColor,
    content: params.content.trim(),
    createdAt: nowIso,
  };

  snapshot.feedComments = [...snapshot.feedComments, comment];
  snapshot.updatedAt = nowIso;

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client.from("challenge_feed_comments").insert({
        id: comment.id,
        post_id: comment.postId,
        user_id: comment.userId,
        author_name: comment.authorName,
        avatar_color: comment.avatarColor,
        content: comment.content,
        created_at: comment.createdAt,
      });
    } catch {
      // Ignore
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "comment");
  return comment;
}

export async function deleteFeedComment(params: {
  user: ApiChallengeUser;
  commentId: string;
}): Promise<void> {
  const { snapshot, dedicatedAvailable } = await loadUnifiedSnapshot();
  const cleanEmail = params.user.email.trim().toLowerCase();
  const userId = snapshot.accounts[cleanEmail]?.id || params.user.id;
  const isOrganizer = cleanEmail === ORGANIZER_EMAIL.toLowerCase();

  const target = snapshot.feedComments.find((c) => c.id === params.commentId);
  if (!target) return;
  if (target.userId !== userId && !isOrganizer) {
    throw new Error("You can only delete your own comments.");
  }

  snapshot.feedComments = snapshot.feedComments.filter((c) => c.id !== params.commentId);
  snapshot.updatedAt = new Date().toISOString();

  if (dedicatedAvailable) {
    try {
      const { client } = await getServerSupabase();
      await client.from("challenge_feed_comments").delete().eq("id", params.commentId);
    } catch {
      // Ignore
    }
  }

  const backend = await persistSnapshot(snapshot);
  assertDurableWrite(dedicatedAvailable, backend, "comment deletion");
}

export interface ComputedPollSummary {
  question: string;
  totalVotes: number;
  userVotedOptionId: string | null;
  options: Array<{
    id: string;
    label: string;
    votes: number;
    pct: number;
  }>;
}

function computePollSummary(
  post: ChallengeDbFeedPost,
  pollVotes: Record<string, string>,
  currentUserId?: string
): ComputedPollSummary | null {
  if (post.postType !== "poll" || !post.pollOptions || post.pollOptions.length < 2) {
    return null;
  }

  const counts = new Map<string, number>();
  for (const opt of post.pollOptions) {
    counts.set(opt.id, 0);
  }

  const prefix = `${post.id}:`;
  let totalVotes = 0;
  for (const [key, optionId] of Object.entries(pollVotes)) {
    if (!key.startsWith(prefix)) continue;
    if (counts.has(optionId)) {
      counts.set(optionId, (counts.get(optionId) || 0) + 1);
      totalVotes += 1;
    }
  }

  const userVotedOptionId = currentUserId
    ? pollVotes[`${post.id}:${currentUserId}`] || null
    : null;

  return {
    question: post.pollQuestion || post.title || "Poll",
    totalVotes,
    userVotedOptionId,
    options: post.pollOptions.map((opt) => {
      const votes = counts.get(opt.id) || 0;
      const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
      return {
        id: opt.id,
        label: opt.label,
        votes,
        pct,
      };
    }),
  };
}

export async function buildChallengeStateForUser(
  currentUser: ApiChallengeUser
) {
  const cleanEmail = currentUser.email.trim().toLowerCase();
  const loaded = await loadUnifiedSnapshot();
  let { snapshot } = loaded;

  // Ensure the currently authenticated, verified user is always present in real participants
  if (!snapshot.accounts[cleanEmail] || !snapshot.accounts[cleanEmail].verified) {
    await upsertChallengeAccount({
      id: currentUser.id,
      name: currentUser.name,
      email: cleanEmail,
      verified: true,
    });
    const refreshed = await loadUnifiedSnapshot();
    snapshot = refreshed.snapshot;
  } else {
    // Persist back if legacy accounts were freshly imported into DB snapshot
    const localBefore = await readLocalDbFile();
    if (
      Object.keys(snapshot.accounts).length !== Object.keys(localBefore.accounts).length
    ) {
      await persistSnapshot(snapshot);
    }
  }

  const effectiveUserId = snapshot.accounts[cleanEmail]?.id || currentUser.id;
  const effectiveName = snapshot.accounts[cleanEmail]?.name || currentUser.name;
  const effectiveColor =
    snapshot.accounts[cleanEmail]?.avatarColor || currentUser.avatarColor;
  const isOrganizer = cleanEmail === ORGANIZER_EMAIL.toLowerCase();

  const resolvedUser: ApiChallengeUser = {
    id: effectiveUserId,
    name: effectiveName,
    email: cleanEmail,
    avatarColor: effectiveColor,
    mode: currentUser.mode,
  };

  // Map verified real accounts by id
  const verifiedAccounts = Object.values(snapshot.accounts).filter((acc) => acc.verified);
  const accountById = new Map<string, ChallengeDbAccount>();
  for (const acc of verifiedAccounts) {
    accountById.set(acc.id, acc);
  }

  // Group submissions
  const submissionsByDay: Record<
    number,
    {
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
  > = {};

  const daysCompletedByUser = new Map<string, Set<number>>();
  const lastCompletedByUser = new Map<string, string>();

  for (const sub of Object.values(snapshot.submissions)) {
    const daySet = daysCompletedByUser.get(sub.userId) || new Set<number>();
    daySet.add(sub.day);
    daysCompletedByUser.set(sub.userId, daySet);

    const prevLast = lastCompletedByUser.get(sub.userId);
    if (!prevLast || new Date(sub.completedAt).getTime() > new Date(prevLast).getTime()) {
      lastCompletedByUser.set(sub.userId, sub.completedAt);
    }

    if (sub.userId === effectiveUserId) {
      submissionsByDay[sub.day] = {
        id: sub.id,
        userId: sub.userId,
        day: sub.day,
        content: sub.content,
        projectUrl: sub.projectUrl,
        isPublic: sub.isPublic,
        isLate: sub.isLate,
        completedAt: sub.completedAt,
        updatedAt: sub.updatedAt,
      };
    }
  }

  // Group reactions by feed post ID
  const reactorsByPost = new Map<string, Set<string>>();
  for (const rx of Object.values(snapshot.reactions)) {
    const set = reactorsByPost.get(rx.submissionId) || new Set<string>();
    set.add(rx.userId);
    reactorsByPost.set(rx.submissionId, set);
  }

  // Group comments by feed post ID (enriched with live profile name/avatar)
  const commentsByPost = new Map<
    string,
    Array<{
      id: string;
      userId: string;
      authorName: string;
      avatarColor: string;
      content: string;
      createdAt: string;
      canDelete: boolean;
    }>
  >();
  for (const c of snapshot.feedComments) {
    const authorAcc = accountById.get(c.userId);
    const list = commentsByPost.get(c.postId) || [];
    list.push({
      id: c.id,
      userId: c.userId,
      authorName: authorAcc?.name || c.authorName,
      avatarColor: authorAcc?.avatarColor || c.avatarColor,
      content: c.content,
      createdAt: c.createdAt,
      canDelete: c.userId === effectiveUserId || isOrganizer,
    });
    commentsByPost.set(c.postId, list);
  }

  // Build Feed strictly from Admin / Organizer posts (never participant completions)
  const feed = snapshot.feedPosts
    .slice()
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .map((post) => {
      const reactors = reactorsByPost.get(post.id) || new Set<string>();
      const comments = (commentsByPost.get(post.id) || []).sort(
        (x, y) => new Date(x.createdAt).getTime() - new Date(y.createdAt).getTime()
      );
      return {
        id: post.id,
        authorId: post.authorId,
        authorName: post.authorName || PROJECT_31_CONFIG.organizer.name,
        authorAvatarUrl: PROJECT_31_CONFIG.organizer.avatarUrl,
        postType: post.postType || "announcement",
        title: post.title,
        day: post.day,
        content: post.content,
        linkUrl: post.linkUrl,
        pinned: post.pinned,
        poll: computePollSummary(post, snapshot.pollVotes, effectiveUserId),
        createdAt: post.createdAt,
        celebrateCount: reactors.size,
        celebratedByMe: reactors.has(effectiveUserId),
        comments,
      };
    });

  // Build real-time leaderboard strictly from verified participants (ZERO dummy data!)
  const rawParticipants = verifiedAccounts
    .map((acc) => {
      const isMe = acc.id === effectiveUserId || acc.email === cleanEmail;
      const completedDays = daysCompletedByUser.get(acc.id)?.size || 0;
      const lastCompletedAt = lastCompletedByUser.get(acc.id) || null;
      return {
        id: acc.id,
        name: acc.name,
        email: isMe || isOrganizer ? acc.email : undefined,
        avatarColor: acc.avatarColor,
        completedDays,
        lastCompletedAt,
        joinedAt: acc.createdAt,
        isCurrentUser: isMe,
      };
    })
    .sort((a, b) => {
      if (b.completedDays !== a.completedDays) return b.completedDays - a.completedDays;
      if (a.lastCompletedAt && b.lastCompletedAt) {
        const diff =
          new Date(a.lastCompletedAt).getTime() - new Date(b.lastCompletedAt).getTime();
        if (diff !== 0) return diff;
      }
      const joinDiff =
        new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
      if (joinDiff !== 0) return joinDiff;
      return a.name.localeCompare(b.name);
    });

  let currentRank = 0;
  let prevCompleted: number | null = null;
  const sortedParticipants = rawParticipants.map((p) => {
    if (prevCompleted === null || p.completedDays !== prevCompleted) {
      currentRank += 1;
      prevCompleted = p.completedDays;
    }
    return {
      ...p,
      rank: currentRank,
    };
  });

  const inbox = snapshot.inboxByUser[effectiveUserId] || [];

  const questions = snapshot.questions.map((q) => ({
    id: q.id,
    authorName: q.authorName,
    question: q.question,
    createdAt: q.createdAt,
  }));

  return {
    user: resolvedUser,
    submissionsByDay,
    feed,
    participants: sortedParticipants,
    inbox,
    questions,
    updatedAt: snapshot.updatedAt,
    storageBackend: loaded.backend,
  };
}

export interface AdminChallengeSubscriber {
  id: string;
  email: string;
  name: string | null;
  status: string;
  source: string;
  tags: string[];
  subscribedAt: string;
}

export interface AdminChallengeInsights {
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
    storageBackend: StorageBackend;
    updatedAt: string;
  };
  feedPosts: Array<{
    id: string;
    postType: ChallengeFeedPostType;
    title: string;
    content: string;
    day: number | null;
    linkUrl: string | null;
    pinned: boolean;
    createdAt: string;
    celebrateCount: number;
    poll: ComputedPollSummary | null;
    comments: Array<{
      id: string;
      authorName: string;
      avatarColor: string;
      content: string;
      createdAt: string;
    }>;
  }>;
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
  challengeSubscribers: AdminChallengeSubscriber[];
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

export async function getAdminChallengeInsights(): Promise<AdminChallengeInsights> {
  const loaded = await loadUnifiedSnapshot();
  const { snapshot } = loaded;

  let allSubscribers: AdminChallengeSubscriber[] = [];
  try {
    const { client } = await getServerSupabase();
    const { data } = await client
      .from("subscribers")
      .select("id, email, name, status, source, tags, subscribed_at")
      .order("subscribed_at", { ascending: false });

    allSubscribers = (data || []).map((row) => ({
      id: String(row.id || ""),
      email: String(row.email || "").trim().toLowerCase(),
      name: row.name ? String(row.name) : null,
      status: String(row.status || "active"),
      source: String(row.source || "website"),
      tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
      subscribedAt: String(row.subscribed_at || new Date().toISOString()),
    }));
  } catch {
    // Subscribers fetch failed non-fatally
  }

  const subscriberByEmail = new Map<string, AdminChallengeSubscriber>();
  for (const sub of allSubscribers) {
    if (sub.email) subscriberByEmail.set(sub.email, sub);
  }

  const isChallengeSub = (sub: AdminChallengeSubscriber) => {
    const src = sub.source.toLowerCase();
    return (
      src === "challenge-project-31" ||
      src === "challenge-portal-newsletter" ||
      sub.tags.some(
        (t) =>
          t === "project-31" ||
          t === "jan-2027-challenge" ||
          t === "challenge-portal-newsletter"
      )
    );
  };

  const challengeSubscribers = allSubscribers.filter(isChallengeSub);
  const challengeSubscribersActive = challengeSubscribers.filter(
    (s) => s.status === "active"
  ).length;
  const newsletterConversions = challengeSubscribers.filter(
    (s) =>
      s.status === "active" &&
      (s.source.toLowerCase() === "challenge-portal-newsletter" ||
        s.tags.includes("challenge-portal-newsletter"))
  ).length;

  const allAccounts = Object.values(snapshot.accounts);
  const accountById = new Map<string, ChallengeDbAccount>();
  for (const acc of allAccounts) {
    accountById.set(acc.id, acc);
  }

  const daysByUser = new Map<string, Set<number>>();
  const lastCompletedByUser = new Map<string, string>();
  const dayCounts = new Map<number, number>();
  for (let d = 1; d <= 31; d++) dayCounts.set(d, 0);

  const submissionsList = Object.values(snapshot.submissions);
  for (const sub of submissionsList) {
    const daySet = daysByUser.get(sub.userId) || new Set<number>();
    daySet.add(sub.day);
    daysByUser.set(sub.userId, daySet);

    dayCounts.set(sub.day, (dayCounts.get(sub.day) || 0) + 1);

    const prevLast = lastCompletedByUser.get(sub.userId);
    if (!prevLast || new Date(sub.completedAt).getTime() > new Date(prevLast).getTime()) {
      lastCompletedByUser.set(sub.userId, sub.completedAt);
    }
  }

  const participants = allAccounts
    .map((acc) => {
      const completedDays = daysByUser.get(acc.id)?.size || 0;
      const subRecord = subscriberByEmail.get(acc.email);
      return {
        id: acc.id,
        name: acc.name,
        email: acc.email,
        verified: acc.verified,
        avatarColor: acc.avatarColor,
        completedDays,
        progressPct: Math.round((completedDays / PROJECT_31_CONFIG.totalDays) * 100),
        lastCompletedAt: lastCompletedByUser.get(acc.id) || null,
        joinedAt: acc.createdAt,
        newsletterSubscribed: Boolean(subRecord && subRecord.status === "active"),
      };
    })
    .sort((a, b) => {
      if (a.verified !== b.verified) return a.verified ? -1 : 1;
      if (b.completedDays !== a.completedDays) return b.completedDays - a.completedDays;
      return new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime();
    });

  const verifiedParticipants = participants.filter((p) => p.verified).length;
  const pendingVerification = participants.length - verifiedParticipants;
  const activeBuilders = participants.filter((p) => p.completedDays > 0).length;
  const finishers31 = participants.filter(
    (p) => p.completedDays >= PROJECT_31_CONFIG.totalDays
  ).length;
  const totalCheckins = submissionsList.length;
  const avgCheckpoints =
    verifiedParticipants > 0
      ? Number((totalCheckins / verifiedParticipants).toFixed(1))
      : 0;

  const signupTrend = Array.from({ length: 14 }, (_, i) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - (13 - i));
    const key = dt.toISOString().slice(0, 10);
    const label = dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const count = allAccounts.filter((acc) => (acc.createdAt || "").startsWith(key)).length;
    return { key, label, count };
  });

  const dayBreakdown = Array.from({ length: 31 }, (_, i) => ({
    day: i + 1,
    count: dayCounts.get(i + 1) || 0,
  }));

  const recentSubmissions = submissionsList
    .slice()
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
    .slice(0, 30)
    .map((sub) => {
      const author = accountById.get(sub.userId);
      return {
        id: sub.id,
        userId: sub.userId,
        authorName: author?.name || "Builder",
        authorEmail: author?.email || "",
        avatarColor: author?.avatarColor || "#111111",
        day: sub.day,
        content: sub.content,
        projectUrl: sub.projectUrl,
        isPublic: sub.isPublic,
        isLate: sub.isLate,
        completedAt: sub.completedAt,
      };
    });

  const adminReactorsByPost = new Map<string, Set<string>>();
  for (const rx of Object.values(snapshot.reactions)) {
    const set = adminReactorsByPost.get(rx.submissionId) || new Set<string>();
    set.add(rx.userId);
    adminReactorsByPost.set(rx.submissionId, set);
  }

  const adminCommentsByPost = new Map<
    string,
    Array<{
      id: string;
      authorName: string;
      avatarColor: string;
      content: string;
      createdAt: string;
    }>
  >();
  for (const c of snapshot.feedComments) {
    const authorAcc = accountById.get(c.userId);
    const list = adminCommentsByPost.get(c.postId) || [];
    list.push({
      id: c.id,
      authorName: authorAcc?.name || c.authorName,
      avatarColor: authorAcc?.avatarColor || c.avatarColor,
      content: c.content,
      createdAt: c.createdAt,
    });
    adminCommentsByPost.set(c.postId, list);
  }

  const feedPosts = snapshot.feedPosts
    .slice()
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .map((post) => ({
      id: post.id,
      postType: post.postType || "announcement",
      title: post.title,
      content: post.content,
      day: post.day,
      linkUrl: post.linkUrl,
      pinned: post.pinned,
      createdAt: post.createdAt,
      celebrateCount: (adminReactorsByPost.get(post.id) || new Set<string>()).size,
      poll: computePollSummary(post, snapshot.pollVotes),
      comments: (adminCommentsByPost.get(post.id) || []).sort(
        (x, y) => new Date(x.createdAt).getTime() - new Date(y.createdAt).getTime()
      ),
    }));

  return {
    summary: {
      totalSignedUp: allAccounts.length,
      verifiedParticipants,
      pendingVerification,
      totalCheckins,
      activeBuilders,
      finishers31,
      avgCheckpoints,
      newsletterConversions,
      challengeSubscribersActive,
      questionsCount: snapshot.questions.length,
      feedPostsCount: feedPosts.length,
      storageBackend: loaded.backend,
      updatedAt: snapshot.updatedAt,
    },
    feedPosts,
    signupTrend,
    dayBreakdown,
    participants,
    challengeSubscribers,
    recentSubmissions,
    questions: snapshot.questions.map((q) => ({
      id: q.id,
      authorName: q.authorName,
      question: q.question,
      createdAt: q.createdAt,
    })),
  };
}
