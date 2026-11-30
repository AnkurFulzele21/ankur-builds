"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Sparkles, X } from "lucide-react";

interface SubscribeModalProps {
  open: boolean;
  onClose: () => void;
  source?: string;
  onSuccessCount?: () => void;
}

export function SubscribeModal({
  open,
  onClose,
  source = "newsletter-modal",
  onSuccessCount,
}: SubscribeModalProps) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const refParam =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("ref") || undefined
          : undefined;
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: firstName.trim() || undefined,
          email: email.trim(),
          source,
          referredBy: refParam,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to subscribe");

      setStatus("success");
      setMessage(
        data.added === false
          ? "You're already on the list — see you Wednesday & Sunday!"
          : "You're in! Check your inbox for your Welcome Email + AI Builder Vault."
      );
      setFirstName("");
      setEmail("");
      if (data.added !== false && onSuccessCount) onSuccessCount();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B2A]/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[28px] border-2 border-[#0E1B2A] bg-[#F8EAE0] p-6 text-[#0E1B2A] shadow-[10px_10px_0px_#0E1B2A] sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close subscribe popup"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0E1B2A] bg-white text-[#0E1B2A] transition hover:bg-[#F04E18] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#0E1B2A] bg-[#F04E18] text-white shadow-[2px_2px_0px_#0E1B2A]">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display text-[13px] font-bold text-[#F04E18]">
                Every Wednesday &amp; Sunday
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-[#0E1B2A] sm:text-[28px]">
              Join SaaS Vibes Free
            </h3>
            <p className="mt-1.5 font-display text-[14px] leading-relaxed text-[#0E1B2A]/75">
              Real vibe-coded SaaS teardowns, tested repos, and our AI Builder Vault straight to
              your inbox.
            </p>

            <div className="mt-5 rounded-[20px] border-2 border-[#0E1B2A] bg-white p-4 shadow-[4px_4px_0px_#0E1B2A]">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block font-display text-[12px] font-bold text-[#0E1B2A]/80">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Your first name"
                    className="w-full rounded-xl border border-[#0E1B2A]/20 bg-[#F8EAE0]/30 px-3.5 py-2.5 font-display text-[14px] font-medium text-[#0E1B2A] placeholder:text-[#0E1B2A]/45 focus:border-[#F04E18] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-[12px] font-bold text-[#0E1B2A]/80">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[#0E1B2A]/20 bg-[#F8EAE0]/30 px-3.5 py-2.5 font-display text-[14px] font-medium text-[#0E1B2A] placeholder:text-[#0E1B2A]/45 focus:border-[#F04E18] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F04E18] py-3 font-display text-[14.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(240,78,24,0.28)] transition hover:bg-[#d84110] disabled:opacity-60"
                >
                  {status === "loading" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Subscribe Free →"
                  )}
                </button>
              </form>

              {message && (
                <p
                  className={`mt-3 text-center font-display text-[13px] font-bold ${
                    status === "error" ? "text-[#F04E18]" : "text-emerald-700"
                  }`}
                >
                  {message}
                </p>
              )}
            </div>

            <div className="mt-3.5 flex items-center justify-center gap-1.5 font-display text-[12px] font-bold text-[#0E1B2A]/75">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>Free forever · 1-click unsubscribe anytime</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
