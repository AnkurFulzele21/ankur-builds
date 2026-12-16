import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-free public Supabase client for ISR/static public pages, sitemaps, and RSS feeds.
 * Never imports `cookies()` from `next/headers`, allowing Next.js ISR and Vercel Edge caching.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables."
    );
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
