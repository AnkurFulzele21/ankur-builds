import type { Metadata } from "next";
import { VibeFuelExperience } from "@/components/VibeFuelExperience";

export const metadata: Metadata = {
  alternates: { canonical: "/vibe-fuel" },
  title: "Vibe Fuel — Build & Ship SaaS With Vibe Coding | Ankur Fulzele",
  description:
    "How to build and ship a SaaS using vibe coding: Ankur Fulzele's full tech stack, GitHub repos, boilerplates, and free builder resources.",
};

export default function VibeFuelPage() {
  return <VibeFuelExperience />;
}
