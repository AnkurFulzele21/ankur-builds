"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MaskedWordsProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  align?: "center" | "left";
}

export function MaskedWords({
  text,
  className = "",
  delay = 0,
  stagger = 0.055,
  align = "center",
}: MaskedWordsProps) {
  const words = text.split(" ");
  return (
    <span
      className={`inline-flex flex-wrap ${
        align === "left" ? "justify-start" : "justify-center"
      } gap-x-[0.26em] ${className}`}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden py-[0.06em]">
          <motion.span
            initial={{
              y: "108%",
              opacity: 0,
              scale: 0.96,
              filter: "blur(9px)",
            }}
            animate={{
              y: "0%",
              opacity: 1,
              scale: 1,
              filter: "blur(0px)",
            }}
            transition={{
              duration: 0.82,
              delay: delay + idx * stagger,
              ease: LUXURY_EASE,
            }}
            className="inline-block will-change-transform"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface ChromeSpotlightTitleProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  align?: "center" | "left";
}

export function ChromeSpotlightTitle({
  text,
  className = "",
  delay = 0.14,
  stagger = 0.065,
  align = "center",
}: ChromeSpotlightTitleProps) {
  const words = text.split(" ");
  return (
    <span
      className={`inline-flex flex-wrap ${
        align === "left" ? "justify-start" : "justify-center"
      } gap-x-[0.26em] ${className}`}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{
            y: 22,
            opacity: 0,
            scale: 0.94,
            filter: "blur(12px)",
          }}
          animate={{
            y: 0,
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
          }}
          transition={{
            duration: 0.9,
            delay: delay + idx * stagger,
            ease: LUXURY_EASE,
          }}
          className="chrome-spotlight-text inline-block will-change-transform"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

interface SurrealCaptionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function SurrealCaption({
  children,
  className = "",
  delay = 0.35,
}: SurrealCaptionProps) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.78, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.p>
  );
}

interface SmoothCounterProps {
  target: number;
  active: boolean;
  startFrom?: number;
  durationMs?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  onMilestone?: (progress: number, value: number) => void;
}

export function SmoothCounter({
  target,
  active,
  startFrom = 0,
  durationMs = 1750,
  suffix = "",
  prefix = "",
  className = "",
  onMilestone,
}: SmoothCounterProps) {
  const [value, setValue] = useState(startFrom);

  useEffect(() => {
    if (!active) {
      setValue(startFrom);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      const nextVal = Math.round(startFrom + (target - startFrom) * eased);
      setValue(nextVal);
      onMilestone?.(p, nextVal);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, startFrom, durationMs, onMilestone]);

  return (
    <span className={className}>
      {prefix}
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}
