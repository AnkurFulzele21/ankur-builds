import type { Metadata } from "next";
import { Suspense } from "react";
import { AIWrappedExperience } from "@/components/ai-wrapped/AIWrappedExperience";

export const metadata: Metadata = {
  alternates: { canonical: "/ai-wrapped" },
  title: "AI Wrap 2026 — Your Year in Prompts",
  description:
    "Turn your 2026 ChatGPT, Claude, or Gemini history into 15 downloadable Liquid-Glass recap cards. Zero API keys, 100% browser-local.",
  icons: {
    icon: [{ url: "/assets/ai-wrapped/logo-icon.png", type: "image/png", sizes: "512x512" }],
  },
  openGraph: {
    title: "AI Wrap 2026 — Your Year in Prompts",
    description:
      "Turn your 2026 ChatGPT, Claude, or Gemini history into 15 downloadable Liquid-Glass recap cards. Zero API keys, 100% browser-local.",
    url: "/ai-wrapped",
    siteName: "AI Wrap 2026",
    type: "website",
    images: [
      {
        url: "/assets/ai-wrapped/og-banner.png",
        width: 1200,
        height: 630,
        alt: "AI Wrap 2026 — Your Year in Prompts",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Wrap 2026 — Your Year in Prompts",
    description:
      "Turn your ChatGPT, Claude, or Gemini history into 15 downloadable Liquid-Glass recap cards.",
    images: ["/assets/ai-wrapped/og-banner.png"],
  },
};

export default function AIWrappedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#05060A] font-cyber-mono text-xs uppercase tracking-[0.22em] text-[#38BDF8]">
          INITIALIZING ORBITAL TELEMETRY...
        </div>
      }
    >
      <AIWrappedExperience />
    </Suspense>
  );
}
