/**
 * Centralized Project 31 Challenge Configuration
 * --------------------------------------------
 * Drop your videos, banners, thumbnails, chat URL, and daily lessons here
 * whenever ready — all portal UI views read directly from this file.
 */

import {
  BLUEPRINT_PDF_FILENAME,
  BLUEPRINT_PDF_PATH,
  BLUEPRINT_TITLE,
} from "@/lib/blueprint";

export const ORGANIZER_EMAIL = "ankurfulzele867@gmail.com";

export interface ChallengeDayConfig {
  day: number;
  title: string;
  dateLabel: string;
  unlockHour: number;
  unlockMinute: number;
  scheduledIso: string;
  promptQuestion: string;
  /** Optional MP4 or YouTube embed URL for this day's lesson */
  videoUrl: string | null;
  /** Optional lesson headline shown above the daily notes */
  lessonTitle: string | null;
  /** Optional daily briefing / action items */
  lessonBody: string | null;
  /** Optional external links / GitHub repos / templates for this day */
  resources: Array<{ label: string; url: string }>;
}

export const CHALLENGE_HUB_CONFIG = {
  name: "SaaS Vibes",
  subtitle: "Member • Free",
  logoUrl: "/assets/brand/saas-vibes-logo.png",
  /** Set a custom banner image path (e.g. "/assets/challenge/banner.jpg") to override the default graphic */
  bannerUrl: null as string | null,
  bannerTagline: "Inaction is slow death.",
};

export const PROJECT_31_CONFIG = {
  slug: "project-31",
  title: "Project 31",
  totalDays: 31,
  dateRange: "01 Jan – 31 Jan 2027",
  startIso: "2027-01-01T12:00:00+05:30",
  /** Drop kickoff video URL (MP4 or YouTube watch/embed URL) here */
  heroVideoUrl: "/assets/challenge/project-31-vsl.mp4" as string | null,
  /** Optional poster image for the hero video card */
  heroVideoPosterUrl: "/assets/challenge/project-31-thumbnail.jpg" as string | null,
  /** Drop square/16:9 "0 DAYS / 31 DAYS" cover graphic path here */
  coverImageUrl: "/assets/challenge/project-31-thumbnail.jpg" as string | null,
  /** Optional community chat invite link (disabled when empty) */
  communityChatUrl: "",
  communityChatLabel: "",
  exclusiveOffer: {
    category: "Free Blueprint PDF · 22 Pages",
    title: BLUEPRINT_TITLE,
    priceLabel: "Free Download",
    thumbnailUrl: null as string | null,
    href: BLUEPRINT_PDF_PATH,
    downloadFilename: BLUEPRINT_PDF_FILENAME,
  },
  organizer: {
    name: "Ankur Fulzele",
    avatarUrl: "/assets/brand/site-icon.png",
  },
  aboutParagraphs: [
    "The closest thing to a magic bullet is showing up every single day for 31 days straight. Pick one micro-SaaS problem, commit 2 focused hours daily, and build in public with hundreds of ambitious builders.",
    "Welcome to Project 31 — Jan 2027 Challenge.",
    "All you have to do is ship one measurable step every day from January 1 to January 31: validate the idea, scaffold your repo, wire auth & database, connect payments, launch your landing page, and get your first real users.",
    "Every builder who completes all 31 checkpoints gets a shoutout in the SaaS Vibes newsletter and spotlighted on the SaaS Vibes newsletter page—and I'll personally review every shipped SaaS to feature the best builds on this website and publish their founder stories in SaaS Vibes.",
  ],
  instructions:
    "Focus only on shipping real daily progress — pick 1–2 concrete tasks every day (code, copy, customer outreach, or deployment) and log exactly what you built inside each daily checkpoint before midnight.",
  rewards:
    "Everyone who completes all 31 checkpoints gets a shoutout in the SaaS Vibes newsletter and spotlighted on the SaaS Vibes newsletter page. Plus, Ankur personally reviews every shipped SaaS—the best builds get featured right on this website and have their founder stories published in the SaaS Vibes newsletter.",
};

export const PROJECT_31_LANDING_COPY = {
  badge: "01 JAN – 31 JAN 2027 · FREE 31-DAY SAAS CHALLENGE",
  headline:
    "Stop Letting Your SaaS Idea Die In A Half-Finished Folder. Build, Deploy, And Wire Live Payments In 31 Days—With Hundreds Of Builders Beside You.",
  subheadline:
    "Start from zero on January 1st. Unlock one concrete, time-locked checkpoint every day, commit just 2 focused hours, and ship a real, revenue-ready micro-SaaS by January 31st—100% Free.",
  heroEmailPlaceholder: "Enter your best email address...",
  heroCta: "CLAIM MY FREE SPOT IN PROJECT 31",
  heroMicroCopy: "Instant access to your dashboard & free Vibe Fuel starter stack. No spam.",
  problem: {
    headline: "Why 94% Of Indie Builders Never Ship Their First SaaS",
    paragraphs: [
      "You don’t lack ideas. And you definitely don’t lack ambition.",
      "You’ve watched the tutorials. You’ve bookmarked the boilerplates. You’ve started three different repos at 1:00 AM fueled by pure excitement.",
      "Then reality hits around Day 7.",
      "You get stuck configuring database schemas. You second-guess your landing page copy. Nobody is watching, nobody is checking in, and that quiet voice in your head whispers: \"I’ll just fix this tomorrow.\"",
      "Tomorrow turns into three weeks. The repo collects dust. And another killer SaaS idea dies before a single customer ever sees a checkout button.",
    ],
    callout:
      "You don't need more information. You need daily momentum and a tribe that refuses to let you quit.",
  },
  vehicle: {
    headline: "Welcome To Project 31: Your 31-Day Shipping Engine",
    intro: [
      "The closest thing to a magic bullet in software isn't a secret AI hack—it’s showing up and shipping one measurable piece of your product for 31 days straight.",
      "From January 1 to January 31, 2027, you won't be building alone in a vacuum. You’ll be inside the trenches with hundreds of ambitious builders tackling the exact same milestones on the exact same clock.",
    ],
    subheadline: "How The 31-Day Sprint Works:",
    highlights: [
      {
        title: "31 Time-Locked Daily Checkpoints",
        description:
          "No overwhelm. You don’t get dumped into a 40-hour video library. Day 1 unlocks on January 1 at 12:00 PM in your local timezone, and Days 2–31 unlock daily at 6:30 PM local time.",
      },
      {
        title: "The 2-Hour Daily Execution Rule",
        description:
          "Pick 1–2 concrete tasks every single day—validating the pain point, scaffolding your repo, wiring auth & database, connecting Stripe/Dodo checkout, or writing launch copy—and log your proof before midnight.",
      },
      {
        title: "Free Access To The Vibe Fuel Starter Stack",
        description:
          "Get immediate access to the exact workflows, checklists, and starter resources you need so you spend zero hours configuring boilerplate and maximum hours shipping.",
      },
      {
        title: "The SaaS Vibes Spotlight & Featured Stories",
        description:
          "Everyone who completes all 31 checkpoints gets a shoutout in the SaaS Vibes newsletter and spotlighted on the SaaS Vibes newsletter page. Plus, I personally review every shipped SaaS—the best builds get featured right on this website with their full founder stories published in the SaaS Vibes newsletter.",
      },
    ],
  },
  leader: {
    headline: "Why I’m Running This For Free",
    paragraphs: [
      "Hey, I’m Ankur Fulzele—indie developer, SaaS builder, and creator of the SaaS Vibes newsletter.",
      "I know firsthand how lonely it feels staring at a blank screen trying to turn an idea into a real business from scratch. Every breakthrough I’ve had shipping apps and digital products came down to one rule: compressing massive goals into tiny, non-negotiable daily checkpoints.",
      "I built Project 31 as a build-in-public challenge—not a course or cohort where I lecture you. You build your own SaaS independently, and I'm right there on the exact same clock as your companion and accountability partner so you never feel alone. No fluff. No $2,000 upsell pitch. Just 31 days of pure execution side by side.",
    ],
  },
  faqs: [
    {
      q: "What exactly is Project 31?",
      a: "It is a free, 31-day build-in-public challenge running from January 1 to January 31, 2027. This isn't a cohort or course—you build your own micro-SaaS independently while showing up daily alongside Ankur and hundreds of other builders so you never build alone.",
    },
    {
      q: "Do I need to be a senior full-stack engineer?",
      a: "No. Whether you write code from scratch or build using modern AI-assisted workflows, if you can commit 2 focused hours a day to following the daily checklist, you can finish.",
    },
    {
      q: "When do checkpoints unlock?",
      a: "Everything syncs automatically to your local timezone. Day 1 unlocks Jan 1, 2027 at 12:00 PM, and Days 2 through 31 unlock every evening at 6:30 PM so you can build consistently around your job or classes.",
    },
    {
      q: "What happens if I finish all 31 days?",
      a: "Everyone who finishes all 31 daily checkpoints gets a shoutout inside the SaaS Vibes newsletter and spotlighted on the SaaS Vibes newsletter page. I will also personally check every shipped SaaS—the best SaaS builds will get featured on this website, and their founder stories will be published in the SaaS Vibes newsletter.",
    },
  ],
  finalCta: {
    headline:
      "January 31st Is Coming Either Way. Will You Have A Live SaaS Or Another Excuse?",
    body: "Thirty-one days from January 1st, you can either look back at another month of \"planning to start\"—or you can look at a live URL, a working checkout link, and your first real users.",
    urgency: "Challenge doors lock when Day 1 unlocks. Claim your free spot right now.",
    emailPlaceholder: "Enter your email",
    buttonLabel: "JOIN PROJECT 31 FREE — UNLOCK VIBE FUEL STACK",
  },
};

function buildChallengeDays(): ChallengeDayConfig[] {
  const days: ChallengeDayConfig[] = [];
  for (let day = 1; day <= PROJECT_31_CONFIG.totalDays; day++) {
    const dayStr = String(day).padStart(2, "0");
    const unlockHour = day === 1 ? 12 : 18;
    const unlockMinute = day === 1 ? 0 : 30;
    const timeLabel = day === 1 ? "12:00 PM" : "06:30 PM";
    const timeIso = day === 1 ? "12:00:00" : "18:30:00";

    days.push({
      day,
      title: `Day ${day}`,
      dateLabel: `${dayStr} Jan 2027, ${timeLabel}`,
      unlockHour,
      unlockMinute,
      scheduledIso: `2027-01-${dayStr}T${timeIso}+05:30`,
      promptQuestion: "What did you do Today ?",
      videoUrl: null,
      lessonTitle: null,
      lessonBody: null,
      resources: [],
    });
  }
  return days;
}

export const CHALLENGE_DAYS: ChallengeDayConfig[] = buildChallengeDays();

export const AVATAR_COLORS = [
  "#111111",
  "#2563EB",
  "#EA580C",
  "#16A34A",
  "#7C3AED",
  "#DB2777",
  "#0891B2",
  "#B45309",
];

export function pickAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function sanitizeHttpUrl(raw: unknown): { url: string | null; error?: string } {
  if (raw === null || raw === undefined) return { url: null };
  const trimmed = String(raw).trim();
  if (!trimmed) return { url: null };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { url: null, error: "Links must start with http:// or https://." };
    }
    return { url: parsed.toString() };
  } catch {
    return { url: null, error: "Please enter a valid URL starting with http:// or https://." };
  }
}
