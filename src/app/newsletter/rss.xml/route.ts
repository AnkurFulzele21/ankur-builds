import { createPublicClient } from "@/lib/supabase/public";

export const revalidate = 300;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://ankurfulzele.in").replace(
    /\/$/,
    ""
  );
  const feedUrl = `${siteUrl}/newsletter/rss.xml`;

  let posts: {
    slug: string;
    title: string;
    subtitle: string | null;
    excerpt: string | null;
    category: string | null;
    published_at: string | null;
    created_at: string | null;
    updated_at: string | null;
  }[] = [];

  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("newsletter_posts")
      .select("slug, title, subtitle, excerpt, category, published_at, created_at, updated_at")
      .eq("status", "published")
      .eq("publish_to_web", true)
      .not("category", "in", "(__founder_pitch__,__sequence_ledger__)")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(30);

    posts = data ?? [];
  } catch {
    posts = [];
  }

  const newestDate =
    posts[0]?.updated_at || posts[0]?.published_at || posts[0]?.created_at || "2026-12-16T00:00:00Z";
  const lastBuildDate = new Date(newestDate).toUTCString();

  const itemsXml = posts
    .map((post) => {
      const link = `${siteUrl}/newsletter/${post.slug}`;
      const desc =
        post.subtitle ||
        post.excerpt ||
        "Ship SaaS on vibes. Real vibe-coded SaaS teardowns and distribution plays.";
      const pubDate = new Date(
        post.published_at || post.created_at || "2026-12-16T00:00:00Z"
      ).toUTCString();

      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(desc)}</description>`,
        post.category ? `      <category>${escapeXml(post.category)}</category>` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>SaaS Vibes — Ankur Fulzele</title>
    <link>${escapeXml(`${siteUrl}/newsletter`)}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>Ship SaaS on vibes. Every Wednesday &amp; Sunday: real vibe-coded SaaS teardowns, tested dev tools, GitHub repos &amp; distribution plays.</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
