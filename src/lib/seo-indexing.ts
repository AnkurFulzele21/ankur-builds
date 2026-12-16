import { revalidatePath } from "next/cache";

export const INDEXNOW_DEFAULT_KEY = "7c9e4b2a8f1d6053a4e8c1f9b2d7063a";

export interface NotifyPublishResult {
  revalidated: string[];
  indexNow: { attempted: boolean; ok: boolean; status?: number };
  webSub: { attempted: boolean; ok: boolean; status?: number };
}

/**
 * Purges Next.js ISR cache for changed pages/feeds and notifies search engines
 * (IndexNow for Bing/Copilot/ChatGPT Search/Yandex, plus Google's WebSub hub for RSS discovery).
 */
export async function notifySearchEnginesOnPublish({
  slug,
  deleted = false,
}: {
  slug?: string;
  deleted?: boolean;
}): Promise<NotifyPublishResult> {
  const cleanSlug = slug?.trim().replace(/^\/+/, "");
  const revalidated = ["/", "/newsletter", "/sitemap.xml", "/newsletter/rss.xml"];

  if (cleanSlug) {
    revalidated.push(`/newsletter/${cleanSlug}`);
  }

  for (const route of revalidated) {
    try {
      revalidatePath(route);
    } catch {
      // Ignore revalidation errors outside Next request context
    }
  }

  const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://ankurfulzele.in").replace(
    /\/$/,
    ""
  );

  let parsedSite: URL | null = null;
  try {
    parsedSite = new URL(rawSiteUrl);
  } catch {
    parsedSite = null;
  }

  const isPublicHttps =
    Boolean(parsedSite) &&
    parsedSite!.protocol === "https:" &&
    !["localhost", "127.0.0.1", "0.0.0.0"].includes(parsedSite!.hostname);

  const indexNow: { attempted: boolean; ok: boolean; status?: number } = {
    attempted: false,
    ok: false,
  };
  const webSub: { attempted: boolean; ok: boolean; status?: number } = {
    attempted: false,
    ok: false,
  };

  if (!isPublicHttps || !parsedSite) {
    return { revalidated, indexNow, webSub };
  }

  const indexNowKey = process.env.INDEXNOW_KEY?.trim() || INDEXNOW_DEFAULT_KEY;
  const keyLocation = `${rawSiteUrl}/${indexNowKey}.txt`;
  const urlList = [
    ...(cleanSlug ? [`${rawSiteUrl}/newsletter/${cleanSlug}`] : []),
    `${rawSiteUrl}/newsletter`,
    `${rawSiteUrl}/`,
  ];

  const [indexNowRes, webSubRes] = await Promise.allSettled([
    fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: parsedSite.hostname,
        key: indexNowKey,
        keyLocation,
        urlList,
      }),
      signal: AbortSignal.timeout(5000),
    }),
    deleted
      ? Promise.resolve(null)
      : fetch("https://pubsubhubbub.appspot.com/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            "hub.mode": "publish",
            "hub.url": `${rawSiteUrl}/newsletter/rss.xml`,
          }).toString(),
          signal: AbortSignal.timeout(5000),
        }),
  ]);

  if (indexNowRes.status === "fulfilled" && indexNowRes.value) {
    indexNow.attempted = true;
    indexNow.status = indexNowRes.value.status;
    indexNow.ok = indexNowRes.value.ok;
  } else {
    indexNow.attempted = true;
    indexNow.ok = false;
  }

  if (!deleted) {
    webSub.attempted = true;
    if (webSubRes.status === "fulfilled" && webSubRes.value) {
      webSub.status = webSubRes.value.status;
      webSub.ok = webSubRes.value.ok;
    } else {
      webSub.ok = false;
    }
  }

  return { revalidated, indexNow, webSub };
}
