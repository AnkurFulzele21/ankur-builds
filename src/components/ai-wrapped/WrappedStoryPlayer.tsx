"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Link2,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  encodeComparePayload,
  type AIWrappedData,
} from "@/lib/ai-wrapped/parser";
import { getSharedAudioEngine } from "@/lib/ai-wrapped/sound";
import {
  downloadCardPng,
  type ShareCardVariant,
} from "@/lib/ai-wrapped/share-card-canvas";
import {
  CyberWebGLStage,
  type CyberShaderMode,
} from "@/components/ai-wrapped/CyberWebGLStage";
import { LiquidGlassDefs } from "@/components/ai-wrapped/LiquidGlassDefs";
import {
  ChromeCinemaAperture,
  ChromeCodeMatrix,
  ChromeFacetHeart,
  ChromeLaurelSigil,
  ChromeOrbitLink,
  ChromePersonaOrb,
  ChromePrismCore,
  ChromeProjectMonolith,
  ChromeWaveLoop,
} from "@/components/ai-wrapped/LiquidChromeIcons";
import {
  ChromeSpotlightTitle,
  MaskedWords,
  SmoothCounter,
  SurrealCaption,
} from "@/components/ai-wrapped/KineticText";
import { TradingCardPack } from "@/components/ai-wrapped/TradingCardPack";

interface WrappedStoryPlayerProps {
  data: AIWrappedData;
  onExit: () => void;
}

// Beat 0 = Preloader, Beat 1 = Personalized Name Welcome, Beats 2..16 = Cards 1..15
const TOTAL_STEPS = 17;
const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function BeatPreloader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"counting" | "expand">("counting");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("expand"), 1550);
    const t2 = setTimeout(onDone, 2200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <AnimatePresence mode="wait">
        {phase === "counting" ? (
          <motion.div
            key="count"
            initial={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
            transition={{ duration: 0.48, ease: LUXURY_EASE }}
            className="flex flex-col items-center"
          >
            <p className="font-cyber-ui text-[13px] font-medium text-[#BAE6FD]">
              Analyzing your full year
            </p>
            <div className="chrome-text mt-2 font-cyber-display text-[84px] font-extrabold leading-none tracking-tighter">
              <SmoothCounter target={100} active={true} durationMs={1450} suffix="%" />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="bloom"
            initial={{ scale: 0.4, opacity: 0.92 }}
            animate={{ scale: 2.7, opacity: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="h-36 w-36 rounded-full border-2 border-[#BAE6FD]/80 bg-gradient-to-tr from-[#7DD3FC]/35 via-white/30 to-[#38BDF8]/30 blur-sm"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export function WrappedStoryPlayer({ data, onExit }: WrappedStoryPlayerProps) {
  const [beat, setBeat] = useState(0);
  const audio = useRef(getSharedAudioEngine());
  const [muted, setMuted] = useState(() => audio.current.isMuted());
  const [carouselIdx, setCarouselIdx] = useState<0 | 1 | 2>(0);
  const [copiedChallenge, setCopiedChallenge] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);

  useEffect(() => {
    const unsub = audio.current.subscribe(setMuted);
    return () => unsub();
  }, []);

  const toggleMute = () => audio.current.toggleMute();

  const goToBeat = useCallback((nextBeat: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_STEPS - 1, nextBeat));
    setBeat(clamped);
    audio.current.setSlideIndex(clamped);
    audio.current.playBeatSfx(clamped);
  }, []);

  const handleNext = useCallback(() => {
    if (beat < TOTAL_STEPS - 1) goToBeat(beat + 1);
  }, [beat, goToBeat]);

  const handlePrev = useCallback(() => {
    if (beat > 1) goToBeat(beat - 1);
    else if (beat === 1) goToBeat(0);
  }, [beat, goToBeat]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onExit();
      if (e.key === "ArrowRight" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        handleNext();
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev, onExit]);

  const getShaderConfig = (): { mode: CyberShaderMode; accent: string } => {
    switch (beat) {
      case 0:
      case 1:
      case 2:
        return { mode: "cosmos", accent: "#E2ECFF" };
      case 3:
        return { mode: "wavefield", accent: "#7DD3FC" };
      case 4:
        return { mode: "vortex", accent: "#BAE6FD" };
      case 5:
        return { mode: "hyperspace", accent: "#38BDF8" };
      case 6:
        return { mode: "prism", accent: "#E2ECFF" };
      case 7:
        return { mode: "wavefield", accent: "#7DD3FC" };
      case 8:
        return { mode: "vortex", accent: "#BAE6FD" };
      case 9:
        return { mode: "cosmos", accent: "#38BDF8" };
      case 10:
        return { mode: "prism", accent: "#E2ECFF" };
      case 11:
        return { mode: "hyperspace", accent: "#BAE6FD" };
      case 12:
        return { mode: "wavefield", accent: "#7DD3FC" };
      case 13:
        return { mode: "vortex", accent: "#38BDF8" };
      case 14:
        return { mode: "orbital-globe", accent: "#E2ECFF" };
      case 15:
        return { mode: "cosmos", accent: "#BAE6FD" };
      default:
        return { mode: "wavefield", accent: "#7DD3FC" };
    }
  };

  const shader = getShaderConfig();
  const currentShareVariant: ShareCardVariant =
    carouselIdx === 0 ? "year" : carouselIdx === 1 ? "self" : "receipt";
  const currentCardNumber = Math.max(1, beat - 1);

  const handleDownloadCurrentCard = async () => {
    try {
      setDownloadingCard(true);
      audio.current.playSilkTap();
      await downloadCardPng(data, currentCardNumber, currentShareVariant);
    } finally {
      setDownloadingCard(false);
    }
  };

  const handleCopyChallenge = () => {
    audio.current.playGlassPing(3);
    const token = encodeComparePayload(data);
    const url = `${window.location.origin}/ai-wrapped?compare=${token}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopiedChallenge(true);
    setTimeout(() => setCopiedChallenge(false), 2600);
  };

  const handleShareX = () => {
    audio.current.playSilkTap();
    const text = `My 2026 AI Wrap (${data.platform}):\n• ${data.totalWords.toLocaleString()} words typed\n• ${data.totalHours} hours in flow · ${data.linesOfCode.toLocaleString()} lines shipped\n• #1 Project: ${data.topProject}\n• Archetype: ${data.personalityType}\n• #1 Phrase: "${data.topCatchphrases[0]?.phrase}" (×${data.topCatchphrases[0]?.count})\n\nGenerate yours free:`;
    const url = `${window.location.origin}/ai-wrapped`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCarouselSwipe = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -220) {
      setCarouselIdx((c) => (((c + 1) % 3) as 0 | 1 | 2));
      audio.current.playGlassPing(1);
    } else if (info.offset.x > 50 || info.velocity.x > 220) {
      setCarouselIdx((c) => (((c + 2) % 3) as 0 | 1 | 2));
      audio.current.playGlassPing(2);
    }
  };

  return (
    <div className="ai-wrapped-theme fixed inset-0 z-50 flex select-none items-center justify-center bg-[#030408] sm:p-4">
      <LiquidGlassDefs />

      {/* Outer Desktop Surreal Optical Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden opacity-40 sm:block"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${shader.accent}2B, transparent 60%)`,
        }}
      />

      {/* Desktop Prev */}
      <button
        type="button"
        onClick={handlePrev}
        disabled={beat <= 1}
        aria-label="Previous card"
        className="liquid-glass-pill relative mr-6 hidden h-12 w-12 items-center justify-center rounded-full text-white transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/15 active:scale-95 disabled:opacity-20 md:inline-flex"
      >
        <ArrowLeft strokeWidth={1.4} className="h-5 w-5" />
      </button>

      {/* Main 9:16 Theater Frame with Liquid Glass Specular Rim */}
      <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#040508] text-[#F4F7FF] sm:h-[min(860px,92dvh)] sm:max-w-[432px] sm:rounded-[34px] sm:shadow-[0_32px_110px_rgba(0,0,0,0.92),inset_0_1.5px_0_rgba(255,255,255,0.42),inset_0_0_0_1px_rgba(255,255,255,0.16)]">
        <CyberWebGLStage mode={shader.mode} accent={shader.accent} />

        {/* Surreal Atmospheric Breathing Halos */}
        <div
          aria-hidden="true"
          className="animate-surreal-breathe pointer-events-none absolute -left-16 top-16 h-64 w-64 rounded-full bg-[#7DD3FC]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-surreal-breathe pointer-events-none absolute -right-20 bottom-20 h-72 w-72 rounded-full bg-[#E2ECFF]/12 blur-3xl"
          style={{ animationDelay: "4.2s" }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/80"
        />

        {/* Top Progress Bars (Cards 1..15 at Beats 2..16) */}
        <div className="relative z-30 px-4 pb-2 pt-3.5 sm:px-5">
          <div className="mb-3 flex gap-1">
            {Array.from({ length: 15 }).map((_, idx) => {
              const cardNum = idx + 1;
              const targetBeat = cardNum + 1;
              return (
                <button
                  key={cardNum}
                  type="button"
                  aria-label={`Jump to card ${cardNum}`}
                  onClick={() => goToBeat(targetBeat)}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/15 transition hover:bg-white/30"
                >
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width: beat >= targetBeat ? "100%" : "0%",
                      backgroundColor: beat === targetBeat ? "#7DD3FC" : "#E2ECFF",
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit AI Wrap"
              className="liquid-glass-pill relative inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15"
            >
              <X strokeWidth={1.4} className="h-4 w-4" />
            </button>

            <span className="font-cyber-ui text-[12px] font-medium text-white/80">
              {beat === 0
                ? `${data.platform} · ${data.year}`
                : beat === 1
                  ? `Welcome, ${data.userName}`
                  : `Card ${beat - 1} of 15 · ${data.platform}`}
            </span>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className="liquid-glass-pill relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-cyber-ui text-[11px] font-medium text-white/85 transition hover:bg-white/15"
            >
              {muted ? (
                <VolumeX strokeWidth={1.4} className="h-3.5 w-3.5 text-white/60" />
              ) : (
                <Volume2 strokeWidth={1.4} className="h-3.5 w-3.5 text-[#7DD3FC]" />
              )}
              <span>{muted ? "Sound: Off" : "Sound: On"}</span>
            </button>
          </div>
        </div>

        {/* STORY STAGE */}
        <div className="relative z-20 flex flex-1 flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            {/* BEAT 0: PRELOADER */}
            {beat === 0 && (
              <motion.div
                key="beat-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, filter: "blur(8px)" }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col"
              >
                <BeatPreloader onDone={() => goToBeat(1)} />
              </motion.div>
            )}

            {/* BEAT 1: PERSONALIZED WELCOME GREETING (Hello, {name}. This is your AI Wrap.) */}
            {beat === 1 && (
              <motion.div
                key="beat-welcome"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.85, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-7 text-center"
              >
                <motion.div
                  initial={{ scale: 0.78, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.85, ease: LUXURY_EASE }}
                  className="animate-slow-float mb-5"
                >
                  <ChromePrismCore className="h-14 w-14" />
                </motion.div>

                <span className="liquid-glass-pill relative mb-5 rounded-full px-3.5 py-1 font-cyber-ui text-[11.5px] font-medium text-[#BAE6FD]">
                  {data.platform} · {data.year} Archive Ready
                </span>

                <h2 className="leading-[1.04]">
                  <MaskedWords
                    text={`Hello, ${data.userName}.`}
                    className="font-cyber-serif block text-[46px] italic text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.6)]"
                  />
                  <ChromeSpotlightTitle
                    text="This is your AI Wrap."
                    delay={0.28}
                    className="font-cyber-display mt-2 block text-[31px] font-extrabold leading-tight"
                  />
                </h2>

                <SurrealCaption
                  delay={0.58}
                  className="mt-5 max-w-[310px] font-cyber-ui text-[13.5px] leading-relaxed text-[#CBD5E1]"
                >
                  {data.yearHeadline}
                </SurrealCaption>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.78, duration: 0.7, ease: LUXURY_EASE }}
                  className="mt-8 flex flex-col items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => goToBeat(2)}
                    className="group inline-flex items-center gap-3 rounded-full bg-white py-2.5 pl-6 pr-2.5 font-cyber-ui text-[13px] font-bold text-[#05060A] shadow-[0_0_36px_rgba(186,230,253,0.34)] transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-[#BAE6FD] active:scale-[0.98]"
                  >
                    <span>Begin your wrap</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 transition-transform duration-500 group-hover:translate-x-0.5">
                      <ArrowRight strokeWidth={1.6} className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  {muted && (
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="inline-flex items-center gap-1.5 font-cyber-ui text-[11.5px] text-[#7DD3FC]/85 transition hover:text-white"
                    >
                      <Volume2 strokeWidth={1.4} className="h-3.5 w-3.5" />
                      Tap to enable futuristic ambient SFX
                    </button>
                  )}
                </motion.div>
              </motion.div>
            )}

            {/* CARD 1 (Beat 2): THE OPENER */}
            {beat === 2 && (
              <motion.div
                key="card-1"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.78, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-7 text-center"
              >
                <motion.div
                  initial={{ scale: 0.78, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.85, ease: LUXURY_EASE }}
                  className="animate-slow-float mb-6"
                >
                  <ChromePrismCore className="h-14 w-14" />
                </motion.div>

                <h2 className="leading-[1.06]">
                  <MaskedWords
                    text="You spent a lot of time"
                    className="font-cyber-serif block text-[38px] italic text-white"
                  />
                  <ChromeSpotlightTitle
                    text="thinking out loud this year."
                    delay={0.24}
                    className="font-cyber-display mt-1.5 block text-[30px] font-extrabold leading-tight"
                  />
                </h2>

                <SurrealCaption delay={0.62} className="mt-6 font-cyber-ui text-[13.5px] text-white/70">
                  Let&apos;s look at what you built with {data.platform}, {data.userName}.
                </SurrealCaption>
              </motion.div>
            )}

            {/* CARD 2 (Beat 3): TOTAL WORDS TYPED */}
            {beat === 3 && (
              <motion.div
                key="card-2"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <SurrealCaption delay={0.05} className="font-cyber-ui text-[14px] text-[#BAE6FD]">
                  You typed
                </SurrealCaption>
                <div className="chrome-text mt-2 font-cyber-display text-[66px] font-extrabold leading-none tracking-tighter">
                  <SmoothCounter
                    target={data.totalWords}
                    active={beat === 3}
                    startFrom={100}
                    durationMs={1800}
                  />
                </div>
                <MaskedWords
                  text={`words into ${data.platform} this year.`}
                  delay={0.22}
                  className="mt-4 max-w-[300px] font-cyber-serif text-[30px] italic leading-snug text-white"
                />
              </motion.div>
            )}

            {/* CARD 3 (Beat 4): TOTAL TIME SPENT */}
            {beat === 4 && (
              <motion.div
                key="card-3"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <SurrealCaption delay={0.05} className="font-cyber-ui text-[14px] text-[#BAE6FD]">
                  You spent
                </SurrealCaption>
                <div className="prism-text mt-2 font-cyber-display text-[92px] font-extrabold leading-none tracking-tighter drop-shadow-[0_0_45px_rgba(125,211,252,0.38)]">
                  <SmoothCounter target={data.totalHours} active={beat === 4} durationMs={1550} />
                </div>
                <MaskedWords
                  text="hours talking to AI."
                  delay={0.22}
                  className="mt-3 font-cyber-serif text-[32px] italic text-white"
                />
              </motion.div>
            )}

            {/* CARD 4 (Beat 5): LINES OF CODE WRITTEN */}
            {beat === 5 && (
              <motion.div
                key="card-4"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <div className="liquid-glass-pill relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl">
                  <ChromeCodeMatrix className="h-10 w-10" />
                </div>
                <div className="chrome-text font-cyber-display text-[72px] font-extrabold leading-none tracking-tighter">
                  <SmoothCounter
                    target={data.linesOfCode}
                    active={beat === 5}
                    durationMs={1750}
                  />
                </div>
                <MaskedWords
                  text="lines of code shipped together."
                  delay={0.2}
                  className="mt-4 max-w-[300px] font-cyber-serif text-[30px] italic leading-snug text-white"
                />
              </motion.div>
            )}

            {/* CARD 5 (Beat 6): YOUR #1 PROJECT + FULL-YEAR BUILDS */}
            {beat === 6 && (
              <motion.div
                key="card-5"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.78, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <MaskedWords
                  text="Your #1 project of 2026"
                  className="font-cyber-ui text-[13.5px] font-medium text-[#7DD3FC]"
                />

                <motion.div
                  initial={{ scale: 0.9, opacity: 0, y: 20, filter: "blur(10px)" }}
                  animate={{ scale: 1, opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.2, duration: 0.85, ease: LUXURY_EASE }}
                  className="liquid-glass-card relative mt-4 w-full rounded-[32px] px-6 py-7"
                >
                  <div
                    aria-hidden="true"
                    className="animate-glass-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/22 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#7DD3FC]/20 blur-3xl"
                  />

                  <div className="relative z-10 flex flex-col items-center">
                    <div className="animate-slow-float mb-3.5">
                      <ChromeProjectMonolith className="h-14 w-14" />
                    </div>

                    <ChromeSpotlightTitle
                      text={data.topProject}
                      delay={0.3}
                      className="font-cyber-display text-[28px] font-extrabold leading-tight tracking-tight"
                    />

                    {data.yearProjects[0]?.highlight && (
                      <SurrealCaption
                        delay={0.55}
                        className="mt-3 border-t border-white/15 pt-3 font-cyber-ui text-[12.5px] leading-snug text-[#CBD5E1]"
                      >
                        {data.yearProjects[0].highlight}
                      </SurrealCaption>
                    )}
                  </div>
                </motion.div>

                {data.yearProjects.length > 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.65, duration: 0.7, ease: LUXURY_EASE }}
                    className="mt-4 w-full"
                  >
                    <p className="mb-2 font-cyber-ui text-[11px] font-medium text-white/55">
                      Also shipped across your year
                    </p>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {data.yearProjects.slice(1, 4).map((proj) => (
                        <span
                          key={proj.name}
                          className="liquid-glass-pill relative rounded-full px-3 py-1 font-cyber-ui text-[11px] text-[#E2ECFF]"
                        >
                          {proj.name}
                          <span className="ml-1.5 text-[#7DD3FC]/80">· {proj.era}</span>
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* CARD 6 (Beat 7): YOUR PERCENTILE RANK */}
            {beat === 7 && (
              <motion.div
                key="card-6"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <motion.div
                  initial={{ scale: 0.84, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.78, ease: LUXURY_EASE }}
                  className="liquid-glass-card relative animate-slow-float mb-6 flex h-24 w-24 items-center justify-center rounded-full shadow-[0_0_55px_rgba(125,211,252,0.3)]"
                >
                  <ChromeLaurelSigil className="h-14 w-14" />
                </motion.div>

                <MaskedWords
                  text={`You're in the ${data.percentileClaim}.`}
                  delay={0.18}
                  className="font-cyber-serif text-[34px] italic leading-tight text-white"
                />
              </motion.div>
            )}

            {/* CARD 7 (Beat 8): YOUR AI PERSONALITY TYPE */}
            {beat === 8 && (
              <motion.div
                key="card-7"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.78, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <SurrealCaption delay={0.06} className="font-cyber-ui text-[13px] font-medium text-[#BAE6FD]">
                  Your AI personality type
                </SurrealCaption>

                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.14, duration: 0.82, ease: LUXURY_EASE }}
                  className="liquid-glass-card relative animate-slow-float my-5 flex h-28 w-28 items-center justify-center rounded-full shadow-[0_0_70px_rgba(186,230,253,0.28)]"
                >
                  <ChromePersonaOrb className="h-20 w-20" />
                </motion.div>

                <ChromeSpotlightTitle
                  text={data.personalityType}
                  delay={0.26}
                  className="font-cyber-display text-[36px] font-extrabold leading-tight"
                />

                <SurrealCaption
                  delay={0.55}
                  className="mt-4 max-w-[300px] font-cyber-ui text-[14px] leading-relaxed text-[#CBD5E1]"
                >
                  {data.personalityCaption}
                </SurrealCaption>
              </motion.div>
            )}

            {/* CARD 8 (Beat 9): YOUR CATCHPHRASES, RANKED (TORN-FOIL 3D PACK) */}
            {beat === 9 && (
              <motion.div
                key="card-8"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.65, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col"
              >
                <TradingCardPack
                  catchphrases={data.topCatchphrases}
                  platform={data.platform}
                  onRip={() => audio.current.playCrinkleRip()}
                  onFlip={() => audio.current.playCardFlip()}
                  onHoverPing={() => audio.current.playGlassPing(1)}
                  onFirstReveal={() => audio.current.playFinaleAurora()}
                  onComplete={() => goToBeat(10)}
                />
              </motion.div>
            )}

            {/* CARD 9 (Beat 10): YOUR MOST LEGENDARY THREAD */}
            {beat === 10 && (
              <motion.div
                key="card-9"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <SurrealCaption delay={0.05} className="font-cyber-ui text-[13px] font-medium text-[#7DD3FC]">
                  Your most legendary thread
                </SurrealCaption>

                <motion.div
                  initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.2, duration: 0.78, ease: LUXURY_EASE }}
                  className="liquid-glass-card relative mt-5 w-full rounded-[28px] p-6 text-left"
                >
                  <div
                    aria-hidden="true"
                    className="animate-glass-sweep pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-transparent via-white/16 to-transparent"
                  />
                  <span className="relative z-10 inline-block rounded-full border border-[#BAE6FD]/40 bg-[#7DD3FC]/15 px-3 py-1 font-cyber-ui text-[11px] font-semibold text-[#BAE6FD]">
                    {data.mostLegendaryThread.dateOrTimeframe}
                  </span>
                  <div className="relative z-10 mt-4">
                    <MaskedWords
                      align="left"
                      delay={0.26}
                      stagger={0.04}
                      text={data.mostLegendaryThread.description}
                      className="font-cyber-serif text-[26px] italic leading-snug text-white"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* CARD 10 (Beat 11): YOUR YEAR AS A MOVIE GENRE */}
            {beat === 11 && (
              <motion.div
                key="card-10"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <div className="liquid-glass-pill relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl">
                  <ChromeCinemaAperture className="h-10 w-10" />
                </div>
                <SurrealCaption delay={0.08} className="font-cyber-ui text-[13.5px] font-medium text-[#BAE6FD]">
                  If your 2026 prompts were a movie
                </SurrealCaption>
                <ChromeSpotlightTitle
                  text={data.yearAsMovieGenre}
                  delay={0.22}
                  className="mt-4 font-cyber-display text-[36px] font-extrabold leading-tight"
                />
              </motion.div>
            )}

            {/* CARD 11 (Beat 12): YOUR MOST-REPEATED REQUEST */}
            {beat === 12 && (
              <motion.div
                key="card-11"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-6 text-center"
              >
                <SurrealCaption delay={0.05} className="font-cyber-ui text-[13px] font-medium text-[#7DD3FC]">
                  Your #1 track on repeat
                </SurrealCaption>

                <motion.div
                  initial={{ scale: 0.94, opacity: 0, y: 16, filter: "blur(8px)" }}
                  animate={{ scale: 1, opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.2, duration: 0.78, ease: LUXURY_EASE }}
                  className="liquid-glass-card relative mt-5 w-full rounded-[28px] p-6 text-left"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2ECFF] px-3 py-1 font-cyber-ui text-[11px] font-bold text-[#05060A]">
                      <ChromeWaveLoop className="h-4 w-4 text-[#05060A]" />
                      Played ×{data.mostRepeatedRequest.count}
                    </span>

                    <div className="flex items-end gap-0.5">
                      {[10, 18, 13, 20, 14].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={{ height: [6, h, 8] }}
                          transition={{ repeat: Infinity, duration: 0.75, delay: i * 0.12 }}
                          className="w-1 rounded-full bg-[#7DD3FC]"
                        />
                      ))}
                    </div>
                  </div>

                  <p className="relative z-10 mt-5 font-cyber-serif text-[29px] italic leading-tight text-white">
                    &ldquo;{data.mostRepeatedRequest.request}&rdquo;
                  </p>

                  <p className="relative z-10 mt-3 font-cyber-ui text-[13px] text-[#CBD5E1]">
                    {data.mostRepeatedRequest.caption}
                  </p>

                  <p className="relative z-10 mt-4 border-t border-white/15 pt-3 font-cyber-ui text-[11.5px] text-white/55">
                    First appeared · {data.mostRepeatedRequest.firstAppeared}
                  </p>
                </motion.div>
              </motion.div>
            )}

            {/* CARD 12 (Beat 13): YOUR VIBE BREAKDOWN */}
            {beat === 13 && (
              <motion.div
                key="card-12"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col justify-center px-6"
              >
                <SurrealCaption delay={0.05} className="font-cyber-ui text-[13px] font-medium text-[#7DD3FC]">
                  Your working style
                </SurrealCaption>
                <MaskedWords
                  align="left"
                  text="Vibe breakdown"
                  className="mt-1 font-cyber-serif text-[36px] italic text-white"
                />

                <div className="liquid-glass-card relative mt-5 space-y-3.5 rounded-[28px] p-5">
                  {data.vibeBreakdown.map((v, idx) => (
                    <div key={v.trait} className="relative z-10 space-y-1.5">
                      <div className="flex items-center justify-between font-cyber-ui text-[13px]">
                        <span className="font-semibold text-white">{v.trait}</span>
                        <span className="font-bold" style={{ color: v.color }}>
                          {v.percent}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, v.percent)}%` }}
                          transition={{ delay: 0.15 + idx * 0.12, duration: 0.9, ease: LUXURY_EASE }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: v.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* CARD 13 (Beat 14): YOUR RELATIONSHIP STATUS WITH AI */}
            {beat === 14 && (
              <motion.div
                key="card-13"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.78, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col justify-between px-6 py-5 text-center"
              >
                <div>
                  <SurrealCaption delay={0.05} className="font-cyber-ui text-[13px] font-medium text-[#7DD3FC]">
                    Relationship status
                  </SurrealCaption>
                  <div className="chrome-text mt-2 font-cyber-display text-[56px] font-extrabold leading-none">
                    <SmoothCounter target={data.totalMessages} active={beat === 14} durationMs={1600} />
                  </div>
                  <p className="mt-1 font-cyber-ui text-[13px] text-white/65">messages together</p>
                </div>

                <div className="flex items-center justify-center py-2">
                  <div className="relative flex items-center">
                    <motion.div
                      initial={{ x: -24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.8, ease: LUXURY_EASE }}
                      className="liquid-glass-card relative flex h-24 w-24 items-center justify-center rounded-full font-cyber-display text-[15px] font-bold text-white"
                    >
                      <span className="relative z-10">{data.userName}</span>
                    </motion.div>
                    <motion.div
                      initial={{ x: 24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.8, ease: LUXURY_EASE }}
                      className="liquid-glass-card relative -ml-5 flex h-24 w-24 items-center justify-center rounded-full font-cyber-display text-[15px] font-bold text-[#BAE6FD]"
                    >
                      <span className="relative z-10">{data.platform}</span>
                    </motion.div>
                  </div>
                </div>

                <div className="liquid-glass-card relative rounded-3xl p-4">
                  <ChromeOrbitLink className="relative z-10 mx-auto mb-2 h-8 w-8" />
                  <p className="relative z-10 font-cyber-ui text-[13.5px] leading-relaxed text-[#E2ECFF]">
                    {data.relationshipCaption}
                  </p>
                </div>
              </motion.div>
            )}

            {/* CARD 14 (Beat 15): A SCENE FROM YOUR YEAR */}
            {beat === 15 && (
              <motion.div
                key="card-14"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.82, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col items-center justify-center px-7 text-center"
              >
                <SurrealCaption delay={0.05} className="font-cyber-ui text-[13px] font-medium text-[#BAE6FD]">
                  A scene from your year
                </SurrealCaption>
                <MaskedWords
                  text={data.sceneFromYourYear}
                  delay={0.18}
                  className="mt-5 font-cyber-serif text-[32px] italic leading-snug text-white"
                />
                <div className="liquid-glass-pill relative mt-7 inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-cyber-ui text-[12px] text-[#E2ECFF]">
                  <ChromeFacetHeart className="h-4 w-4" />
                  Politeness score: {data.politeness.score}/100
                </div>
              </motion.div>
            )}

            {/* CARD 15 (Beat 16): OVERALL SUMMARY DOSSIER (Overview · Year Projects · Full Stats) */}
            {beat === 16 && (
              <motion.div
                key="card-15"
                initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.78, ease: LUXURY_EASE }}
                className="flex flex-1 flex-col justify-between overflow-hidden px-5 py-2"
              >
                <div className="flex items-center justify-center gap-1.5">
                  {[
                    { idx: 0, label: "Overview" },
                    { idx: 1, label: "Year Projects" },
                    { idx: 2, label: "Full Stats" },
                  ].map((tabItem) => (
                    <button
                      key={tabItem.idx}
                      type="button"
                      onClick={() => {
                        setCarouselIdx(tabItem.idx as 0 | 1 | 2);
                        audio.current.playGlassPing(tabItem.idx);
                      }}
                      className={`relative rounded-full px-3.5 py-1.5 font-cyber-ui text-[11px] font-semibold transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                        carouselIdx === tabItem.idx
                          ? "bg-white text-[#05060A] shadow-md"
                          : "liquid-glass-pill text-white/75 hover:text-white"
                      }`}
                    >
                      {tabItem.label}
                    </button>
                  ))}
                </div>

                <div className="relative my-2 flex min-h-0 flex-1 items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={carouselIdx}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.22}
                      onDragEnd={handleCarouselSwipe}
                      initial={{ opacity: 0, x: 36, scale: 0.96, filter: "blur(6px)" }}
                      animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, x: -36, scale: 0.96, filter: "blur(6px)" }}
                      transition={{ duration: 0.52, ease: LUXURY_EASE }}
                      className="liquid-glass-card relative flex h-full w-full cursor-grab flex-col justify-between overflow-y-auto rounded-[28px] p-4.5 active:cursor-grabbing"
                    >
                      <div
                        aria-hidden="true"
                        className="animate-glass-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                      />

                      {carouselIdx === 0 && (
                        <div className="relative z-10 flex h-full flex-col justify-between gap-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-cyber-ui text-[11px] font-medium text-[#7DD3FC]">
                                {data.userName}&apos;s {data.year} AI Wrap · {data.platform}
                              </p>
                              <p className="chrome-spotlight-text mt-0.5 font-cyber-display text-[22px] font-extrabold leading-tight">
                                {data.personalityType}
                              </p>
                            </div>
                            <ChromePersonaOrb className="h-11 w-11 shrink-0" />
                          </div>

                          <p className="font-cyber-serif text-[17.5px] italic leading-snug text-white/90">
                            {data.yearHeadline}
                          </p>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-3 py-2">
                              <p className="font-cyber-ui text-[10px] text-white/55">Words typed</p>
                              <p className="chrome-text font-cyber-display text-[17px] font-extrabold">
                                {data.totalWords.toLocaleString()}
                              </p>
                            </div>
                            <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-3 py-2">
                              <p className="font-cyber-ui text-[10px] text-white/55">Hours in AI</p>
                              <p className="font-cyber-display text-[17px] font-extrabold text-[#BAE6FD]">
                                {data.totalHours} hrs
                              </p>
                            </div>
                            <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-3 py-2">
                              <p className="font-cyber-ui text-[10px] text-white/55">Code shipped</p>
                              <p className="font-cyber-display text-[17px] font-extrabold text-[#7DD3FC]">
                                {data.linesOfCode.toLocaleString()}
                              </p>
                            </div>
                            <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-3 py-2">
                              <p className="font-cyber-ui text-[10px] text-white/55">Messages</p>
                              <p className="font-cyber-display text-[17px] font-extrabold text-white">
                                {data.totalMessages.toLocaleString()}
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className="mb-1.5 font-cyber-ui text-[10px] font-medium text-white/55">
                              Year in projects
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {data.yearProjects.slice(0, 4).map((proj, i) => (
                                <span
                                  key={proj.name}
                                  className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-cyber-ui text-[10.5px] text-[#E2ECFF]"
                                >
                                  {i === 0 ? `#1 ${proj.name}` : proj.name}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-end justify-between border-t border-white/15 pt-2.5">
                            <div className="min-w-0 pr-2">
                              <p className="font-cyber-ui text-[10px] text-white/55">#1 Catchphrase</p>
                              <p className="truncate font-cyber-serif text-[18px] italic text-white">
                                &ldquo;{data.topCatchphrases[0]?.phrase}&rdquo; (×
                                {data.topCatchphrases[0]?.count})
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full border border-[#7DD3FC]/35 bg-[#7DD3FC]/12 px-2.5 py-0.5 font-cyber-ui text-[10.5px] font-semibold text-[#BAE6FD]">
                              {data.politeness.score}/100 polite
                            </span>
                          </div>
                        </div>
                      )}

                      {carouselIdx === 1 && (
                        <div className="relative z-10 flex h-full flex-col justify-between gap-2.5">
                          <div>
                            <p className="font-cyber-ui text-[11px] font-medium text-[#7DD3FC]">
                              {data.userName}&apos;s Full-Year Timeline · {data.year}
                            </p>
                            <p className="mt-0.5 font-cyber-display text-[19px] font-extrabold text-white">
                              Every chapter you built
                            </p>
                          </div>

                          <div className="space-y-2">
                            {data.yearProjects.slice(0, 4).map((proj, idx) => (
                              <div
                                key={`${proj.name}-${idx}`}
                                className="rounded-2xl border border-white/12 bg-white/[0.05] px-3 py-2 text-left"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate font-cyber-display text-[13px] font-bold text-white">
                                    {idx === 0 ? `#1 · ${proj.name}` : proj.name}
                                  </p>
                                  <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-cyber-ui text-[9.5px] text-[#BAE6FD]">
                                    {proj.era}
                                  </span>
                                </div>
                                <p className="mt-0.5 line-clamp-2 font-cyber-ui text-[11px] leading-snug text-[#CBD5E1]">
                                  {proj.highlight}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="rounded-2xl border border-[#7DD3FC]/25 bg-[#7DD3FC]/[0.07] px-3 py-2 text-left">
                            <p className="font-cyber-ui text-[10px] font-semibold text-[#7DD3FC]">
                              Biggest breakthrough
                            </p>
                            <p className="mt-0.5 line-clamp-2 font-cyber-ui text-[11.5px] leading-snug text-[#E2ECFF]">
                              {data.biggestBreakthrough}
                            </p>
                          </div>
                        </div>
                      )}

                      {carouselIdx === 2 && (
                        <div className="relative z-10 flex h-full flex-col justify-between font-cyber-ui text-[12px]">
                          <div>
                            <p className="font-semibold text-[#7DD3FC]">
                              {data.userName} · Complete {data.year} Dossier
                            </p>
                            <div className="mt-2.5 space-y-1.5 border-y border-white/15 py-2.5">
                              {[
                                ["Words typed", data.totalWords.toLocaleString()],
                                ["Hours with AI", `${data.totalHours} hours`],
                                ["Code shipped", `${data.linesOfCode.toLocaleString()} lines`],
                                ["Messages", data.totalMessages.toLocaleString()],
                                ["Longest streak", `${data.longestStreakDays} days`],
                                ["Peak flow hour", data.peakHourLabel],
                                ["#1 Project", data.topProject.slice(0, 22)],
                                ["Movie genre", data.yearAsMovieGenre.slice(0, 24)],
                                ["Politeness", `${data.politeness.score}/100`],
                              ].map(([k, v]) => (
                                <div key={k} className="flex justify-between gap-2">
                                  <span className="text-white/60">{k}</span>
                                  <span className="truncate font-semibold text-white">{v}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <p className="mb-1.5 font-cyber-ui text-[10px] text-white/55">
                              Signature tools & themes
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {data.signatureStack.map((item) => (
                                <span
                                  key={item}
                                  className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-cyber-ui text-[10.5px] text-[#BAE6FD]"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex items-center justify-center gap-3 py-1">
                  <button
                    type="button"
                    aria-label="Previous summary card"
                    onClick={() => {
                      setCarouselIdx((c) => (((c + 2) % 3) as 0 | 1 | 2));
                      audio.current.playGlassPing(0);
                    }}
                    className="liquid-glass-pill relative inline-flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/20"
                  >
                    <ChevronLeft strokeWidth={1.6} className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-cyber-ui text-[11px] text-white/55">
                    {carouselIdx + 1} / 3
                  </span>
                  <button
                    type="button"
                    aria-label="Next summary card"
                    onClick={() => {
                      setCarouselIdx((c) => (((c + 1) % 3) as 0 | 1 | 2));
                      audio.current.playGlassPing(2);
                    }}
                    className="liquid-glass-pill relative inline-flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/20"
                  >
                    <ChevronRight strokeWidth={1.6} className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCurrentCard}
                    disabled={downloadingCard}
                    className="group inline-flex items-center justify-between rounded-full bg-white py-1.5 pl-4 pr-1.5 font-cyber-ui text-[12px] font-bold text-[#05060A] transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-[#BAE6FD] active:scale-[0.98]"
                  >
                    <span>{downloadingCard ? "Saving..." : "Download PNG"}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      <Download strokeWidth={1.4} className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareX}
                    className="liquid-glass-pill relative group inline-flex items-center justify-between rounded-full py-1.5 pl-4 pr-1.5 font-cyber-ui text-[12px] font-semibold text-white transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/15 active:scale-[0.98]"
                  >
                    <span>Post on X</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      <ArrowUpRight strokeWidth={1.4} className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </div>

                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyChallenge}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#7DD3FC]/35 bg-[#7DD3FC]/12 px-3 py-1.5 font-cyber-ui text-[11.5px] font-semibold text-[#BAE6FD] transition hover:bg-[#7DD3FC]/20 active:scale-[0.98]"
                  >
                    {copiedChallenge ? (
                      <>
                        <Check strokeWidth={1.5} className="h-3.5 w-3.5" />
                        Challenge link copied
                      </>
                    ) : (
                      <>
                        <Link2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                        Challenge a friend
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => goToBeat(1)}
                    aria-label="Replay AI Wrap"
                    className="liquid-glass-pill relative inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/15 active:scale-95"
                  >
                    <RotateCcw strokeWidth={1.4} className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Per-Card Navigation & Download Bar (Cards 1..14 at Beats 2..15) */}
        {beat >= 2 && beat < TOTAL_STEPS - 1 && (
          <div className="relative z-30 flex items-center justify-between px-5 pb-5 pt-2">
            <button
              type="button"
              onClick={handleNext}
              className="liquid-glass-pill relative group inline-flex items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5 font-cyber-ui text-[12px] font-semibold text-white transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/15 active:scale-[0.98]"
            >
              <span>Next card</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 transition-transform duration-500 group-hover:translate-y-0.5">
                <ArrowDown strokeWidth={1.4} className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCurrentCard}
              disabled={downloadingCard}
              className="group inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-1.5 font-cyber-ui text-[12px] font-bold text-[#05060A] shadow-[0_0_24px_rgba(186,230,253,0.28)] transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-[#BAE6FD] active:scale-[0.98]"
            >
              <span>{downloadingCard ? "Saving..." : "Download card"}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/10 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                <Download strokeWidth={1.4} className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Desktop Next */}
      <button
        type="button"
        onClick={handleNext}
        disabled={beat >= TOTAL_STEPS - 1}
        aria-label="Next card"
        className="liquid-glass-pill relative ml-6 hidden h-12 w-12 items-center justify-center rounded-full text-white transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/15 active:scale-95 disabled:opacity-20 md:inline-flex"
      >
        <ArrowRight strokeWidth={1.4} className="h-5 w-5" />
      </button>
    </div>
  );
}
