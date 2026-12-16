"use client";

import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** Card 1 Opener: 4-point liquid-mercury star inside tilted orbital rings */
export function ChromePrismCore({ className = "h-12 w-12", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className} {...props}>
      <ellipse
        cx="32"
        cy="32"
        rx="27"
        ry="10.5"
        transform="rotate(-24 32 32)"
        stroke="url(#liquid-silver-rim)"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="25"
        ry="9"
        transform="rotate(28 32 32)"
        stroke="#7DD3FC"
        strokeWidth="0.9"
        strokeOpacity="0.45"
      />
      <path
        d="M32 6C34 22 42 30 58 32C42 34 34 42 32 58C30 42 22 34 6 32C22 30 30 22 32 6Z"
        fill="url(#liquid-chrome-grad)"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeOpacity="0.85"
      />
      <circle cx="32" cy="32" r="4.5" fill="url(#liquid-cyan-grad)" />
      <circle cx="49" cy="18" r="1.8" fill="#BAE6FD" />
    </svg>
  );
}

/** Card 4 Lines of Code: Machined chrome brackets framing a refractive pulse core */
export function ChromeCodeMatrix({ className = "h-12 w-12", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className} {...props}>
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="url(#liquid-silver-rim)"
        strokeWidth="1"
        strokeDasharray="3 4"
        strokeOpacity="0.55"
      />
      <path
        d="M23 19L11 32L23 45"
        stroke="url(#liquid-chrome-grad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41 19L53 32L41 45"
        stroke="url(#liquid-chrome-grad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35.5 16L28.5 48"
        stroke="url(#liquid-cyan-grad)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="5" fill="#7DD3FC" fillOpacity="0.22" stroke="#E2ECFF" strokeWidth="1" />
    </svg>
  );
}

/** Card 5 #1 Project: Floating liquid-metal isometric monolith with orbital halo */
export function ChromeProjectMonolith({ className = "h-16 w-16", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 72 72" fill="none" aria-hidden="true" className={className} {...props}>
      <ellipse
        cx="36"
        cy="42"
        rx="29"
        ry="10"
        transform="rotate(-14 36 42)"
        stroke="url(#liquid-silver-rim)"
        strokeWidth="1.2"
        strokeOpacity="0.8"
      />
      <polygon
        points="36,8 55,26 48,54 36,63 24,54 17,26"
        fill="url(#liquid-chrome-grad)"
        fillOpacity="0.2"
        stroke="url(#liquid-chrome-grad)"
        strokeWidth="1.4"
      />
      <polygon
        points="36,8 55,26 36,36 17,26"
        fill="url(#liquid-chrome-grad)"
        fillOpacity="0.88"
      />
      <polygon
        points="17,26 36,36 36,63 24,54"
        fill="#64748B"
        fillOpacity="0.55"
        stroke="#FFFFFF"
        strokeWidth="0.6"
        strokeOpacity="0.45"
      />
      <polygon
        points="55,26 36,36 36,63 48,54"
        fill="url(#liquid-cyan-grad)"
        fillOpacity="0.45"
      />
      <path d="M36 8V63" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.75" />
      <circle cx="56" cy="20" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

/** Card 6 Percentile Rank: Sculptural mercury crest & faceted crown */
export function ChromeLaurelSigil({ className = "h-14 w-14", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className} {...props}>
      <circle cx="32" cy="30" r="21" stroke="url(#liquid-silver-rim)" strokeWidth="1.1" strokeOpacity="0.7" />
      <path
        d="M15 24C12 31 14 40 22 46M49 24C52 31 50 40 42 46"
        stroke="url(#liquid-chrome-grad)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M19 36L23 22L32 29L41 22L45 36H19Z"
        fill="url(#liquid-chrome-grad)"
        stroke="#FFFFFF"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M22 42H42" stroke="url(#liquid-cyan-grad)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="32" cy="14" r="2.5" fill="#BAE6FD" />
    </svg>
  );
}

/** Card 7 AI Personality: Liquid-mercury sphere with twin orbiting horizons */
export function ChromePersonaOrb({ className = "h-20 w-20", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className} {...props}>
      <defs>
        <radialGradient id="mercury-sphere-core" cx="35%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#E2ECFF" />
          <stop offset="56%" stopColor="#64748B" />
          <stop offset="82%" stopColor="#38BDF8" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
      </defs>
      <circle cx="40" cy="40" r="20" fill="url(#mercury-sphere-core)" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.7" />
      <ellipse
        cx="40"
        cy="40"
        rx="34"
        ry="11"
        transform="rotate(-22 40 40)"
        stroke="url(#liquid-silver-rim)"
        strokeWidth="1.35"
      />
      <ellipse
        cx="40"
        cy="40"
        rx="32"
        ry="10"
        transform="rotate(24 40 40)"
        stroke="#7DD3FC"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <circle cx="33" cy="31" r="4.2" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="67" cy="29" r="2.2" fill="#BAE6FD" />
    </svg>
  );
}

/** Card 10 Movie Genre: Futuristic liquid-metal aperture lens */
export function ChromeCinemaAperture({ className = "h-12 w-12", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className} {...props}>
      <circle cx="32" cy="32" r="24" stroke="url(#liquid-chrome-grad)" strokeWidth="2.2" />
      <circle cx="32" cy="32" r="17" stroke="#7DD3FC" strokeWidth="1" strokeOpacity="0.55" />
      <path
        d="M32 15L41 32M47 23L28 32M47 41L28 32M32 49L23 32M17 41L36 32M17 23L36 32"
        stroke="url(#liquid-silver-rim)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <polygon
        points="32,25 38,29 38,35 32,39 26,35 26,29"
        fill="url(#liquid-cyan-grad)"
        fillOpacity="0.32"
        stroke="#FFFFFF"
        strokeWidth="1.1"
      />
    </svg>
  );
}

/** Card 11 Top Repeat: Infinite chrome Mobius resonance wave */
export function ChromeWaveLoop({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M8.5 19C5.5 19 3 16.8 3 14C3 11.2 5.5 9 8.5 9C12.2 9 15.8 19 19.5 19C22.5 19 25 16.8 25 14C25 11.2 22.5 9 19.5 9C15.8 9 12.2 19 8.5 19Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Card 13 Relationship Status: Interlocking twin silver orbital rings */
export function ChromeOrbitLink({ className = "h-8 w-8", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} {...props}>
      <circle cx="15.5" cy="20" r="10.5" stroke="url(#liquid-chrome-grad)" strokeWidth="1.8" />
      <circle cx="24.5" cy="20" r="10.5" stroke="url(#liquid-cyan-grad)" strokeWidth="1.8" />
      <path
        d="M20 15.5C21.2 17.5 21.2 22.5 20 24.5C18.8 22.5 18.8 17.5 20 15.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Card 14 Politeness Badge: Faceted chrome diamond-heart */
export function ChromeFacetHeart({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <path
        d="M12 20.5L4.4 12.6C2.5 10.6 2.7 7.3 4.8 5.6C6.7 4 9.6 4.4 12 6.8C14.4 4.4 17.3 4 19.2 5.6C21.3 7.3 21.5 10.6 19.6 12.6L12 20.5Z"
        fill="url(#liquid-chrome-grad)"
        stroke="#BAE6FD"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M12 6.8L9 11.5L12 20.5" stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.65" />
    </svg>
  );
}

/** Landing Dropzone: Floating liquid-metal portal ascending chevron */
export function ChromeUploadVessel({ className = "h-11 w-11", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 56 56" fill="none" aria-hidden="true" className={className} {...props}>
      <ellipse
        cx="28"
        cy="39"
        rx="20"
        ry="6.5"
        stroke="url(#liquid-silver-rim)"
        strokeWidth="1.3"
      />
      <ellipse
        cx="28"
        cy="39"
        rx="12"
        ry="3.6"
        fill="#7DD3FC"
        fillOpacity="0.22"
        stroke="#BAE6FD"
        strokeWidth="0.9"
      />
      <path
        d="M28 11V34"
        stroke="url(#liquid-chrome-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M19 20L28 11L37 20"
        stroke="url(#liquid-cyan-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="43" cy="16" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}
