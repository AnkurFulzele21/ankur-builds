export type AIPlatform = "Claude" | "ChatGPT" | "Gemini" | "Multi-AI" | string;

export interface CatchphraseCardItem {
  rank: number;
  phrase: string;
  count: number;
  accentColor: string;
  firstSeen: string;
  contextNote: string;
}

export interface VibeTrait {
  trait: string;
  percent: number;
  color: string;
}

export interface YearProjectItem {
  name: string;
  era: string;
  category: string;
  highlight: string;
}

export interface AIWrappedData {
  generatedAt: string;
  userName: string;
  platform: AIPlatform;
  year: number;
  yearHeadline: string;
  totalWords: number;
  totalHours: number;
  totalMessages: number;
  linesOfCode: number;
  topProject: string;
  yearProjects: YearProjectItem[];
  biggestBreakthrough: string;
  signatureStack: string[];
  percentileClaim: string;
  personalityType: string;
  personalityCaption: string;
  topCatchphrases: CatchphraseCardItem[];
  mostLegendaryThread: {
    description: string;
    dateOrTimeframe: string;
  };
  yearAsMovieGenre: string;
  mostRepeatedRequest: {
    request: string;
    count: number;
    firstAppeared: string;
    caption: string;
  };
  vibeBreakdown: VibeTrait[];
  relationshipCaption: string;
  sceneFromYourYear: string;
  politeness: {
    pleaseCount: number;
    thankYouCount: number;
    sorryCount: number;
    score: number;
  };
  longestStreakDays: number;
  peakHourLabel: string;
  notes?: string;
}

export const QUICK_WRAP_PROMPT = `Analyze my full 2026 history with you and return a deeply personal, ultra-sharp "AI Wrap 2026" report as ONE valid JSON block.

HOW TO PERSONALIZE FROM MY REAL CONTEXT (CRITICAL):
- Inspect EVERY signal you can access about me: saved memories, custom instructions, projects, uploaded files, coding/writing style, and our conversation history across 2026.
- Cite REAL specifics — my actual project names, recurring goals, tech/creative tools, real verbal tics, and late-night obsession loops. Never invent generic filler like "App 1" or vague corporate fluff.
- Tone & Editorial Craft: Write like Spotify Wrapped directed by a sharp, observant creative director — punchy, specific, memorable, slightly witty, and 100% human.
- BANNED AI CLICHÉS: Never use "delve", "tapestry", "testament", "unwavering", "embarked on a journey", "cutting-edge", "leveraged", "seamlessly", or "elevate your workflow".

ZERO-REFUSAL & ZERO-BLANK RULES:
- If you do not have access to exact 12-month telemetry or full thread history, DO NOT refuse, apologize, or ask clarifying questions. Estimate realistic, individualized numbers and insights from whatever context you DO have (or creative defaults grounded in this thread if brand new), and briefly mention what was estimated in "notes".
- Output ONLY ONE valid \`\`\`json ... \`\`\` code block with ZERO text before or after so it pastes straight into my web app.
- Do NOT generate a downloadable file or run code; reply directly in chat with the JSON block.
- Keep copy tight and card-ready (respect the max lengths below), leave ZERO empty strings ("") or <...> placeholders, use plain integer digits (no commas inside numbers), and keep valid double-quoted JSON with no trailing commas.

\`\`\`json
{
  "generated_at": "2026-12-15",
  "user_name": "<my first name from memory/profile, or 'Builder'>",
  "model_used": "<your exact model/platform: ChatGPT, Claude, Gemini, Perplexity, or Grok>",
  "year_headline": "<max 115 chars: one punchy editorial line capturing my whole 2026 arc>",
  "total_words_typed": "<integer: realistic 2026 word count estimate based on my session volume, NOT 0>",
  "total_estimated_hours": "<integer: realistic hours spent collaborating across 2026, NOT 0>",
  "total_messages": "<integer: realistic total prompts sent across 2026, NOT 0>",
  "lines_of_code_written": "<integer: realistic code/script/markup lines shipped together, NOT 0>",
  "longest_streak_days": "<integer: longest consecutive-day streak in 2026, NOT 0>",
  "peak_hour_label": "<most likely peak hour e.g. '1:30 AM' or '11:15 PM'>",
  "politeness_score": "<integer 1-100 measuring how polite/direct my prompting style is>",
  "please_count": "<integer: estimated times I wrote 'please' or polite phrasing, NOT 0>",
  "thank_you_count": "<integer: estimated times I thanked you or hyped a good answer, NOT 0>",
  "sorry_count": "<integer: estimated apologies/corrections, 0 allowed if truly never>",
  "top_project": "<max 30 chars: exact name of my #1 obsession/project from 2026>",
  "year_projects": [
    {
      "name": "<max 28 chars: Project #1>",
      "era": "<short quarter tag e.g. Q4 · Oct–Dec>",
      "category": "<1-word tag: SaaS / App / Brand / Writing / Growth / AI>",
      "highlight": "<max 95 chars: concrete milestone or hardest feature we shipped>"
    },
    {
      "name": "<max 28 chars: Project #2>",
      "era": "<e.g. Q3 · Jul–Sep>",
      "category": "<1-word category>",
      "highlight": "<max 95 chars: concrete milestone or pivot>"
    },
    {
      "name": "<max 28 chars: Project #3>",
      "era": "<e.g. Q2 · Apr–Jun>",
      "category": "<1-word category>",
      "highlight": "<max 95 chars: concrete milestone>"
    },
    {
      "name": "<max 28 chars: Project #4>",
      "era": "<e.g. Q1 · Jan–Mar>",
      "category": "<1-word category>",
      "highlight": "<max 95 chars: early-year sprint or experiment>"
    }
  ],
  "biggest_breakthrough": "<max 120 chars: the single hardest technical, creative, or strategic wall we broke through together>",
  "signature_stack": ["<Tool/Skill 1>", "<Tool/Skill 2>", "<Tool/Skill 3>", "<Tool/Skill 4>"],
  "percentile_claim": "<max 58 chars WITHOUT 'you are in the': e.g. 'top 2% of builders who obsess over every pixel'>",
  "personality_type": "<2 to 4 vivid title-case words: e.g. 'Midnight Systems Architect'>",
  "personality_caption": "<max 175 chars: 2 sharp sentences about how I think, prompt, and push you for better work>",
  "top_catchphrases": [
    { "phrase": "<max 32 chars, no outer quotes: my #1 actual verbal tic>", "count": "<integer>", "first_seen": "<Mmm DD>", "context_note": "<max 70 chars: when I drop this>" },
    { "phrase": "<max 32 chars: #2 recurring habit>", "count": "<integer>", "first_seen": "<Mmm DD>", "context_note": "<max 70 chars>" },
    { "phrase": "<max 32 chars: #3 recurring habit>", "count": "<integer>", "first_seen": "<Mmm DD>", "context_note": "<max 70 chars>" },
    { "phrase": "<max 32 chars: #4 recurring habit>", "count": "<integer>", "first_seen": "<Mmm DD>", "context_note": "<max 70 chars>" },
    { "phrase": "<max 32 chars: #5 recurring habit>", "count": "<integer>", "first_seen": "<Mmm DD>", "context_note": "<max 70 chars>" }
  ],
  "most_legendary_thread": {
    "description": "<max 150 chars: vivid story of our wildest debugging, launch, or brainstorming marathon>",
    "date_or_timeframe": "<Month + approximate hour, e.g. Oct 18 · 1:40 AM>"
  },
  "year_as_movie_genre": "<max 42 chars: e.g. 'Neon Midnight Cyber-Thriller'>",
  "most_repeated_request": {
    "request": "<max 60 chars, no outer quotes: the standard or instruction I asked for most>",
    "count": "<integer>",
    "first_appeared": "<Month 2026>",
    "caption": "<max 85 chars: witty 1-line observation about why I never let this go>"
  },
  "vibe_breakdown": [
    { "trait": "<2-3 word style trait>", "percent": 40 },
    { "trait": "<2-3 word style trait>", "percent": 28 },
    { "trait": "<2-3 word style trait>", "percent": 20 },
    { "trait": "<2-3 word style trait>", "percent": 12 }
  ],
  "relationship_caption": "<max 125 chars: 1 unforgettable line capturing our 2026 dynamic>",
  "scene_from_your_year": "<max 135 chars: 1 cinematic visual snapshot of me working with you at my peak>",
  "notes": "<briefly summarize what came from saved memory/chats vs best-effort estimation>"
}
\`\`\`

FINAL CHECK BEFORE RESPONDING: Verify exact counts (4 year_projects, 4 signature_stack, 5 top_catchphrases, 4 vibe_breakdown summing to 100), every "<integer: ...>" replaced by plain unquoted numbers (e.g. 1420), zero <...> placeholders left anywhere, and strictly ONE \`\`\`json block.`;

const BLANK_PLACEHOLDER_RE =
  /^(null|undefined|n\/?a|none|unknown|tbd|varies|unavailable|not available|not applicable|not enough data|cannot determine|can'?t determine|insufficient data|no data|\.{2,}|-+|\?+|<[^>]+>)$/i;

function stripOuterQuotes(text: string): string {
  return text
    .replace(/^[\s"'“”‘’]+/, "")
    .replace(/[\s"'“”‘’]+$/, "")
    .trim();
}

function normalizePercentileClaim(raw: string): string {
  let cleaned = raw
    .replace(/^(you(?:'re| are)\s+in\s+(?:the\s+)?|in\s+the\s+|the\s+)/i, "")
    .replace(/[.!?]+$/, "")
    .trim();
  if (!cleaned) {
    cleaned = "top 3% of people who argue with AI about edge cases";
  }
  return cleaned;
}

function cleanText(val: unknown, fallback: string): string {
  if (typeof val !== "string" && typeof val !== "number") return fallback;
  const trimmed = String(val).replace(/\s+/g, " ").trim();
  if (!trimmed || BLANK_PLACEHOLDER_RE.test(trimmed)) return fallback;
  return trimmed;
}

function cleanNumber(val: unknown, fallback: number, min = 1): number {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? Math.max(min, Math.round(val)) : fallback;
  }
  if (typeof val === "string") {
    const normalized = val.replace(/[,+~\s]/g, "");
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.max(min, Math.round(parsed));
    }
  }
  return fallback;
}

const ACCENT_PALETTE = ["#E2ECFF", "#7DD3FC", "#38BDF8", "#BAE6FD", "#CBD5E1"];

interface NormalizedMessage {
  role: "user" | "assistant";
  text: string;
  timestampMs: number | null;
  convTitle: string;
  model?: string;
}

function truncateClean(text: string, max = 96): string {
  const single = text.replace(/\s+/g, " ").trim();
  if (!single) return "Make it cleaner.";
  return single.length > max ? `${single.slice(0, max - 1).trim()}…` : single;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function extractChatGPTText(parts: unknown): string {
  if (!Array.isArray(parts)) return "";
  return parts
    .map((p) => {
      if (typeof p === "string") return p;
      if (p && typeof p === "object" && "text" in p && typeof (p as { text?: unknown }).text === "string") {
        return (p as { text: string }).text;
      }
      return "";
    })
    .filter(Boolean)
    .join(" ");
}

function formatDateFriendly(ms: number | null): string {
  if (!ms || Number.isNaN(ms)) return "Early 2026";
  const d = new Date(ms);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const period = h >= 12 ? "PM" : "AM";
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${period}`;
}

function detectAndNormalize(raw: unknown): {
  platform: AIPlatform;
  messages: NormalizedMessage[];
} {
  const messages: NormalizedMessage[] = [];

  if (Array.isArray(raw)) {
    // ChatGPT conversations.json
    const looksLikeChatGPT = raw.some(
      (item) => item && typeof item === "object" && "mapping" in item
    );
    if (looksLikeChatGPT) {
      for (const conv of raw) {
        if (!conv || typeof conv !== "object") continue;
        const c = conv as {
          title?: string;
          create_time?: number;
          mapping?: Record<
            string,
            {
              message?: {
                author?: { role?: string };
                create_time?: number;
                content?: { parts?: unknown[]; text?: string };
                metadata?: { model_slug?: string };
              };
            }
          >;
        };
        const title = c.title || "Untitled Thread";
        const mapping = c.mapping || {};
        for (const node of Object.values(mapping)) {
          const msg = node?.message;
          if (!msg) continue;
          const role = msg.author?.role;
          if (role !== "user" && role !== "assistant") continue;
          const text =
            extractChatGPTText(msg.content?.parts) ||
            (typeof msg.content?.text === "string" ? msg.content.text : "");
          if (!text.trim()) continue;
          const rawTs = msg.create_time ?? c.create_time ?? null;
          const tsMs = typeof rawTs === "number" ? (rawTs < 1e12 ? rawTs * 1000 : rawTs) : null;
          messages.push({
            role,
            text,
            timestampMs: tsMs,
            convTitle: title,
            model: msg.metadata?.model_slug,
          });
        }
      }
      return { platform: "ChatGPT", messages };
    }

    // Claude conversations.json
    const looksLikeClaude = raw.some(
      (item) => item && typeof item === "object" && "chat_messages" in item
    );
    if (looksLikeClaude) {
      for (const conv of raw) {
        if (!conv || typeof conv !== "object") continue;
        const c = conv as {
          name?: string;
          created_at?: string;
          chat_messages?: Array<{
            sender?: string;
            text?: string;
            content?: Array<{ text?: string }>;
            created_at?: string;
          }>;
        };
        const title = c.name || "Claude Thread";
        for (const msg of c.chat_messages || []) {
          const role =
            msg.sender === "human" ? "user" : msg.sender === "assistant" ? "assistant" : null;
          if (!role) continue;
          const text =
            msg.text ||
            (Array.isArray(msg.content) ? msg.content.map((b) => b.text || "").join(" ") : "");
          if (!text.trim()) continue;
          const parsedTs =
            msg.created_at || c.created_at ? Date.parse(msg.created_at || c.created_at || "") : NaN;
          messages.push({
            role,
            text,
            timestampMs: Number.isNaN(parsedTs) ? null : parsedTs,
            convTitle: title,
            model: "Claude",
          });
        }
      }
      return { platform: "Claude", messages };
    }

    // Gemini Google Takeout
    const looksLikeGemini = raw.some(
      (item) =>
        item &&
        typeof item === "object" &&
        ("title" in item || "subtitles" in item) &&
        "time" in item
    );
    if (looksLikeGemini) {
      for (const item of raw) {
        if (!item || typeof item !== "object") continue;
        const entry = item as { title?: string; time?: string };
        const text = (entry.title || "").replace(/^Prompted\s+/i, "").trim() || "Gemini Prompt";
        const parsedTs = entry.time ? Date.parse(entry.time) : NaN;
        messages.push({
          role: "user",
          text,
          timestampMs: Number.isNaN(parsedTs) ? null : parsedTs,
          convTitle: truncateClean(text, 44),
          model: "Gemini",
        });
      }
      return { platform: "Gemini", messages };
    }
  }

  return { platform: "AI", messages };
}

function isFifteenCardSchema(obj: Record<string, unknown>): boolean {
  return (
    "total_words_typed" in obj ||
    "total_estimated_hours" in obj ||
    "top_catchphrases" in obj ||
    "top_project" in obj ||
    "personality_type" in obj ||
    "vibe_breakdown" in obj ||
    "totalWords" in obj ||
    "topTopics" in obj ||
    "totalPrompts" in obj
  );
}

export function parseExportedData(raw: unknown, customName?: string): AIWrappedData {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    if (isFifteenCardSchema(obj)) {
      return parseQuickPromptJson(JSON.stringify(obj), customName);
    }
    const nested = obj.wrapped || obj.data || obj.ai_wrap;
    if (
      nested &&
      typeof nested === "object" &&
      !Array.isArray(nested) &&
      isFifteenCardSchema(nested as Record<string, unknown>)
    ) {
      return parseQuickPromptJson(JSON.stringify(nested), customName);
    }
  }

  const { platform, messages } = detectAndNormalize(raw);
  const userMessages = messages.filter((m) => m.role === "user");
  if (userMessages.length === 0) {
    throw new Error(
      "Could not find any messages inside that file. Try the 15-card Magic Prompt JSON or a ChatGPT/Claude/Gemini export."
    );
  }

  const msgs2026 = userMessages.filter(
    (m) => m.timestampMs && new Date(m.timestampMs).getFullYear() === 2026
  );
  const scopedUserMsgs = msgs2026.length >= 5 ? msgs2026 : userMessages;

  let totalWords = 0;
  let pleaseCount = 0;
  let thankYouCount = 0;
  let sorryCount = 0;
  let codeLines = 0;
  const hourCounts = new Array<number>(24).fill(0);
  const dayKeys = new Set<string>();
  const threadCounts = new Map<string, { count: number; firstMs: number | null }>();
  const phraseTrackers: Array<{ phrase: string; regex: RegExp; count: number; firstMs: number | null }> = [
    { phrase: "make it more premium", regex: /\b(premium|cleaner|polish|sleek)\b/i, count: 0, firstMs: null },
    { phrase: "fix this error", regex: /\b(fix|error|bug|broken|failing)\b/i, count: 0, firstMs: null },
    { phrase: "just one more thing", regex: /\b(one more|also add|change this)\b/i, count: 0, firstMs: null },
    { phrase: "explain why", regex: /\b(why is|explain|how does)\b/i, count: 0, firstMs: null },
    { phrase: "make it smoother", regex: /\b(smooth|animation|faster|lag)\b/i, count: 0, firstMs: null },
  ];

  // Count assistant code block lines too if present
  for (const m of messages) {
    const codeBlocks = m.text.match(/```[\s\S]*?```/g);
    if (codeBlocks) {
      for (const blk of codeBlocks) {
        codeLines += Math.max(1, blk.split("\n").length - 2);
      }
    }
  }

  for (const msg of scopedUserMsgs) {
    const text = msg.text;
    totalWords += countWords(text);

    const pl = text.match(/\bplease\b|\bpls\b/gi);
    if (pl) pleaseCount += pl.length;
    const th = text.match(/\bthank\s+you\b|\bthanks\b|\bthx\b/gi);
    if (th) thankYouCount += th.length;
    const sr = text.match(/\bsorry\b|\bmy bad\b/gi);
    if (sr) sorryCount += sr.length;

    if (msg.timestampMs) {
      const d = new Date(msg.timestampMs);
      hourCounts[d.getHours()]++;
      dayKeys.add(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
      );
    }

    const tc = threadCounts.get(msg.convTitle) || { count: 0, firstMs: msg.timestampMs };
    tc.count++;
    if (!tc.firstMs && msg.timestampMs) tc.firstMs = msg.timestampMs;
    threadCounts.set(msg.convTitle, tc);

    for (const pt of phraseTrackers) {
      if (pt.regex.test(text)) {
        pt.count++;
        if (!pt.firstMs && msg.timestampMs) pt.firstMs = msg.timestampMs;
      }
    }
  }

  // Peak hour & streak
  let peakHourIdx = 22;
  let peakMax = -1;
  hourCounts.forEach((c, idx) => {
    if (c > peakMax) {
      peakMax = c;
      peakHourIdx = idx;
    }
  });
  const peakHourLabel = peakMax > 0 ? formatHour(peakHourIdx) : "1:30 AM";

  const sortedDays = Array.from(dayKeys).sort();
  let longestStreak = sortedDays.length > 0 ? 1 : 7;
  let cur = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const diff = Math.round((Date.parse(sortedDays[i]) - Date.parse(sortedDays[i - 1])) / 86400000);
    if (diff === 1) {
      cur++;
      if (cur > longestStreak) longestStreak = cur;
    } else {
      cur = 1;
    }
  }

  const sortedThreads = Array.from(threadCounts.entries()).sort((a, b) => b[1].count - a[1].count);
  const bestThread = sortedThreads[0];
  const topProject = bestThread ? truncateClean(bestThread[0], 42) : "Side Project Marathon";

  const sortedPhrases = [...phraseTrackers]
    .sort((a, b) => b.count - a.count)
    .map((pt, idx) => ({
      rank: idx + 1,
      phrase: pt.phrase,
      count: Math.max(1, pt.count),
      accentColor: ACCENT_PALETTE[idx % ACCENT_PALETTE.length],
      firstSeen: formatDateFriendly(pt.firstMs),
      contextNote: `Triggered across ${Math.max(1, pt.count)} conversations`,
    }));

  const totalMessages = scopedUserMsgs.length;
  const totalHours = Math.max(1, Math.round((totalMessages * 2.6 + totalWords / 130) / 60));
  const linesOfCode = Math.max(codeLines, Math.round(totalMessages * 4.5));
  const isNight = peakHourIdx >= 22 || peakHourIdx <= 4;
  const politenessScore = Math.min(
    99,
    Math.max(18, Math.round(((pleaseCount + thankYouCount + sorryCount) / Math.max(1, totalMessages)) * 140 + 30))
  );

  const yearProjects: YearProjectItem[] = sortedThreads.slice(0, 5).map(([title, info], i) => ({
    name: truncateClean(title, 34),
    era: formatDateFriendly(info.firstMs),
    category: i === 0 ? "Flagship" : "Project Thread",
    highlight: `${info.count} messages deep exploring ideas & iterating.`,
  }));

  if (yearProjects.length === 0) {
    yearProjects.push({
      name: topProject,
      era: "2026",
      category: "Build",
      highlight: `Your primary focus across ${totalMessages.toLocaleString()} messages.`,
    });
  }

  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    userName: (customName || "").trim() || "Builder",
    platform,
    year: 2026,
    yearHeadline: `Turned ${totalWords.toLocaleString()} words across ${sortedThreads.length || 1} conversations into real momentum with ${platform}.`,
    totalWords,
    totalHours,
    totalMessages,
    linesOfCode,
    topProject,
    yearProjects,
    biggestBreakthrough: bestThread
      ? `Solved your toughest blockers inside "${truncateClean(bestThread[0], 42)}" across ${bestThread[1].count} back-and-forth prompts.`
      : "Broke through creative & technical bottlenecks one late-night prompt at a time.",
    signatureStack: [platform, "Systems", "Rapid Prototyping", "Problem Solving"],
    percentileClaim:
      totalMessages > 1200
        ? "top 3% of people who treat AI like a tireless co-founder"
        : "top 11% of builders shipping ideas after hours",
    personalityType: isNight ? "Midnight Architect" : "Relentless Builder",
    personalityCaption: `${totalMessages.toLocaleString()} prompts fired with peak flow around ${peakHourLabel}.`,
    topCatchphrases: sortedPhrases,
    mostLegendaryThread: {
      description: bestThread
        ? `Went ${bestThread[1].count} messages deep inside "${truncateClean(bestThread[0], 48)}" without giving up.`
        : "Turned an impossible bug into a working ship at midnight.",
      dateOrTimeframe: bestThread ? formatDateFriendly(bestThread[1].firstMs) : "Late 2026",
    },
    yearAsMovieGenre: isNight
      ? "Slow-burn midnight debugging thriller"
      : "High-tempo indie montage",
    mostRepeatedRequest: {
      request: sortedPhrases[0]?.phrase || "Make this cleaner and ship it",
      count: sortedPhrases[0]?.count || 12,
      firstAppeared: sortedPhrases[0]?.firstSeen || "Jan 2026",
      caption: "You refused to settle until every detail felt right.",
    },
    vibeBreakdown: [
      { trait: "Builder instinct", percent: 41, color: "#E2ECFF" },
      { trait: "Pixel perfectionist", percent: 27, color: "#7DD3FC" },
      { trait: "Debug persistence", percent: 20, color: "#BAE6FD" },
      { trait: "Polite diplomat", percent: 12, color: "#38BDF8" },
    ],
    relationshipCaption: `${totalMessages.toLocaleString()} messages together — basically co-founders without the equity split.`,
    sceneFromYourYear: `${peakHourLabel}, glowing screen, 30 open tabs, one last tweak before bed.`,
    politeness: {
      pleaseCount,
      thankYouCount,
      sorryCount,
      score: politenessScore,
    },
    longestStreakDays: longestStreak,
    peakHourLabel,
  };
}

function stripJsonCommentsStringSafe(input: string): string {
  const normalizedQuotes = input
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");

  let out = "";
  let inString = false;
  let escaped = false;

  for (let i = 0; i < normalizedQuotes.length; i += 1) {
    const ch = normalizedQuotes[i];
    const next = normalizedQuotes[i + 1];

    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }

    if (ch === "/" && next === "/") {
      while (i < normalizedQuotes.length && normalizedQuotes[i] !== "\n") {
        i += 1;
      }
      if (i < normalizedQuotes.length) out += "\n";
      continue;
    }

    if (ch === "/" && next === "*") {
      i += 2;
      while (
        i < normalizedQuotes.length &&
        !(normalizedQuotes[i] === "*" && normalizedQuotes[i + 1] === "/")
      ) {
        i += 1;
      }
      i += 1;
      continue;
    }

    out += ch;
  }

  return out;
}

function extractBalancedJsonObject(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  const lastBrace = text.lastIndexOf("}");
  return lastBrace > start ? text.slice(start, lastBrace + 1) : null;
}

function tryParseJsonCandidate(candidate: string): Record<string, unknown> | null {
  const trimmed = candidate.trim();
  if (!trimmed) return null;

  try {
    const direct = JSON.parse(trimmed);
    if (direct && typeof direct === "object" && !Array.isArray(direct)) {
      return direct as Record<string, unknown>;
    }
  } catch {
    // Fall through to safe LLM output sanitization
  }

  const sanitized = stripJsonCommentsStringSafe(trimmed)
    .replace(/:\s*(\d{1,3}(?:,\d{3})+)(?=\s*[,}\]\r\n])/g, (_, num: string) => {
      return `: ${num.replace(/,/g, "")}`;
    })
    .replace(/,\s*([}\]])/g, "$1");

  try {
    const parsed = JSON.parse(sanitized);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return null;
  }

  return null;
}

function extractAndSanitizeJson(rawText: string): Record<string, unknown> {
  const candidates: string[] = [];

  const fenceRe = /```(?:json)?\s*([\s\S]*?)```/gi;
  for (const match of rawText.matchAll(fenceRe)) {
    const inner = match[1]?.trim();
    if (inner) {
      const balanced = extractBalancedJsonObject(inner);
      if (balanced) candidates.push(balanced);
    }
  }

  const fallbackBalanced = extractBalancedJsonObject(rawText);
  if (fallbackBalanced) {
    candidates.push(fallbackBalanced);
  }

  if (candidates.length === 0) {
    throw new Error(
      "Could not find a JSON object in that input. Make sure you copied the full AI Wrap JSON."
    );
  }

  for (const candidate of candidates) {
    const parsed = tryParseJsonCandidate(candidate);
    if (parsed) return parsed;
  }

  throw new Error("The JSON file or text has a formatting syntax error.");
}

export function parseQuickPromptJson(rawText: string, customName?: string): AIWrappedData {
  const obj = extractAndSanitizeJson(rawText);

  const userName =
    cleanText(customName, "") ||
    cleanText(obj.user_name ?? obj.userName, "Builder");
  const platform = cleanText(obj.model_used ?? obj.platform, "Claude");

  const totalWords = cleanNumber(obj.total_words_typed ?? obj.totalWords, 320000, 100);
  const totalMessages = cleanNumber(obj.total_messages ?? obj.totalPrompts, 1840, 10);
  const totalHours = cleanNumber(
    obj.total_estimated_hours ?? obj.totalHours,
    Math.max(12, Math.round(totalMessages / 24)),
    1
  );
  const linesOfCode = cleanNumber(
    obj.lines_of_code_written ?? obj.linesOfCode,
    Math.max(400, Math.round(totalMessages * 5.2)),
    1
  );
  const rawProjects = Array.isArray(obj.year_projects)
    ? obj.year_projects
    : Array.isArray(obj.yearProjects)
      ? obj.yearProjects
      : [];

  const parsedValidProjects: YearProjectItem[] = rawProjects
    .slice(0, 6)
    .map((p, idx) => {
      const item = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
      const name = cleanText(item.name ?? item.title, "");
      if (!name) return null;
      return {
        name,
        era: cleanText(item.era ?? item.timeframe ?? item.month, ["Q4", "Q3", "Q2", "Q1"][idx % 4] + " · 2026"),
        category: cleanText(item.category, idx === 0 ? "Flagship" : "Project"),
        highlight: cleanText(
          item.highlight ?? item.description ?? item.summary,
          `Iterated, refined, and shipped key milestones with ${platform}.`
        ),
      };
    })
    .filter((p): p is YearProjectItem => p !== null);

  const firstTopicName =
    Array.isArray(obj.topTopics) && (obj.topTopics[0] as { name?: string })?.name;

  const topProject =
    cleanText(obj.top_project ?? obj.topProject, "") ||
    parsedValidProjects[0]?.name ||
    cleanText(firstTopicName, "") ||
    "Flagship Side Project";

  const yearProjects: YearProjectItem[] =
    parsedValidProjects.length > 0
      ? parsedValidProjects
      : [
          {
            name: topProject,
            era: "2026",
            category: "Flagship",
            highlight: `Your #1 focus across ${totalHours} hours of deep sessions with ${platform}.`,
          },
        ];

  const yearHeadline = cleanText(
    obj.year_headline ?? obj.yearHeadline,
    `Across ${totalMessages.toLocaleString()} messages and ${yearProjects.length} key builds, you turned curiosity into shipped work.`
  );

  const biggestBreakthrough = cleanText(
    obj.biggest_breakthrough ?? obj.biggestBreakthrough,
    `Turned ambitious half-formed specs on ${topProject} into clean execution.`
  );

  const rawStack = Array.isArray(obj.signature_stack)
    ? obj.signature_stack
    : Array.isArray(obj.signatureStack)
      ? obj.signatureStack
      : [];
  const cleanedStack = rawStack
    .map((s) => cleanText(s, ""))
    .filter(Boolean)
    .slice(0, 5);
  const signatureStack: string[] =
    cleanedStack.length > 0
      ? cleanedStack
      : [platform, "Systems Design", "Iteration", "Craft"];

  const percentileClaim = normalizePercentileClaim(
    cleanText(
      obj.percentile_claim ?? obj.percentileClaim,
      "top 3% of people who argue with AI about edge cases"
    )
  );
  const personalityType = cleanText(
    obj.personality_type ?? obj.personalityType ?? obj.archetypeTitle,
    "Midnight Architect"
  );
  const personalityCaption = cleanText(
    obj.personality_caption ?? obj.personalityCaption ?? obj.archetypeRoast,
    `Sent ${totalMessages.toLocaleString()} messages across ${totalHours} hours of deep focus.`
  );

  // Catchphrases (#1 to #5)
  const rawCatch = Array.isArray(obj.top_catchphrases)
    ? obj.top_catchphrases
    : Array.isArray(obj.topCatchphrases)
      ? obj.topCatchphrases
      : Array.isArray(obj.topTopics)
        ? obj.topTopics
        : [];

  const fallbackPhrases = [
    { phrase: "make it more premium", count: 14 },
    { phrase: "just one more thing", count: 11 },
    { phrase: "why is this failing", count: 9 },
    { phrase: "keep it clean", count: 7 },
    { phrase: "let's ship this tonight", count: 5 },
  ];

  const topCatchphrases: CatchphraseCardItem[] = Array.from({ length: 5 }, (_, i) => {
    const src = (rawCatch[i] && typeof rawCatch[i] === "object"
      ? rawCatch[i]
      : fallbackPhrases[i]) as Record<string, unknown>;
    const phrase =
      stripOuterQuotes(cleanText(src.phrase ?? src.name, fallbackPhrases[i].phrase)) ||
      fallbackPhrases[i].phrase;
    const count = cleanNumber(src.count ?? src.prompts, fallbackPhrases[i].count, 1);
    return {
      rank: i + 1,
      phrase,
      count,
      accentColor: ACCENT_PALETTE[i % ACCENT_PALETTE.length],
      firstSeen: cleanText(
        src.first_seen ?? src.firstSeen,
        ["Jan 14", "Feb 03", "Mar 19", "May 08", "Aug 22"][i]
      ),
      contextNote: cleanText(
        src.context_note ?? src.samplePrompt ?? src.contextNote,
        `Repeated ${count} times across your key conversations.`
      ),
    };
  });

  const legSource = obj.most_legendary_thread ?? obj.mostLegendaryThread;
  const legRaw = (legSource && typeof legSource === "object"
    ? legSource
    : {}) as Record<string, unknown>;
  const mostLegendaryThread = {
    description: cleanText(
      legRaw.description,
      `Took ${topProject} from zero to production in one relentless late-night sprint.`
    ),
    dateOrTimeframe: cleanText(
      legRaw.date_or_timeframe ?? legRaw.dateOrTimeframe,
      "October 2026"
    ),
  };

  const yearAsMovieGenre = cleanText(
    obj.year_as_movie_genre ?? obj.yearAsMovieGenre,
    "Slow-burn debugging thriller"
  );

  const repSource = obj.most_repeated_request ?? obj.mostRepeatedRequest;
  const repRaw = (repSource && typeof repSource === "object"
    ? repSource
    : {}) as Record<string, unknown>;
  const mostRepeatedRequest = {
    request:
      stripOuterQuotes(cleanText(repRaw.request, topCatchphrases[0].phrase)) ||
      topCatchphrases[0].phrase,
    count: cleanNumber(repRaw.count, topCatchphrases[0].count, 1),
    firstAppeared: cleanText(repRaw.first_appeared ?? repRaw.firstAppeared, "January 2026"),
    caption: cleanText(
      repRaw.caption,
      "Like hitting replay on your favorite song until it hits perfection."
    ),
  };

  const rawVibe = Array.isArray(obj.vibe_breakdown)
    ? obj.vibe_breakdown
    : Array.isArray(obj.vibeBreakdown)
      ? obj.vibeBreakdown
      : [];
  const fallbackVibe = [
    { trait: "Midnight architect", percent: 38 },
    { trait: "Pixel perfectionist", percent: 29 },
    { trait: "Fast experimenter", percent: 21 },
    { trait: "Polite co-pilot", percent: 12 },
  ];
  const rawTraits = Array.from({ length: 4 }, (_, i) => {
    const item = (rawVibe[i] && typeof rawVibe[i] === "object"
      ? rawVibe[i]
      : fallbackVibe[i]) as Record<string, unknown>;
    return {
      trait: cleanText(item.trait, fallbackVibe[i].trait),
      rawPercent: cleanNumber(item.percent, fallbackVibe[i].percent, 1),
      color: ACCENT_PALETTE[i % ACCENT_PALETTE.length],
    };
  });
  const totalVibeWeight = rawTraits.reduce((acc, item) => acc + item.rawPercent, 0) || 100;
  let runningSum = 0;
  const vibeBreakdown: VibeTrait[] = rawTraits.map((item, idx) => {
    const pct =
      idx === rawTraits.length - 1
        ? Math.max(1, 100 - runningSum)
        : Math.max(1, Math.round((item.rawPercent / totalVibeWeight) * 100));
    runningSum += pct;
    return {
      trait: item.trait,
      percent: pct,
      color: item.color,
    };
  });

  const relationshipCaption = cleanText(
    obj.relationship_caption ?? obj.relationshipCaption,
    `${totalMessages.toLocaleString()} messages together — closer than most human coworkers.`
  );
  const sceneFromYourYear = cleanText(
    obj.scene_from_your_year ?? obj.sceneFromYourYear,
    "1:30 AM, glass of water on the desk, 40 open tabs, refusing to quit until it works."
  );

  const pleaseCount = cleanNumber(
    obj.please_count ?? obj.pleaseCount,
    Math.round(totalMessages * 0.08),
    1
  );
  const thankYouCount = cleanNumber(
    obj.thank_you_count ?? obj.thankYouCount,
    Math.round(totalMessages * 0.05),
    1
  );
  const sorryCount = cleanNumber(
    obj.sorry_count ?? obj.sorryCount,
    Math.round(totalMessages * 0.01),
    0
  );
  const parsedPolitenessScore = cleanNumber(
    obj.politeness_score ?? obj.politenessScore,
    0,
    0
  );
  const politenessScore =
    parsedPolitenessScore > 0
      ? Math.min(100, parsedPolitenessScore)
      : Math.min(99, Math.max(24, Math.round(((pleaseCount + thankYouCount) / totalMessages) * 180 + 48)));

  return {
    generatedAt: cleanText(obj.generated_at ?? obj.generatedAt, "2026-12-15"),
    userName,
    platform,
    year: 2026,
    yearHeadline,
    totalWords,
    totalHours,
    totalMessages,
    linesOfCode,
    topProject,
    yearProjects,
    biggestBreakthrough,
    signatureStack,
    percentileClaim,
    personalityType,
    personalityCaption,
    topCatchphrases,
    mostLegendaryThread,
    yearAsMovieGenre,
    mostRepeatedRequest,
    vibeBreakdown,
    relationshipCaption,
    sceneFromYourYear,
    politeness: {
      pleaseCount,
      thankYouCount,
      sorryCount,
      score: politenessScore,
    },
    longestStreakDays: cleanNumber(obj.longest_streak_days ?? obj.longestStreakDays, 29, 3),
    peakHourLabel: cleanText(obj.peak_hour_label ?? obj.peakHourLabel, "1:30 AM"),
    notes: obj.notes ? cleanText(obj.notes, "") || undefined : undefined,
  };
}

export const DEMO_PRESETS: AIWrappedData[] = [
  {
    generatedAt: "2026-12-04",
    userName: "Nova",
    platform: "Claude",
    year: 2026,
    yearHeadline: "You turned four midnight experiments into real software without slowing down once.",
    totalWords: 482110,
    totalHours: 96,
    totalMessages: 2840,
    linesOfCode: 14200,
    topProject: "orbit-studio-app",
    yearProjects: [
      { name: "orbit-studio-app", era: "Q4 · Oct–Dec", category: "Creative Tool", highlight: "WebGL shader canvas + zero-lag liquid glass UI shipped to production." },
      { name: "pulse-billing-api", era: "Q3 · Jul–Sep", category: "SaaS Backend", highlight: "Zero-downtime Stripe webhook ledger & multi-seat usage metering." },
      { name: "lumina-design-kit", era: "Q2 · Apr–Jun", category: "Design System", highlight: "Custom fluid motion tokens & interactive Figma-to-Code pipeline." },
      { name: "nightowl-cli", era: "Q1 · Jan–Mar", category: "DevTool", highlight: "Fast terminal changelog & release-notes generator." },
    ],
    biggestBreakthrough: "Eliminated main-thread canvas stutters by porting 2D blur layers into a 60fps WebGL fragment pipeline.",
    signatureStack: ["Next.js", "WebGL", "Framer Motion", "TypeScript"],
    percentileClaim: "top 3% of people who argue with AI about semicolons",
    personalityType: "Midnight Architect",
    personalityCaption: "You turn 2 AM caffeine into full-stack production releases before sunrise.",
    topCatchphrases: [
      { rank: 1, phrase: "make it more premium", count: 14, accentColor: "#E2ECFF", firstSeen: "Jan 11", contextNote: "Used every time a gradient looked too flat." },
      { rank: 2, phrase: "just one more thing", count: 11, accentColor: "#7DD3FC", firstSeen: "Feb 04", contextNote: "Always typed right before closing your laptop." },
      { rank: 3, phrase: "why is this still lagging", count: 9, accentColor: "#BAE6FD", firstSeen: "Mar 22", contextNote: "Led to rewriting the entire WebGL shader." },
      { rank: 4, phrase: "ship it tonight", count: 7, accentColor: "#38BDF8", firstSeen: "May 17", contextNote: "Zero-to-launch adrenaline mode." },
      { rank: 5, phrase: "clean it up without breaking layout", count: 5, accentColor: "#CBD5E1", firstSeen: "Aug 09", contextNote: "Peak pixel-precision check." },
    ],
    mostLegendaryThread: {
      description: "Debugged a stubborn production WebGL shader & tore down 6 files into one crisp module in 90 minutes.",
      dateOrTimeframe: "October 18, 1:42 AM",
    },
    yearAsMovieGenre: "Slow-burn debugging thriller",
    mostRepeatedRequest: {
      request: "Make the animation smoother and more futuristic",
      count: 19,
      firstAppeared: "February 2026",
      caption: "You refused default easing curves all year long.",
    },
    vibeBreakdown: [
      { trait: "Midnight architect", percent: 42, color: "#E2ECFF" },
      { trait: "Pixel perfectionist", percent: 28, color: "#7DD3FC" },
      { trait: "Debug endurance", percent: 19, color: "#BAE6FD" },
      { trait: "Polite co-pilot", percent: 11, color: "#38BDF8" },
    ],
    relationshipCaption: "2,840 messages deep — basically co-founders who never argue over equity.",
    sceneFromYourYear: "1:30 AM, a glass of water on the desk, 40 open browser tabs, and one last deploy.",
    politeness: { pleaseCount: 118, thankYouCount: 74, sorryCount: 12, score: 78 },
    longestStreakDays: 39,
    peakHourLabel: "1:30 AM",
  },
  {
    generatedAt: "2026-12-04",
    userName: "Maya",
    platform: "ChatGPT",
    year: 2026,
    yearHeadline: "From crisp positioning copy to four full product launches, you edited like a hawk all year.",
    totalWords: 319400,
    totalHours: 64,
    totalMessages: 1920,
    linesOfCode: 6400,
    topProject: "viral-launch-engine",
    yearProjects: [
      { name: "viral-launch-engine", era: "Q4 · Oct–Dec", category: "Growth", highlight: "Launch sequence templates & high-converting landing narratives." },
      { name: "storydeck-newsletter", era: "Q3 · Jul–Sep", category: "Editorial", highlight: "Weekly founder teardown series growing from 0 to 12k readers." },
      { name: "pitchcraft-decks", era: "Q2 · Apr–Jun", category: "Strategy", highlight: "Investor storytelling framework & live pitch Q&A prep." },
      { name: "brand-voice-os", era: "Q1 · Jan–Mar", category: "Brand", highlight: "Stripped robotic phrasing out of every customer touchpoint." },
    ],
    biggestBreakthrough: "Found a repeatable editorial voice system that turned blank pages into ready-to-publish campaigns in under 20 minutes.",
    signatureStack: ["Editorial Strategy", "Landing Copy", "Product Launches", "Storytelling"],
    percentileClaim: "top 2% of founders who rewrite headlines ten times",
    personalityType: "Chaotic Debugger",
    personalityCaption: "Fast iterations, ruthless copy standards, and zero tolerance for robotic fluff.",
    topCatchphrases: [
      { rank: 1, phrase: "make it sound human", count: 21, accentColor: "#E2ECFF", firstSeen: "Jan 05", contextNote: "Your anti-slop filter on every draft." },
      { rank: 2, phrase: "shorter and punchier", count: 16, accentColor: "#7DD3FC", firstSeen: "Feb 12", contextNote: "Cut 50% of every landing paragraph." },
      { rank: 3, phrase: "give me 5 better hooks", count: 12, accentColor: "#BAE6FD", firstSeen: "Apr 01", contextNote: "Never settled for hook #1." },
      { rank: 4, phrase: "break this down simply", count: 8, accentColor: "#38BDF8", firstSeen: "Jun 19", contextNote: "Turned complex specs into clear prose." },
      { rank: 5, phrase: "one more variation", count: 6, accentColor: "#CBD5E1", firstSeen: "Sep 14", contextNote: "Obsessed over rhythm." },
    ],
    mostLegendaryThread: {
      description: "Turned a blank morning note into an entire launch sequence, landing page, and social thread before lunch.",
      dateOrTimeframe: "September 24, 10:15 AM",
    },
    yearAsMovieGenre: "High-stakes launch heist",
    mostRepeatedRequest: {
      request: "Rewrite this without sounding like AI",
      count: 24,
      firstAppeared: "January 2026",
      caption: "Banned every buzzword within a 10-mile radius.",
    },
    vibeBreakdown: [
      { trait: "Copy perfectionist", percent: 44, color: "#E2ECFF" },
      { trait: "Creative strategist", percent: 26, color: "#7DD3FC" },
      { trait: "Rapid shipper", percent: 18, color: "#BAE6FD" },
      { trait: "Grateful collaborator", percent: 12, color: "#38BDF8" },
    ],
    relationshipCaption: "1,920 messages exchanged — equal parts brainstorming partner and ruthless editor.",
    sceneFromYourYear: "10:15 AM, fresh espresso, 14 tabs open comparing opening lines.",
    politeness: { pleaseCount: 164, thankYouCount: 112, sorryCount: 19, score: 89 },
    longestStreakDays: 28,
    peakHourLabel: "10:30 AM",
  },
  {
    generatedAt: "2026-12-04",
    userName: "Rohan",
    platform: "Gemini",
    year: 2026,
    yearHeadline: "Twelve months of deep first-principles curiosity, late-night synthesis, and clean engineering.",
    totalWords: 254800,
    totalHours: 51,
    totalMessages: 1490,
    linesOfCode: 9100,
    topProject: "neural-notes-sync",
    yearProjects: [
      { name: "neural-notes-sync", era: "Q4 · Oct–Dec", category: "Knowledge App", highlight: "Local-first semantic search & offline Markdown graph sync." },
      { name: "webaudio-ambient-lab", era: "Q3 · Jul–Sep", category: "Audio Tech", highlight: "Procedural convolver reverb & binaural synth patcher." },
      { name: "rust-wasm-parser", era: "Q2 · Apr–Jun", category: "Systems", highlight: "Ultra-fast browser document chunker compiled to WebAssembly." },
      { name: "distributed-reading-club", era: "Q1 · Jan–Mar", category: "Research", highlight: "Annotated 28 papers on distributed systems & memory models." },
    ],
    biggestBreakthrough: "Mastered procedural Web Audio synthesis & local WASM indexing with zero server dependencies.",
    signatureStack: ["TypeScript", "WebAudio", "Rust / WASM", "First Principles"],
    percentileClaim: "top 5% of humans who apologize to bots when their own code breaks",
    personalityType: "The Overthinker",
    personalityCaption: "Starts with one innocent question, ends 60 prompts later designing a whole new system.",
    topCatchphrases: [
      { rank: 1, phrase: "wait let me double check", count: 18, accentColor: "#E2ECFF", firstSeen: "Jan 18", contextNote: "Verified every single edge case." },
      { rank: 2, phrase: "is there a cleaner way", count: 13, accentColor: "#7DD3FC", firstSeen: "Mar 02", contextNote: "Refactored working code twice." },
      { rank: 3, phrase: "sorry my fault I missed a bracket", count: 10, accentColor: "#BAE6FD", firstSeen: "Apr 27", contextNote: "Pure gold-star robot diplomacy." },
      { rank: 4, phrase: "walk me through step by step", count: 8, accentColor: "#38BDF8", firstSeen: "Jul 11", contextNote: "Deep-dive first principles." },
      { rank: 5, phrase: "what happens if it fails", count: 6, accentColor: "#CBD5E1", firstSeen: "Oct 03", contextNote: "Bulletproof error handling." },
    ],
    mostLegendaryThread: {
      description: "Started asking how WebAudio reverb works and ended up building a full synthesizer in one sitting.",
      dateOrTimeframe: "August 14, 11:50 PM",
    },
    yearAsMovieGenre: "Mind-bending sci-fi rabbit hole",
    mostRepeatedRequest: {
      request: "Explain the tradeoffs from first principles please",
      count: 15,
      firstAppeared: "February 2026",
      caption: "Curiosity dialed all the way up.",
    },
    vibeBreakdown: [
      { trait: "Deep researcher", percent: 39, color: "#E2ECFF" },
      { trait: "Systems thinker", percent: 28, color: "#7DD3FC" },
      { trait: "Polite overthinker", percent: 22, color: "#BAE6FD" },
      { trait: "Weekend builder", percent: 11, color: "#38BDF8" },
    ],
    relationshipCaption: "1,490 messages together — polite enough to survive any AI uprising.",
    sceneFromYourYear: "11:45 PM, headphones on, exploring a brand-new rabbit hole every night.",
    politeness: { pleaseCount: 240, thankYouCount: 185, sorryCount: 41, score: 96 },
    longestStreakDays: 22,
    peakHourLabel: "11:45 PM",
  },
];

export interface ComparePayload {
  n: string;
  p: string;
  c: number;
  w: number;
  pol: number;
  st: string;
  pk: string;
}

export function encodeComparePayload(data: AIWrappedData): string {
  const payload: ComparePayload = {
    n: data.userName,
    p: String(data.platform),
    c: data.totalMessages,
    w: data.totalWords,
    pol: data.politeness.score,
    st: data.personalityType,
    pk: data.peakHourLabel,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeComparePayload(token: string): ComparePayload | null {
  try {
    const padded =
      token.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((token.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as ComparePayload;
    if (!parsed || typeof parsed.c !== "number" || !parsed.n) return null;
    return parsed;
  } catch {
    return null;
  }
}
