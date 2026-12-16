"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  FolderGit2,
  Layers,
  Rocket,
  Sparkles,
  Terminal,
} from "lucide-react";
import { CustomCursor } from "@/components/CustomCursor";
import { SiteSubpageHeader } from "@/components/SiteSubpageHeader";
import { Floating3DProp } from "@/components/Floating3DProp";
import { ScrollRevealText } from "@/components/ScrollRevealText";
import { MicaelaFooter } from "@/components/MicaelaFooter";
import type { SiteSettings } from "@/lib/beehiiv-db";

import {
  BLUEPRINT_PDF_PATH,
  BLUEPRINT_TITLE,
} from "@/lib/blueprint";

gsap.registerPlugin(ScrollTrigger);

const FOOTER_SETTINGS = {
  twitter_url: "https://x.com/AnkurBuilds",
  sender_email: "hello@ankurfulzele.in",
} as SiteSettings;

type ResourceCategory =
  | "All"
  | "How I Start"
  | "GitHub Repos"
  | "Boilerplates"
  | "Free Resources"
  | "My Stack";

interface FuelResourceCard {
  id: string;
  category: Exclude<ResourceCategory, "All">;
  badge: string;
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  bg: string;
  accent: string;
  icon: typeof Code2;
}

const CATEGORIES: ResourceCategory[] = [
  "All",
  "How I Start",
  "GitHub Repos",
  "Boilerplates",
  "Free Resources",
  "My Stack",
];

/**
 * Structured catalog ready for Ankur's real GitHub repos, boilerplates, and downloadable assets.
 * Any card with href === "#" or a GitHub URL can be swapped in 1 line when assets are uploaded.
 */
const FUEL_RESOURCES: FuelResourceCard[] = [
  {
    id: "blueprint-micro-saas-pdf",
    category: "Free Resources",
    badge: "Free Field Guide · 22-Page PDF",
    title: BLUEPRINT_TITLE,
    subtitle:
      "25 copy-paste prompts, Supabase & Stripe MCP configs, a 14-day sprint map, and the complete vault of free builder links.",
    meta: "Free PDF · Instant Download",
    href: BLUEPRINT_PDF_PATH,
    bg: "#0E1B2A",
    accent: "#F04E18",
    icon: BookOpen,
  },
  {
    id: "start-context-md",
    category: "How I Start",
    badge: "Step 01 · Blueprint",
    title: "The CONTEXT.md Starter Rule",
    subtitle:
      "The exact 12-line prompt & root-folder rulebook I drop into every repo before writing a single line of AI code.",
    meta: "Free Guide · 3 min read",
    href: "/newsletter",
    bg: "#0E1B2A",
    accent: "#F04E18",
    icon: Terminal,
  },
  {
    id: "boilerplate-nextjs-supabase",
    category: "Boilerplates",
    badge: "Boilerplate · Ready",
    title: "Next.js + Supabase + Resend SaaS Kit",
    subtitle:
      "My zero-bloat production starter: Auth, RLS policies, Stripe/Razorpay webhook shell, and Tailwind v4 theme.",
    meta: "GitHub Repo · Upload Link",
    href: "https://github.com/AnkurFulzele21",
    bg: "#1D2D24",
    accent: "#F4A938",
    icon: Layers,
  },
  {
    id: "repo-saas-vibes-engine",
    category: "GitHub Repos",
    badge: "Open Repo",
    title: "SaaS Vibes Newsletter Studio",
    subtitle:
      "Self-hosted Beehiiv-style block editor, 7-day Soap Opera onboarding sequences, and Resend cron engine.",
    meta: "GitHub · AnkurFulzele21",
    href: "https://github.com/AnkurFulzele21/ankur-builds",
    bg: "#26465C",
    accent: "#F04E18",
    icon: FolderGit2,
  },
  {
    id: "resource-cursor-prompts",
    category: "Free Resources",
    badge: "Free Vault",
    title: "Vibe-Coder Prompt & Rules Pack",
    subtitle:
      "Copy-paste .cursorrules, UI anti-slop prompts, and security checklist so AI agents stop breaking your build.",
    meta: "Free Resource · Vault",
    href: "/newsletter",
    bg: "#13253A",
    accent: "#F4A938",
    icon: Sparkles,
  },
  {
    id: "stack-core-tools",
    category: "My Stack",
    badge: "Daily Stack",
    title: "Cursor + Claude + Gemini + Vercel",
    subtitle:
      "Why boring, well-documented tools beat shiny new frameworks every weekend when shipping solo.",
    meta: "Core Workflow",
    href: "/vibe-labs",
    bg: "#0E1B2A",
    accent: "#F04E18",
    icon: Code2,
  },
  {
    id: "resource-launch-checklist",
    category: "Free Resources",
    badge: "Free Checklist",
    title: "72-Hour Ship-to-Stripe Checklist",
    subtitle:
      "From ugly local prototype to custom domain, Resend DNS, Google indexing, and your first paid checkout.",
    meta: "Free PDF / Sheet",
    href: "/newsletter",
    bg: "#231B2E",
    accent: "#F04E18",
    icon: BookOpen,
  },
];

const VIBE_SHIP_STEPS = [
  {
    num: "01",
    title: "Pick an annoying problem, not a cool demo",
    desc: "Skip 3-week dark-mode dashboards nobody asked for. Find a boring manual workflow people already hate and turn ugly input into a paid output.",
  },
  {
    num: "02",
    title: "Lock one boring stack + CONTEXT.md",
    desc: "Next.js, Tailwind, Supabase, Vercel, Resend. Write a 10-line CONTEXT.md file so your AI coding agent has one source of truth and stops hallucinating.",
  },
  {
    num: "03",
    title: "Build the ugly core magic trick first",
    desc: "No settings page, no custom SVG logo, no 4-tier pricing toggle on Day 1. Make the core input → output loop work end-to-end on one screen.",
  },
  {
    num: "04",
    title: "Wire auth, RLS & lock your API keys",
    desc: "Keep every AI secret strictly server-side, turn on Postgres Row-Level Security, and rate-limit endpoints before a stranger drains your credits.",
  },
  {
    num: "05",
    title: "Put a real payment button on it & ship",
    desc: "Free users give polite compliments. Paying customers tell you the truth. Ship to a real domain, share the build in public, and iterate live.",
  },
];

export function VibeFuelExperience() {
  const worldRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const hero3DRef = useRef<HTMLDivElement>(null);
  const creamTriggerRef = useRef<HTMLDivElement>(null);
  const orangeMorphRef = useRef<HTMLDivElement>(null);

  const [selectedCat, setSelectedCat] = useState<ResourceCategory>("All");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const visibleResources =
    selectedCat === "All"
      ? FUEL_RESOURCES
      : FUEL_RESOURCES.filter((item) => item.category === selectedCat);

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
        heroTitleRef.current,
        { y: 70, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", delay: 0.05 }
      );
      gsap.fromTo(
        hero3DRef.current,
        { scale: 0.86, opacity: 0, y: 36 },
        { scale: 1, opacity: 1, y: 0, duration: 1.0, ease: "expo.out", delay: 0.12 }
      );

      gsap.to(hero3DRef.current, {
        y: -120,
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: hero3DRef.current,
          start: "top 15%",
          end: "bottom top",
          scrub: 0.9,
        },
      });

      // Continuous Awwwards World Morph: Deep Navy (#0E1B2A) -> Warm Cream (#F8EAE0) -> Signal Orange (#F04E18)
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

    const t = setTimeout(() => ScrollTrigger.refresh(), 260);
    return () => {
      clearTimeout(t);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div
      ref={worldRef}
      className="relative min-h-screen overflow-x-clip bg-[#0E1B2A] text-[#F8EAE0] selection:bg-[#F04E18] selection:text-white"
    >
      <CustomCursor />
      <SiteSubpageHeader theme="navy" />

      {/* ================================================================= */}
      {/* SCENE 1: CINEMATIC 3D COFFEE CUP + GIANT KINETIC COVER            */}
      {/* ================================================================= */}
      <section className="relative flex min-h-[calc(100svh-68px)] flex-col items-center justify-center overflow-hidden px-5 pb-12 pt-6 sm:px-8">
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(240, 78, 24, 0.18) 0%, rgba(14, 27, 42, 0) 58%)",
          }}
          className="pointer-events-none absolute inset-0"
        />

        <h1
          ref={heroTitleRef}
          className="pointer-events-none relative z-10 select-none text-center font-condensed text-[clamp(5.2rem,20vw,18rem)] uppercase leading-[0.82] tracking-[-0.02em] text-[#F8EAE0] will-change-transform"
        >
          VIBE <span className="text-[#F04E18]">FUEL</span>
        </h1>

        <div
          ref={hero3DRef}
          className="relative z-20 -mt-[12svh] h-[42svh] w-[300px] will-change-transform sm:-mt-[18svh] sm:h-[52svh] sm:w-[460px]"
        >
          <Floating3DProp
            url="/models/coffee_shop_cup.glb"
            targetSize={2.75}
            baseRotation={[0.18, 0.4, -0.1]}
          />
        </div>

        {/* Draggable Tactile Stickers */}
        <motion.div
          drag
          dragElastic={0.25}
          dragMomentum
          whileDrag={{ scale: 1.12 }}
          data-cursor="drag"
          className="absolute left-[8%] top-[24%] z-30 hidden -rotate-6 cursor-grab select-none border-2 border-[#0E1B2A] bg-[#F4A938] px-4 py-1.5 font-display text-sm font-extrabold text-[#0E1B2A] shadow-[4px_4px_0px_#000] active:cursor-grabbing lg:block"
        >
          Vibe-Code &amp; Ship
        </motion.div>

        <motion.div
          drag
          dragElastic={0.25}
          dragMomentum
          whileDrag={{ scale: 1.12 }}
          data-cursor="drag"
          className="absolute right-[9%] top-[28%] z-30 hidden rotate-6 cursor-grab select-none rounded-full bg-[#F04E18] px-4 py-1.5 font-display text-xs font-bold text-white shadow-[0_14px_30px_rgba(0,0,0,0.45)] active:cursor-grabbing lg:block"
        >
          Cursor + Next.js
        </motion.div>

        <motion.div
          drag
          dragElastic={0.25}
          dragMomentum
          whileDrag={{ scale: 1.12 }}
          data-cursor="drag"
          className="absolute bottom-[16%] left-[12%] z-30 hidden -rotate-3 cursor-grab select-none border-2 border-[#0E1B2A] bg-[#4D7C5B] px-4 py-1.5 font-display text-xs font-bold text-white shadow-[4px_4px_0px_#000] active:cursor-grabbing md:block"
        >
          Free Repos &amp; Boilerplates
        </motion.div>

        <p className="relative z-20 -mt-2 max-w-xl text-center font-display text-[14px] font-bold tracking-[-0.01em] text-[#F8EAE0]/75 sm:text-[15.5px]">
          How to build and ship a real SaaS with vibe coding — my full stack, GitHub repos,
          boilerplates &amp; free resources.
        </p>
      </section>

      {/* ================================================================= */}
      {/* SCENE 2: SCROLL-SCRUBBED EDITORIAL MANIFESTO                      */}
      {/* ================================================================= */}
      <ScrollRevealText
        theme="dark"
        eyebrow="Build & Ship With Vibe Coding"
        trackHeightClass="h-[165vh]"
        sizeClass="text-[30px] sm:text-[50px] lg:text-[62px]"
        text="Tools don't ship SaaS. One boring stack, reusable boilerplates, and pushing a payment link before Monday do."
        stickers={[
          {
            text: "Steal the stack",
            at: 0.36,
            positionClass: "top-[24%] right-[12%]",
            rotate: -4,
          },
          {
            text: "Ship > Configure",
            at: 0.64,
            positionClass: "bottom-[14%] left-[12%]",
            rotate: -5,
            bg: "#F4A938",
            fg: "#0E1B2A",
          },
        ]}
      />

      {/* Continuous Scroll Morph Trigger: Deep Navy -> Warm Cream */}
      <div ref={creamTriggerRef} aria-hidden="true" className="pointer-events-none h-[14vh] w-full" />

      {/* ================================================================= */}
      {/* SCENE 3: TREVORNOAH.COM/WATCH-LISTEN INSPIRED 3-COL POLAROID GRID */}
      {/*          Stack · GitHub Repos · Boilerplates · Free Resources      */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-8 text-[#0E1B2A] sm:px-8 sm:pb-24">
        <div className="text-center">
          <p className="font-display text-[15px] font-bold tracking-[-0.02em] text-[#F04E18]">
            Repos, Boilerplates &amp; Free Vault
          </p>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,5.5vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#0E1B2A]">
            Everything I use to ship fast
          </h2>
          <p className="mx-auto mt-3 max-w-2xl font-display text-[15.5px] leading-relaxed text-[#0E1B2A]/75 sm:text-[17px]">
            No gatekeeping. Clone my starter repos, copy the exact workflows, and skip the
            weekend setup traps.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`rounded-full px-5 py-2 font-display text-[13.5px] font-bold transition-all ${
                  active
                    ? "border-2 border-[#0E1B2A] bg-[#F04E18] text-white shadow-[3px_3px_0px_#0E1B2A]"
                    : "border-2 border-[#0E1B2A]/15 bg-white text-[#0E1B2A] hover:border-[#0E1B2A]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Staggered 3-Column Polaroid Showcase Grid (matching trevornoah.com/watch-listen hover pop!) */}
        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {visibleResources.map((item, idx) => {
            const Icon = item.icon;
            const isHovered = hoveredId === item.id;
            const tiltAngle = idx % 2 === 0 ? -3 : 3;
            const isExternal = item.href.startsWith("http");
            const isPdf = item.href.endsWith(".pdf");

            const cardBody = (
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div
                    style={{ backgroundColor: item.bg }}
                    className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[16px] p-5 text-white"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        style={{ backgroundColor: item.accent }}
                        className="rounded-full px-3 py-1 font-display text-[11px] font-bold text-white"
                      >
                        {item.badge}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 text-[#F8EAE0]">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="font-display text-xl font-extrabold leading-tight text-[#F8EAE0]">
                      {item.title}
                    </p>
                  </div>

                  <div className="mt-4 px-1 text-left">
                    <p className="font-display text-[12px] font-bold text-[#F04E18]">
                      {item.category} · {item.meta}
                    </p>
                    <p className="mt-1.5 font-display text-[14px] leading-relaxed text-[#0E1B2A]/75">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#0E1B2A]/10 px-1 pt-3.5 font-display text-[13.5px] font-bold text-[#0E1B2A]">
                  <span>
                    {isPdf ? "Read / Download PDF" : isExternal ? "Open on GitHub" : "Explore resource"}
                  </span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            );

            return (
              <motion.div
                key={item.id}
                data-cursor="read"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  scale: isHovered ? 1.05 : 1,
                  rotate: isHovered ? tiltAngle : 0,
                  y: isHovered ? -8 : 0,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                style={{ zIndex: isHovered ? 40 : 10 }}
                className={`group relative cursor-pointer rounded-[24px] border-2 bg-white p-4 pb-6 text-[#0E1B2A] transition-shadow duration-200 ${
                  isHovered
                    ? "border-[#F04E18] shadow-[10px_10px_0px_#F04E18]"
                    : "border-[#0E1B2A] shadow-[5px_5px_0px_#0E1B2A]"
                }`}
              >
                {isExternal || isPdf ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="block h-full">
                    {cardBody}
                  </a>
                ) : (
                  <Link href={item.href} className="block h-full">
                    {cardBody}
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SCENE 4: HOW TO BUILD & SHIP A SAAS USING VIBE CODING (01 -> 05)  */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-8 text-[#0E1B2A] sm:px-8 sm:pb-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-[14px] font-bold text-[#F04E18]">
              The 5-Step Vibe-Coding Playbook
            </p>
            <h2 className="mt-1 font-display text-[clamp(2rem,5vw,3.8rem)] font-extrabold leading-[1.0] tracking-[-0.04em] text-[#0E1B2A]">
              How to build &amp; ship your SaaS
            </h2>
          </div>
          <Link
            href="/newsletter"
            data-magnetic="true"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#0E1B2A] bg-[#0E1B2A] px-6 py-3 font-display text-[13.5px] font-bold text-[#F8EAE0] transition hover:bg-[#F04E18] hover:text-white"
          >
            <Rocket className="h-4 w-4" />
            Get Weekly Teardowns →
          </Link>
        </div>

        <div className="space-y-4">
          {VIBE_SHIP_STEPS.map((step) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
              className="group grid items-center gap-4 rounded-[24px] border-2 border-[#0E1B2A] bg-white p-6 shadow-[5px_5px_0px_#0E1B2A] transition hover:-translate-y-0.5 hover:border-[#F04E18] hover:shadow-[8px_8px_0px_#F04E18] md:grid-cols-12 sm:p-7"
            >
              <div className="flex items-center gap-3 md:col-span-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#0E1B2A] bg-[#F4A938] font-display text-[15px] font-extrabold text-[#0E1B2A]">
                  {step.num}
                </span>
              </div>
              <div className="md:col-span-4">
                <h3 className="font-display text-xl font-extrabold leading-tight tracking-[-0.02em] text-[#0E1B2A] group-hover:text-[#F04E18]">
                  {step.title}
                </h3>
              </div>
              <div className="md:col-span-6">
                <p className="font-display text-[14.5px] leading-relaxed text-[#0E1B2A]/75">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Continuous Scroll Morph Trigger: Warm Cream -> Signal Orange into Footer */}
      <div ref={orangeMorphRef} aria-hidden="true" className="pointer-events-none h-[16vh] w-full" />

      <MicaelaFooter settings={FOOTER_SETTINGS} compact />
    </div>
  );
}
