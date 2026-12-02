import type { Metadata } from "next";
import { ChallengeExperience } from "@/components/ChallengeExperience";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Jan 1, 2027 — Build & Ship Your First SaaS in 30 Days",
  description:
    "Free 30-day build challenge starting January 1, 2027. Start from zero, ship a real SaaS with a payment link, and compete for the SaaS Vibes spotlight.",
};

export default function ChallengePage() {
  return <ChallengeExperience />;
}
