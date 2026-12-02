"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Globe,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Users,
} from "lucide-react";

const WHAT_YOU_LEARN = [
  "Pick a profitable micro-SaaS problem using real user pain & 3-star reviews",
  "Master HTML, CSS, JavaScript & Internet fundamentals that actually matter",
  "Prompt Cursor, Claude & Gemini accurately with CONTEXT.md & .cursorrules",
  "Build your core feature, Supabase Postgres database & Row-Level Security",
  "Integrate Razorpay / Stripe checkout, webhooks & transactional emails",
  "Launch across 30+ SaaS directories & land your first paying customers",
];

const CURRICULUM = [
  {
    num: "01",
    title: "Mindset & SaaS Ideation",
    duration: "35 min · 3 lessons",
    lessons: [
      "1.1 Coding as an Employee vs Coding as a Shipper",
      "1.2 Finding Painful Problems People Already Pay to Solve",
      "1.3 Writing Your 1-Sentence SaaS Offer",
    ],
  },
  {
    num: "02",
    title: "Internet & Coding Fundamentals (CodeFast Theory)",
    duration: "55 min · 4 lessons",
    lessons: [
      "2.1 How the Internet, DNS, Frontend, Backend & DB Talk",
      "2.2 HTML & Tailwind CSS Essentials for Rapid UI",
      "2.3 JavaScript & TypeScript Basics You Actually Use",
      "2.4 Git, GitHub & Environment Variables (.env) Demystified",
    ],
  },
  {
    num: "03",
    title: "AI-First Core Feature Building",
    duration: "50 min · 3 lessons",
    lessons: [
      "3.1 Setting Up Cursor + CONTEXT.md + .cursorrules",
      "3.2 Building Your Core Input → Output Loop in One Sprint",
      "3.3 Connecting AI APIs (OpenAI / Gemini / Claude) Server-Side",
    ],
  },
  {
    num: "04",
    title: "Database, Auth & Vibe Security",
    duration: "45 min · 3 lessons",
    lessons: [
      "4.1 1-Click Email & Google Auth With Supabase",
      "4.2 Designing Postgres Tables & Saving User Data",
      "4.3 The 5-Minute Vibe Security Audit (RLS & API Protection)",
    ],
  },
  {
    num: "05",
    title: "Payments, Emails & Shipping Live",
    duration: "50 min · 3 lessons",
    lessons: [
      "5.1 Simple Pricing That Converts ($49 / $75 Psychology)",
      "5.2 Wiring Razorpay / Stripe Checkout & Webhooks",
      "5.3 Deploying to Vercel + Custom Domain + Resend Emails",
    ],
  },
  {
    num: "06",
    title: "Launch Directories & First Paying Customer",
    duration: "40 min · 3 lessons",
    lessons: [
      "6.1 30+ SaaS Directories Submission Checklist",
      "6.2 Recording a 60-Second High-Converting Demo",
      "6.3 Getting Your First 10 Paying Users (X, Reels & Cold DMs)",
    ],
  },
];

const FAQS = [
  {
    q: "Who is VibeCodeFast built for?",
    a: "Beginners, students, designers, and solo builders who want to learn the essential coding fundamentals and use AI to build and ship a real SaaS — without spending 6 months on CS theory.",
  },
  {
    q: "What is the difference between Standard ($49) and Pro ($75)?",
    a: "Standard includes all 6 video modules, GitHub repos, and free resources. Pro includes everything in Standard PLUS production Next.js + Supabase + Payments boilerplates, CONTEXT.md / .cursorrules packs, and lifetime course updates.",
  },
  {
    q: "How do I get the 50% OFF price?",
    a: "Use coupon code VIBE50 (pre-applied on this page) to get Standard for $49 (instead of $100) or Pro for $75 (instead of $150).",
  },
  {
    q: "What happens after I complete the payment?",
    a: "You are automatically enrolled and redirected straight into your private course dashboard on learn.ankurfulzele.in with instant access to all lessons and resources.",
  },
];

export function VibeCodeFastExperience() {
  const [tier, setTier] = useState<"standard" | "pro">("pro");
  const [couponApplied, setCouponApplied] = useState(true);
  const [openModule, setOpenModule] = useState<number | null>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const price =
    tier === "pro" ? (couponApplied ? 75 : 150) : couponApplied ? 49 : 100;
  const originalPrice = tier === "pro" ? 150 : 100;
  const checkoutSlug =
    tier === "pro" ? "vibecodefast-pro" : "vibecodefast-standard";
  const couponQuery = couponApplied ? "?coupon=VIBE50" : "";

  return (
    <main className="min-h-screen bg-[#FFFFFF] text-[#212121] antialiased selection:bg-[#4751D2] selection:text-white">
      {/* ================================================================= */}
      {/* WEBVEDA-STYLE HERO BANNER (#F4F5FC Soft Lavender-Ice Surface)     */}
      {/* ================================================================= */}
      <section className="border-b border-[#E2E2E8] bg-[#F4F5FC] px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-12">
          {/* LEFT: Course Info & Metadata */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3 text-[13px] font-semibold text-[#33387E]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EDEEF9] px-3 py-1 text-[#4751D2]">
                <Star className="h-3.5 w-3.5 fill-[#EEBC27] text-[#EEBC27]" />
                4.9
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#3D4176]">
                <Clock className="h-3.5 w-3.5" />4 hr 35 min
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5 text-[#3D4176]">
                <Globe className="h-3.5 w-3.5" />
                English
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5 text-[#3D4176]">
                <Users className="h-3.5 w-3.5" />
                Beginner Friendly
              </span>
            </div>

            <h1 className="mt-5 text-[clamp(2rem,4.2vw,3.1rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#212121]">
              VibeCodeFast: Build &amp; Ship Your First SaaS With AI
            </h1>

            <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-[#4B5563] sm:text-[17.5px]">
              Learn the exact coding fundamentals (HTML, CSS, JavaScript &amp; Internet theory),
              prompt AI accurately, wire auth, databases &amp; payments, and launch your SaaS to
              your first paying customers.
            </p>

            {/* Instructor Pill */}
            <div className="mt-6 inline-flex items-center gap-3 rounded-xl border border-[#E2E2E8] bg-white px-4 py-2.5 shadow-2xs">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4751D2] text-[13px] font-bold text-white">
                AF
              </span>
              <div className="text-left">
                <p className="text-[11.5px] font-medium text-[#6B7280]">Taught by</p>
                <p className="text-[14px] font-bold text-[#212121]">Ankur Fulzele</p>
              </div>
            </div>

            {/* Quick Highlights */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Code2, label: "Basics + AI Prompting" },
                { icon: BookOpen, label: "6 Practical Modules" },
                { icon: Award, label: "Lifetime Updates (Pro)" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E6E6F1] bg-white px-3.5 py-3 text-[13px] font-semibold text-[#292F7B]"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#4751D2]" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: WebVeda-Style Enrollment & Pricing Card */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E2E2E8] bg-white shadow-[0_16px_40px_rgba(41,47,123,0.08)]">
              {/* Course Preview Header */}
              <div className="relative flex aspect-[16/9] flex-col items-center justify-center bg-gradient-to-br from-[#292F7B] via-[#33387E] to-[#4751D2] p-6 text-center text-white">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                  <Play className="ml-0.5 h-6 w-6 fill-white text-white" />
                </div>
                <p className="mt-3 text-[14px] font-bold">VibeCodeFast · 2027 Edition</p>
                <p className="text-[12px] text-white/75">
                  From blank folder to live SaaS with payments
                </p>
              </div>

              <div className="p-6">
                {/* Tier Switcher */}
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F4F5FC] p-1">
                  <button
                    type="button"
                    onClick={() => setTier("standard")}
                    className={`rounded-lg py-2 text-[13px] font-bold transition ${
                      tier === "standard"
                        ? "bg-white text-[#292F7B] shadow-2xs"
                        : "text-[#6B7280] hover:text-[#212121]"
                    }`}
                  >
                    Standard
                  </button>
                  <button
                    type="button"
                    onClick={() => setTier("pro")}
                    className={`rounded-lg py-2 text-[13px] font-bold transition ${
                      tier === "pro"
                        ? "bg-[#4751D2] text-white shadow-2xs"
                        : "text-[#6B7280] hover:text-[#212121]"
                    }`}
                  >
                    Pro + Boilerplates
                  </button>
                </div>

                {/* Price + Coupon */}
                <div className="mt-5 flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold text-[#212121]">${price}</span>
                    {couponApplied && (
                      <span className="text-lg font-semibold text-[#999999] line-through">
                        ${originalPrice}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCouponApplied((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-bold transition ${
                      couponApplied
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-[#F4F5FC] text-[#4751D2]"
                    }`}
                  >
                    <Tag className="h-3 w-3" />
                    {couponApplied ? "VIBE50 (50% OFF)" : "Apply VIBE50"}
                  </button>
                </div>

                <p className="mt-2 text-[13px] text-[#6B7280]">
                  {tier === "pro"
                    ? "Includes video lessons, GitHub repos, production SaaS boilerplates & lifetime updates."
                    : "Includes all 6 video modules, GitHub repos & free builder resources."}
                </p>

                <a
                  href={`https://learn.ankurfulzele.in/checkout/${checkoutSlug}${couponQuery}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4751D2] py-3.5 text-[15px] font-bold text-white transition hover:bg-[#33387E]"
                >
                  Enroll Now (${price})
                  <ArrowRight className="h-4 w-4" />
                </a>

                <ul className="mt-5 space-y-2.5 border-t border-[#E6E6F1] pt-4 text-[13px] text-[#4B5563]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#4751D2]" />
                    Instant access inside learn.ankurfulzele.in
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#4751D2]" />
                    {tier === "pro"
                      ? "Next.js + Supabase + Payments Boilerplates"
                      : "All Course GitHub Repos & Resources"}
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#4751D2]" />
                    Creator Referral Partner eligible
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* WHAT YOU WILL LEARN                                               */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="rounded-2xl border border-[#E2E2E8] bg-white p-6 sm:p-9">
          <h2 className="text-2xl font-extrabold text-[#212121]">What you&apos;ll learn</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {WHAT_YOU_LEARN.map((point) => (
              <div key={point} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4751D2]" />
                <p className="text-[14.5px] leading-relaxed text-[#374151]">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* COURSE CURRICULUM ACCORDION                                       */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
        <h2 className="text-2xl font-extrabold text-[#212121]">Course Curriculum</h2>
        <p className="mt-1 text-[14px] text-[#6B7280]">
          6 Modules · 19 Lessons · Complete Idea-to-First-Customer Roadmap
        </p>

        <div className="mt-6 divide-y divide-[#E2E2E8] overflow-hidden rounded-2xl border border-[#E2E2E8] bg-white">
          {CURRICULUM.map((mod, idx) => {
            const open = openModule === idx;
            return (
              <div key={mod.num}>
                <button
                  type="button"
                  onClick={() => setOpenModule(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 bg-[#F7F7FA] px-6 py-4 text-left transition hover:bg-[#EDEEF9]"
                >
                  <div>
                    <span className="text-[12px] font-bold text-[#4751D2]">
                      Module {mod.num}
                    </span>
                    <h3 className="text-[16px] font-bold text-[#212121]">{mod.title}</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="hidden text-[12.5px] font-medium text-[#6B7280] sm:inline">
                      {mod.duration}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#33387E] transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>
                {open && (
                  <ul className="divide-y divide-[#F0F0F5] bg-white px-6 py-2">
                    {mod.lessons.map((lesson) => (
                      <li
                        key={lesson}
                        className="flex items-center gap-3 py-3 text-[14px] text-[#374151]"
                      >
                        <Play className="h-3.5 w-3.5 shrink-0 text-[#4751D2]" />
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* INSTRUCTOR CARD + FAQ (Zero Footer!)                              */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <div className="rounded-2xl border border-[#E2E2E8] bg-[#F4F5FC] p-6 sm:p-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#4751D2] text-xl font-extrabold text-white">
              AF
            </div>
            <div>
              <p className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#4751D2]">
                <Sparkles className="h-3.5 w-3.5" />
                Your Instructor
              </p>
              <h3 className="text-xl font-extrabold text-[#212121]">Ankur Fulzele</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#4B5563]">
                Indie SaaS builder, creator of LifeOS (3,000+ Play Store downloads), and founder
                of SaaS Vibes. Teaching beginners how to combine real fundamentals with AI to
                ship profitable software fast.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-extrabold text-[#212121]">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 divide-y divide-[#E2E2E8] rounded-2xl border border-[#E2E2E8] bg-white px-6">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left text-[15px] font-bold text-[#212121]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#4751D2] transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="mt-2 text-[14px] leading-relaxed text-[#4B5563]">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
