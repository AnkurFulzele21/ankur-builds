import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";

export const revalidate = 300;

const BASE_ACTIVE_DATE = new Date("2026-12-16T00:00:00Z");
const LEGAL_PAGES_DATE = new Date("2026-11-30T00:00:00Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://ankurfulzele.in").replace(
    /\/$/,
    ""
  );

  let posts: { slug: string; updated_at: string | null; published_at: string | null }[] = [];

  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("newsletter_posts")
      .select("slug, updated_at, published_at")
      .eq("status", "published")
      .eq("publish_to_web", true)
      .not("category", "in", "(__founder_pitch__,__sequence_ledger__)")
      .order("published_at", { ascending: false, nullsFirst: false });

    posts = data ?? [];
  } catch {
    posts = [];
  }

  const latestPostTimestamp = posts.reduce<number>((latest, post) => {
    const raw = post.updated_at || post.published_at;
    if (!raw) return latest;
    const ms = Date.parse(raw);
    return Number.isFinite(ms) && ms > latest ? ms : latest;
  }, BASE_ACTIVE_DATE.getTime());

  const latestPostDate = new Date(latestPostTimestamp);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: latestPostDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/newsletter`,
      lastModified: latestPostDate,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${siteUrl}/challenge`,
      lastModified: BASE_ACTIVE_DATE,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: BASE_ACTIVE_DATE,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/vibe-labs`,
      lastModified: BASE_ACTIVE_DATE,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/ai-wrapped`,
      lastModified: BASE_ACTIVE_DATE,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/vibe-fuel`,
      lastModified: BASE_ACTIVE_DATE,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/daily-grind`,
      lastModified: BASE_ACTIVE_DATE,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: LEGAL_PAGES_DATE,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: LEGAL_PAGES_DATE,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteUrl}/newsletter/${post.slug}`,
    lastModified: new Date(post.updated_at || post.published_at || BASE_ACTIVE_DATE.getTime()),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...postRoutes];
}
