"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { CHALLENGE_HUB_CONFIG } from "@/lib/challenge/config";
import {
  getChallengeUser,
  requestPasswordReset,
  resendConfirmationEmail,
  resetPasswordWithToken,
  signInWithEmail,
  signUpWithEmail,
} from "@/lib/challenge/store";

type AuthMode = "signup" | "login" | "confirm" | "forgot" | "reset";

export function ChallengeAuthView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<AuthMode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  useEffect(() => {
    const paramMode = searchParams.get("mode");
    const paramEmail = searchParams.get("email");
    const paramToken = searchParams.get("token");
    const paramError = searchParams.get("error");

    if (
      paramMode === "login" ||
      paramMode === "signup" ||
      paramMode === "forgot" ||
      paramMode === "reset"
    ) {
      setMode(paramMode);
    }
    if (paramEmail) {
      setEmail(paramEmail);
    }
    if (paramToken) {
      setResetToken(paramToken);
    }
    if (paramError === "invalid_token") {
      setError(
        "That confirmation link has expired or is invalid. Please sign up again or resend your link."
      );
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const isResetMode = searchParams.get("mode") === "reset";
    if (isResetMode) {
      setCheckingSession(false);
      return;
    }

    getChallengeUser().then((user) => {
      if (!active) return;
      if (user) {
        router.replace("/challenge/portal");
      } else {
        setCheckingSession(false);
      }
    });
    return () => {
      active = false;
    };
  }, [router, searchParams]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
    setUnverifiedEmail("");
    setForgotSent(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    setUnverifiedEmail("");

    try {
      if (mode === "signup") {
        const res = await signUpWithEmail({ name, email, password });
        if (res.error) {
          setError(res.error);
          return;
        }
        if (res.needsConfirmation) {
          setEmail(res.email || email.trim().toLowerCase());
          setMode("confirm");
          return;
        }
        if (res.user) {
          router.push("/challenge/portal");
          router.refresh();
        }
        return;
      }

      if (mode === "login") {
        const res = await signInWithEmail({ email, password });
        if (res.error || !res.user) {
          setError(res.error || "Invalid email or password.");
          if (res.unverified) {
            setUnverifiedEmail(email.trim().toLowerCase());
          }
          return;
        }
        router.push("/challenge/portal");
        router.refresh();
        return;
      }

      if (mode === "forgot") {
        const res = await requestPasswordReset(email);
        if (res.error) {
          setError(res.error);
          return;
        }
        setForgotSent(true);
        setNotice(res.message || "We sent a password reset link to your email.");
        return;
      }

      if (mode === "reset") {
        if (password !== confirmPassword) {
          setError("Passwords do not match.");
          return;
        }
        const res = await resetPasswordWithToken({ token: resetToken, password });
        if (res.error || !res.user) {
          setError(res.error || "Unable to reset password.");
          return;
        }
        router.push("/challenge/portal");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResend(targetEmail: string) {
    const clean = targetEmail.trim().toLowerCase();
    if (!clean) return;
    setResending(true);
    setError("");
    setNotice("");
    try {
      const res = await resendConfirmationEmail(clean);
      if (res.error) {
        setError(res.error);
        return;
      }
      setNotice(`Fresh confirmation email sent to ${clean}.`);
    } finally {
      setResending(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] text-[#111111]">
        <Loader2 className="h-5 w-5 animate-spin text-[#6B7280]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4 py-10 text-[#111111]">
      <div className="w-full max-w-[440px] rounded-2xl border border-[#EAEAEA] bg-white p-7 shadow-[0_8px_30px_rgba(0,0,0,0.04)] sm:p-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-24 items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#0D1624] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={CHALLENGE_HUB_CONFIG.logoUrl}
              alt={CHALLENGE_HUB_CONFIG.name}
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-4 text-[22px] font-bold tracking-tight text-[#111111]">
            Project 31 Portal
          </h1>
          <p className="mt-1 text-[13.5px] text-[#6B7280]">
            01 Jan – 31 Jan 2027 · Free 31-Day SaaS Challenge
          </p>
        </div>

        {/* Confirm Your Email View */}
        {mode === "confirm" && (
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <MailCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-[18px] font-bold text-[#111111]">
              Confirm your email to enter
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#4B5563]">
              We sent one email from <span className="font-semibold text-[#111111]">SaaS Vibes</span> to{" "}
              <span className="font-semibold text-[#111111]">{email}</span> with your welcome note and login confirmation link.
            </p>
            <p className="mt-2 text-[12.5px] text-[#6B7280]">
              Click the button inside that email to verify your address and enter the Project 31 portal automatically.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-left text-[12.5px] font-medium text-red-700">
                {error}
              </div>
            )}

            {notice && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-left text-[12.5px] font-medium text-emerald-700">
                {notice}
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={resending}
                onClick={() => handleResend(email)}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white text-[13px] font-semibold text-[#111111] transition hover:bg-[#F9FAFB] disabled:opacity-60"
              >
                {resending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Resend confirmation email
              </button>

              <button
                type="button"
                onClick={() => switchMode("login")}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#111111] text-[13px] font-semibold text-white transition hover:bg-[#262626]"
              >
                Already confirmed? Log In
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Forgot Password View */}
        {mode === "forgot" && (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6B7280] hover:text-[#111111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Log In
            </button>

            <h2 className="mt-3 text-[18px] font-bold text-[#111111]">
              Reset your password
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Enter your registered email and we&apos;ll send a reset link from SaaS Vibes.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                {error}
              </div>
            )}

            {forgotSent && notice ? (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-[13px] text-emerald-800">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">Reset link sent</p>
                    <p className="mt-1 text-[12.5px] text-emerald-700">
                      Check <span className="font-semibold">{email}</span> for your SaaS Vibes password reset link.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#374151]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] text-[13.5px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Reset Password Form View */}
        {mode === "reset" && (
          <div className="mt-6">
            <div className="flex items-center gap-2 text-[#111111]">
              <KeyRound className="h-4 w-4" />
              <h2 className="text-[18px] font-bold">Choose a new password</h2>
            </div>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Set a new password (at least 6 characters) to log straight into Project 31.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[#374151]">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[#374151]">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !resetToken}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] text-[13.5px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Update Password & Enter Portal
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {!resetToken && (
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="w-full text-center text-[12.5px] font-medium text-[#6B7280] hover:text-[#111111]"
                >
                  Request a fresh password reset link →
                </button>
              )}
            </form>
          </div>
        )}

        {/* Default Sign Up / Log In Views */}
        {(mode === "signup" || mode === "login") && (
          <>
            <div className="mt-6 grid grid-cols-2 rounded-xl bg-[#F3F4F6] p-1">
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`rounded-lg py-2 text-[13px] font-semibold transition ${
                  mode === "signup"
                    ? "bg-white text-[#111111] shadow-2xs"
                    : "text-[#6B7280] hover:text-[#111111]"
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`rounded-lg py-2 text-[13px] font-semibold transition ${
                  mode === "login"
                    ? "bg-white text-[#111111] shadow-2xs"
                    : "text-[#6B7280] hover:text-[#111111]"
                }`}
              >
                Log In
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                <p>{error}</p>
                {unverifiedEmail && (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={() => handleResend(unverifiedEmail)}
                    className="mt-1.5 inline-flex items-center gap-1 font-semibold underline hover:text-red-900"
                  >
                    {resending ? "Sending..." : "Resend confirmation email →"}
                  </button>
                )}
              </div>
            )}

            {notice && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[12.5px] font-medium text-emerald-700">
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === "signup" && (
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#374151]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ankur Fulzele"
                    className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[#374151]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-[12.5px] font-medium text-[#374151]">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-[12px] font-medium text-[#6B7280] hover:text-[#111111] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] text-[13.5px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    {mode === "signup"
                      ? "Create Account & Confirm Email"
                      : "Sign In to Project 31"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>

      <Link
        href="/challenge"
        className="mt-5 text-[13px] font-medium text-[#6B7280] transition hover:text-[#111111]"
      >
        ← Back to challenge overview
      </Link>
    </div>
  );
}
