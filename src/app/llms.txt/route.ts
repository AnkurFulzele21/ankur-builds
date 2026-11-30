import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://ankurfulzele.in").replace(
    /\/$/,
    ""
  );

  let postLines = "";
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("newsletter_posts")
      .select("slug, title, excerpt")
      .eq("status", "published")
      .eq("publish_to_web", true)
      .not("category", "in", "(__founder_pitch__,__sequence_ledger__)")
      .order("published_at", { ascending: false })
      .limit(15);

    postLines = (data ?? [])
      .map(
        (p) =>
          `- [${p.title}](${siteUrl}/newsletter/${p.slug}): ${p.excerpt || "SaaS Vibes issue"}`
      )
      .join("\n");
  } catch {
    postLines = "";
  }

  const content = `# Ankur Fulzele — Ship SaaS on vibes.

> Indie SaaS builder, founder of LifeOS (3,000+ Play Store downloads), Learn To Use AI, and author of the SaaS Vibes newsletter.

## Core Pages
- [Home](${siteUrl}/): Interactive 3D studio, projects, and weekly newsletter.
- [SaaS Vibes Newsletter](${siteUrl}/newsletter): Every Wednesday (SaaS Story teardowns) & Sunday (Weekend Brief for AI & micro-SaaS builders).
- [Vibe Labs](${siteUrl}/vibe-labs): Shipped apps including LifeOS, Learn To Use AI, Habits App, and 75 Hard App.
- [Vibe Fuel](${siteUrl}/vibe-fuel): How to build and ship a SaaS using vibe coding — full stack, GitHub repos, boilerplates, and free resources.
- [About](${siteUrl}/about): Story, philosophy, and builder background.
- [Daily Grind](${siteUrl}/daily-grind): Hybrid athlete training, HYROX, and endurance routines.

## Recent SaaS Vibes Issues
${postLines || `- [Browse all issues](${siteUrl}/newsletter)`}

## Links
- Website: ${siteUrl}
- X / Twitter: https://x.com/AnkurBuilds
- GitHub: https://github.com/AnkurFulzele21
- YouTube: https://www.youtube.com/@ankurfulzele
- Substack: https://substack.com/@ankurfulzele
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
