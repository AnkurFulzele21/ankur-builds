import React from "react";

export function Y2KSparkle({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 0C16.8 11.2 20.8 15.2 32 16C20.8 16.8 16.8 20.8 16 32C15.2 20.8 11.2 16.8 0 16C11.2 15.2 15.2 11.2 16 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function WireframeTorusGrid({ className = "h-36 w-36" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.85">
        <ellipse cx="100" cy="100" rx="88" ry="34" />
        <ellipse cx="100" cy="100" rx="88" ry="34" transform="rotate(30 100 100)" />
        <ellipse cx="100" cy="100" rx="88" ry="34" transform="rotate(60 100 100)" />
        <ellipse cx="100" cy="100" rx="88" ry="34" transform="rotate(90 100 100)" />
        <ellipse cx="100" cy="100" rx="88" ry="34" transform="rotate(120 100 100)" />
        <ellipse cx="100" cy="100" rx="88" ry="34" transform="rotate(150 100 100)" />
        <circle cx="100" cy="100" r="88" strokeOpacity="0.45" />
        <circle cx="100" cy="100" r="32" strokeOpacity="0.4" />
      </g>
    </svg>
  );
}

export function MicroGlobeTrio({ className = "h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 74 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {[12, 37, 62].map((cx) => (
        <g key={cx} stroke="currentColor" strokeWidth="1" strokeOpacity="0.8">
          <circle cx={cx} cy="12" r="9.5" />
          <ellipse cx={cx} cy="12" rx="4.5" ry="9.5" />
          <line x1={cx - 9.5} y1="12" x2={cx + 9.5} y2="12" />
          <line x1={cx - 8} y1="7.5" x2={cx + 8} y2="7.5" />
          <line x1={cx - 8} y1="16.5" x2={cx + 8} y2="16.5" />
        </g>
      ))}
    </svg>
  );
}

export function CyberBarcode({
  code = "2026 // WRAPPED",
  className = "",
}: {
  code?: string;
  className?: string;
}) {
  const widths = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2];
  return (
    <div className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <div className="flex h-5 items-stretch gap-[2px]">
        {widths.map((w, i) => (
          <span
            key={i}
            className="block bg-current"
            style={{ width: `${w * 1.5}px`, opacity: i % 3 === 0 ? 0.95 : 0.72 }}
          />
        ))}
      </div>
      <span className="font-cyber-mono text-[8px] uppercase tracking-[0.2em] opacity-75">
        {code}
      </span>
    </div>
  );
}

export function CrosshairReticle({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 1V5M8 11V15M1 8H5M11 8H15"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}
