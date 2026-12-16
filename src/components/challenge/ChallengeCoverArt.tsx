"use client";

import Link from "next/link";
import { ArrowRight, Check, Lock } from "lucide-react";
import { PROJECT_31_CONFIG } from "@/lib/challenge/config";

export function Project31CoverArt({
  compact = false,
  posterOnly = false,
}: {
  compact?: boolean;
  posterOnly?: boolean;
}) {
  if (PROJECT_31_CONFIG.coverImageUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={PROJECT_31_CONFIG.coverImageUrl}
        alt={PROJECT_31_CONFIG.title}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <div className="relative flex h-full w-full select-none overflow-hidden bg-[#0E0E10] text-white">
      {/* Left panel: 0 DAYS */}
      <div className="relative flex flex-1 flex-col items-center justify-center border-r border-white/15 bg-gradient-to-br from-[#1B1D24] to-[#0E0F13] px-3 py-4">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-xs font-semibold tracking-wider text-white/60 sm:h-12 sm:w-12">
          DAY 0
        </div>
        <span
          className={`font-extrabold tracking-tight text-white/90 ${
            compact ? "text-sm sm:text-base" : "text-xl sm:text-2xl"
          }`}
        >
          0 DAYS
        </span>
        {!compact && (
          <span className="mt-0.5 text-[11px] font-medium text-white/45">
            Idea only
          </span>
        )}
      </div>

      {/* Center arrow badge */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#18181B] shadow-md">
        <ArrowRight className="h-3.5 w-3.5 text-white" />
      </div>

      {/* Right panel: 31 DAYS */}
      <div className="relative flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-[#1C120B] via-[#1A1412] to-[#0D0E12] px-3 py-4">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border border-[#F04E18]/40 bg-[#F04E18]/20 text-xs font-bold tracking-wider text-[#FF7A4D] sm:h-12 sm:w-12">
          LIVE
        </div>
        <span
          className={`font-extrabold tracking-tight text-white ${
            compact ? "text-sm sm:text-base" : "text-xl sm:text-2xl"
          }`}
        >
          31 DAYS
        </span>
        {!compact && (
          <span className="mt-0.5 text-[11px] font-medium text-[#FF9B78]">
            Shipped SaaS
          </span>
        )}
      </div>

      {!posterOnly && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10" />
      )}
    </div>
  );
}

export function CheckpointStatusBox({
  completed,
  locked = false,
  isLate,
  size = "md",
}: {
  completed: boolean;
  locked?: boolean;
  isLate?: boolean;
  size?: "sm" | "md";
}) {
  const dims = size === "sm" ? "h-7 w-7 rounded-md" : "h-9 w-9 rounded-lg";

  if (locked) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center border border-[#EAEAEA] bg-[#F9FAFB] text-[#9CA3AF] ${dims}`}
      >
        <Lock className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </span>
    );
  }

  if (!completed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center border border-[#E5E7EB] bg-white ${dims}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 flex-col items-center justify-center border ${
        isLate
          ? "border-amber-400 bg-amber-50 text-amber-700"
          : "border-[#22C55E] bg-[#F0FDF4] text-[#16A34A]"
      } ${dims}`}
    >
      <Check className={size === "sm" ? "h-3.5 w-3.5 stroke-[2.5]" : "h-4 w-4 stroke-[2.5]"} />
      {isLate && (
        <span className="-mt-0.5 text-[8px] font-bold leading-none tracking-tight text-amber-700">
          Late
        </span>
      )}
    </span>
  );
}

export function ParticipantAvatar({
  name,
  color,
  size = "md",
}: {
  name: string;
  color: string;
  size?: "xs" | "sm" | "md";
}) {
  const initial = (name.trim()[0] || "B").toUpperCase();
  const dims =
    size === "xs"
      ? "h-6 w-6 text-[10px]"
      : size === "sm"
        ? "h-8 w-8 text-[12px]"
        : "h-9 w-9 text-[13px]";

  return (
    <span
      style={{ backgroundColor: color }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white ${dims}`}
    >
      {initial}
    </span>
  );
}

export function ChallengeBackBanner({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6B7280] transition hover:text-[#111111]"
    >
      ← Back
    </Link>
  );
}
