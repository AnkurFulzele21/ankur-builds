"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Flame,
  Loader2,
  Rocket,
  Sparkles,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import { CustomCursor } from "@/components/CustomCursor";
import { SiteSubpageHeader } from "@/components/SiteSubpageHeader";
import { ScrollRevealText } from "@/components/ScrollRevealText";
import { MicaelaFooter } from "@/components/MicaelaFooter";
import type { SiteSettings } from "@/lib/beehiiv-db";

gsap.registerPlugin(ScrollTrigger);

const FOOTER_SETTINGS = {
  twitter_url: "https://x.com/AnkurBuilds",
  sender_email: "hello@ankurfulzele.in",
} as SiteSettings;

// Jan 1, 2027 00:00:00 IST (UTC+05:30)
const LAUNCH_TIMESTAMP = new Date("2027-01-01T00:00:00+05:30").getTime();

function useCountdown() {
  const [left, setLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, LAUNCH_TIMESTAMP - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setLeft({ days, hours, mins, secs });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return left;
}

const WEEKLY_SPRINTS = [
  {
    week: "Week 01 · Jan 1–7",
    title: "Pick Pain & Ship Core Loop",
    desc: "Ditch 3-week Figma detours. Validate one annoying problem, drop CONTEXT.md, and get the ugly core feature working on localhost.",
    badge: "Foundation",
    accent: "#F04E18",
  },
  {
    week: "Week 02 · Jan 8–14",
    title: "Auth, Database & Guardrails",
    desc: "Wire Supabase login, Postgres tables with Row-Level Security, and lock your AI API keys strictly server-side.",
    badge: "Backend",
    accent: "#26465C",
  },
  {
    week: "Week 03 · Jan 15–22",
    title: "Payment Button & Landing Page",
    desc: "Connect Stripe, Razorpay, or Lemon Squeezy, write crisp human copy, and push your app live to a real custom domain.",
    badge: "Monetize",
    accent: "#F4A938",
  },
  {
    week: "Week 04 · Jan 23–30",
    title: "Launch, Demo & First Users",
    desc: "Record a 60-second unedited demo, submit your build, ship in public on X & Instagram, and compete for the SaaS Vibes spotlight.",
    badge: "Ship Day",
    accent: "#1D2D24",
  },
];

const RULES = [
  "100% Free to join — claim your waitlist ticket with your name and email.",
  "Must be built fresh between Jan 1 and Jan 30, 2027 using AI / vibe coding.",
  "Final submission requires a live URL, a 60-sec demo video, and working checkout or MVP.",
  "Daily progress check-ins in one community hub so nobody disappears on Day 4.",
];

export function ChallengeExperience() {
  const worldRef = useRef<HTMLDivElement>(null);
  const creamTriggerRef = useRef<HTMLDivElement>(null);
  const orangeMorphRef = useRef<HTMLDivElement>(null);
  const ticketFormRef = useRef<HTMLDivElement>(null);

  const countdown = useCountdown();

  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [ticketCode, setTicketCode] = useState<string | null>(null);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        worldRef.current,
        { backgroundColor: "#0E1B2A", color: "#F8EAE0" },
        {
          backgroundColor: "#F8EAE0",
          color: "#0E1B2A",
          ease: "none",
          scrollTrigger: {
            trigger: creamTriggerRef.current,
            start: "top 85%",
            end: "bottom 30%",
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        worldRef.current,
        { backgroundColor: "#F8EAE0" },
        {
          backgroundColor: "#F04E18",
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: orangeMorphRef.current,
            start: "top 85%",
            end: "bottom 25%",
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    const t = setTimeout(() => ScrollTrigger.refresh(), 240);
    return () => {
      clearTimeout(t);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  async function handleClaimTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const cleanHandle = handle.trim();
      const fullName = cleanHandle
        ? `${firstName.trim() || "Builder"} (${cleanHandle})`
        : firstName.trim() || undefined;

      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          email: email.trim(),
          source: "challenge-2027",
          tags: ["jan-2027-challenge"],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not reserve your ticket.");

      const code = `SV27-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      setTicketCode(code);
      setStatus("success");
      setMessage(
        data.added === false
          ? "Your email is already locked in — see you on January 1, 2027!"
          : "Ticket confirmed! Check your inbox for your Welcome Email & Starter Kit."
      );
      setFirstName("");
      setEmail("");
      setHandle("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <div
      ref={worldRef}
      className="relative min-h-screen overflow-x-clip bg-[#0E1B2A] text-[#F8EAE0] selection:bg-[#F04E18] selection:text-white"
    >
      <CustomCursor />
      <SiteSubpageHeader theme="navy" />

      {/* ================================================================= */}
      {/* SCENE 1: HERO + COUNTDOWN + WAITLIST TICKET PASS                  */}
      {/* ================================================================= */}
      <section className="relative flex min-h-[calc(100svh-68px)] items-center px-5 pb-14 pt-8 sm:px-8 sm:py-12">
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(circle at 70% 35%, rgba(240, 78, 24, 0.16) 0%, rgba(14, 27, 42, 0) 58%)",
          }}
          className="pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12">
          {/* LEFT: Editorial Hook + Countdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F8EAE0]/20 bg-[#F8EAE0]/10 px-4 py-1.5 font-display text-[13px] font-bold text-[#F4A938]">
              <Calendar className="h-3.5 w-3.5" />
              Jan 1 – Jan 30, 2027 · Free Global Build Challenge
            </span>

            <h1 className="mt-5 font-display text-[clamp(2.3rem,5.4vw,4.5rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#F8EAE0]">
              Don&apos;t make &ldquo;learn AI&rdquo; your 2027 resolution.{" "}
              <span className="text-[#F04E18]">Ship your first SaaS.</span>
            </h1>

            <p className="mt-4 max-w-xl font-display text-[16px] leading-relaxed text-[#F8EAE0]/80 sm:text-[18px]">
              Thirty days. One community. Starting January 1, 2027, we go from blank folder to live
              product with a real payment link using vibe coding — completely free.
            </p>

            {/* Live Countdown Grid */}
            <div className="mt-7 grid max-w-md grid-cols-4 gap-2.5 sm:gap-3">
              {[
                { label: "Days", value: countdown.days },
                { label: "Hours", value: countdown.hours },
                { label: "Mins", value: countdown.mins },
                { label: "Secs", value: countdown.secs },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-[#F8EAE0]/15 bg-white/[0.06] px-3 py-3 text-center backdrop-blur-md"
                >
                  <p className="font-display text-2xl font-extrabold leading-none text-white sm:text-3xl">
                    {String(unit.value).padStart(2, "0")}
                  </p>
                  <p className="mt-1 font-display text-[11px] font-bold text-[#F4A938]">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 font-display text-[13px] font-bold text-[#F8EAE0]/75">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#F04E18]" />
                Free Community Waitlist
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-[#F4A938]" />
                SaaS Vibes Spotlight
              </span>
            </div>
          </motion.div>

          {/* RIGHT: Tactile 2027 Boarding Pass Ticket Card */}
          <motion.div
            ref={ticketFormRef}
            initial={{ opacity: 0, y: 24, rotate: 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: -1 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-[28px] border-2 border-[#F8EAE0]/25 bg-[#F8EAE0] p-6 text-[#0E1B2A] shadow-[10px_10px_0px_#F04E18] sm:p-7">
              {/* Ticket Header Strip */}
              <div className="flex items-center justify-between border-b-2 border-dashed border-[#0E1B2A]/20 pb-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F04E18] text-white">
                    <Ticket className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-[14px] font-extrabold leading-none text-[#0E1B2A]">
                      Jan 2027 Pass
                    </p>
                    <p className="mt-0.5 font-display text-[11px] font-bold text-[#0E1B2A]/60">
                      Cohort #01 · Free Entry
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#0E1B2A] px-3 py-1 font-display text-[11px] font-bold text-[#F4A938]">
                  {ticketCode || "WAITLIST OPEN"}
                </span>
              </div>

              {status === "success" ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0E1B2A] bg-emerald-400 text-[#0E1B2A]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-extrabold text-[#0E1B2A]">
                    You&apos;re on the Jan 1 Roster
                  </h2>
                  <p className="mt-2 font-display text-[14px] leading-relaxed text-[#0E1B2A]/75">
                    {message}
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <Link
                      href="/vibe-fuel"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0E1B2A] px-6 py-3 font-display text-[14px] font-bold text-white transition hover:bg-[#F04E18]"
                    >
                      Preview Starter Stack on Vibe Fuel
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleClaimTicket} className="mt-5 space-y-3">
                  <div>
                    <label className="mb-1 block font-display text-[12px] font-bold text-[#0E1B2A]/80">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Your first name"
                      className="w-full rounded-xl border border-[#0E1B2A]/20 bg-white px-4 py-2.5 font-display text-[14px] font-medium text-[#0E1B2A] placeholder:text-[#0E1B2A]/45 focus:border-[#F04E18] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-display text-[12px] font-bold text-[#0E1B2A]/80">
                      Email Address (For Ticket &amp; Kickoff Link) *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-xl border border-[#0E1B2A]/20 bg-white px-4 py-2.5 font-display text-[14px] font-medium text-[#0E1B2A] placeholder:text-[#0E1B2A]/45 focus:border-[#F04E18] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-display text-[12px] font-bold text-[#0E1B2A]/80">
                      X or Instagram Handle (Optional)
                    </label>
                    <input
                      type="text"
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      placeholder="@yourhandle"
                      className="w-full rounded-xl border border-[#0E1B2A]/20 bg-white px-4 py-2.5 font-display text-[14px] font-medium text-[#0E1B2A] placeholder:text-[#0E1B2A]/45 focus:border-[#F04E18] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    data-magnetic="true"
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F04E18] py-3.5 font-display text-[15px] font-extrabold text-white shadow-[0_10px_24px_rgba(240,78,24,0.3)] transition hover:bg-[#d84110] disabled:opacity-60"
                  >
                    {status === "loading" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Claim Free Waitlist Ticket
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  {status === "error" && (
                    <p className="text-center font-display text-[12.5px] font-bold text-[#F04E18]">
                      {message}
                    </p>
                  )}

                  <p className="pt-1 text-center font-display text-[11.5px] font-medium text-[#0E1B2A]/65">
                    Includes free starter stack, Discord invite &amp; Jan 1 kickoff alert.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SCENE 2: SCROLL-SCRUBBED CHALLENGE MANIFESTO                      */}
      {/* ================================================================= */}
      <ScrollRevealText
        theme="dark"
        eyebrow="Why This Challenge Exists"
        trackHeightClass="h-[155vh]"
        sizeClass="text-[30px] sm:text-[50px] lg:text-[62px]"
        text="Watching 40 hours of coding tutorials feels productive until another year disappears. Thirty days, one community, and a real SaaS live on the internet."
        stickers={[
          {
            text: "Starts Jan 1, 2027",
            at: 0.35,
            positionClass: "top-[24%] right-[12%]",
            rotate: -4,
          },
          {
            text: "Zero entry fee",
            at: 0.62,
            positionClass: "bottom-[14%] left-[12%]",
            rotate: -5,
            bg: "#F4A938",
            fg: "#0E1B2A",
          },
        ]}
      />

      {/* Continuous Scroll Morph Trigger: Deep Navy -> Warm Cream */}
      <div ref={creamTriggerRef} aria-hidden="true" className="pointer-events-none h-[12vh] w-full" />

      {/* ================================================================= */}
      {/* SCENE 3: 4-WEEK SPRINT ROADMAP + RULES (WARM CREAM)               */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-8 text-[#0E1B2A] sm:px-8 sm:pb-24">
        <div className="text-center">
          <p className="font-display text-[14.5px] font-bold text-[#F04E18]">
            The 30-Day Gameplan
          </p>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,5.2vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#0E1B2A]">
            How we ship together in January
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {WEEKLY_SPRINTS.map((item) => (
            <motion.div
              key={item.week}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col justify-between rounded-[26px] border-2 border-[#0E1B2A] bg-white p-7 shadow-[6px_6px_0px_#0E1B2A] transition hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[13px] font-bold text-[#F04E18]">
                    {item.week}
                  </span>
                  <span
                    style={{ backgroundColor: item.accent }}
                    className="rounded-full px-3 py-1 font-display text-[11px] font-bold text-white"
                  >
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.02em] text-[#0E1B2A]">
                  {item.title}
                </h3>
                <p className="mt-2.5 font-display text-[14.5px] leading-relaxed text-[#0E1B2A]/75">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Rules + Perks Split */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-[26px] border-2 border-[#0E1B2A] bg-white p-7 shadow-[6px_6px_0px_#0E1B2A]">
            <p className="inline-flex items-center gap-2 rounded-full bg-[#0E1B2A] px-3.5 py-1 font-display text-[12px] font-bold text-[#F8EAE0]">
              <Flame className="h-3.5 w-3.5 text-[#F04E18]" />
              Challenge Rules
            </p>
            <ul className="mt-5 space-y-3.5 font-display text-[14.5px] leading-relaxed text-[#0E1B2A]/85">
              {RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F04E18]" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-[26px] border-2 border-[#0E1B2A] bg-[#0E1B2A] p-7 text-[#F8EAE0] shadow-[6px_6px_0px_#F04E18]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-[#F04E18] px-3.5 py-1 font-display text-[12px] font-bold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                What Ticket Holders Unlock
              </p>
              <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight text-white">
                Starter boilerplates, daily momentum &amp; launch distribution
              </h3>
              <p className="mt-3 font-display text-[14.5px] leading-relaxed text-[#F8EAE0]/80">
                Every challenger gets access to the Vibe Fuel starter kit, weekly checkpoint
                playbooks, and a shot at being featured in a dedicated Wednesday issue of{" "}
                <strong className="text-white">SaaS Vibes</strong>.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() =>
                  ticketFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#F4A938] px-6 py-3 font-display text-[14px] font-extrabold text-[#0E1B2A] transition hover:bg-white"
              >
                <Rocket className="h-4 w-4" />
                Reserve Your Free Ticket ↑
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Continuous Scroll Morph Trigger: Warm Cream -> Signal Orange Footer */}
      <div ref={orangeMorphRef} aria-hidden="true" className="pointer-events-none h-[14vh] w-full" />

      <MicaelaFooter settings={FOOTER_SETTINGS} compact />
    </div>
  );
}
