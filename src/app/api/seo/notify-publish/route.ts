import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifySearchEnginesOnPublish } from "@/lib/seo-indexing";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const rawAdminEmails = (process.env.ADMIN_EMAIL || "ankurfulzele867@gmail.com")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const userEmail = user?.email?.toLowerCase() || "";
    if (!user || !rawAdminEmails.includes(userEmail)) {
      return NextResponse.json({ error: "Admin login required" }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      slug?: string;
      deleted?: boolean;
    };

    const result = await notifySearchEnginesOnPublish({
      slug: typeof body.slug === "string" ? body.slug : undefined,
      deleted: Boolean(body.deleted),
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "SEO notification failed" },
      { status: 500 }
    );
  }
}
