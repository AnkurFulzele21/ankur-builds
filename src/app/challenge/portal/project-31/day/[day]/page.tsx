import type { Metadata } from "next";
import { CheckpointDetailView } from "@/components/challenge/CheckpointDetailView";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Daily Checkpoint — Project 31",
  description: "Submit and review your daily Project 31 build checkpoint.",
};

export default async function Project31DayPage({
  params,
}: {
  params: Promise<{ day: string }>;
}) {
  const { day } = await params;
  const parsed = Number.parseInt(day, 10);
  const dayNumber = Number.isFinite(parsed) && parsed >= 1 && parsed <= 31 ? parsed : 1;

  return <CheckpointDetailView dayNumber={dayNumber} />;
}
