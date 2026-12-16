import type { Metadata } from "next";
import { ChallengeHubView } from "@/components/challenge/ChallengeHubView";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "SaaS Vibes — Challenge Hub",
  description: "Member portal for the Project 31 31-day SaaS Challenge.",
};

export default function ChallengePortalHubPage() {
  return <ChallengeHubView />;
}
