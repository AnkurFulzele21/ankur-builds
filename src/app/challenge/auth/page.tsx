import { Suspense } from "react";
import type { Metadata } from "next";
import { ChallengeAuthView } from "@/components/challenge/ChallengeAuthView";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Sign In — Project 31 SaaS Challenge",
  description: "Sign up or log in to enter the Project 31 31-day SaaS Challenge portal.",
};

export default function ChallengeAuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA]" />}>
      <ChallengeAuthView />
    </Suspense>
  );
}
