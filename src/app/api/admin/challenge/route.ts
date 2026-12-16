import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  PROJECT_31_CONFIG,
  pickAvatarColor,
  sanitizeHttpUrl,
} from "@/lib/challenge/config";
import type { ApiChallengeUser } from "@/lib/challenge/session";
import {
  type ChallengeFeedPostType,
  createAdminFeedPost,
  deleteAdminFeedPost,
  deleteChallengeSubmission,
  deleteFeedComment,
  getAdminChallengeInsights,
  resetUserSubmissions,
  toggleAdminFeedPin,
} from "@/lib/challenge/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorizedAdmin(email?: string | null): boolean {
  const allowed = (process.env.ADMIN_EMAIL || "ankurfulzele867@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(email && allowed.includes(email.trim().toLowerCase()));
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Admin login required" }, { status: 401 });
    }

    if (!isAuthorizedAdmin(user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const insights = await getAdminChallengeInsights();
    return NextResponse.json(insights, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to load challenge insights." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return NextResponse.json({ error: "Admin login required" }, { status: 401 });
    }

    if (!isAuthorizedAdmin(user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const adminUser: ApiChallengeUser = {
      id: user.id,
      name: PROJECT_31_CONFIG.organizer.name,
      email: user.email.trim().toLowerCase(),
      avatarColor: pickAvatarColor(user.email),
      mode: "supabase",
    };

    const body = await request.json();
    const action = String(body.action || "");

    if (action === "create_feed_post") {
      const postType = String(body.postType || "announcement") as ChallengeFeedPostType;
      const content = String(body.content || "").trim();
      const title = String(body.title || "").trim().slice(0, 140);
      const pollQuestion = body.pollQuestion ? String(body.pollQuestion).trim() : null;
      const pollOptions = Array.isArray(body.pollOptions)
        ? body.pollOptions.map((o: unknown) => String(o || "").trim()).filter(Boolean)
        : [];

      if (postType === "poll") {
        if (!pollQuestion && !title) {
          return NextResponse.json(
            { error: "Please enter a poll question." },
            { status: 400 }
          );
        }
        if (pollOptions.length < 2) {
          return NextResponse.json(
            { error: "Please add at least 2 poll options." },
            { status: 400 }
          );
        }
      } else if (!content || content.length > 5000) {
        return NextResponse.json(
          { error: "Post content must be between 1 and 5000 characters." },
          { status: 400 }
        );
      }

      const rawDay =
        body.day === null || body.day === undefined || body.day === ""
          ? null
          : Number(body.day);
      const day =
        rawDay !== null && Number.isInteger(rawDay) && rawDay >= 1 && rawDay <= 31
          ? rawDay
          : null;
      const linkCheck = sanitizeHttpUrl(body.linkUrl);
      if (linkCheck.error) {
        return NextResponse.json({ error: linkCheck.error }, { status: 400 });
      }
      const linkUrl = linkCheck.url;
      const pinned = Boolean(body.pinned);

      const post = await createAdminFeedPost({
        user: adminUser,
        postType,
        title,
        content,
        day,
        linkUrl,
        pinned,
        pollQuestion,
        pollOptions,
      });

      const insights = await getAdminChallengeInsights();
      return NextResponse.json({ ok: true, post, insights });
    }

    if (action === "toggle_pin") {
      const postId = String(body.postId || "").trim();
      if (!postId) {
        return NextResponse.json({ error: "Missing postId." }, { status: 400 });
      }
      await toggleAdminFeedPin({ user: adminUser, postId });
      const insights = await getAdminChallengeInsights();
      return NextResponse.json({ ok: true, insights });
    }

    if (action === "delete_feed_post") {
      const postId = String(body.postId || "").trim();
      if (!postId) {
        return NextResponse.json({ error: "Missing postId." }, { status: 400 });
      }
      await deleteAdminFeedPost({ user: adminUser, postId });
      const insights = await getAdminChallengeInsights();
      return NextResponse.json({ ok: true, insights });
    }

    if (action === "delete_feed_comment") {
      const commentId = String(body.commentId || "").trim();
      if (!commentId) {
        return NextResponse.json({ error: "Missing commentId." }, { status: 400 });
      }
      await deleteFeedComment({ user: adminUser, commentId });
      const insights = await getAdminChallengeInsights();
      return NextResponse.json({ ok: true, insights });
    }

    if (action === "delete_submission") {
      const userId = String(body.userId || "").trim();
      const day = Number(body.day);
      if (!userId || !Number.isInteger(day) || day < 1 || day > 31) {
        return NextResponse.json({ error: "Invalid submission target." }, { status: 400 });
      }
      await deleteChallengeSubmission({
        user: adminUser,
        day,
        targetUserId: userId,
      });
      const insights = await getAdminChallengeInsights();
      return NextResponse.json({ ok: true, insights });
    }

    if (action === "reset_user_submissions") {
      const userId = String(body.userId || "").trim();
      if (!userId) {
        return NextResponse.json({ error: "Missing userId." }, { status: 400 });
      }
      await resetUserSubmissions({
        user: adminUser,
        targetUserId: userId,
      });
      const insights = await getAdminChallengeInsights();
      return NextResponse.json({ ok: true, insights });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update Project 31 feed." },
      { status: 500 }
    );
  }
}
