import { Suspense } from "react";
import type { Metadata } from "next";
import { ChallengeWorkspaceView } from "@/components/challenge/ChallengeWorkspaceView";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Project 31 — 31-Day SaaS Challenge",
  description: "Track your 31 daily checkpoints, builder feed, participants, and challenge rules.",
};

export default function Project31WorkspacePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ChallengeWorkspaceView />
    </Suspense>
  );
}
