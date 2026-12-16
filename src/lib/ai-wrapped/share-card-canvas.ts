import type { AIWrappedData } from "@/lib/ai-wrapped/parser";

export type ShareCardVariant = "year" | "self" | "receipt";

const CARD_SLUGS: Record<number, string> = {
  1: "01-opener",
  2: "02-words-typed",
  3: "03-time-spent",
  4: "04-lines-of-code",
  5: "05-top-project",
  6: "06-percentile-rank",
  7: "07-personality-type",
  8: "08-catchphrases-ranked",
  9: "09-legendary-thread",
  10: "10-movie-genre",
  11: "11-most-repeated-request",
  12: "12-vibe-breakdown",
  13: "13-relationship-status",
  14: "14-scene-from-your-year",
  15: "15-overview",
};

interface ResolvedFonts {
  display: string;
  serif: string;
  ui: string;
  mono: string;
}

function normalizeFontList(raw: string, fallback: string): string {
  const cleaned = raw.trim();
  return cleaned ? `${cleaned}, ${fallback}` : fallback;
}

function resolveLoadedFonts(): ResolvedFonts {
  if (typeof window === "undefined") {
    return {
      display: "'Syne', system-ui, sans-serif",
      serif: "'Instrument Serif', Georgia, serif",
      ui: "'Plus Jakarta Sans', system-ui, sans-serif",
      mono: "'Space Mono', monospace",
    };
  }
  const host =
    document.querySelector<HTMLElement>(".ai-wrapped-theme") || document.body;
  const styles = window.getComputedStyle(host);
  return {
    display: normalizeFontList(
      styles.getPropertyValue("--font-syne"),
      "'Syne', system-ui, sans-serif"
    ),
    serif: normalizeFontList(
      styles.getPropertyValue("--font-instrument"),
      "'Instrument Serif', Georgia, serif"
    ),
    ui: normalizeFontList(
      styles.getPropertyValue("--font-jakarta"),
      "'Plus Jakarta Sans', system-ui, sans-serif"
    ),
    mono: normalizeFontList(
      styles.getPropertyValue("--font-space-mono"),
      "'Space Mono', ui-monospace, monospace"
    ),
  };
}

function buildFont(
  size: number,
  weight: number | string,
  family: string,
  italic = false
): string {
  return `${italic ? "italic " : ""}${weight} ${Math.round(size)}px ${family}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function truncateWithEllipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  const clean = text.trim();
  if (!clean || ctx.measureText(clean).width <= maxWidth) return clean;
  let end = clean.length;
  while (end > 1 && ctx.measureText(`${clean.slice(0, end).trimEnd()}…`).width > maxWidth) {
    end -= 1;
  }
  return `${clean.slice(0, end).trimEnd()}…`;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number
): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];

  const words = normalized.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    // Handle a single token wider than maxWidth cleanly without breaking normal words
    if (ctx.measureText(word).width > maxWidth) {
      if (current) {
        lines.push(current);
        current = "";
      }
      let chunk = "";
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
      continue;
    }

    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  if (maxLines && lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = truncateWithEllipsis(ctx, kept[maxLines - 1], maxWidth);
    return kept;
  }

  return lines;
}

function fitSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number | string,
  family: string,
  italic = false
): { font: string; fontSize: number; text: string; width: number } {
  const clean = text.replace(/\s+/g, " ").trim();
  let size = startSize;
  while (size > minSize) {
    const font = buildFont(size, weight, family, italic);
    ctx.font = font;
    const width = ctx.measureText(clean).width;
    if (width <= maxWidth) {
      return { font, fontSize: size, text: clean, width };
    }
    size -= 2;
  }
  const minFont = buildFont(minSize, weight, family, italic);
  ctx.font = minFont;
  const truncated = truncateWithEllipsis(ctx, clean, maxWidth);
  return {
    font: minFont,
    fontSize: minSize,
    text: truncated,
    width: ctx.measureText(truncated).width,
  };
}

function fitMultiline(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  startSize: number,
  minSize: number,
  weight: number | string,
  family: string,
  italic = false
): { font: string; fontSize: number; lines: string[] } {
  const clean = text.replace(/\s+/g, " ").trim();
  let size = startSize;
  while (size > minSize) {
    const font = buildFont(size, weight, family, italic);
    ctx.font = font;
    const lines = wrapTextLines(ctx, clean, maxWidth);
    if (lines.length <= maxLines) {
      return { font, fontSize: size, lines };
    }
    size -= 2;
  }
  const minFont = buildFont(minSize, weight, family, italic);
  ctx.font = minFont;
  return {
    font: minFont,
    fontSize: minSize,
    lines: wrapTextLines(ctx, clean, maxWidth, maxLines),
  };
}

function drawChromeGradientText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  align: CanvasTextAlign = "center"
) {
  ctx.save();
  ctx.textAlign = align;
  const grad = ctx.createLinearGradient(0, y - fontSize * 0.85, 0, y + fontSize * 0.25);
  grad.addColorStop(0, "#FFFFFF");
  grad.addColorStop(0.45, "#DCE8FA");
  grad.addColorStop(0.55, "#7E93B4");
  grad.addColorStop(1, "#F4F8FF");
  ctx.fillStyle = grad;
  ctx.shadowColor = "rgba(186, 230, 253, 0.28)";
  ctx.shadowBlur = 24;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawPrismGradientText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  align: CanvasTextAlign = "center"
) {
  ctx.save();
  ctx.textAlign = align;
  const grad = ctx.createLinearGradient(0, y - fontSize * 0.85, 0, y + fontSize * 0.2);
  grad.addColorStop(0, "#FFFFFF");
  grad.addColorStop(0.5, "#BAE6FD");
  grad.addColorStop(1, "#38BDF8");
  ctx.fillStyle = grad;
  ctx.shadowColor = "rgba(125, 211, 252, 0.36)";
  ctx.shadowBlur = 32;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawGlassPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 44,
  tint: "default" | "cyan" = "default"
) {
  ctx.save();
  const fillGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  if (tint === "cyan") {
    fillGrad.addColorStop(0, "rgba(125, 211, 252, 0.14)");
    fillGrad.addColorStop(1, "rgba(12, 20, 38, 0.72)");
  } else {
    fillGrad.addColorStop(0, "rgba(226, 236, 255, 0.11)");
    fillGrad.addColorStop(0.45, "rgba(11, 16, 30, 0.84)");
    fillGrad.addColorStop(1, "rgba(125, 211, 252, 0.11)");
  }
  ctx.fillStyle = fillGrad;
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const borderGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  borderGrad.addColorStop(0, "rgba(255, 255, 255, 0.42)");
  borderGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.12)");
  borderGrad.addColorStop(1, "rgba(125, 211, 252, 0.35)");
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.stroke();

  // Top inner specular highlight line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + radius, y + 2);
  ctx.lineTo(x + w - radius, y + 2);
  ctx.stroke();
  ctx.restore();
}

function drawAutoPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  anchorX: number,
  centerY: number,
  opts: {
    fontSize?: number;
    weight?: number | string;
    family: string;
    textColor?: string;
    bg?: string;
    borderColor?: string;
    padX?: number;
    height?: number;
    align?: "left" | "center" | "right";
    maxWidth?: number;
  }
): { width: number; height: number } {
  const fontSize = opts.fontSize ?? 22;
  const weight = opts.weight ?? 600;
  const padX = opts.padX ?? 22;
  const height = opts.height ?? 48;
  const align = opts.align ?? "center";

  ctx.save();
  ctx.font = buildFont(fontSize, weight, opts.family);
  const maxTextW = (opts.maxWidth ?? 860) - padX * 2;
  const label = truncateWithEllipsis(ctx, text, maxTextW);
  const textW = ctx.measureText(label).width;
  const pillW = Math.min(opts.maxWidth ?? 900, textW + padX * 2);

  let left = anchorX - pillW / 2;
  if (align === "left") left = anchorX;
  else if (align === "right") left = anchorX - pillW;

  const top = centerY - height / 2;

  ctx.fillStyle = opts.bg ?? "rgba(255, 255, 255, 0.08)";
  ctx.strokeStyle = opts.borderColor ?? "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 1.75;
  drawRoundedRect(ctx, left, top, pillW, height, height / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = opts.textColor ?? "#E2ECFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, left + pillW / 2, centerY + 1);
  ctx.restore();

  return { width: pillW, height };
}

function drawWrappedPillRow(
  ctx: CanvasRenderingContext2D,
  items: string[],
  x: number,
  startY: number,
  maxWidth: number,
  opts: {
    align?: "left" | "center";
    family: string;
    fontSize?: number;
    textColor?: string;
    bg?: string;
    borderColor?: string;
    pillHeight?: number;
    padX?: number;
    gapX?: number;
    gapY?: number;
    maxRows?: number;
  }
) {
  const fontSize = opts.fontSize ?? 22;
  const pillH = opts.pillHeight ?? 48;
  const padX = opts.padX ?? 22;
  const gapX = opts.gapX ?? 14;
  const gapY = opts.gapY ?? 14;
  const align = opts.align ?? "center";
  const maxRows = opts.maxRows ?? 2;

  ctx.save();
  ctx.font = buildFont(fontSize, 600, opts.family);

  interface PillItem {
    label: string;
    width: number;
  }

  const measured: PillItem[] = items.map((raw) => {
    const label = truncateWithEllipsis(ctx, raw, maxWidth - padX * 2);
    return { label, width: ctx.measureText(label).width + padX * 2 };
  });

  const rows: PillItem[][] = [];
  let row: PillItem[] = [];
  let rowW = 0;

  for (const item of measured) {
    const needed = row.length === 0 ? item.width : rowW + gapX + item.width;
    if (needed > maxWidth && row.length > 0) {
      rows.push(row);
      if (rows.length >= maxRows) {
        row = [];
        break;
      }
      row = [item];
      rowW = item.width;
    } else {
      row.push(item);
      rowW = needed;
    }
  }
  if (row.length > 0 && rows.length < maxRows) {
    rows.push(row);
  }

  rows.forEach((r, rIdx) => {
    const totalRowW =
      r.reduce((acc, it) => acc + it.width, 0) + Math.max(0, r.length - 1) * gapX;
    let curX = align === "center" ? x + (maxWidth - totalRowW) / 2 : x;
    const centerY = startY + rIdx * (pillH + gapY) + pillH / 2;

    r.forEach((it) => {
      drawAutoPill(ctx, it.label, curX, centerY, {
        fontSize,
        family: opts.family,
        textColor: opts.textColor,
        bg: opts.bg,
        borderColor: opts.borderColor,
        padX,
        height: pillH,
        align: "left",
        maxWidth,
      });
      curX += it.width + gapX;
    });
  });

  ctx.restore();
}

function drawBackdropAndChrome(
  ctx: CanvasRenderingContext2D,
  data: AIWrappedData,
  cardNumber: number,
  width: number,
  height: number,
  fonts: ResolvedFonts
) {
  // Deep Obsidian Canvas (#040508)
  ctx.fillStyle = "#040508";
  ctx.fillRect(0, 0, width, height);

  // Subtle starfield
  for (let i = 0; i < 140; i += 1) {
    const sx = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1 * width;
    const sy = (((Math.sin(i * 78.233) * 19341.123) % 1) + 1) % 1 * height;
    const sr = 0.8 + (i % 3) * 0.7;
    ctx.fillStyle = `rgba(226, 236, 255, ${0.18 + (i % 5) * 0.09})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Atmospheric radial breathing glows
  const g1 = ctx.createRadialGradient(
    width * 0.2,
    height * 0.2,
    10,
    width * 0.2,
    height * 0.2,
    620
  );
  g1.addColorStop(0, "rgba(125, 211, 252, 0.22)");
  g1.addColorStop(1, "rgba(4, 5, 8, 0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(
    width * 0.82,
    height * 0.8,
    10,
    width * 0.82,
    height * 0.8,
    660
  );
  g2.addColorStop(0, "rgba(226, 236, 255, 0.14)");
  g2.addColorStop(1, "rgba(4, 5, 8, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);

  // Top Vignette matching WrappedStoryPlayer
  const topVig = ctx.createLinearGradient(0, 0, 0, 260);
  topVig.addColorStop(0, "rgba(0, 0, 0, 0.65)");
  topVig.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = topVig;
  ctx.fillRect(0, 0, width, 260);

  // Bottom Vignette
  const botVig = ctx.createLinearGradient(0, height - 240, 0, height);
  botVig.addColorStop(0, "rgba(0, 0, 0, 0)");
  botVig.addColorStop(1, "rgba(0, 0, 0, 0.82)");
  ctx.fillStyle = botVig;
  ctx.fillRect(0, height - 240, width, 240);

  // Top 15-Segment Story Progress Bar
  const barX = 72;
  const barW = width - 144;
  const gap = 8;
  const segW = (barW - gap * 14) / 15;
  for (let i = 1; i <= 15; i += 1) {
    const sx = barX + (i - 1) * (segW + gap);
    ctx.fillStyle =
      i === cardNumber
        ? "#7DD3FC"
        : i < cardNumber
          ? "#E2ECFF"
          : "rgba(255, 255, 255, 0.16)";
    drawRoundedRect(ctx, sx, 68, segW, 7, 3.5);
    ctx.fill();
  }

  // Top Centered Subtitle matching Story Player header
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(244, 247, 255, 0.82)";
  ctx.font = buildFont(24, 600, fonts.ui);
  ctx.fillText(`Card ${cardNumber} of 15 · ${data.platform}`, width / 2, 126);

  // Clean Footer Signature (safe zone at y = 1820..1865)
  ctx.fillStyle = "rgba(226, 236, 255, 0.78)";
  ctx.font = buildFont(23, 600, fonts.ui);
  ctx.fillText(`AI Wrap ${data.year} · ${data.userName}`, width / 2, 1826);
  ctx.fillStyle = "rgba(125, 211, 252, 0.66)";
  ctx.font = buildFont(19, 500, fonts.ui);
  ctx.fillText(`100% browser-local · ${data.platform}`, width / 2, 1862);
  ctx.restore();
}

function drawChromePrismDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const grad = ctx.createLinearGradient(-size, -size, size, size);
  grad.addColorStop(0, "#FFFFFF");
  grad.addColorStop(0.45, "#BAE6FD");
  grad.addColorStop(1, "#38BDF8");

  ctx.fillStyle = grad;
  ctx.shadowColor = "rgba(125, 211, 252, 0.45)";
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.72, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.72, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-size * 0.72, 0);
  ctx.lineTo(size * 0.72, 0);
  ctx.moveTo(0, -size);
  ctx.lineTo(0, size);
  ctx.stroke();
  ctx.restore();
}

function drawOrbEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  glyph: string,
  fonts: ResolvedFonts
) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 1.6);
  glow.addColorStop(0, "rgba(125, 211, 252, 0.35)");
  glow.addColorStop(1, "rgba(125, 211, 252, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.6, 0, Math.PI * 2);
  ctx.fill();

  const orbGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  orbGrad.addColorStop(0, "rgba(226, 236, 255, 0.24)");
  orbGrad.addColorStop(0.5, "rgba(15, 23, 42, 0.85)");
  orbGrad.addColorStop(1, "rgba(56, 189, 248, 0.25)");
  ctx.fillStyle = orbGrad;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#BAE6FD";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = buildFont(radius * 0.78, 700, fonts.display);
  ctx.fillText(glyph, cx, cy + 2);
  ctx.restore();
}

export async function renderCardDataUrl(
  data: AIWrappedData,
  cardNumber: number,
  finaleVariant: ShareCardVariant = "year"
): Promise<string> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue safely if fonts API rejects
    }
  }

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  const fonts = resolveLoadedFonts();
  drawBackdropAndChrome(ctx, data, cardNumber, width, height, fonts);

  const cx = width / 2;

  if (cardNumber === 1) {
    // Card 1: Opener
    drawChromePrismDiamond(ctx, cx, 690, 62);

    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = buildFont(78, 400, fonts.serif, true);
    ctx.fillText("You spent a lot of time", cx, 865);

    const subFit = fitSingleLine(
      ctx,
      "thinking out loud this year.",
      width - 140,
      62,
      44,
      800,
      fonts.display
    );
    ctx.font = subFit.font;
    drawChromeGradientText(ctx, subFit.text, cx, 955, subFit.fontSize, "center");

    const footFit = fitMultiline(
      ctx,
      `Let's look at what you built with ${data.platform}, ${data.userName}.`,
      width - 180,
      2,
      30,
      24,
      500,
      fonts.ui
    );
    ctx.font = footFit.font;
    ctx.fillStyle = "rgba(244, 247, 255, 0.72)";
    footFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, 1065 + i * 44);
    });
    ctx.restore();
  } else if (cardNumber === 2) {
    // Card 2: Total Words Typed
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#BAE6FD";
    ctx.font = buildFont(32, 500, fonts.ui);
    ctx.fillText("You typed", cx, 735);

    const numStr = data.totalWords.toLocaleString();
    const numFit = fitSingleLine(ctx, numStr, width - 140, 152, 84, 800, fonts.display);
    ctx.font = numFit.font;
    drawChromeGradientText(ctx, numFit.text, cx, 905, numFit.fontSize, "center");

    const capFit = fitMultiline(
      ctx,
      `words into ${data.platform} this year.`,
      width - 180,
      2,
      64,
      44,
      400,
      fonts.serif,
      true
    );
    ctx.font = capFit.font;
    ctx.fillStyle = "#FFFFFF";
    capFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, 1020 + i * (capFit.fontSize * 1.25));
    });
    ctx.restore();
  } else if (cardNumber === 3) {
    // Card 3: Total Hours Spent
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#BAE6FD";
    ctx.font = buildFont(32, 500, fonts.ui);
    ctx.fillText("You spent", cx, 720);

    const hrFit = fitSingleLine(
      ctx,
      `${data.totalHours}`,
      width - 160,
      200,
      110,
      800,
      fonts.display
    );
    ctx.font = hrFit.font;
    drawPrismGradientText(ctx, hrFit.text, cx, 935, hrFit.fontSize, "center");

    ctx.fillStyle = "#FFFFFF";
    ctx.font = buildFont(66, 400, fonts.serif, true);
    ctx.fillText("hours talking to AI.", cx, 1055);
    ctx.restore();
  } else if (cardNumber === 4) {
    // Card 4: Lines of Code Shipped
    drawGlassPanel(ctx, cx - 72, 600, 144, 144, 34, "cyan");
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#BAE6FD";
    ctx.font = buildFont(54, 700, fonts.mono);
    ctx.fillText("</>", cx, 672);

    ctx.textBaseline = "alphabetic";
    const locFit = fitSingleLine(
      ctx,
      data.linesOfCode.toLocaleString(),
      width - 140,
      150,
      82,
      800,
      fonts.display
    );
    ctx.font = locFit.font;
    drawChromeGradientText(ctx, locFit.text, cx, 905, locFit.fontSize, "center");

    const subFit = fitMultiline(
      ctx,
      "lines of code shipped together.",
      width - 190,
      2,
      62,
      44,
      400,
      fonts.serif,
      true
    );
    ctx.font = subFit.font;
    ctx.fillStyle = "#FFFFFF";
    subFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, 1020 + i * (subFit.fontSize * 1.25));
    });
    ctx.restore();
  } else if (cardNumber === 5) {
    // Card 5: #1 Project + Also Shipped
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#7DD3FC";
    ctx.font = buildFont(30, 500, fonts.ui);
    ctx.fillText("Your #1 project of 2026", cx, 495);
    ctx.restore();

    drawGlassPanel(ctx, 92, 545, width - 184, 595, 48);

    drawOrbEmblem(ctx, cx, 665, 58, "#1", fonts);

    const projFit = fitMultiline(
      ctx,
      data.topProject,
      width - 260,
      2,
      60,
      36,
      800,
      fonts.display
    );
    ctx.save();
    ctx.font = projFit.font;
    const projBlockH = projFit.lines.length * (projFit.fontSize * 1.15);
    const projStartY = 810 - (projBlockH - projFit.fontSize) / 2;
    projFit.lines.forEach((line, i) => {
      drawChromeGradientText(
        ctx,
        line,
        cx,
        projStartY + i * (projFit.fontSize * 1.15),
        projFit.fontSize,
        "center"
      );
    });

    // Divider line
    const divY = 915;
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(160, divY, width - 320, 2);

    const hlText =
      data.yearProjects[0]?.highlight || "Your most-worked-on project of 2026.";
    const hlFit = fitMultiline(ctx, hlText, width - 270, 3, 28, 22, 500, fonts.ui);
    ctx.textAlign = "center";
    ctx.fillStyle = "#CBD5E1";
    ctx.font = hlFit.font;
    hlFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, divY + 58 + i * (hlFit.fontSize * 1.4));
    });

    if (data.yearProjects.length > 1) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.56)";
      ctx.font = buildFont(24, 500, fonts.ui);
      ctx.fillText("Also shipped across your year", cx, 1245);

      const chipLabels = data.yearProjects.slice(1, 4).map((p) => `${p.name} · ${p.era}`);
      drawWrappedPillRow(ctx, chipLabels, 92, 1285, width - 184, {
        align: "center",
        family: fonts.ui,
        fontSize: 22,
        textColor: "#E2ECFF",
        pillHeight: 48,
        padX: 22,
      });
    }
    ctx.restore();
  } else if (cardNumber === 6) {
    // Card 6: Percentile Rank
    drawOrbEmblem(ctx, cx, 675, 92, "TOP", fonts);

    ctx.save();
    ctx.textAlign = "center";
    const pctText = `You're in the ${data.percentileClaim}.`;
    const pctFit = fitMultiline(ctx, pctText, width - 180, 4, 68, 42, 400, fonts.serif, true);
    ctx.font = pctFit.font;
    ctx.fillStyle = "#FFFFFF";
    const startY = 915;
    pctFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, startY + i * (pctFit.fontSize * 1.25));
    });
    ctx.restore();
  } else if (cardNumber === 7) {
    // Card 7: AI Personality Type
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#BAE6FD";
    ctx.font = buildFont(30, 500, fonts.ui);
    ctx.fillText("Your AI personality type", cx, 505);
    ctx.restore();

    drawOrbEmblem(ctx, cx, 675, 102, "✦", fonts);

    const typeFit = fitMultiline(
      ctx,
      data.personalityType,
      width - 150,
      2,
      74,
      44,
      800,
      fonts.display
    );
    ctx.save();
    ctx.font = typeFit.font;
    typeFit.lines.forEach((line, i) => {
      drawChromeGradientText(
        ctx,
        line,
        cx,
        905 + i * (typeFit.fontSize * 1.18),
        typeFit.fontSize,
        "center"
      );
    });

    const afterTitleY = 905 + (typeFit.lines.length - 1) * (typeFit.fontSize * 1.18) + 86;
    const capFit = fitMultiline(
      ctx,
      data.personalityCaption,
      width - 210,
      4,
      32,
      24,
      500,
      fonts.ui
    );
    ctx.textAlign = "center";
    ctx.fillStyle = "#CBD5E1";
    ctx.font = capFit.font;
    capFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, afterTitleY + i * (capFit.fontSize * 1.45));
    });
    ctx.restore();
  } else if (cardNumber === 8) {
    // Card 8: Catchphrases Ranked (Matches 5-Card Stack)
    ctx.save();
    ctx.fillStyle = "#7DD3FC";
    ctx.font = buildFont(28, 600, fonts.ui);
    ctx.fillText("YOUR CATCHPHRASES, RANKED", 84, 248);

    const items = data.topCatchphrases.slice(0, 5);
    const startY = 290;
    const rowH = 266;
    const gap = 22;
    const panelW = width - 168;

    items.forEach((item, idx) => {
      const y = startY + idx * (rowH + gap);
      drawGlassPanel(ctx, 84, y, panelW, rowH, 32);

      // Rank Circle
      ctx.fillStyle = item.accentColor || "#7DD3FC";
      ctx.font = buildFont(40, 800, fonts.display);
      ctx.fillText(`#${item.rank}`, 124, y + 72);

      // Right-aligned Count Pill
      drawAutoPill(ctx, `×${item.count}`, 84 + panelW - 36, y + 60, {
        align: "right",
        family: fonts.ui,
        fontSize: 21,
        weight: 700,
        textColor: "#05060A",
        bg: "#E2ECFF",
        borderColor: "#E2ECFF",
        height: 40,
        padX: 18,
      });

      // Catchphrase Title (fitted between rank & count pill)
      const phraseFit = fitSingleLine(
        ctx,
        `"${item.phrase}"`,
        panelW - 260,
        42,
        28,
        400,
        fonts.serif,
        true
      );
      ctx.fillStyle = "#FFFFFF";
      ctx.font = phraseFit.font;
      ctx.fillText(phraseFit.text, 212, y + 72);

      // First spotted line
      ctx.fillStyle = "#7DD3FC";
      ctx.font = buildFont(21, 600, fonts.ui);
      ctx.fillText(`First spotted ${item.firstSeen}`, 124, y + 132);

      // Wrapped Context Note (max 2 lines)
      const noteFit = fitMultiline(
        ctx,
        item.contextNote,
        panelW - 80,
        2,
        24,
        20,
        500,
        fonts.ui
      );
      ctx.fillStyle = "#CBD5E1";
      ctx.font = noteFit.font;
      noteFit.lines.forEach((line, lIdx) => {
        ctx.fillText(line, 124, y + 178 + lIdx * 34);
      });
    });
    ctx.restore();
  } else if (cardNumber === 9) {
    // Card 9: Most Legendary Thread
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#7DD3FC";
    ctx.font = buildFont(30, 500, fonts.ui);
    ctx.fillText("Your most legendary thread", cx, 520);
    ctx.restore();

    drawGlassPanel(ctx, 88, 575, width - 176, 620, 44);

    drawAutoPill(ctx, data.mostLegendaryThread.dateOrTimeframe, 140, 665, {
      align: "left",
      family: fonts.ui,
      fontSize: 23,
      textColor: "#BAE6FD",
      bg: "rgba(125, 211, 252, 0.14)",
      borderColor: "rgba(186, 230, 253, 0.45)",
      height: 50,
      padX: 24,
      maxWidth: width - 280,
    });

    const threadFit = fitMultiline(
      ctx,
      data.mostLegendaryThread.description,
      width - 280,
      6,
      54,
      36,
      400,
      fonts.serif,
      true
    );
    ctx.save();
    ctx.font = threadFit.font;
    ctx.fillStyle = "#FFFFFF";
    threadFit.lines.forEach((line, i) => {
      ctx.fillText(line, 140, 775 + i * (threadFit.fontSize * 1.32));
    });
    ctx.restore();
  } else if (cardNumber === 10) {
    // Card 10: Movie Genre
    drawGlassPanel(ctx, cx - 76, 560, 152, 152, 36, "cyan");
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#BAE6FD";
    ctx.font = buildFont(58, 700, fonts.display);
    ctx.fillText("◎", cx, 636);

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#BAE6FD";
    ctx.font = buildFont(30, 500, fonts.ui);
    ctx.fillText("If your 2026 prompts were a movie", cx, 800);

    const genreFit = fitMultiline(
      ctx,
      data.yearAsMovieGenre,
      width - 150,
      3,
      72,
      44,
      800,
      fonts.display
    );
    ctx.font = genreFit.font;
    genreFit.lines.forEach((line, i) => {
      drawChromeGradientText(
        ctx,
        line,
        cx,
        920 + i * (genreFit.fontSize * 1.18),
        genreFit.fontSize,
        "center"
      );
    });
    ctx.restore();
  } else if (cardNumber === 11) {
    // Card 11: Most-Repeated Request
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#7DD3FC";
    ctx.font = buildFont(30, 500, fonts.ui);
    ctx.fillText("Your #1 track on repeat", cx, 500);
    ctx.restore();

    drawGlassPanel(ctx, 88, 555, width - 176, 680, 44);

    // Top row: white pill + equalizer bars
    drawAutoPill(ctx, `Played ×${data.mostRepeatedRequest.count}`, 140, 645, {
      align: "left",
      family: fonts.ui,
      fontSize: 22,
      weight: 700,
      textColor: "#05060A",
      bg: "#E2ECFF",
      borderColor: "#E2ECFF",
      height: 48,
      padX: 24,
    });

    const eqHeights = [22, 42, 30, 48, 32];
    eqHeights.forEach((bh, idx) => {
      ctx.fillStyle = "#7DD3FC";
      drawRoundedRect(ctx, width - 220 + idx * 16, 668 - bh, 8, bh, 4);
      ctx.fill();
    });

    const reqFit = fitMultiline(
      ctx,
      `"${data.mostRepeatedRequest.request}"`,
      width - 280,
      3,
      58,
      38,
      400,
      fonts.serif,
      true
    );
    ctx.save();
    ctx.font = reqFit.font;
    ctx.fillStyle = "#FFFFFF";
    reqFit.lines.forEach((line, i) => {
      ctx.fillText(line, 140, 775 + i * (reqFit.fontSize * 1.24));
    });

    const capFit = fitMultiline(
      ctx,
      data.mostRepeatedRequest.caption,
      width - 280,
      2,
      28,
      22,
      500,
      fonts.ui
    );
    ctx.font = capFit.font;
    ctx.fillStyle = "#CBD5E1";
    capFit.lines.forEach((line, i) => {
      ctx.fillText(line, 140, 1020 + i * 38);
    });

    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(140, 1135, width - 280, 2);

    ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
    ctx.font = buildFont(23, 500, fonts.ui);
    ctx.fillText(`First appeared · ${data.mostRepeatedRequest.firstAppeared}`, 140, 1185);
    ctx.restore();
  } else if (cardNumber === 12) {
    // Card 12: Vibe Breakdown
    ctx.save();
    ctx.fillStyle = "#7DD3FC";
    ctx.font = buildFont(28, 500, fonts.ui);
    ctx.fillText("Your working style", 88, 360);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = buildFont(72, 400, fonts.serif, true);
    ctx.fillText("Vibe breakdown", 88, 445);
    ctx.restore();

    drawGlassPanel(ctx, 88, 510, width - 176, 910, 44);

    data.vibeBreakdown.slice(0, 4).forEach((v, idx) => {
      const y = 635 + idx * 205;
      const pctText = `${v.percent}%`;

      ctx.save();
      ctx.textAlign = "right";
      ctx.fillStyle = v.color;
      ctx.font = buildFont(40, 800, fonts.display);
      ctx.fillText(pctText, width - 144, y);
      const pctW = ctx.measureText(pctText).width;

      ctx.textAlign = "left";
      const traitFit = fitSingleLine(
        ctx,
        v.trait,
        width - 320 - pctW,
        36,
        24,
        700,
        fonts.display
      );
      ctx.fillStyle = "#FFFFFF";
      ctx.font = traitFit.font;
      ctx.fillText(traitFit.text, 144, y);

      ctx.fillStyle = "rgba(255, 255, 255, 0.11)";
      drawRoundedRect(ctx, 144, y + 32, width - 288, 26, 13);
      ctx.fill();

      ctx.fillStyle = v.color;
      drawRoundedRect(
        ctx,
        144,
        y + 32,
        Math.max(26, ((width - 288) * Math.min(100, v.percent)) / 100),
        26,
        13
      );
      ctx.fill();
      ctx.restore();
    });
  } else if (cardNumber === 13) {
    // Card 13: Relationship Status (Exact 1:1 with Overlapping Orbs + Bottom Card)
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#7DD3FC";
    ctx.font = buildFont(28, 500, fonts.ui);
    ctx.fillText("Relationship status", cx, 355);

    const msgFit = fitSingleLine(
      ctx,
      data.totalMessages.toLocaleString(),
      width - 140,
      128,
      78,
      800,
      fonts.display
    );
    ctx.font = msgFit.font;
    drawChromeGradientText(ctx, msgFit.text, cx, 495, msgFit.fontSize, "center");

    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.font = buildFont(28, 500, fonts.ui);
    ctx.fillText("messages together", cx, 555);
    ctx.restore();

    // Two Overlapping Circular Liquid Glass Orbs
    const orbR = 138;
    const orbY = 825;
    drawGlassPanel(ctx, cx - orbR * 2 + 28, orbY - orbR, orbR * 2, orbR * 2, orbR);
    drawGlassPanel(ctx, cx - 28, orbY - orbR, orbR * 2, orbR * 2, orbR, "cyan");

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const uFit = fitSingleLine(ctx, data.userName, orbR * 1.5, 34, 20, 700, fonts.display);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = uFit.font;
    ctx.fillText(uFit.text, cx - orbR + 28, orbY);

    const pFit = fitSingleLine(ctx, data.platform, orbR * 1.5, 34, 20, 700, fonts.display);
    ctx.fillStyle = "#BAE6FD";
    ctx.font = pFit.font;
    ctx.fillText(pFit.text, cx + orbR - 28, orbY);
    ctx.restore();

    // Bottom Relationship Caption Glass Card
    drawGlassPanel(ctx, 88, 1085, width - 176, 390, 44);
    drawOrbEmblem(ctx, cx, 1170, 38, "∞", fonts);

    const relFit = fitMultiline(
      ctx,
      data.relationshipCaption,
      width - 270,
      4,
      34,
      24,
      500,
      fonts.ui
    );
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#E2ECFF";
    ctx.font = relFit.font;
    relFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, 1265 + i * (relFit.fontSize * 1.42));
    });
    ctx.restore();
  } else if (cardNumber === 14) {
    // Card 14: Scene From Your Year
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#BAE6FD";
    ctx.font = buildFont(30, 500, fonts.ui);
    ctx.fillText("A scene from your year", cx, 610);

    const sceneFit = fitMultiline(
      ctx,
      data.sceneFromYourYear,
      width - 170,
      5,
      64,
      40,
      400,
      fonts.serif,
      true
    );
    ctx.font = sceneFit.font;
    ctx.fillStyle = "#FFFFFF";
    const lineH = sceneFit.fontSize * 1.3;
    sceneFit.lines.forEach((line, i) => {
      ctx.fillText(line, cx, 750 + i * lineH);
    });

    const pillY = Math.min(1380, 750 + sceneFit.lines.length * lineH + 95);
    drawAutoPill(ctx, `♥  Politeness score: ${data.politeness.score}/100`, cx, pillY, {
      align: "center",
      family: fonts.ui,
      fontSize: 25,
      textColor: "#E2ECFF",
      bg: "rgba(255, 255, 255, 0.08)",
      borderColor: "rgba(186, 230, 253, 0.35)",
      height: 58,
      padX: 30,
    });
    ctx.restore();
  } else {
    // Card 15: Summary Dossier (Exact 1:1 with Carousel Tabs 1/2/3)
    const boxX = 76;
    const boxY = 230;
    const boxW = width - 152;
    const boxH = 1490;
    drawGlassPanel(ctx, boxX, boxY, boxW, boxH, 48);

    if (finaleVariant === "year") {
      // Variant 0: Overview
      ctx.save();
      ctx.fillStyle = "#7DD3FC";
      ctx.font = buildFont(24, 600, fonts.ui);
      ctx.fillText(`${data.userName}'s ${data.year} AI Wrap · ${data.platform}`, 132, 320);

      drawOrbEmblem(ctx, width - 180, 355, 56, "✦", fonts);

      const typeFit = fitMultiline(
        ctx,
        data.personalityType,
        boxW - 240,
        2,
        52,
        34,
        800,
        fonts.display
      );
      ctx.font = typeFit.font;
      typeFit.lines.forEach((line, i) => {
        drawChromeGradientText(
          ctx,
          line,
          132,
          395 + i * (typeFit.fontSize * 1.15),
          typeFit.fontSize,
          "left"
        );
      });

      const hlStartY = 395 + (typeFit.lines.length - 1) * (typeFit.fontSize * 1.15) + 76;
      const hlFit = fitMultiline(
        ctx,
        data.yearHeadline,
        boxW - 112,
        3,
        40,
        28,
        400,
        fonts.serif,
        true
      );
      ctx.font = hlFit.font;
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      hlFit.lines.forEach((line, i) => {
        ctx.fillText(line, 132, hlStartY + i * (hlFit.fontSize * 1.25));
      });

      // 2x2 Stat Tiles
      const gridY = 690;
      const tileW = (boxW - 136) / 2;
      const tileH = 175;
      const tiles: Array<[string, string, string]> = [
        ["Words typed", data.totalWords.toLocaleString(), "#E2ECFF"],
        ["Hours in AI", `${data.totalHours} hrs`, "#BAE6FD"],
        ["Code shipped", data.linesOfCode.toLocaleString(), "#7DD3FC"],
        ["Messages", data.totalMessages.toLocaleString(), "#FFFFFF"],
      ];

      tiles.forEach(([label, value, color], idx) => {
        const tx = 132 + (idx % 2) * (tileW + 24);
        const ty = gridY + Math.floor(idx / 2) * (tileH + 24);
        ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 1.75;
        drawRoundedRect(ctx, tx, ty, tileW, tileH, 28);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
        ctx.font = buildFont(22, 500, fonts.ui);
        ctx.fillText(label, tx + 30, ty + 54);

        const vFit = fitSingleLine(ctx, value, tileW - 60, 48, 30, 800, fonts.display);
        ctx.fillStyle = color;
        ctx.font = vFit.font;
        ctx.fillText(vFit.text, tx + 30, ty + 125);
      });

      // Year in projects pills
      ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
      ctx.font = buildFont(23, 500, fonts.ui);
      ctx.fillText("Year in projects", 132, 1150);

      const chipNames = data.yearProjects
        .slice(0, 4)
        .map((proj, idx) => (idx === 0 ? `#1 ${proj.name}` : proj.name));
      drawWrappedPillRow(ctx, chipNames, 132, 1180, boxW - 112, {
        align: "left",
        family: fonts.ui,
        fontSize: 22,
        textColor: "#E2ECFF",
        bg: "rgba(255, 255, 255, 0.06)",
        borderColor: "rgba(255, 255, 255, 0.18)",
        pillHeight: 46,
        padX: 20,
      });

      // Bottom Footer Section: #1 Catchphrase + Politeness Pill
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(132, 1445, boxW - 112, 2);

      const politeText = `${data.politeness.score}/100 polite`;
      const politePill = drawAutoPill(ctx, politeText, boxX + boxW - 56, 1555, {
        align: "right",
        family: fonts.ui,
        fontSize: 21,
        textColor: "#BAE6FD",
        bg: "rgba(125, 211, 252, 0.14)",
        borderColor: "rgba(125, 211, 252, 0.4)",
        height: 46,
        padX: 22,
      });

      ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
      ctx.font = buildFont(22, 500, fonts.ui);
      ctx.fillText("#1 Catchphrase", 132, 1510);

      const topPhrase = data.topCatchphrases[0];
      const phraseFit = fitSingleLine(
        ctx,
        `"${topPhrase?.phrase || "make it more premium"}" (×${topPhrase?.count ?? 1})`,
        boxW - 140 - politePill.width,
        40,
        24,
        400,
        fonts.serif,
        true
      );
      ctx.fillStyle = "#FFFFFF";
      ctx.font = phraseFit.font;
      ctx.fillText(phraseFit.text, 132, 1568);

      ctx.fillStyle = "rgba(226, 236, 255, 0.65)";
      ctx.font = buildFont(22, 500, fonts.ui);
      ctx.fillText(
        `${data.longestStreakDays}-day streak · Peak flow ${data.peakHourLabel}`,
        132,
        1642
      );
      ctx.restore();
    } else if (finaleVariant === "self") {
      // Variant 1: Year Projects
      ctx.save();
      ctx.fillStyle = "#7DD3FC";
      ctx.font = buildFont(24, 600, fonts.ui);
      ctx.fillText(`${data.userName}'s Full-Year Timeline · ${data.year}`, 132, 320);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = buildFont(46, 800, fonts.display);
      ctx.fillText("Every chapter you built", 132, 388);

      data.yearProjects.slice(0, 4).forEach((proj, idx) => {
        const cardY = 440 + idx * 238;
        const cardH = 216;
        ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 1.75;
        drawRoundedRect(ctx, 132, cardY, boxW - 112, cardH, 28);
        ctx.fill();
        ctx.stroke();

        const eraPill = drawAutoPill(ctx, proj.era, boxX + boxW - 84, cardY + 56, {
          align: "right",
          family: fonts.ui,
          fontSize: 20,
          textColor: "#BAE6FD",
          bg: "rgba(255, 255, 255, 0.1)",
          borderColor: "rgba(255, 255, 255, 0.18)",
          height: 38,
          padX: 16,
          maxWidth: 260,
        });

        const titleFit = fitSingleLine(
          ctx,
          idx === 0 ? `#1 · ${proj.name}` : proj.name,
          boxW - 190 - eraPill.width,
          32,
          22,
          700,
          fonts.display
        );
        ctx.fillStyle = "#FFFFFF";
        ctx.font = titleFit.font;
        ctx.fillText(titleFit.text, 166, cardY + 66);

        const hlFit = fitMultiline(
          ctx,
          proj.highlight,
          boxW - 180,
          2,
          24,
          20,
          500,
          fonts.ui
        );
        ctx.fillStyle = "#CBD5E1";
        ctx.font = hlFit.font;
        hlFit.lines.forEach((line, lIdx) => {
          ctx.fillText(line, 166, cardY + 124 + lIdx * 36);
        });
      });

      // Biggest Breakthrough Box
      drawGlassPanel(ctx, 132, 1410, boxW - 112, 236, 28, "cyan");
      ctx.fillStyle = "#7DD3FC";
      ctx.font = buildFont(22, 600, fonts.ui);
      ctx.fillText("Biggest breakthrough", 166, 1465);

      const btFit = fitMultiline(
        ctx,
        data.biggestBreakthrough,
        boxW - 180,
        3,
        26,
        21,
        500,
        fonts.ui
      );
      ctx.fillStyle = "#E2ECFF";
      ctx.font = btFit.font;
      btFit.lines.forEach((line, i) => {
        ctx.fillText(line, 166, 1518 + i * 38);
      });
      ctx.restore();
    } else {
      // Variant 2: Full Stats Dossier
      ctx.save();
      ctx.fillStyle = "#7DD3FC";
      ctx.font = buildFont(26, 600, fonts.ui);
      ctx.fillText(`${data.userName} · Complete ${data.year} Dossier`, 132, 325);

      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(132, 370, boxW - 112, 2);

      const rows: Array<[string, string]> = [
        ["Words typed", data.totalWords.toLocaleString()],
        ["Hours with AI", `${data.totalHours} hours`],
        ["Code shipped", `${data.linesOfCode.toLocaleString()} lines`],
        ["Messages", data.totalMessages.toLocaleString()],
        ["Longest streak", `${data.longestStreakDays} days`],
        ["Peak flow hour", data.peakHourLabel],
        ["#1 Project", data.topProject],
        ["Movie genre", data.yearAsMovieGenre],
        ["Politeness", `${data.politeness.score}/100`],
      ];

      rows.forEach(([k, v], idx) => {
        const ry = 445 + idx * 102;
        ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
        ctx.font = buildFont(26, 500, fonts.ui);
        ctx.fillText(k, 132, ry);
        const keyW = ctx.measureText(k).width;

        const valFit = fitSingleLine(
          ctx,
          v,
          boxW - 150 - keyW,
          29,
          20,
          700,
          fonts.display
        );
        ctx.textAlign = "right";
        ctx.fillStyle = "#FFFFFF";
        ctx.font = valFit.font;
        ctx.fillText(valFit.text, boxX + boxW - 56, ry);
        ctx.textAlign = "left";

        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(132, ry + 32, boxW - 112, 1.5);
      });

      ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
      ctx.font = buildFont(23, 500, fonts.ui);
      ctx.fillText("Signature tools & themes", 132, 1410);

      drawWrappedPillRow(ctx, data.signatureStack, 132, 1445, boxW - 112, {
        align: "left",
        family: fonts.ui,
        fontSize: 22,
        textColor: "#BAE6FD",
        bg: "rgba(255, 255, 255, 0.06)",
        borderColor: "rgba(255, 255, 255, 0.18)",
        pillHeight: 46,
        padX: 20,
      });
      ctx.restore();
    }
  }

  return canvas.toDataURL("image/png");
}

function getDownloadSlug(cardNumber: number, finaleVariant: ShareCardVariant): string {
  if (cardNumber === 15) {
    if (finaleVariant === "self") return "15-year-projects";
    if (finaleVariant === "receipt") return "15-full-stats";
    return "15-overview";
  }
  return CARD_SLUGS[cardNumber] || `card-${cardNumber}`;
}

export async function downloadCardPng(
  data: AIWrappedData,
  cardNumber: number,
  finaleVariant: ShareCardVariant = "year"
): Promise<void> {
  const dataUrl = await renderCardDataUrl(data, cardNumber, finaleVariant);
  const safeName =
    data.userName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
    "builder";
  const slug = getDownloadSlug(cardNumber, finaleVariant);
  const filename = `ai-wrap-2026-${safeName}-${slug}.png`;

  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = objectUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  } catch {
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export async function downloadShareCard(
  data: AIWrappedData,
  variant: ShareCardVariant = "year"
): Promise<void> {
  return downloadCardPng(data, 15, variant);
}
