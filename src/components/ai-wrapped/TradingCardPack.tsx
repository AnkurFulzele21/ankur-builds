"use client";

import { useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import type { CatchphraseCardItem } from "@/lib/ai-wrapped/parser";
import { Y2KSparkle } from "@/components/ai-wrapped/CyberOrnaments";
import { MaskedWords, SurrealCaption } from "@/components/ai-wrapped/KineticText";

interface TradingCardPackProps {
  catchphrases: CatchphraseCardItem[];
  platform: string;
  onRip: () => void;
  onFlip: () => void;
  onHoverPing?: () => void;
  onFirstReveal: () => void;
  onComplete?: () => void;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Interlocking jagged teeth polygon: bottom of top strip fits top of lower pouch cleanly
const TOP_STRIP_CLIP =
  "polygon(0 0, 100% 0, 100% 78%, 92% 96%, 84% 74%, 76% 98%, 68% 74%, 60% 96%, 52% 74%, 44% 98%, 36% 74%, 28% 96%, 20% 74%, 12% 98%, 4% 76%, 0 88%)";

const LOWER_POUCH_CLIP =
  "polygon(0 6%, 4% 2%, 12% 9%, 20% 2%, 28% 9%, 36% 2%, 44% 9%, 52% 2%, 60% 9%, 68% 2%, 76% 9%, 84% 2%, 92% 9%, 100% 3%, 100% 100%, 0 100%)";

export function TradingCardPack({
  catchphrases,
  platform,
  onRip,
  onFlip,
  onHoverPing,
  onFirstReveal,
  onComplete,
}: TradingCardPackProps) {
  const [phase, setPhase] = useState<"sealed" | "tearing" | "open">("sealed");
  // Reveal from #5 up to #1
  const orderedCards = [...catchphrases].sort((a, b) => b.rank - a.rank);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const currentCard = orderedCards[cardIndex] || orderedCards[0];
  const isNumberOne = currentCard?.rank === 1;
  const isTearing = phase === "tearing";
  const isOpen = phase === "open";

  const triggerRip = () => {
    if (phase !== "sealed") return;
    setPhase("tearing");
    onRip();
    setTimeout(() => {
      setPhase("open");
    }, 640);
  };

  const handlePackDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 48 || info.velocity.x > 200) {
      triggerRip();
    }
  };

  const handleNextCard = () => {
    setFlipped(false);
    if (cardIndex < orderedCards.length - 1) {
      const next = cardIndex + 1;
      setCardIndex(next);
      if (orderedCards[next]?.rank === 1) {
        onFirstReveal();
      } else {
        onHoverPing?.();
      }
    } else if (onComplete) {
      onComplete();
    }
  };

  const handlePrevCard = () => {
    if (cardIndex > 0) {
      setFlipped(false);
      setCardIndex(cardIndex - 1);
      onHoverPing?.();
    }
  };

  const handleCardSwipe = (_: unknown, info: PanInfo) => {
    if (!isOpen) return;
    if (info.offset.x < -50 || info.velocity.x < -220) {
      handleNextCard();
    } else if (info.offset.x > 50 || info.velocity.x > 220) {
      handlePrevCard();
    }
  };

  const cardAccent = currentCard?.accentColor || "#E2ECFF";

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center px-4 text-center">
      {/* Orbital ambient stars around #1 catchphrase */}
      {isOpen && isNumberOne && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { top: "9%", left: "11%", delay: 0 },
            { top: "13%", right: "12%", delay: 0.35 },
            { bottom: "22%", left: "9%", delay: 0.65 },
            { bottom: "19%", right: "11%", delay: 0.2 },
          ].map((pos, idx) => (
            <motion.div
              key={idx}
              initial={{ scale: 0.7, opacity: 0.3 }}
              animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.4, 0.95, 0.4] }}
              transition={{ repeat: Infinity, duration: 2.8, delay: pos.delay }}
              style={pos}
              className="absolute text-[#E2ECFF]"
            >
              <Y2KSparkle className="h-4 w-4" />
            </motion.div>
          ))}
        </div>
      )}

      {/* Top Caption / Status Header */}
      <div className="mb-3 flex h-8 items-center justify-center text-center">
        {!isOpen ? (
          <SurrealCaption delay={0.05} className="font-cyber-ui text-[13px] font-medium text-[#BAE6FD]">
            Your catchphrases, ranked inside
          </SurrealCaption>
        ) : isNumberOne ? (
          <MaskedWords
            text="Your #1 catchphrase"
            className="font-cyber-serif text-[25px] italic text-[#E2ECFF]"
          />
        ) : (
          <p className="font-cyber-ui text-[12px] font-medium text-white/65">
            Card {cardIndex + 1} of {orderedCards.length} · Swipe or tap to flip
          </p>
        )}
      </div>

      {/* UNIFIED PERSISTENT STAGE — Card #5 stays continuously mounted from sealed -> tearing -> open */}
      <div className="relative flex h-[375px] w-[288px] items-center justify-center select-none sm:w-[306px]">
        {/* LAYER 1: Persistent 3D Flippable Liquid-Glass Catchphrase Card */}
        <motion.div
          initial={false}
          animate={{
            opacity: phase === "sealed" ? 0 : 1,
            y: phase === "sealed" ? 30 : 0,
            scale: phase === "sealed" ? 0.9 : 1,
          }}
          transition={{
            duration: 0.68,
            delay: isTearing ? 0.06 : 0,
            ease: LUXURY_EASE,
          }}
          className={`relative z-10 w-full ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={currentCard.rank}
              drag={isOpen ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.22}
              onDragEnd={handleCardSwipe}
              initial={
                isNumberOne
                  ? { rotateY: 160, scale: 0.86, opacity: 0 }
                  : { x: 48, opacity: 0 }
              }
              animate={{ rotateY: 0, x: 0, y: 0, scale: 1, opacity: 1 }}
              exit={{ x: -48, opacity: 0 }}
              transition={{ duration: 0.62, ease: LUXURY_EASE }}
              style={{ perspective: "1200px" }}
              className="w-full cursor-grab active:cursor-grabbing"
            >
              <motion.div
                onClick={() => {
                  if (!isOpen) return;
                  setFlipped((f) => !f);
                  onFlip();
                }}
                onMouseEnter={() => isOpen && onHoverPing?.()}
                role="button"
                tabIndex={isOpen ? 0 : -1}
                onKeyDown={(e) => {
                  if (!isOpen) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFlipped((f) => !f);
                    onFlip();
                  }
                }}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.72, ease: LUXURY_EASE }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative h-[356px] w-full cursor-pointer"
              >
                {/* FRONT FACE (Liquid Glass Card) */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className="liquid-glass-card flex flex-col justify-between rounded-[28px] p-5 text-left"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#7DD3FC]/20 blur-3xl"
                  />
                  <div
                    aria-hidden="true"
                    className="animate-glass-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/18 to-transparent"
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="rounded-full px-3 py-1 font-cyber-ui text-[11px] font-bold text-[#05060A] shadow-[0_0_20px_rgba(186,230,253,0.35)]"
                      style={{ backgroundColor: cardAccent }}
                    >
                      Rank #{currentCard.rank}
                    </span>
                    <span className="inline-flex items-center gap-1 font-cyber-ui text-[11px] text-white/70">
                      <RotateCw strokeWidth={1.4} className="h-3.5 w-3.5" />
                      Flip
                    </span>
                  </div>

                  <div className="relative z-10 my-auto py-3">
                    <p className="font-cyber-serif text-[32px] italic leading-[1.08] text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
                      &ldquo;{currentCard.phrase}&rdquo;
                    </p>
                    <p className="mt-3 line-clamp-3 font-cyber-ui text-[12.5px] leading-relaxed text-[#CBD5E1]">
                      {currentCard.contextNote}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-end justify-between border-t border-white/15 pt-3.5">
                    <div>
                      <p className="font-cyber-ui text-[11px] text-white/55">Times typed</p>
                      <p
                        className="font-cyber-display text-[26px] font-extrabold leading-none"
                        style={{ color: cardAccent }}
                      >
                        ×{currentCard.count}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-cyber-ui text-[11px] text-white/55">First spotted</p>
                      <p className="font-cyber-ui text-[13px] font-semibold text-white">
                        {currentCard.firstSeen}
                      </p>
                    </div>
                  </div>
                </div>

                {/* BACK FACE (Liquid Glass Card) */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                  className="liquid-glass-card flex flex-col justify-between rounded-[28px] p-5 text-left"
                >
                  <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-3">
                    <span
                      className="font-cyber-ui text-[12px] font-semibold"
                      style={{ color: cardAccent }}
                    >
                      Catchphrase #{currentCard.rank}
                    </span>
                    <span className="inline-flex items-center gap-1 font-cyber-ui text-[11px] text-white/60">
                      <RotateCw strokeWidth={1.4} className="h-3.5 w-3.5" />
                      Back
                    </span>
                  </div>

                  <div className="relative z-10 space-y-3">
                    <p className="font-cyber-serif text-[24px] italic leading-tight text-white">
                      &ldquo;{currentCard.phrase}&rdquo;
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-3">
                        <p className="font-cyber-ui text-[10.5px] text-white/55">Total count</p>
                        <p className="mt-0.5 font-cyber-display text-[17px] font-bold text-white">
                          ×{currentCard.count}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-3">
                        <p className="font-cyber-ui text-[10.5px] text-white/55">First seen</p>
                        <p className="mt-0.5 font-cyber-display text-[15px] font-bold text-white">
                          {currentCard.firstSeen}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 space-y-1.5 rounded-2xl border border-white/12 bg-white/[0.04] p-3">
                    <p className="font-cyber-ui text-[11px] text-white/55">Behind the habit</p>
                    <p className="font-cyber-ui text-[12px] leading-snug text-[#E2ECFF]">
                      {currentCard.contextNote}
                    </p>
                    <p className="pt-0.5 font-cyber-ui text-[10.5px] text-[#7DD3FC]/80">
                      Tap card to flip back
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* LAYER 2: Sealed Liquid-Chrome Foil Pouch Overlay (mounts while sealed or tearing) */}
        {!isOpen && (
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.72, ease: LUXURY_EASE }}
            className="absolute inset-0 z-30 mx-auto w-[274px] sm:w-[292px]"
          >
            {/* Radiant ice-chrome beam bursting out along the tear seam */}
            {isTearing && (
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1.75, opacity: [0, 0.95, 0] }}
                transition={{ duration: 0.6, ease: LUXURY_EASE }}
                className="pointer-events-none absolute left-1/2 top-8 z-40 h-20 w-56 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#7DD3FC] via-white to-[#BAE6FD] blur-2xl"
              />
            )}

            {/* TOP TEAR STRIP */}
            <motion.div
              drag={isTearing ? false : "x"}
              dragConstraints={{ left: 0, right: 170 }}
              dragElastic={0.08}
              onDragEnd={handlePackDragEnd}
              onClick={triggerRip}
              onMouseEnter={() => onHoverPing?.()}
              animate={
                isTearing
                  ? { x: 250, y: -82, rotate: 22, opacity: 0 }
                  : { x: 0, y: 0, rotate: 0, opacity: 1 }
              }
              transition={{ duration: 0.52, ease: LUXURY_EASE }}
              style={{ clipPath: TOP_STRIP_CLIP }}
              className="holo-foil relative z-30 flex h-[54px] cursor-grab items-center justify-between rounded-t-3xl px-5 pb-2 text-[#05060A] shadow-lg active:cursor-grabbing"
            >
              <span className="font-cyber-ui text-[12px] font-bold tracking-tight">
                Swipe to rip open →
              </span>
              <ChevronRight strokeWidth={1.6} className="h-4 w-4" />
            </motion.div>

            {/* LOWER FOIL POUCH (Liquid Glass + Chrome Seam) */}
            <motion.button
              type="button"
              onClick={triggerRip}
              onMouseEnter={() => onHoverPing?.()}
              animate={
                isTearing
                  ? { y: 170, scale: 0.94, opacity: 0 }
                  : { y: 0, scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.56, delay: 0.08, ease: LUXURY_EASE }}
              style={{ clipPath: LOWER_POUCH_CLIP }}
              className="liquid-glass-card relative z-20 -mt-3 flex h-[332px] w-full flex-col justify-between rounded-b-3xl px-5 pb-5 pt-8 text-left"
            >
              <div
                aria-hidden="true"
                className="animate-glass-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/22 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#7DD3FC]/25 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-[#E2ECFF]/15 blur-2xl"
              />

              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <p className="font-cyber-ui text-[11px] font-medium text-[#BAE6FD]">
                    {platform} · 2026 Edition
                  </p>
                  <p className="mt-1.5 font-cyber-serif text-[34px] italic leading-[0.95] text-white">
                    Your Top 5
                    <span className="font-cyber-display chrome-text block text-[25px] not-italic font-extrabold">
                      Catchphrases
                    </span>
                  </p>
                </div>
                <Y2KSparkle className="h-5 w-5 text-[#E2ECFF]" />
              </div>

              <div className="relative z-10 flex items-end justify-between border-t border-white/15 pt-3.5">
                <div>
                  <p className="font-cyber-ui text-[11px] text-white/60">Swipeable 3D cards</p>
                  <p className="font-cyber-display text-[14px] font-bold text-white">
                    #5 down to #1
                  </p>
                </div>
                <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-cyber-ui text-[11px] font-semibold text-white">
                  5 sealed
                </span>
              </div>
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* LAYER 3: Bottom Navigation Controls */}
      <div className="mt-4 flex h-10 items-center justify-center gap-3">
        {!isOpen ? (
          <p className="font-cyber-ui text-[12px] text-white/55">
            {isTearing ? "Unsealing pack..." : "Swipe the top strip or tap pack to tear"}
          </p>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: LUXURY_EASE }}
            className="flex items-center gap-3"
          >
            <button
              type="button"
              onClick={handlePrevCard}
              disabled={cardIndex === 0}
              aria-label="Previous card"
              className="liquid-glass-pill relative inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/15 disabled:opacity-25"
            >
              <ChevronLeft strokeWidth={1.5} className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleNextCard}
              className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 font-cyber-ui text-[12px] font-bold text-[#05060A] shadow-[0_0_24px_rgba(186,230,253,0.3)] transition hover:brightness-110 active:scale-[0.98]"
              style={{ backgroundColor: cardAccent }}
            >
              {cardIndex < orderedCards.length - 1
                ? `Reveal #${orderedCards[cardIndex + 1]?.rank}`
                : "Continue story"}
              <ChevronRight strokeWidth={1.6} className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
