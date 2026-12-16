import { NextResponse } from "next/server";
import { ORGANIZER_EMAIL, sanitizeHttpUrl } from "@/lib/challenge/config";
import { getAuthenticatedChallengeUser } from "@/lib/challenge/session";
import {
  isCheckpointLateForOffset,
  isCheckpointUnlockedForOffset,
} from "@/lib/challenge/schedule";
import {
  type ChallengeFeedPostType,
  addChallengeQuestion,
  addFeedComment,
  buildChallengeStateForUser,
  createAdminFeedPost,
  deleteAdminFeedPost,
  deleteChallengeSubmission,
  deleteFeedComment,
  getUserFirstMissingPreviousDay,
  markChallengeInboxRead,
  resetUserSubmissions,
  toggleChallengeReaction,
  upsertChallengeSubmission,
  voteOnFeedPoll,
} from "@/lib/challenge/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedChallengeUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const state = await buildChallengeStateForUser(user);
    return NextResponse.json(state, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to load challenge state." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedChallengeUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isOrganizer = user.email.toLowerCase() === ORGANIZER_EMAIL.toLowerCase();

  try {
    const body = await request.json();
    const action = String(body.action || "");

    if (action === "submit") {
      const day = Number(body.day);
      if (!Number.isInteger(day) || day < 1 || day > 31) {
        return NextResponse.json(
          { error: "Invalid checkpoint day." },
          { status: 400 }
        );
      }

      const content = String(body.content || "").trim();
      if (!content) {
        return NextResponse.json(
          { error: "Please write what you worked on today before submitting." },
          { status: 400 }
        );
      }

      const urlCheck = sanitizeHttpUrl(body.projectUrl);
      if (urlCheck.error) {
        return NextResponse.json({ error: urlCheck.error }, { status: 400 });
      }
      const projectUrl = urlCheck.url;
      const isPublic = body.isPublic !== false;
      const tzOffsetMinutes =
        typeof body.tzOffsetMinutes === "number" && Number.isFinite(body.tzOffsetMinutes)
          ? body.tzOffsetMinutes
          : 0;
      const organizerOverride = Boolean(body.organizerOverride && isOrganizer);

      if (!isCheckpointUnlockedForOffset(day, tzOffsetMinutes, Date.now(), organizerOverride)) {
        return NextResponse.json(
          { error: "This checkpoint is still locked until its scheduled local unlock time." },
          { status: 403 }
        );
      }

      const missingPrevDay = await getUserFirstMissingPreviousDay(user, day);
      if (missingPrevDay !== null) {
        return NextResponse.json(
          {
            error: `Complete Day ${missingPrevDay} first before submitting Day ${day}. All previous days must be submitted in order.`,
            missingDay: missingPrevDay,
          },
          { status: 400 }
        );
      }

      const isLate = isCheckpointLateForOffset(day, tzOffsetMinutes, Date.now());
      const submission = await upsertChallengeSubmission({
        user,
        day,
        content,
        projectUrl,
        isPublic,
        isLate,
      });

      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ submission, state });
    }

    if (action === "delete_submission") {
      const day = Number(body.day);
      if (!Number.isInteger(day) || day < 1 || day > 31) {
        return NextResponse.json({ error: "Invalid checkpoint day." }, { status: 400 });
      }
      await deleteChallengeSubmission({ user, day });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, state });
    }

    if (action === "reset_my_submissions") {
      await resetUserSubmissions({ user });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, state });
    }

    if (action === "create_feed_post") {
      if (!isOrganizer) {
        return NextResponse.json(
          { error: "Only the challenge organizer can post updates to the Feed." },
          { status: 403 }
        );
      }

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
            { error: "Please provide at least 2 poll options." },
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
        body.day === null || body.day === undefined || body.day === "" ? null : Number(body.day);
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
        user,
        postType,
        title,
        content,
        day,
        linkUrl,
        pinned,
        pollQuestion,
        pollOptions,
      });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, post, state });
    }

    if (action === "vote_poll") {
      const postId = String(body.postId || "").trim();
      const optionId = String(body.optionId || "").trim();
      if (!postId || !optionId) {
        return NextResponse.json({ error: "Missing postId or optionId." }, { status: 400 });
      }
      await voteOnFeedPoll({ user, postId, optionId });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, state });
    }

    if (action === "delete_feed_post") {
      if (!isOrganizer) {
        return NextResponse.json(
          { error: "Only the challenge organizer can delete Feed posts." },
          { status: 403 }
        );
      }

      const postId = String(body.postId || "").trim();
      if (!postId) {
        return NextResponse.json({ error: "Missing postId." }, { status: 400 });
      }
      await deleteAdminFeedPost({ user, postId });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, state });
    }

    if (action === "comment_feed_post") {
      const postId = String(body.postId || "").trim();
      const content = String(body.content || "").trim();
      if (!postId || !content || content.length > 1000) {
        return NextResponse.json(
          { error: "Comment must be between 1 and 1000 characters." },
          { status: 400 }
        );
      }

      const comment = await addFeedComment({ user, postId, content });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, comment, state });
    }

    if (action === "delete_feed_comment") {
      const commentId = String(body.commentId || "").trim();
      if (!commentId) {
        return NextResponse.json({ error: "Missing commentId." }, { status: 400 });
      }
      await deleteFeedComment({ user, commentId });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, state });
    }

    if (action === "react") {
      const targetId = String(body.postId || body.submissionId || "").trim();
      if (!targetId) {
        return NextResponse.json({ error: "Missing postId." }, { status: 400 });
      }
      await toggleChallengeReaction({ user, submissionId: targetId });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, state });
    }

    if (action === "question") {
      const question = String(body.question || "").trim();
      if (!question) {
        return NextResponse.json(
          { error: "Please write a question first." },
          { status: 400 }
        );
      }
      await addChallengeQuestion({ user, question });
      const state = await buildChallengeStateForUser(user);
      return NextResponse.json({ ok: true, state });
    }

    if (action === "mark_inbox_read") {
      await markChallengeInboxRead(user);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update challenge state." },
      { status: 500 }
    );
  }
}
