"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Github,
  Globe,
  Loader2,
  Mail,
  Sparkles,
  Youtube,
} from "lucide-react";
import { CHALLENGE_HUB_CONFIG } from "@/lib/challenge/config";
import type { ChallengeUser } from "@/lib/challenge/store";

export function PortalNewsletterCta({ user }: { user: ChallengeUser | null }) {
  const [email, setEmail] = useState(user?.email || "");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "subscribed" | "already">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!email && user?.email) {
      setEmail(user.email);
    }
  }, [email, user?.email]);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          name: user?.name || null,
          source: "challenge-portal-newsletter",
          tags: ["project-31", "challenge-portal-newsletter"],
        }),
      });
      const data = (await res.json()) as {
        added?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Unable to subscribe right now.");
        return;
      }
      setStatus(data.added === false ? "already" : "subscribed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to subscribe right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="w-full border-t border-[#EAEAEA] bg-white text-[#111111]">
      <div className="w-full px-5 py-12 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
          {/* Left: Brand & Value Prop matching Portal theme */}
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#0D1624] p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={CHALLENGE_HUB_CONFIG.logoUrl}
                  alt={CHALLENGE_HUB_CONFIG.name}
                  className="h-full w-full object-contain"
                />
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-700 uppercase">
                <Sparkles className="h-3 w-3" />
                SaaS Vibes · Free Newsletter
              </span>
            </div>

            <h3 className="mt-4 text-[21px] font-bold tracking-tight text-[#111111] sm:text-[24px]">
              Get weekly SaaS teardowns, tested repos &amp; distribution plays
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#6B7280]">
              Two zero-fluff issues every Wednesday &amp; Sunday — plus our free 22-page Micro-SaaS
              Blueprint PDF delivered straight to your inbox.
            </p>
          </div>

          {/* Right: Subscribe Box + Ankur Social Icons Below */}
          <div className="w-full max-w-lg shrink-0">
            {status !== "idle" ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-[14.5px] font-semibold text-[#111111]">
                      {status === "already"
                        ? "You're already subscribed to SaaS Vibes!"
                        : "You're subscribed to SaaS Vibes!"}
                    </p>
                    <p className="mt-1 text-[13px] text-[#4B5563]">
                      {status === "already"
                        ? "Watch your inbox every Wednesday & Sunday for new SaaS teardowns."
                        : "Check your inbox for your welcome email and the free 22-page Micro-SaaS Blueprint PDF."}
                    </p>
                    <Link
                      href="/newsletter"
                      className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#111111] hover:underline"
                    >
                      Browse latest issues
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 sm:p-5"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[13.5px] text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-[13.5px] font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Subscribe Free
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
                {error && <p className="mt-2 text-[12px] font-medium text-red-600">{error}</p>}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6B7280]">
                  <span>Free forever · Unsubscribe in 1 click anytime.</span>
                  <Link href="/newsletter" className="font-medium text-[#111111] hover:underline">
                    Read issues →
                  </Link>
                </div>
              </form>
            )}

            {/* Social Icons Below Subscribe Box */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <span className="text-[12px] font-medium text-[#6B7280]">
                Connect with Ankur
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://x.com/AnkurBuilds"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ankur on X"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] transition hover:border-[#111111] hover:text-[#111111]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>@AnkurBuilds</span>
                </a>

                <a
                  href="https://github.com/AnkurFulzele21"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ankur on GitHub"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] transition hover:border-[#111111] hover:text-[#111111]"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>

                <a
                  href="https://www.youtube.com/@ankurfulzele"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ankur on YouTube"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] transition hover:border-[#111111] hover:text-[#111111]"
                >
                  <Youtube className="h-3.5 w-3.5" />
                  <span>YouTube</span>
                </a>

                <a
                  href="https://ankurfulzele.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ankur Fulzele Website"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] transition hover:border-[#111111] hover:text-[#111111]"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Website</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
