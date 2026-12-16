"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Github,
  Globe,
  Layers,
  ListChecks,
  Play,
  ShieldCheck,
  Sparkles,
  Youtube,
} from "lucide-react";
import {
  CHALLENGE_HUB_CONFIG,
  PROJECT_31_CONFIG,
  PROJECT_31_LANDING_COPY,
} from "@/lib/challenge/config";
import {
  formatUnlockCountdown,
  getCheckpointUnlockDate,
  getUserTimeZoneLabel,
} from "@/lib/challenge/schedule";
import { Project31CoverArt } from "@/components/challenge/ChallengeCoverArt";
import { ChallengeLightboxModal } from "@/components/challenge/ChallengeLightboxModal";

export function ChallengeExperience() {
  const router = useRouter();
  const [heroEmail, setHeroEmail] = useState("");
  const [footerEmail, setFooterEmail] = useState("");
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [tzLabel, setTzLabel] = useState("Local Time");
  const [heroSlide, setHeroSlide] = useState<0 | 1>(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  function switchHeroSlide(next: 0 | 1) {
    if (next === 1) {
      heroVideoRef.current?.pause();
      setVideoPlaying(false);
    }
    setHeroSlide(next);
  }

  function renderSocialHandles(variant: "hero" | "footer") {
    const linkClass =
      variant === "hero"
        ? "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[12px] font-medium text-white/80 transition hover:border-white/35 hover:bg-white/12 hover:text-white"
        : "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-[12.5px] font-medium text-white/85 transition hover:border-white/40 hover:bg-white/15 hover:text-white";

    return (
      <div className="flex flex-wrap items-center gap-2">
        <a
          href="https://x.com/AnkurBuilds"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ankur on X"
          className={linkClass}
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          <span>@AnkurBuilds</span>
        </a>
        <a
          href="https://www.youtube.com/@ankurfulzele"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ankur on YouTube"
          className={linkClass}
        >
          <Youtube className="h-3.5 w-3.5" />
          <span>YouTube</span>
        </a>
        <a
          href="https://github.com/AnkurFulzele21"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ankur on GitHub"
          className={linkClass}
        >
          <Github className="h-3.5 w-3.5" />
          <span>GitHub</span>
        </a>
        <a
          href="https://ankurfulzele.in"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ankur Fulzele Website"
          className={linkClass}
        >
          <Globe className="h-3.5 w-3.5" />
          <span>Website</span>
        </a>
      </div>
    );
  }

  useEffect(() => {
    setTzLabel(getUserTimeZoneLabel());
    const update = () => {
      const unlockMs = getCheckpointUnlockDate(1).getTime();
      const diff = Math.max(0, unlockMs - Date.now());
      const formatted = formatUnlockCountdown(diff);
      setCountdown({
        days: formatted.days,
        hours: formatted.hours,
        mins: formatted.mins,
        secs: formatted.secs,
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  function navigateToSignup(rawEmail: string) {
    const trimmed = rawEmail.trim();
    const target = trimmed
      ? `/challenge/auth?mode=signup&email=${encodeURIComponent(trimmed)}`
      : "/challenge/auth?mode=signup";
    router.push(target);
  }

  const sprintIcons = [ListChecks, Flame, Layers, Award];

  return (
    <div className="min-h-screen bg-white text-[#111111] selection:bg-[#111111] selection:text-white">
      {/* Sticky Top Bar matching Inside-Portal Chrome */}
      <header className="sticky top-0 z-40 h-14 border-b border-[#EBEBEB] bg-white">
        <div className="mx-auto flex h-full max-w-[1560px] items-center justify-between px-5 sm:px-8 lg:px-10 xl:px-12">
          <Link
            href="/challenge"
            className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-[#111111]"
          >
            <span className="flex h-9 w-14 items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#0D1624] p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={CHALLENGE_HUB_CONFIG.logoUrl}
                alt={CHALLENGE_HUB_CONFIG.name}
                className="h-full w-full object-contain"
              />
            </span>
            <span>{CHALLENGE_HUB_CONFIG.name}</span>
            <span className="hidden rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563] sm:inline-block">
              Project 31
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/challenge/auth?mode=login"
              className="rounded-full border border-[#E5E7EB] bg-white px-4 py-1.5 text-[13px] font-semibold text-[#111111] transition hover:bg-[#F9FAFB]"
            >
              Log in
            </Link>
            <Link
              href="/challenge/auth?mode=signup"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-1.5 text-[13px] font-semibold text-white transition hover:bg-[#262626]"
            >
              Join Free
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* SECTION 1: ABOVE THE FOLD — FULL-SCREEN DARK #111111 HERO */}
      <section className="relative flex min-h-[calc(100svh-56px)] w-full flex-col justify-center bg-[#111111] text-white">
        <div className="mx-auto w-full max-w-[1560px] px-5 py-8 sm:px-8 lg:px-10 lg:py-12 xl:px-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.84fr_1.16fr] lg:gap-10 xl:grid-cols-[0.82fr_1.18fr] xl:gap-12">
            {/* Left Headline + Countdown + Direct Signup Opt-In */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[11.5px] font-semibold tracking-wide text-white/85">
                <Calendar className="h-3.5 w-3.5 text-[#22C55E]" />
                {PROJECT_31_LANDING_COPY.badge}
              </span>

              <h1 className="mt-4 text-[clamp(1.75rem,2.6vw,2.5rem)] font-bold leading-[1.09] tracking-[-0.03em] text-white">
                {PROJECT_31_LANDING_COPY.headline}
              </h1>

              <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-[16px]">
                {PROJECT_31_LANDING_COPY.subheadline}
              </p>

              {/* Compact Countdown */}
              <div className="mt-5 grid max-w-md grid-cols-4 gap-2.5">
                {[
                  { label: "Days", value: countdown.days },
                  { label: "Hrs", value: countdown.hours },
                  { label: "Mins", value: countdown.mins },
                  { label: "Secs", value: countdown.secs },
                ].map((u) => (
                  <div
                    key={u.label}
                    className="rounded-xl border border-white/12 bg-white/[0.05] px-2.5 py-2.5 text-center"
                  >
                    <p className="text-xl font-bold leading-none tabular-nums text-white sm:text-2xl">
                      {String(u.value).padStart(2, "0")}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-white/55">{u.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-white/55">
                <Clock className="h-3.5 w-3.5 text-[#22C55E]" />
                Day 1 Unlocks Jan 1, 2027 at 12:00 PM ({tzLabel})
              </p>

              {/* Opt-In Form -> Instant Free Access */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigateToSignup(heroEmail);
                }}
                className="mt-5 flex max-w-xl flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  value={heroEmail}
                  onChange={(e) => setHeroEmail(e.target.value)}
                  placeholder={PROJECT_31_LANDING_COPY.heroEmailPlaceholder}
                  className="h-12 flex-1 rounded-full border border-white/15 bg-white px-5 text-[14px] font-medium text-[#111111] placeholder:text-[#9CA3AF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#22C55E] px-6 text-[13px] font-bold tracking-tight text-[#052E16] transition hover:bg-[#4ADE80]"
                >
                  <span>{PROJECT_31_LANDING_COPY.heroCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <p className="mt-3 text-[12.5px] text-white/60">
                {PROJECT_31_LANDING_COPY.heroMicroCopy} Already joined?{" "}
                <Link
                  href="/challenge/auth?mode=login"
                  className="font-semibold text-white underline underline-offset-4 hover:text-[#4ADE80]"
                >
                  Sign in here
                </Link>
              </p>

              <div className="mt-5">{renderSocialHandles("hero")}</div>
            </div>

            {/* Right Dominant Cinema VSL Stage: Pure Arrow-Swipable Video <-> Poster */}
            <div>
              <div
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                  touchStartX.current = null;
                  if (Math.abs(delta) > 40) {
                    switchHeroSlide(heroSlide === 0 ? 1 : 0);
                  }
                }}
                className="rounded-[22px] border border-white/15 bg-[#0A0B0E] p-2 shadow-[0_32px_90px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.06]"
              >
                <div className="group relative aspect-video w-full overflow-hidden rounded-2xl bg-[#0D0E12]">
                  {heroSlide === 0 ? (
                    <div className="relative h-full w-full">
                      {PROJECT_31_CONFIG.heroVideoUrl ? (
                        <video
                          ref={heroVideoRef}
                          src={`${PROJECT_31_CONFIG.heroVideoUrl}#t=0.5`}
                          playsInline
                          preload="metadata"
                          controls={videoPlaying}
                          onPlay={() => setVideoPlaying(true)}
                          onPause={() => setVideoPlaying(false)}
                          onEnded={() => setVideoPlaying(false)}
                          className="h-full w-full bg-black object-cover"
                        />
                      ) : (
                        <Project31CoverArt />
                      )}

                      {!videoPlaying && (
                        <button
                          type="button"
                          onClick={() => {
                            setVideoPlaying(true);
                            heroVideoRef.current?.play().catch(() => {});
                          }}
                          aria-label="Play Project 31 VSL video"
                          className="absolute inset-0 text-left focus:outline-none"
                        >
                          <div className="absolute inset-0 bg-black/15 transition group-hover:bg-black/5" />

                          <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-xs ring-2 ring-[#22C55E]/70 shadow-[0_0_40px_rgba(34,197,94,0.32)] transition duration-200 group-hover:scale-105 group-hover:bg-[#22C55E] group-hover:text-[#052E16]">
                            <Play className="ml-0.5 h-8 w-8 fill-current" />
                          </span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="relative h-full w-full">
                      {PROJECT_31_CONFIG.heroVideoPosterUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={PROJECT_31_CONFIG.heroVideoPosterUrl}
                          alt="Project 31 Is Live"
                          className="h-full w-full bg-black object-cover"
                        />
                      ) : (
                        <Project31CoverArt />
                      )}
                    </div>
                  )}

                  {/* Swipe / Switch Arrows Only */}
                  <button
                    type="button"
                    onClick={() => switchHeroSlide(heroSlide === 0 ? 1 : 0)}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xs transition hover:scale-105 hover:bg-black/85"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => switchHeroSlide(heroSlide === 0 ? 1 : 0)}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xs transition hover:scale-105 hover:bg-black/85"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>

                  {/* Minimal Dot Indicator (no text) */}
                  {(!videoPlaying || heroSlide === 1) && (
                    <div className="pointer-events-auto absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-xs">
                      <button
                        type="button"
                        onClick={() => switchHeroSlide(0)}
                        aria-label="Show VSL video"
                        className={`h-2 rounded-full transition-all ${
                          heroSlide === 0 ? "w-5 bg-[#22C55E]" : "w-2 bg-white/45 hover:bg-white/75"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => switchHeroSlide(1)}
                        aria-label="Show Project 31 poster"
                        className={`h-2 rounded-full transition-all ${
                          heroSlide === 1 ? "w-5 bg-white" : "w-2 bg-white/45 hover:bg-white/75"
                        }`}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none hidden justify-center pb-5 lg:flex">
          <span className="text-[12px] font-medium tracking-wide text-white/45">
            Scroll to explore ↓
          </span>
        </div>
      </section>

      {/* MAIN PURE WHITE EDITORIAL BODY */}
      <main className="mx-auto max-w-[1400px] px-6 py-14 sm:px-10 lg:px-14 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.45fr_0.55fr]">
          {/* Left Editorial Column (Sections 2, 3, 4, 5) */}
          <div className="space-y-14">
            {/* SECTION 2 — SHINE A FLOODLIGHT ON THE PROBLEM */}
            <section className="rounded-2xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">
                The Real Bottleneck
              </p>
              <h2 className="mt-2 text-[22px] font-bold tracking-tight text-[#111111] sm:text-[26px]">
                {PROJECT_31_LANDING_COPY.problem.headline}
              </h2>

              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#374151]">
                {PROJECT_31_LANDING_COPY.problem.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="mt-6 rounded-xl border-l-4 border-[#111111] bg-[#FAFAFA] px-5 py-4 text-[15px] font-semibold text-[#111111]">
                {PROJECT_31_LANDING_COPY.problem.callout}
              </div>
            </section>

            {/* SECTION 3 — INTRODUCING PROJECT 31 + 4 SPRINT PILLARS */}
            <section>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#16A34A]">
                How Project 31 Works
              </p>
              <h2 className="mt-2 text-[22px] font-bold tracking-tight text-[#111111] sm:text-[26px]">
                {PROJECT_31_LANDING_COPY.vehicle.headline}
              </h2>

              <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-[#374151]">
                {PROJECT_31_LANDING_COPY.vehicle.intro.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <h3 className="mt-8 text-[16px] font-bold text-[#111111]">
                {PROJECT_31_LANDING_COPY.vehicle.subheadline}
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PROJECT_31_LANDING_COPY.vehicle.highlights.map((item, idx) => {
                  const Icon = sprintIcons[idx % sprintIcons.length];
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#EAEAEA] bg-white p-5 transition hover:border-[#D4D4D8]"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3F4F6] text-[#111111]">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <h4 className="mt-4 text-[15px] font-bold text-[#111111]">{item.title}</h4>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6B7280]">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 4 — WHO IS LEADING THIS */}
            <section className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-6 sm:p-8">
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#E5E7EB] bg-[#111111]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PROJECT_31_CONFIG.organizer.avatarUrl}
                    alt={PROJECT_31_CONFIG.organizer.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-[#6B7280]">
                    Your Companion &amp; Accountability Partner
                  </p>
                  <h2 className="text-[20px] font-bold tracking-tight text-[#111111] sm:text-[22px]">
                    {PROJECT_31_LANDING_COPY.leader.headline}
                  </h2>
                </div>
              </div>

              <div className="mt-5 space-y-3.5 text-[14.5px] leading-relaxed text-[#374151]">
                {PROJECT_31_LANDING_COPY.leader.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </section>

            {/* SECTION 5 — FAQ */}
            <section className="border-t border-[#EFEFEF] pt-10">
              <h2 className="text-[20px] font-bold tracking-tight text-[#111111]">
                Frequently Asked Questions
              </h2>

              <div className="mt-4 divide-y divide-[#F3F4F6] rounded-2xl border border-[#EAEAEA] bg-white px-5">
                {PROJECT_31_LANDING_COPY.faqs.map((faq, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div key={faq.q} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 text-left text-[14.5px] font-semibold text-[#111111]"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                            open ? "rotate-180 text-[#111111]" : ""
                          }`}
                        />
                      </button>
                      {open && (
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#6B7280]">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Sticky Enrollment Sidebar */}
          <aside className="rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-[0_8px_28px_rgba(0,0,0,0.03)] lg:sticky lg:top-20">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 overflow-hidden rounded-full border border-[#E5E7EB] bg-[#111111]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={PROJECT_31_CONFIG.organizer.avatarUrl}
                  alt={PROJECT_31_CONFIG.organizer.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="text-[11.5px] text-[#6B7280]">Challenge by</p>
                <p className="text-[14.5px] font-bold text-[#111111]">
                  {PROJECT_31_CONFIG.organizer.name}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-[#FAFAFA] p-4">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#6B7280]">Challenge</span>
                <span className="font-semibold text-[#111111]">01 Jan – 31 Jan 2027</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[13px]">
                <span className="text-[#6B7280]">Checkpoints</span>
                <span className="font-semibold text-[#111111]">31 Days (Time-Locked)</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[13px]">
                <span className="text-[#6B7280]">Access</span>
                <span className="font-semibold text-[#16A34A]">Free</span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                href="/challenge/auth?mode=signup"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#111111] text-[13.5px] font-semibold text-white transition hover:bg-[#262626]"
              >
                Claim My Free Spot
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/challenge/auth?mode=login"
                className="flex h-10 w-full items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[13px] font-semibold text-[#111111] transition hover:bg-[#F9FAFB]"
              >
                Already a member? Sign in
              </Link>
            </div>

            <div className="mt-5 flex items-start gap-2 text-[12px] text-[#6B7280]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
              <span>
                Your daily checkpoints unlock strictly according to your local clock ({tzLabel}).
              </span>
            </div>

            <div className="mt-4 border-t border-[#F3F4F6] pt-4 text-[12px] text-[#6B7280]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
                <Sparkles className="h-3.5 w-3.5 text-[#16A34A]" />
                Includes free access to Vibe Fuel starter stack
              </span>
            </div>
          </aside>
        </div>

        {/* SECTION 6 — FINAL CALL TO ACTION & URGENCY */}
        <section className="mt-16 rounded-3xl bg-[#111111] px-6 py-12 text-center text-white sm:px-12 lg:py-16">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-[clamp(1.6rem,3vw,2.3rem)] font-bold leading-[1.14] tracking-[-0.02em] text-white">
              {PROJECT_31_LANDING_COPY.finalCta.headline}
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-white/75 sm:text-[16px]">
              {PROJECT_31_LANDING_COPY.finalCta.body}
            </p>

            <p className="mt-3 text-[13.5px] font-semibold text-[#4ADE80]">
              {PROJECT_31_LANDING_COPY.finalCta.urgency}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigateToSignup(footerEmail);
              }}
              className="mx-auto mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                value={footerEmail}
                onChange={(e) => setFooterEmail(e.target.value)}
                placeholder={PROJECT_31_LANDING_COPY.finalCta.emailPlaceholder}
                className="h-12 flex-1 rounded-full border border-white/15 bg-white px-5 text-[14px] font-medium text-[#111111] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#22C55E] px-6 text-[13px] font-bold tracking-tight text-[#052E16] transition hover:bg-[#4ADE80]"
              >
                <span>{PROJECT_31_LANDING_COPY.finalCta.buttonLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-8 flex flex-col items-center gap-3 border-t border-white/10 pt-7">
              <span className="text-[12px] font-medium tracking-wide text-white/55">
                Connect with Ankur
              </span>
              {renderSocialHandles("footer")}
            </div>
          </div>
        </section>
      </main>

      <ChallengeLightboxModal
        open={lightboxOpen}
        initialSlide={heroSlide}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
