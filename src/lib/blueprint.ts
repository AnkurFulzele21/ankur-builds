export const BLUEPRINT_PDF_PATH = "/downloads/saas-vibes-micro-saas-blueprint.pdf";
export const BLUEPRINT_PDF_FILENAME = "SaaS-Vibes-Micro-SaaS-Blueprint.pdf";
export const BLUEPRINT_TITLE =
  "How to Build a Successful Micro SaaS and Ship It in Weeks";
export const BLUEPRINT_SUBTITLE =
  "22-page free field guide · 25 copy-paste prompts · Supabase & Stripe MCP configs · 14-day sprint map & free builder vault.";

export function renderBlueprintEmailCardHtml(downloadUrl: string): string {
  const safeUrl = downloadUrl.replace(/"/g, "&quot;");
  return `
    <div style="margin:24px 0;padding:22px;border-radius:14px;background:#0E1B2A;color:#F8FAFC;border:1px solid #1E293B;">
      <div style="display:inline-block;background:#F04E18;color:#FFFFFF;font-size:10.5px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:4px 10px;border-radius:999px;">
        SAAS VIBES · FREE FIELD GUIDE (22-PAGE PDF)
      </div>
      <h2 style="margin:14px 0 8px;font-size:20px;line-height:1.3;font-weight:800;color:#FFFFFF;">
        ${BLUEPRINT_TITLE}
      </h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#CBD5E1;">
        ${BLUEPRINT_SUBTITLE}
      </p>
      <a href="${safeUrl}" style="display:inline-block;background:#F04E18;color:#FFFFFF;font-size:14px;font-weight:700;padding:12px 22px;border-radius:10px;text-decoration:none;">
        Download Your Free Blueprint (PDF) →
      </a>
      <p style="margin:12px 0 0;font-size:12px;color:#94A3B8;">
        Also attached directly to this email as a PDF so you can save it offline.
      </p>
    </div>
  `;
}

export function renderBlueprintEmailText(downloadUrl: string): string {
  return [
    `---`,
    `FREE FIELD GUIDE (22-PAGE PDF): ${BLUEPRINT_TITLE}`,
    BLUEPRINT_SUBTITLE,
    `Download PDF: ${downloadUrl}`,
    `(Also attached directly to this email as a PDF.)`,
    `---`,
  ].join("\n");
}
