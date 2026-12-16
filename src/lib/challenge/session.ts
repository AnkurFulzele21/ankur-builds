import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { pickAvatarColor } from "@/lib/challenge/config";

export const SESSION_COOKIE = "p31_session";
export const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface ApiChallengeUser {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  mode: "supabase" | "session";
}

export function getAuthSecret(): string {
  return (
    process.env.CHALLENGE_AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.RESEND_API_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "project-31-fallback-hmac-secret"
  );
}

export function signPayload<T extends object>(payload: T): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getAuthSecret()).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySignedPayload<T extends { exp?: number }>(
  token: string | null | undefined
): T | null {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  try {
    const expectedSig = createHmac("sha256", getAuthSecret()).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as T;
    if (typeof decoded.exp === "number" && decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function signSessionPayload(payload: { id: string; name: string; email: string }): string {
  return signPayload({
    ...payload,
    exp: Date.now() + MAX_AGE_SECONDS * 1000,
  });
}

export function verifySessionToken(
  token: string | undefined
): { id: string; name: string; email: string } | null {
  const decoded = verifySignedPayload<{ id: string; name: string; email: string; exp: number }>(
    token
  );
  if (!decoded || !decoded.id || !decoded.email) {
    return null;
  }
  return {
    id: decoded.id,
    name: decoded.name || decoded.email.split("@")[0],
    email: decoded.email.trim().toLowerCase(),
  };
}

export function setSessionCookie(
  response: NextResponse,
  user: { id: string; name: string; email: string }
) {
  const token = signSessionPayload(user);
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getAuthenticatedChallengeUser(): Promise<ApiChallengeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const verified = verifySessionToken(token);
  if (verified) {
    return {
      id: verified.id,
      name: verified.name,
      email: verified.email,
      avatarColor: pickAvatarColor(verified.email),
      mode: "session",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user && user.email && user.email_confirmed_at) {
      const email = user.email.trim().toLowerCase();
      const metaName =
        (typeof user.user_metadata?.display_name === "string" &&
          user.user_metadata.display_name) ||
        (typeof user.user_metadata?.full_name === "string" &&
          user.user_metadata.full_name) ||
        email.split("@")[0];

      return {
        id: user.id,
        name: metaName,
        email,
        avatarColor: pickAvatarColor(email),
        mode: "supabase",
      };
    }
  } catch {
    // No confirmed Supabase session
  }

  return null;
}
