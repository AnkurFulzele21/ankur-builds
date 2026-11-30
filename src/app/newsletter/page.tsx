import { createClient } from "@/lib/supabase/server";
import { NewsletterLandingClient } from "@/components/NewsletterLandingClient";
import type { NewsletterPostRow } from "@/lib/beehiiv-db";

export const dynamic = "force-dynamic";

export default async function NewsletterPage() {
  const supabase = await createClient();
  const [postsRes, subRes] = await Promise.all([
    supabase
      .from("newsletter_posts")
      .select("*")
      .eq("status", "published")
      .eq("publish_to_web", true)
      .not("category", "in", "(__founder_pitch__,__sequence_ledger__)")
      .order("published_at", { ascending: false, nullsFirst: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("subscribers")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
  ]);

  return (
    <NewsletterLandingClient
      initialPosts={(postsRes.data as NewsletterPostRow[]) ?? []}
      initialSubCount={subRes.count ?? 0}
    />
  );
}
