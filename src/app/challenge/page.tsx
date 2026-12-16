import type { Metadata } from "next";
import { ChallengeExperience } from "@/components/ChallengeExperience";

export const metadata: Metadata = {
  title: "Project 31 — Free 31-Day Build-in-Public SaaS Challenge (Jan 2027)",
  description:
    "Free 31-day build-in-public SaaS challenge starting January 1, 2027. Unlock daily time-locked checkpoints, commit 2 focused hours a day, and ship a live revenue-ready SaaS.",
  alternates: {
    canonical: "https://ankurfulzele.in/challenge",
  },
  openGraph: {
    title: "Project 31 — Free 31-Day Build-in-Public SaaS Challenge (Jan 2027)",
    description:
      "Start from zero on January 1st. Unlock one concrete daily checkpoint, commit 2 focused hours, and ship a real micro-SaaS by January 31st — 100% Free.",
    url: "https://ankurfulzele.in/challenge",
    siteName: "SaaS Vibes",
    type: "website",
    images: [
      {
        url: "/assets/challenge/project-31-thumbnail.jpg",
        width: 1280,
        height: 720,
        alt: "Project 31 — Free 31-Day SaaS Challenge",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@AnkurBuilds",
    title: "Project 31 — Free 31-Day Build-in-Public SaaS Challenge (Jan 2027)",
    description:
      "Start from zero on Jan 1, unlock 31 daily time-locked checkpoints, and ship a live micro-SaaS by Jan 31 — 100% Free.",
    images: ["/assets/challenge/project-31-thumbnail.jpg"],
  },
};

export default function ChallengePage() {
  return <ChallengeExperience />;
}
