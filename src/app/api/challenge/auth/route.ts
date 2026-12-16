import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { pickAvatarColor } from "@/lib/challenge/config";
import {
  type ApiChallengeUser,
  SESSION_COOKIE,
  getAuthenticatedChallengeUser,
  setSessionCookie,
  signPayload,
  verifySignedPayload,
} from "@/lib/challenge/session";
import {
  getChallengeAccountByEmail,
  upsertChallengeAccount,
} from "@/lib/challenge/db";

export const runtime = "nodejs";
export type { ApiChallengeUser };

const VERIFY_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const RESET_TTL_MS = 1000 * 60 * 60; // 1 hour

interface SignedVerifyToken {
  typ: "verify";
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  exp: number;
}

interface SignedResetToken {
  typ: "reset";
  email: string;
  exp: number;
}

function getRequestOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (host) {
    const proto =
      forwardedProto ||
      (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
    return `${proto}://${host}`;
  }
  return url.origin || process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://ankurfulzele.in";
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHex] = storedHash.split(":");
  if (!salt || !originalHex) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    return derived.length === original.length && timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[<>&"]/g, "");
}

async function sendResendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return { ok: false, error: "Email service is not configured." };
  }

  const fromEmail = process.env.EMAIL_FROM?.trim() || "SaaS Vibes <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, error: text || `Email send failed (${res.status}).` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Email send failed." };
  }
}

async function sendWelcomeConfirmEmail(params: {
  name: string;
  email: string;
  verifyUrl: string;
}): Promise<{ ok: boolean; error?: string }> {
  const safeName = escapeHtml(params.name);
  return sendResendEmail({
    to: params.email,
    subject: "Welcome to Project 31 — Confirm your email to enter",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 20px; color: #111111;">
        <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #6B7280;">
          SaaS Vibes · Project 31
        </p>
        <h2 style="margin: 0 0 14px; font-size: 22px; line-height: 1.3;">
          Welcome to Project 31, ${safeName}!
        </h2>
        <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #374151;">
          You reserved your spot in the January 2027 31-Day SaaS Challenge. Click below to confirm your email address and unlock your Project 31 portal right away.
        </p>
        <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #4B5563;">
          Day 1 unlocks <strong>01 Jan 2027 at 12:00 PM</strong> in your local timezone, and Days 2–31 unlock daily at <strong>6:30 PM</strong>.
        </p>
        <a href="${params.verifyUrl}" style="display: inline-block; background: #111111; color: #ffffff; text-decoration: none; padding: 13px 24px; border-radius: 999px; font-weight: 600; font-size: 14px;">
          Confirm Email & Enter Portal →
        </a>
        <p style="margin: 22px 0 0; font-size: 12px; line-height: 1.6; color: #9CA3AF;">
          If the button doesn&apos;t work, paste this link into your browser:<br/>
          <span style="word-break: break-all; color: #6B7280;">${params.verifyUrl}</span>
        </p>
        <p style="margin: 24px 0 0; font-size: 13px; color: #6B7280;">
          See you inside,<br/>Ankur Fulzele · SaaS Vibes
        </p>
      </div>
    `,
  });
}

async function sendPasswordResetEmail(params: {
  email: string;
  resetUrl: string;
}): Promise<{ ok: boolean; error?: string }> {
  return sendResendEmail({
    to: params.email,
    subject: "Reset your Project 31 password — SaaS Vibes",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 20px; color: #111111;">
        <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #6B7280;">
          SaaS Vibes · Project 31
        </p>
        <h2 style="margin: 0 0 14px; font-size: 22px; line-height: 1.3;">
          Reset your password
        </h2>
        <p style="margin: 0 0 22px; font-size: 15px; line-height: 1.6; color: #374151;">
          We received a request to reset your Project 31 portal password. Click below to choose a new password. This link expires in 1 hour.
        </p>
        <a href="${params.resetUrl}" style="display: inline-block; background: #111111; color: #ffffff; text-decoration: none; padding: 13px 24px; border-radius: 999px; font-weight: 600; font-size: 14px;">
          Reset Password →
        </a>
        <p style="margin: 22px 0 0; font-size: 12px; line-height: 1.6; color: #9CA3AF;">
          If you didn&apos;t ask to reset your password, you can safely ignore this email.
        </p>
        <p style="margin: 24px 0 0; font-size: 13px; color: #6B7280;">
          Ankur Fulzele · SaaS Vibes
        </p>
      </div>
    `,
  });
}

async function recordChallengeSubscriber(name: string, email: string) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const supabase =
      supabaseUrl && serviceRoleKey
        ? createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false },
          })
        : await createClient();

    const { data: existing } = await supabase
      .from("subscribers")
      .select("id, tags, name")
      .eq("email", email)
      .maybeSingle();

    if (existing) {
      const existingTags = Array.isArray(existing.tags)
        ? (existing.tags as string[])
        : [];
      const mergedTags = Array.from(
        new Set([...existingTags, "jan-2027-challenge", "project-31"])
      );
      await supabase
        .from("subscribers")
        .update({
          tags: mergedTags,
          name: existing.name || name,
        })
        .eq("email", email);
      return;
    }

    const refCode = `P31-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    await supabase.from("subscribers").insert({
      email,
      name,
      source: "challenge-project-31",
      tags: ["jan-2027-challenge", "project-31"],
      referral_code: refCode,
    });
  } catch {
    // Non-blocking subscriber capture
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  if (action === "verify") {
    const origin = getRequestOrigin(request);
    const token = searchParams.get("token");
    const payload = verifySignedPayload<SignedVerifyToken>(token);

    if (
      !payload ||
      payload.typ !== "verify" ||
      !payload.email ||
      !payload.id ||
      !payload.passwordHash
    ) {
      return NextResponse.redirect(
        new URL("/challenge/auth?mode=login&error=invalid_token", origin)
      );
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    const verifiedAccount = await upsertChallengeAccount({
      id: payload.id,
      name: payload.name || cleanEmail.split("@")[0],
      email: cleanEmail,
      passwordHash: payload.passwordHash,
      verified: true,
    });

    await recordChallengeSubscriber(verifiedAccount.name, verifiedAccount.email);

    const response = NextResponse.redirect(new URL("/challenge/portal", origin));
    setSessionCookie(response, {
      id: verifiedAccount.id,
      name: verifiedAccount.name,
      email: verifiedAccount.email,
    });
    return response;
  }

  const user = await getAuthenticatedChallengeUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  // Resolve canonical DB account name & id so UI always reflects DB record
  const dbAccount = await getChallengeAccountByEmail(user.email);
  return NextResponse.json({
    user: dbAccount
      ? {
          id: dbAccount.id,
          name: dbAccount.name,
          email: dbAccount.email,
          avatarColor: dbAccount.avatarColor,
          mode: user.mode,
        }
      : user,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action || "");
    const origin = getRequestOrigin(request);

    if (action === "logout") {
      try {
        const supabase = await createClient();
        await supabase.auth.signOut();
      } catch {
        // Ignore
      }
      const res = NextResponse.json({ ok: true });
      res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
      return res;
    }

    if (action === "update_profile") {
      const authed = await getAuthenticatedChallengeUser();
      if (!authed) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const newName = String(body.name || "").trim();
      if (newName.length < 1 || newName.length > 60) {
        return NextResponse.json(
          { error: "Name must be between 1 and 60 characters." },
          { status: 400 }
        );
      }

      const updated = await upsertChallengeAccount({
        id: authed.id,
        name: newName,
        email: authed.email,
        verified: true,
      });

      const challengeUser: ApiChallengeUser = {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        avatarColor: updated.avatarColor || pickAvatarColor(updated.email),
        mode: authed.mode,
      };
      const res = NextResponse.json({ user: challengeUser });
      setSessionCookie(res, {
        id: challengeUser.id,
        name: challengeUser.name,
        email: challengeUser.email,
      });
      return res;
    }

    if (action === "reset") {
      const token = String(body.token || "");
      const password = String(body.password || "");
      const payload = verifySignedPayload<SignedResetToken>(token);

      if (!payload || payload.typ !== "reset" || !payload.email) {
        return NextResponse.json(
          { error: "This reset link is invalid or has expired. Please request a new one." },
          { status: 400 }
        );
      }

      if (password.length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters." },
          { status: 400 }
        );
      }

      const email = payload.email.trim().toLowerCase();
      const existing = await getChallengeAccountByEmail(email);
      if (!existing) {
        return NextResponse.json(
          { error: "No account was found for this reset link. Please sign up first." },
          { status: 400 }
        );
      }

      const updatedAccount = await upsertChallengeAccount({
        id: existing.id,
        name: existing.name || email.split("@")[0],
        email,
        passwordHash: hashPassword(password),
        verified: true,
      });

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
      if (supabaseUrl && serviceRoleKey) {
        try {
          const adminClient = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false },
          });
          const { data: listData } = await adminClient.auth.admin.listUsers();
          const match = listData?.users?.find(
            (u) => u.email?.toLowerCase() === email
          );
          if (match) {
            await adminClient.auth.admin.updateUserById(match.id, {
              password,
              email_confirm: true,
            });
          }
        } catch {
          // Unified challenge DB + signed session still succeeds cleanly
        }
      }

      const challengeUser: ApiChallengeUser = {
        id: updatedAccount.id,
        name: updatedAccount.name,
        email: updatedAccount.email,
        avatarColor: updatedAccount.avatarColor || pickAvatarColor(updatedAccount.email),
        mode: "session",
      };
      const res = NextResponse.json({ user: challengeUser });
      setSessionCookie(res, {
        id: challengeUser.id,
        name: challengeUser.name,
        email: challengeUser.email,
      });
      return res;
    }

    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (action === "forgot") {
      const existing = await getChallengeAccountByEmail(email);
      if (!existing) {
        return NextResponse.json({
          ok: true,
          message: "If an account exists for that email, we sent a password reset link.",
        });
      }

      const resetToken = signPayload<SignedResetToken>({
        typ: "reset",
        email,
        exp: Date.now() + RESET_TTL_MS,
      });
      const resetUrl = `${origin}/challenge/auth?mode=reset&token=${encodeURIComponent(resetToken)}`;
      const emailResult = await sendPasswordResetEmail({ email, resetUrl });
      if (!emailResult.ok) {
        return NextResponse.json(
          { error: emailResult.error || "Unable to send reset email right now." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, we sent a password reset link.",
      });
    }

    if (action === "resend") {
      const existing = await getChallengeAccountByEmail(email);
      if (!existing) {
        return NextResponse.json(
          { error: "No pending signup found for that email. Please create your account again." },
          { status: 404 }
        );
      }
      if (existing.verified) {
        return NextResponse.json(
          { error: "This email is already confirmed. Please log in instead." },
          { status: 400 }
        );
      }

      const verifyToken = signPayload<SignedVerifyToken>({
        typ: "verify",
        id: existing.id,
        name: existing.name,
        email: existing.email,
        passwordHash: existing.passwordHash,
        exp: Date.now() + VERIFY_TTL_MS,
      });
      const verifyUrl = `${origin}/api/challenge/auth?action=verify&token=${encodeURIComponent(verifyToken)}`;
      const emailResult = await sendWelcomeConfirmEmail({
        name: existing.name,
        email: existing.email,
        verifyUrl,
      });
      if (!emailResult.ok) {
        return NextResponse.json(
          { error: emailResult.error || "Unable to send confirmation email right now." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        needsConfirmation: true,
        email: existing.email,
      });
    }

    const password = String(body.password || "");
    const rawName = String(body.name || "").trim();

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const displayName = rawName || email.split("@")[0];

    if (action === "signup") {
      const existing = await getChallengeAccountByEmail(email);

      if (existing?.verified) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please log in instead." },
          { status: 409 }
        );
      }

      const pendingAccount = await upsertChallengeAccount({
        id: existing?.id || `p31-${randomBytes(8).toString("hex")}`,
        name: displayName,
        email,
        passwordHash: hashPassword(password),
        verified: false,
      });

      const verifyToken = signPayload<SignedVerifyToken>({
        typ: "verify",
        id: pendingAccount.id,
        name: pendingAccount.name,
        email: pendingAccount.email,
        passwordHash: pendingAccount.passwordHash,
        exp: Date.now() + VERIFY_TTL_MS,
      });
      const verifyUrl = `${origin}/api/challenge/auth?action=verify&token=${encodeURIComponent(verifyToken)}`;

      const emailResult = await sendWelcomeConfirmEmail({
        name: pendingAccount.name,
        email: pendingAccount.email,
        verifyUrl,
      });

      if (!emailResult.ok) {
        return NextResponse.json(
          { error: emailResult.error || "Could not send confirmation email. Please try again." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        needsConfirmation: true,
        email: pendingAccount.email,
      });
    }

    if (action === "login") {
      const acc = await getChallengeAccountByEmail(email);

      if (acc) {
        if (!acc.verified) {
          return NextResponse.json(
            {
              error: "Please confirm your email first using the link we sent to your inbox.",
              unverified: true,
            },
            { status: 403 }
          );
        }

        if (!acc.passwordHash || !verifyPassword(password, acc.passwordHash)) {
          return NextResponse.json(
            { error: "Invalid email or password." },
            { status: 401 }
          );
        }

        const challengeUser: ApiChallengeUser = {
          id: acc.id,
          name: acc.name,
          email: acc.email,
          avatarColor: acc.avatarColor || pickAvatarColor(acc.email),
          mode: "session",
        };
        const res = NextResponse.json({ user: challengeUser });
        setSessionCookie(res, {
          id: challengeUser.id,
          name: challengeUser.name,
          email: challengeUser.email,
        });
        return res;
      }

      try {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (!error && data.user && data.user.email && data.user.email_confirmed_at) {
          const cleanEmail = data.user.email.trim().toLowerCase();
          const metaName =
            (typeof data.user.user_metadata?.display_name === "string" &&
              data.user.user_metadata.display_name) ||
            cleanEmail.split("@")[0];

          const synced = await upsertChallengeAccount({
            id: data.user.id,
            name: metaName,
            email: cleanEmail,
            verified: true,
          });

          const challengeUser: ApiChallengeUser = {
            id: synced.id,
            name: synced.name,
            email: synced.email,
            avatarColor: synced.avatarColor,
            mode: "supabase",
          };
          const res = NextResponse.json({ user: challengeUser });
          setSessionCookie(res, {
            id: challengeUser.id,
            name: challengeUser.name,
            email: challengeUser.email,
          });
          return res;
        }
      } catch {
        // Fall through to 401
      }

      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication failed." },
      { status: 500 }
    );
  }
}
