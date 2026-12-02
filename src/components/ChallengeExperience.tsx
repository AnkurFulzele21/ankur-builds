"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronDown, HelpCircle, Loader2, X } from "lucide-react";

// Jan 1, 2027 00:00:00 IST (UTC+05:30)
const LAUNCH_TIMESTAMP = new Date("2027-01-01T00:00:00+05:30").getTime();

function useCountdown() {
  const [left, setLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, LAUNCH_TIMESTAMP - Date.now());
      setLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return left;
}

const FAQS = [
  {
    q: "What is the Jan 1 SaaS Challenge?",
    a: "A free 30-day sprint starting January 1, 2027. You start from zero, build a real micro-SaaS using AI / vibe coding, wire up a payment link, and ship it live by January 30.",
  },
  {
    q: "How are winners picked?",
    a: "Top builds are reviewed manually based on real execution: brand-new product built in Jan 2027, live public URL, 60-second unedited demo video, and working checkout or paying users.",
  },
  {
    q: "What do winners get?",
    a: "Top 3 builders get a dedicated Wednesday feature issue in the SaaS Vibes newsletter, a spotlight on ankurfulzele.in, and a 1:1 growth & distribution teardown.",
  },
  {
    q: "Do I need to be a senior developer?",
    a: "No. You'll get the exact /vibe-fuel starter stack, CONTEXT.md rules, and daily 5–10 minute lessons inside the challenge portal so you never get stuck in setup hell.",
  },
  {
    q: "What are the rules?",
    a: "Free for everyone. One entry per person. Existing products or old codebases don't count — your domain/app must launch fresh in January 2027.",
  },
];

export function ChallengeExperience() {
  const countdown = useCountdown();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [faqOpen, setFaqOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          source: "challenge-2027",
          tags: ["jan-2027-challenge"],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not join waitlist.");

      setStatus("success");
      setMessage(
        data.added === false
          ? "You're already on the Jan 1 waitlist — see you at kickoff!"
          : "You're in! Check your inbox for your waitlist confirmation."
      );
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center bg-[#0E1B2A] px-5 py-12 text-[#F8EAE0] selection:bg-[#F04E18] selection:text-white">
      <div className="mx-auto w-full max-w-xl text-center">
        {/* Minimal Organizer Line */}
        <p className="font-display text-[13.5px] font-bold text-[#F8EAE0]/65">
          Jan 1 – Jan 30, 2027 · By{" "}
          <span className="text-[#F8EAE0]">Ankur Fulzele</span>
        </p>

        {/* Clean Countdown */}
        <div className="mx-auto mt-6 grid max-w-sm grid-cols-4 gap-2.5">
          {[
            { label: "Days", value: countdown.days },
            { label: "Hrs", value: countdown.hours },
            { label: "Mins", value: countdown.mins },
            { label: "Secs", value: countdown.secs },
          ].map((u) => (
            <div
              key={u.label}
              className="rounded-xl border border-white/12 bg-white/[0.04] px-2 py-2.5"
            >
              <p className="font-display text-2xl font-extrabold leading-none text-white sm:text-3xl">
                {String(u.value).padStart(2, "0")}
              </p>
              <p className="mt-1 font-display text-[11px] font-semibold text-[#F8EAE0]/55">
                {u.label}
              </p>
            </div>
          ))}
        </div>

        {/* Punchy Centered Headline */}
        <h1 className="mt-8 font-display text-[clamp(2.2rem,5.5vw,3.6rem)] font-extrabold leading-[1.03] tracking-[-0.04em] text-white">
          Build &amp; ship your first SaaS in{" "}
          <span className="text-[#F04E18]">30 days.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-md font-display text-[15.5px] leading-relaxed text-[#F8EAE0]/75 sm:text-[17px]">
          Stop making &ldquo;learn AI&rdquo; your 2027 resolution. Start from zero on Jan 1, ship
          a real product with a payment link, and compete for the{" "}
          <strong className="text-white">SaaS Vibes</strong> spotlight.
        </p>

        {/* Simple 1-Field Email Waitlist Form */}
        <div className="mx-auto mt-8 max-w-md">
          {status === "success" ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-4 font-display text-[14.5px] font-bold text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <span>{message}</span>
            </div>
          ) : (
            <form onSubmit={handleJoin} className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-12 flex-1 rounded-xl border border-white/15 bg-white px-4 font-display text-[14.5px] font-medium text-[#0E1B2A] placeholder:text-[#0E1B2A]/45 focus:border-[#F04E18] focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F04E18] px-6 font-display text-[14.5px] font-extrabold text-white transition hover:bg-[#ff5d28] disabled:opacity-60"
              >
                {status === "loading" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Join Challenge
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {status === "error" && (
            <p className="mt-2.5 font-display text-[13px] font-bold text-[#F4A938]">{message}</p>
          )}

          <p className="mt-3 font-display text-[12.5px] font-medium text-[#F8EAE0]/55">
            Free for everyone. One entry per person.
          </p>
        </div>

        {/* Question Trigger */}
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setFaqOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-display text-[13px] font-bold text-[#F8EAE0]/80 transition hover:border-white/35 hover:text-white"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#F04E18]" />
            I have a question
          </button>
        </div>
      </div>

      {/* Minimal FAQ Modal */}
      <AnimatePresence>
        {faqOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFaqOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-[#122235] p-6 text-left text-[#F8EAE0] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="font-display text-lg font-extrabold text-white">Questions</h2>
                <button
                  type="button"
                  onClick={() => setFaqOpen(false)}
                  className="rounded-lg p-1.5 text-[#F8EAE0]/70 hover:bg-white/10 hover:text-white"
                  aria-label="Close questions"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 divide-y divide-white/10">
                {FAQS.map((item, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div key={item.q} className="py-3">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-3 text-left font-display text-[14.5px] font-bold text-white"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            open ? "rotate-180 text-[#F04E18]" : "text-[#F8EAE0]/50"
                          }`}
                        />
                      </button>
                      {open && (
                        <p className="mt-2 font-display text-[13.5px] leading-relaxed text-[#F8EAE0]/75">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
