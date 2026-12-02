import type { Metadata } from "next";
import { ChallengeExperience } from "@/components/ChallengeExperience";

export const metadata: Metadata = {
  alternates: { canonical: "/challenge" },
  title: "Jan 1, 2027 SaaS Challenge — Build & Ship Your First SaaS | Ankur Fulzele",
  description:
    "Claim your free waitlist ticket for the January 1–30, 2027 Build & Ship Your First SaaS Challenge. Thirty days, one community, zero entry fee.",
  openGraph: {
    title: "Jan 1, 2027 — Build & Ship Your First SaaS in 30 Days",
    description:
      "Stop making 'learn AI' your 2027 resolution. Join solo builders starting Jan 1 to build and ship your first real SaaS using vibe coding.",
    type: "website",
  },
};

export default function ChallengePage() {
  return <ChallengeExperience />;
}
