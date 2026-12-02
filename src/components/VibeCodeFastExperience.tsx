"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Database,
  Flame,
  Layers,
  Rocket,
  Sparkles,
  Tag,
  X,
  Zap,
} from "lucide-react";

const TIMELINE_DAYS = [
  { day: "Day 1", label: "Mindset & Ideation" },
  { day: "Day 3", label: "HTML, CSS, JS & Internet" },
  { day: "Day 6", label: "Core Feature + AI" },
  { day: "Day 10", label: "Auth, DB & Payments" },
  { day: "Day 14", label: "Ship & First Customer!" },
];

const MODULES = [
  {
    num: "01",
    icon: Flame,
    title: "Mindset & Ideation",
    desc: "Stop building 'cool AI wrappers' nobody pays for. Use the 3-Star Review method to pick a painful problem strangers will pull out their card to solve.",
  },
  {
    num: "02",
    icon: Code2,
    title: "Internet & Coding Basics",
    desc: "Understand how frontend, backend, APIs, and databases actually talk — plus the exact HTML, CSS, and JavaScript fundamentals you need to direct AI.",
  },
  {
    num: "03",
    icon: Sparkles,
    title: "AI-First Core Feature",
    desc: "Learn how to prompt Cursor, Claude, and Gemini accurately with CONTEXT.md so you build your main product loop fast without breaking your codebase.",
  },
  {
    num: "04",
    icon: Database,
    title: "Database, Auth & Vibe Security",
    desc: "Wire Supabase login, Postgres tables, Row-Level Security (RLS), and keep every AI & payment secret locked strictly on the server.",
  },
  {
    num: "05",
    icon: Layers,
    title: "Payments & Shipping Live",
    desc: "Connect Razorpay / Stripe checkout, verify webhooks, add transactional emails, and deploy your SaaS to a custom domain with HTTPS.",
  },
  {
    num: "06",
    icon: Rocket,
    title: "Directories & First Customer",
    desc: "Launch across 30+ SaaS directories, record a 60-second demo that converts, and use proven cold-DM & social plays to land your first paying users.",
  },
];

const FAQS = [
  {
    q: "Do I need prior coding experience?",
    a: "No. Module 2 teaches you the essential HTML, CSS, JavaScript, and Internet fundamentals from scratch — specifically what you need to build and prompt AI effectively.",
  },
  {
    q: "What is the difference between Standard and Pro?",
    a: "Standard gives you all video lessons, GitHub repos, and free resources. Pro adds the production Next.js + Supabase + Resend + Payments boilerplate, CONTEXT.md / .cursorrules pack, and lifetime course & stack updates.",
  },
  {
    q: "How does the VIBE50 coupon work?",
    a: "With code VIBE50 applied, Standard drops from $100 to $49 and Pro drops from $150 to $75. Without the coupon, regular pricing applies.",
  },
  {
    q: "How do I access the course after paying?",
    a: "Right after checkout on learn.ankurfulzele.in, you are automatically enrolled and redirected straight into your private course dashboard with instant video & repo access.",
  },
];

export function VibeCodeFastExperience() {
  const [couponApplied, setCouponApplied] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const stdPrice = couponApplied ? 49 : 100;
  const proPrice = couponApplied ? 75 : 150;
  const couponQuery = couponApplied ? "?coupon=VIBE50" : "";

  return (
    <main className="min-h-screen bg-[#0E1B2A] text-[#F8EAE0] selection:bg-[#F04E18] selection:text-white">
      {/* ================================================================= */}
      {/* HERO (CodeFast + ShipFast Instant Hook — Zero Header!)            */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-4xl px-5 pb-16 pt-14 text-center sm:px-8 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F8EAE0]/15 bg-white/[0.06] px-4 py-1.5 font-display text-[13px] font-bold text-[#F4A938]">
            <Zap className="h-3.5 w-3.5 text-[#F04E18]" />
            VibeCodeFast · By Ankur Fulzele
          </span>

          <h1 className="mt-6 font-display text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-white">
            Learn to code. Prompt with AI.{" "}
            <span className="text-[#F04E18]">Ship your SaaS in days.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl font-display text-[16.5px] leading-relaxed text-[#F8EAE0]/80 sm:text-[19px]">
            Everything you need to build, code, and launch your first profitable SaaS — even as a
            complete beginner. Skip the 40-hour theory and ship real software with AI.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 rounded-full bg-[#F04E18] px-8 py-4 font-display text-[15.5px] font-extrabold text-white shadow-[0_14px_34px_rgba(240,78,24,0.35)] transition hover:-translate-y-0.5 hover:bg-[#ff5d28]"
            >
              Get Instant Access
              <ArrowRight className="h-4 w-4" />
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 font-display text-[13px] font-bold text-emerald-300">
              <Tag className="h-3.5 w-3.5" />
              50% OFF with code VIBE50
            </span>
          </div>

          {/* CodeFast-Style Day Timeline Strip */}
          <div className="mt-12 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {TIMELINE_DAYS.map((t) => (
              <div
                key={t.day}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-left"
              >
                <p className="font-display text-[12px] font-bold text-[#F04E18]">{t.day}</p>
                <p className="mt-1 font-display text-[13.5px] font-bold leading-snug text-white">
                  {t.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ================================================================= */}
      {/* COMPARISON (Employee vs Shipper — Exact CodeFast Hook)            */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
            Coding courses are built for employees, not shippers.
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-[26px] border border-white/12 bg-white/[0.03] p-7">
            <p className="font-display text-[15px] font-extrabold text-[#F8EAE0]/70">
              Coding as an employee (Other courses)
            </p>
            <ul className="mt-5 space-y-3.5 font-display text-[14.5px] text-[#F8EAE0]/70">
              {[
                "Invert binary trees & memorize 47 sorting algorithms",
                "Watch 45 hours of lectures before deploying 1 URL",
                "Read docs longer than The Lord of the Rings",
                "Zero idea how to wire payments or get 1st customer",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[#F04E18]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[26px] border-2 border-[#F04E18] bg-[#F8EAE0] p-7 text-[#0E1B2A] shadow-[8px_8px_0px_#F04E18]">
            <p className="font-display text-[15px] font-extrabold text-[#F04E18]">
              Coding as a shipper (VibeCodeFast)
            </p>
            <ul className="mt-5 space-y-3.5 font-display text-[14.5px] font-semibold text-[#0E1B2A]">
              {[
                "Learn only the HTML, CSS, JS & Internet basics that matter",
                "Prompt Cursor, Claude & Gemini accurately with CONTEXT.md",
                "Build Core Feature → Database → Auth → Checkout fast",
                "Launch on 30+ directories & land your first paying users",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6-MODULE CURRICULUM                                               */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <div className="text-center">
          <p className="font-display text-[13.5px] font-bold text-[#F4A938]">
            What You&apos;ll Master
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
            From zero to live SaaS with a payment link
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.num}
                className="flex flex-col justify-between rounded-[24px] border border-white/12 bg-white/[0.04] p-6 transition hover:border-[#F04E18]/60"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[13px] font-extrabold text-[#F04E18]">
                      Module {m.num}
                    </span>
                    <Icon className="h-4 w-4 text-[#F4A938]" />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-extrabold text-white">
                    {m.title}
                  </h3>
                  <p className="mt-2 font-display text-[14px] leading-relaxed text-[#F8EAE0]/75">
                    {m.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2-TIER PRICING ($100 -> $49 STANDARD | $150 -> $75 PRO)           */}
      {/* ================================================================= */}
      <section id="pricing" className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
            Start shipping today
          </h2>
          <p className="mt-2.5 font-display text-[15px] text-[#F8EAE0]/75">
            One-time payment. Instant access inside{" "}
            <strong className="text-white">learn.ankurfulzele.in</strong>.
          </p>

          {/* Interactive Coupon Toggle */}
          <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2">
            <button
              type="button"
              onClick={() => setCouponApplied((v) => !v)}
              className={`rounded-full px-3.5 py-1 font-display text-[12.5px] font-extrabold transition ${
                couponApplied
                  ? "bg-emerald-400 text-[#0E1B2A]"
                  : "bg-white/10 text-[#F8EAE0]/75"
              }`}
            >
              {couponApplied ? "VIBE50 Applied (50% OFF)" : "Apply VIBE50 (50% OFF)"}
            </button>
            <span className="font-display text-[12.5px] text-[#F8EAE0]/70">
              {couponApplied ? "Launch discount active" : "Regular pricing"}
            </span>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {/* STANDARD ($100 -> $49) */}
          <div className="flex flex-col justify-between rounded-[28px] border border-white/15 bg-white/[0.04] p-7 sm:p-8">
            <div>
              <p className="font-display text-[14px] font-bold text-[#F4A938]">Standard</p>
              <div className="mt-3 flex items-baseline gap-3">
                {couponApplied && (
                  <span className="font-display text-2xl font-bold text-[#F8EAE0]/40 line-through">
                    $100
                  </span>
                )}
                <span className="font-display text-5xl font-extrabold text-white">
                  ${stdPrice}
                </span>
                <span className="font-display text-[13px] font-semibold text-[#F8EAE0]/60">
                  USD
                </span>
              </div>
              <p className="mt-2 font-display text-[14px] text-[#F8EAE0]/75">
                All video lessons, GitHub repos &amp; core resources to build and ship.
              </p>

              <ul className="mt-6 space-y-3 font-display text-[14px] text-[#F8EAE0]/90">
                {[
                  "All 6 Video Modules (Basics + AI Vibe Coding + Shipping)",
                  "GitHub Repos & Free Builder Resources",
                  "30+ SaaS Launch Directories List",
                  "First-Customer Outreach Playbook",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F04E18]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={`https://learn.ankurfulzele.in/checkout/vibecodefast-standard${couponQuery}`}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-white py-3.5 font-display text-[15px] font-extrabold text-[#0E1B2A] transition hover:bg-[#F8EAE0]"
            >
              Get Standard (${stdPrice})
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          {/* PRO ($150 -> $75) */}
          <div className="relative flex flex-col justify-between rounded-[28px] border-2 border-[#F04E18] bg-[#F8EAE0] p-7 text-[#0E1B2A] shadow-[10px_10px_0px_#F04E18] sm:p-8">
            <span className="absolute -top-3.5 right-6 rounded-full bg-[#F04E18] px-3.5 py-1 font-display text-[11.5px] font-extrabold text-white">
              Most Popular · Best Value
            </span>

            <div>
              <p className="font-display text-[14px] font-extrabold text-[#F04E18]">
                Pro + Boilerplates
              </p>
              <div className="mt-3 flex items-baseline gap-3">
                {couponApplied && (
                  <span className="font-display text-2xl font-bold text-[#0E1B2A]/40 line-through">
                    $150
                  </span>
                )}
                <span className="font-display text-5xl font-extrabold text-[#0E1B2A]">
                  ${proPrice}
                </span>
                <span className="font-display text-[13px] font-semibold text-[#0E1B2A]/60">
                  USD
                </span>
              </div>
              <p className="mt-2 font-display text-[14px] text-[#0E1B2A]/75">
                Everything in Standard plus production boilerplates &amp; lifetime updates.
              </p>

              <ul className="mt-6 space-y-3 font-display text-[14px] font-semibold text-[#0E1B2A]">
                {[
                  "Everything in Standard",
                  "Production Next.js + Supabase + Resend + Payments Boilerplate",
                  "CONTEXT.md + .cursorrules AI Prompt Pack",
                  "Lifetime Course & Stack Updates (Always Updated)",
                  "Creator Referral Partner Access (Earn Commission)",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={`https://learn.ankurfulzele.in/checkout/vibecodefast-pro${couponQuery}`}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F04E18] py-3.5 font-display text-[15px] font-extrabold text-white shadow-[0_10px_24px_rgba(240,78,24,0.3)] transition hover:bg-[#d84110]"
            >
              Get Pro + Boilerplates (${proPrice})
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FAQ (Zero Footer!)                                                */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-3xl px-5 pb-20 pt-6 sm:px-8">
        <h2 className="text-center font-display text-2xl font-extrabold text-white sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/12 bg-white/[0.03] px-6">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 text-left font-display text-[15px] font-bold text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      open ? "rotate-180 text-[#F04E18]" : "text-[#F8EAE0]/50"
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2 font-display text-[14px] leading-relaxed text-[#F8EAE0]/75">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
