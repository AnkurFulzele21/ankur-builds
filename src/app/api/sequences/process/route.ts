import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import {
  buildSequenceStepPayload,
  getStepTrackingTag,
  hasReceivedStep,
  parseCampaignsRow,
  subscriberMatchesCampaign,
  type SequenceStep,
} from "@/lib/email-sequences";
import type { SubscriberRow } from "@/lib/beehiiv-db";

/**
 * Vercel Cron invokes GET with `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(request: Request) {
  return POST(request);
}

/**
 * Processes due emails across ALL enabled campaigns (or a specific campaignId)
 * OR sends a test email for a single step.
 */
export async function POST(request: Request) {
  try {
    const authSupabase = await createClient();
    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = request.headers.get("authorization");
    const isCron = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

    if (!isCron) {
      const {
        data: { user },
      } = await authSupabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: "Admin login required" }, { status: 401 });
      }
    }

    // Prefer service role key for background cron updates so RLS never silently blocks tag persistence
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (isCron && (!supabaseUrl || !serviceKey)) {
      return NextResponse.json(
        {
          error:
            "Missing SUPABASE_SERVICE_ROLE_KEY for Cron execution. Add it in Vercel Environment Variables so sequence progress persists.",
        },
        { status: 500 }
      );
    }
    const supabase =
      supabaseUrl && serviceKey
        ? createSupabaseAdmin(supabaseUrl, serviceKey, { auth: { persistSession: false } })
        : authSupabase;

    const body = await request.json().catch(() => ({}));
    const resendKey = process.env.RESEND_API_KEY?.trim();
    const isLiveResend = Boolean(resendKey && !resendKey.includes("placeholder"));
    if (!isLiveResend) {
      return NextResponse.json(
        { error: "Add a live RESEND_API_KEY in .env.local first." },
        { status: 400 }
      );
    }

    const { data: siteRow } = await supabase
      .from("site_settings")
      .select("sender_email")
      .eq("id", "default")
      .maybeSingle();

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ankurfulzele.in";
    const fromEmail = process.env.EMAIL_FROM?.trim() || "SaaS Vibes <hello@ankurfulzele.in>";
    const replyTo = siteRow?.sender_email || "hello@ankurfulzele.in";

    // Mode A: Test send a single sequence step
    if (body.testEmail && body.step) {
      const to = String(body.testEmail).trim();
      const step = body.step as SequenceStep;
      const payload = buildSequenceStepPayload({
        step,
        campaignName: body.campaignName ? String(body.campaignName) : undefined,
        subscriberName: "Ankur",
        subscriberEmail: to,
        siteUrl,
      });
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          reply_to: replyTo,
          subject: `[Test Day ${step.day}] ${payload.subject}`,
          html: payload.html,
          text: payload.text,
          headers: {
            "List-Unsubscribe": `<${payload.unsubUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }),
      });
      if (!res.ok) {
        return NextResponse.json({ error: await res.text() }, { status: 500 });
      }
      return NextResponse.json({ sent: 1, mode: "test" });
    }

    // Mode B: Process all due sequence steps across enabled campaigns
    const [{ data: seqRow }, { data: subsData }, { data: ledgerRows }] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", "email_sequence").maybeSingle(),
      supabase.from("subscribers").select("*").eq("status", "active"),
      supabase
        .from("newsletter_posts")
        .select("id, slug, template_blocks")
        .eq("category", "__sequence_ledger__"),
    ]);

    // Build fallback persistent ledger map (survives even if `subscribers` RLS blocks anon UPDATE)
    const ledgerBySlug = new Map<string, { id: string; tags: string[] }>();
    for (const row of (ledgerRows || []) as Array<{
      id: string;
      slug: string;
      template_blocks?: unknown;
    }>) {
      const blocks = Array.isArray(row.template_blocks) ? row.template_blocks : [];
      const first = blocks[0] as { tags?: unknown } | undefined;
      const tags = Array.isArray(first?.tags) ? first.tags.map(String) : [];
      ledgerBySlug.set(row.slug, { id: row.id, tags });
    }

    const allCampaigns = parseCampaignsRow(seqRow as Record<string, unknown> | null);
    const targetCampaigns = allCampaigns.filter((c) => {
      if (!c.enabled) return false;
      if (body.campaignId && c.id !== body.campaignId) return false;
      return true;
    });

    if (targetCampaigns.length === 0) {
      return NextResponse.json({ sent: 0, checked: 0, message: "No active campaigns to run." });
    }

    const subscribers = (subsData as SubscriberRow[]) ?? [];
    const now = Date.now();
    let totalSent = 0;

    for (const sub of subscribers) {
      const daysSinceSignup = Math.floor(
        (now - new Date(sub.subscribed_at).getTime()) / (1000 * 60 * 60 * 24)
      );
      const ledgerSlug = `seq-ledger-${sub.id}`;
      const ledgerEntry = ledgerBySlug.get(ledgerSlug);
      const mergedSet = new Set<string>([
        ...(Array.isArray(sub.tags) ? sub.tags : []),
        ...(ledgerEntry?.tags || []),
      ]);
      const currentTags = Array.from(mergedSet);
      let tagsChanged = false;

      for (const campaign of targetCampaigns) {
        if (!subscriberMatchesCampaign(campaign, sub)) continue;

        const minDay = campaign.trigger === "manual" ? 0 : 1;
        const activeSteps = campaign.steps
          .filter((s) => s.enabled && s.day >= minDay)
          .sort((a, b) => a.day - b.day);

        const dueStep = activeSteps.find(
          (step) =>
            daysSinceSignup >= step.day && !hasReceivedStep(currentTags, campaign.id, step.day)
        );
        if (!dueStep) continue;

        const payload = buildSequenceStepPayload({
          step: dueStep,
          campaignName: campaign.name,
          subscriberName: sub.name,
          subscriberEmail: sub.email,
          siteUrl,
        });

        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [sub.email],
            reply_to: replyTo,
            subject: payload.subject,
            html: payload.html,
            text: payload.text,
            headers: {
              "List-Unsubscribe": `<${payload.unsubUrl}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            },
          }),
        });

        if (res.ok) {
          totalSent += 1;
          const tag = getStepTrackingTag(campaign.id, dueStep.day);
          if (!currentTags.includes(tag)) {
            currentTags.push(tag);
          }
          tagsChanged = true;
          await supabase.from("email_dispatches").insert({
            post_id: null,
            subject: `[Seq D${dueStep.day}] ${payload.subject}`,
            recipient_count: 1,
            provider: "resend",
            status: "sent",
          });
        }
      }

      if (tagsChanged) {
        const { data: updatedRows, error: updateErr } = await supabase
          .from("subscribers")
          .update({ tags: currentTags })
          .eq("id", sub.id)
          .select("id");
        if (updateErr || !updatedRows || updatedRows.length === 0) {
          console.error(
            "[sequences/process] Failed to persist subscriber tags:",
            sub.id,
            updateErr?.message || "0 rows updated (RLS)"
          );
        }

        if (ledgerEntry) {
          await supabase
            .from("newsletter_posts")
            .update({
              template_blocks: [{ id: "ledger", type: "ledger", tags: currentTags }],
            })
            .eq("id", ledgerEntry.id);
        } else {
          await supabase.from("newsletter_posts").insert({
            slug: ledgerSlug,
            title: `Sequence Ledger · ${sub.id}`,
            subtitle: null,
            excerpt: null,
            content_markdown: "",
            thumbnail_url: null,
            category: "__sequence_ledger__",
            read_time: "0 min",
            status: "draft",
            featured: false,
            publish_to_web: false,
            send_email: false,
            template_theme: "minimal",
            template_blocks: [{ id: "ledger", type: "ledger", tags: currentTags }],
          });
        }
      }
    }

    return NextResponse.json({
      sent: totalSent,
      checked: subscribers.length,
      campaignsProcessed: targetCampaigns.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sequence processing failed" },
      { status: 500 }
    );
  }
}
