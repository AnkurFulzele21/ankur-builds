"use client";

export function LiquidGlassDefs() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 select-none overflow-hidden"
      width="0"
      height="0"
    >
      <defs>
        <filter id="liquid-glass-refract" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="1.5" result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale="14"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <linearGradient id="liquid-chrome-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#E2ECFF" />
          <stop offset="52%" stopColor="#64748B" />
          <stop offset="76%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>

        <linearGradient id="liquid-cyan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="38%" stopColor="#BAE6FD" />
          <stop offset="72%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#E2ECFF" />
        </linearGradient>

        <linearGradient id="liquid-silver-rim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.85" />
        </linearGradient>
      </defs>
    </svg>
  );
}
