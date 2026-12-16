"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileArchive,
  Play,
  ShieldCheck,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import { CyberWebGLStage } from "@/components/ai-wrapped/CyberWebGLStage";
import { LiquidGlassDefs } from "@/components/ai-wrapped/LiquidGlassDefs";
import { ChromeUploadVessel } from "@/components/ai-wrapped/LiquidChromeIcons";
import { Y2KSparkle } from "@/components/ai-wrapped/CyberOrnaments";
import { WrappedStoryPlayer } from "@/components/ai-wrapped/WrappedStoryPlayer";
import { extractJsonFromUpload } from "@/lib/ai-wrapped/zip";
import { getSharedAudioEngine } from "@/lib/ai-wrapped/sound";
import {
  decodeComparePayload,
  DEMO_PRESETS,
  parseExportedData,
  parseQuickPromptJson,
  QUICK_WRAP_PROMPT,
  type AIWrappedData,
} from "@/lib/ai-wrapped/parser";

type LaunchTab = "prompt" | "export" | "demo";
const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AIWrappedExperience() {
  const searchParams = useSearchParams();
  const compareToken = searchParams.get("compare");
  const friendData = useMemo(
    () => (compareToken ? decodeComparePayload(compareToken) : null),
    [compareToken]
  );

  const audio = useRef(getSharedAudioEngine());
  const [muted, setMuted] = useState(() => audio.current.isMuted());
  const [tab, setTab] = useState<LaunchTab>("prompt");
  const [showPasteBox, setShowPasteBox] = useState(true);
  const [userName, setUserName] = useState("");
  const [activeWrapped, setActiveWrapped] = useState<AIWrappedData | null>(null);
  const [lastCompletedData, setLastCompletedData] = useState<AIWrappedData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [draggingFile, setDraggingFile] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const [pastedJson, setPastedJson] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = audio.current.subscribe(setMuted);
    return () => unsub();
  }, []);

  const launchStory = (data: AIWrappedData) => {
    audio.current.playEtherealSwell();
    setErrorMsg(null);
    setLastCompletedData(data);
    setActiveWrapped(data);
  };

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const json = await extractJsonFromUpload(file);
      const parsed = parseExportedData(json, userName);
      launchStory(parsed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not read this file.");
    } finally {
      setIsParsing(false);
    }
  };

  const handlePromptLaunch = () => {
    setErrorMsg(null);
    try {
      const parsed = parseQuickPromptJson(pastedJson, userName);
      launchStory(parsed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Invalid JSON response.");
    }
  };

  const handleCopyPrompt = () => {
    audio.current.playGlassPing(2);
    navigator.clipboard.writeText(QUICK_WRAP_PROMPT).catch(() => {});
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2600);
  };

  const handleGeneratePrimaryCta = () => {
    setTab("prompt");
    handleCopyPrompt();
    consoleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <main className="relative flex min-h-[100dvh] w-full flex-col justify-center overflow-x-hidden bg-[#040508] text-[#F4F7FF] lg:h-[100dvh] lg:overflow-hidden">
      <LiquidGlassDefs />

      {/* Live 60fps Deep-Space Starfield + Shooting Stars Shader */}
      <CyberWebGLStage mode="cosmos" accent="#7DD3FC" />

      {/* Black Chrome Astronaut Helmet Layer — Radial Alpha Mask Eliminates Any Vertical Seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 mix-blend-screen lg:opacity-82"
        style={{
          maskImage:
            "radial-gradient(ellipse 56% 68% at 28% 50%, rgba(0,0,0,1) 20%, rgba(0,0,0,0.68) 46%, rgba(0,0,0,0) 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 56% 68% at 28% 50%, rgba(0,0,0,1) 20%, rgba(0,0,0,0.68) 46%, rgba(0,0,0,0) 80%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/ai-wrapped/astro-hero.png"
          alt=""
          className="animate-slow-float h-full w-full object-cover object-[24%_22%]"
        />
      </div>

      {/* Minimal Floating Sound Pill Top-Right */}
      <div className="fixed right-5 top-5 z-30 sm:right-8 sm:top-6">
        <button
          type="button"
          onClick={() => audio.current.toggleMute()}
          aria-label={muted ? "Enable ambient audio" : "Mute ambient audio"}
          className="liquid-glass-pill relative inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-cyber-ui text-[12px] font-medium text-white/90 transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/15 active:scale-[0.98]"
        >
          {muted ? (
            <VolumeX strokeWidth={1.4} className="h-3.5 w-3.5 text-white/60" />
          ) : (
            <Volume2 strokeWidth={1.4} className="h-3.5 w-3.5 text-[#7DD3FC]" />
          )}
          <span>{muted ? "Sound: Off" : "Sound: On"}</span>
        </button>
      </div>

      {/* Full-Screen 15-Card Story Player */}
      {activeWrapped && (
        <WrappedStoryPlayer
          data={activeWrapped}
          onExit={() => setActiveWrapped(null)}
        />
      )}

      {/* Center Single-Frame Composition */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1460px] flex-1 flex-col justify-center px-6 py-16 sm:px-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-12 lg:py-0">
        {/* LEFT (7 cols): Editorial Hero Copywriting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: LUXURY_EASE }}
          className="mb-8 flex flex-col justify-center lg:col-span-7 lg:mb-0 lg:pr-6"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <span className="liquid-glass-pill relative rounded-full px-3.5 py-1 font-cyber-ui text-[12px] font-medium text-[#BAE6FD]">
              2026 Recap · Generated from your own chat history
            </span>
            <Y2KSparkle className="h-4 w-4 text-white/85" />
          </div>

          <h1 className="leading-[0.9] tracking-tight">
            <span className="font-cyber-serif block text-[clamp(3rem,5.2vw,4.75rem)] italic font-normal text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.8)]">
              Your year in prompts
            </span>
            <span className="font-cyber-display chrome-text mt-1 block whitespace-nowrap text-[clamp(3.3rem,6vw,5.4rem)] font-extrabold">
              AI Wrap
            </span>
          </h1>

          <p className="mt-5 max-w-lg font-cyber-ui text-[15px] leading-relaxed text-[#CBD5E1] sm:text-[16.5px]">
            Your year with AI, turned into 15 shareable cards. Every late-night debug, every
            &ldquo;make it more premium,&rdquo; every project you almost gave up on — all of it,
            wrapped.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onMouseEnter={() => audio.current.playGlassPing(0)}
              onClick={handleGeneratePrimaryCta}
              className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 font-cyber-ui text-[13.5px] font-bold text-[#05060A] shadow-[0_0_45px_rgba(125,211,252,0.3)] transition duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-[#BAE6FD] active:scale-[0.98]"
            >
              <span>{promptCopied ? "Prompt Copied!" : "Generate My Wrap"}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/10 transition-transform duration-700 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:scale-105">
                {promptCopied ? (
                  <Check strokeWidth={1.6} className="h-4 w-4" />
                ) : (
                  <Copy strokeWidth={1.5} className="h-4 w-4" />
                )}
              </span>
            </button>

            <button
              type="button"
              onMouseEnter={() => audio.current.playGlassPing(2)}
              onClick={() =>
                launchStory({
                  ...DEMO_PRESETS[0],
                  userName: userName.trim() || DEMO_PRESETS[0].userName,
                })
              }
              className="liquid-glass-pill relative group inline-flex items-center gap-2.5 rounded-full py-2 pl-5 pr-2 font-cyber-ui text-[13.5px] font-semibold text-white transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/15 active:scale-[0.98]"
            >
              <span>See An Example</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
              </span>
            </button>
          </div>
        </motion.div>

        {/* RIGHT (5 cols): Liquid Glass + Liquid Metal Action Console Aligned Right */}
        <motion.div
          ref={consoleRef}
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.0, delay: 0.1, ease: LUXURY_EASE }}
          className="w-full max-w-[430px] lg:col-span-5 lg:ml-auto lg:mr-0"
        >
          <div className="liquid-glass-card relative rounded-[2rem] p-5">
            <div
              aria-hidden="true"
              className="animate-glass-sweep pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <div className="relative z-10">
            {friendData && (
              <div className="mb-3.5 rounded-2xl border border-[#38BDF8]/35 bg-[#38BDF8]/10 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Swords strokeWidth={1.5} className="h-4 w-4 text-[#38BDF8]" />
                    <span className="font-cyber-ui text-[12px] font-semibold text-[#38BDF8]">
                      Challenge from {friendData.n}
                    </span>
                  </div>
                  <span className="font-cyber-ui text-[11.5px] text-white/85">
                    {friendData.c.toLocaleString()} messages
                  </span>
                </div>
                {lastCompletedData && (
                  <p className="mt-1 font-cyber-ui text-[11.5px] text-white/90">
                    You: {lastCompletedData.totalMessages.toLocaleString()} messages ·{" "}
                    {lastCompletedData.politeness.score}/100 politeness
                  </p>
                )}
              </div>
            )}

            {/* Mode Switcher + Name */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex gap-1 rounded-full border border-white/10 bg-white/[0.04] p-0.5">
                {[
                  { id: "prompt", label: "3-Step Prompt", icon: Wand2 },
                  { id: "export", label: "Raw Export", icon: FileArchive },
                  { id: "demo", label: "Examples", icon: Play },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => audio.current.playGlassPing(1)}
                      onClick={() => {
                        audio.current.playSilkTap();
                        setTab(item.id as LaunchTab);
                        setErrorMsg(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-cyber-ui text-[11px] font-semibold transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                        active
                          ? "bg-white text-[#05060A] shadow-sm"
                          : "text-white/65 hover:text-white"
                      }`}
                    >
                      <Icon strokeWidth={1.5} className="h-3 w-3" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Name"
                maxLength={18}
                className="w-24 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-cyber-ui text-[11.5px] text-white placeholder:text-white/40 transition focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="mt-3 rounded-xl border border-[#FF4D6D]/45 bg-[#FF4D6D]/15 px-3 py-2 font-cyber-ui text-[11.5px] text-[#FFB4C2]">
                {errorMsg}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.zip"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />

            {/* TAB 1: 3-STEP PROMPT -> REPORT CARD JSON -> DROP FILE */}
            {tab === "prompt" && (
              <div className="mt-3.5 space-y-2.5">
                {/* Step 1 & 2 */}
                <div className="rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/[0.09] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-cyber-display text-[13px] font-bold text-white">
                        1. Copy the universal prompt → run in ChatGPT, Claude, Gemini, Perplexity or Grok
                      </p>
                      <p className="font-cyber-ui text-[11px] leading-snug text-white/75">
                        2. Copy the single JSON code block it replies with &amp; paste it below.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-cyber-ui text-[11px] font-bold text-[#05060A] transition hover:bg-[#38BDF8] active:scale-[0.97]"
                    >
                      {promptCopied ? (
                        <>
                          <Check strokeWidth={1.6} className="h-3.5 w-3.5" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy strokeWidth={1.6} className="h-3.5 w-3.5" /> Copy prompt
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Step 3: Drop file or paste JSON */}
                {!showPasteBox ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDraggingFile(true);
                    }}
                    onDragLeave={() => setDraggingFile(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDraggingFile(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFile(file);
                    }}
                    onClick={() => {
                      audio.current.playSilkTap();
                      fileInputRef.current?.click();
                    }}
                    onMouseEnter={() => audio.current.playGlassPing(2)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-5 text-center transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      draggingFile
                        ? "border-[#38BDF8] bg-[#38BDF8]/10"
                        : "border-white/20 bg-white/[0.03] hover:border-white/40 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                      <ChromeUploadVessel className="h-11 w-11" />
                    </div>
                    <p className="mt-2 font-cyber-display text-[15px] font-bold text-white">
                      {isParsing ? "Reading JSON..." : "3. Drop the file in, get your Wrap"}
                    </p>
                    <p className="mt-0.5 font-cyber-ui text-[11px] text-[#CBD5E1]/75">
                      Generates all 15 downloadable cards instantly
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <textarea
                      value={pastedJson}
                      onChange={(e) => setPastedJson(e.target.value)}
                      rows={3}
                      placeholder="Paste the JSON object from Claude, ChatGPT, or Gemini..."
                      className="w-full rounded-2xl border border-white/15 bg-white/[0.04] p-3 font-cyber-ui text-[12px] text-white placeholder:text-white/40 focus:border-[#7DD3FC] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handlePromptLaunch}
                      disabled={!pastedJson.trim()}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-2 font-cyber-ui text-[12.5px] font-bold text-[#05060A] transition hover:bg-[#BAE6FD] disabled:opacity-40"
                    >
                      <Sparkles strokeWidth={1.5} className="h-3.5 w-3.5" />
                      Get My Wrap
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowPasteBox((v) => !v)}
                    className="font-cyber-ui text-[11.5px] font-medium text-[#BAE6FD] transition hover:text-white"
                  >
                    {showPasteBox ? "← Upload .json file instead" : "No file download? Paste JSON →"}
                  </button>
                  <span className="inline-flex items-center gap-1 font-cyber-ui text-[10.5px] text-white/55">
                    <ShieldCheck strokeWidth={1.5} className="h-3.5 w-3.5 text-[#7DD3FC]" />
                    Nothing leaves your browser
                  </span>
                </div>
              </div>
            )}

            {/* TAB 2: FULL RAW EXPORT (.zip / conversations.json) */}
            {tab === "export" && (
              <div className="mt-3.5 space-y-3">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingFile(true);
                  }}
                  onDragLeave={() => setDraggingFile(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDraggingFile(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFile(file);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-6 text-center transition ${
                    draggingFile
                      ? "border-[#7DD3FC] bg-[#7DD3FC]/10"
                      : "border-white/20 bg-white/[0.03] hover:border-white/40 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <ChromeUploadVessel className="h-11 w-11" />
                  </div>
                  <p className="mt-2 font-cyber-display text-[15px] font-bold text-white">
                    {isParsing ? "Reading archive..." : "Drop conversations.json or .zip"}
                  </p>
                  <p className="mt-0.5 font-cyber-ui text-[11px] text-white/55">
                    No account. No server. No tracking. Just your file and your browser.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    ["ChatGPT", "Data Controls → Export"],
                    ["Claude", "Privacy → Export Data"],
                    ["Gemini", "Google Takeout JSON"],
                  ].map(([title, sub]) => (
                    <div
                      key={title}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5"
                    >
                      <p className="font-cyber-display text-[12px] font-bold text-[#93C5FD]">
                        {title}
                      </p>
                      <p className="mt-0.5 font-cyber-ui text-[10.5px] leading-tight text-white/60">
                        {sub}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: EXAMPLES */}
            {tab === "demo" && (
              <div className="mt-3.5 space-y-2">
                {DEMO_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.userName}
                    type="button"
                    onMouseEnter={() => audio.current.playGlassPing(idx)}
                    onClick={() =>
                      launchStory({
                        ...preset,
                        userName: userName.trim() || preset.userName,
                      })
                    }
                    className="group flex w-full items-center justify-between rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-left transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-white/35 hover:bg-white/[0.09] active:scale-[0.98]"
                  >
                    <div>
                      <p className="font-cyber-display text-[14.5px] font-bold text-white">
                        {preset.personalityType}
                      </p>
                      <p className="font-cyber-ui text-[11px] text-white/55">
                        {preset.platform} · {preset.totalWords.toLocaleString()} words ·{" "}
                        {preset.totalHours} hrs
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-cyber-ui text-[12px] font-semibold text-[#38BDF8] group-hover:text-white">
                      Play <ArrowUpRight strokeWidth={1.5} className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Minimal Floating Liquid-Glass Social Footer */}
      <footer className="relative z-20 mx-auto flex w-full max-w-[1460px] flex-wrap items-center justify-between gap-3 px-6 pb-5 pt-2 sm:px-10 lg:px-12">
        <p className="font-cyber-ui text-[11.5px] text-white/45">
          100% local · Zero API keys · Nothing leaves your browser
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-cyber-ui text-[11.5px] text-white/45">Built by</span>
          {[
            { label: "X @AnkurBuilds", href: "https://x.com/AnkurBuilds" },
            { label: "YouTube @ankurfulzele", href: "https://www.youtube.com/@ankurfulzele" },
            { label: "GitHub @AnkurFulzele21", href: "https://github.com/AnkurFulzele21" },
          ].map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-pill relative inline-flex items-center gap-1 rounded-full px-3 py-1 font-cyber-ui text-[11.5px] font-medium text-[#E2ECFF] transition duration-300 hover:bg-white/15 hover:text-white"
            >
              <span>{social.label}</span>
              <ArrowUpRight strokeWidth={1.5} className="h-3 w-3 text-[#7DD3FC]" />
            </a>
          ))}
        </div>
      </footer>
    </main>
  );
}
