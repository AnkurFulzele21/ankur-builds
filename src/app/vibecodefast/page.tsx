import type { Metadata } from "next";
import { VibeCodeFastExperience } from "@/components/VibeCodeFastExperience";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "VibeCodeFast — Learn to Code, Prompt AI & Ship Your SaaS",
  description:
    "Learn coding fundamentals, AI prompting workflows, database, payments, and launch playbooks to ship your first SaaS in days.",
};

export default function VibeCodeFastPage() {
  return <VibeCodeFastExperience />;
}
