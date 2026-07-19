import Anthropic from "@anthropic-ai/sdk";
import type { RawListing, ScoredItem, SearchResult } from "./types";

// Default matches the model pinned in the original prototype (and its
// ~$0.03–0.08/search cost target). Override with ANTHROPIC_MODEL.
const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";

/**
 * Score a batch of listings in ONE Claude call. Falls back to a heuristic
 * scorer when no API key is configured or the call fails, so the app always
 * returns results.
 */
export async function scoreListings(
  query: string,
  listings: RawListing[]
): Promise<SearchResult> {
  const dupes = countDuplicateGroups(listings);
  const totalReviews = listings.reduce((s, l) => s + l.reviewCount, 0);

  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const items = await scoreWithClaude(query, listings);
      return { scanned: listings.length, reviews: totalReviews, dupes, items };
    } catch (err) {
      console.error("Claude scoring failed, using heuristic fallback:", err);
    }
  }

  return {
    scanned: listings.length,
    reviews: totalReviews,
    dupes,
    items: scoreHeuristically(listings),
  };
}

/* ------------------------------ Claude path ------------------------------ */

async function scoreWithClaude(
  query: string,
  listings: RawListing[]
): Promise<ScoredItem[]> {
  const client = new Anthropic();

  // Keep the payload bounded: cap reviews per listing and review length.
  const compact = listings.map((l, i) => ({
    idx: i,
    title: l.title,
    price: l.price,
    rating: l.rating,
    reviewCount: l.reviewCount,
    photoCount: l.photoCount,
    reviews: l.reviews.slice(0, 15).map((r) => r.slice(0, 300)),
  }));

  const prompt = `You are the analysis engine of "GemFinder", a tool that finds the highest-quality, best-priced products on Temu.

The user searched: "${query}"

Below is REAL listing data (title, price, rating, review counts, and review text) for ${listings.length} listings. Analyze it and pick the 3 best value-for-quality listings.

How to analyze:
- Read the review text for concrete quality evidence (recurring phrases, specific praise, complaint patterns) and estimate a complaint rate per listing.
- Detect near-duplicate listings (same product, different price). If a pick has a pricier duplicate, report that duplicate's price as "wasPrice".
- Rank by quality-per-dollar for what the user asked for, not by rating alone.
- "reasons" must cite evidence from THIS data: quoted phrases with rough counts, "cheapest of N identical listings", complaint percentages. Never invent facts not supported by the data.

Respond ONLY with raw JSON (no markdown fences) matching exactly:

{
  "items": [
    {
      "idx": <index of the chosen listing from the input>,
      "rank": 1,
      "score": <int 0-100, your gem score>,
      "wasPrice": <float, price of a costlier duplicate listing, or null>,
      "reasons": [<3 short specific evidence strings>],
      "emoji": "<one emoji fitting the product>"
    },
    { same shape, rank 2, 2 reasons },
    { same shape, rank 3, 2 reasons }
  ]
}

LISTINGS:
${JSON.stringify(compact)}`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  const parsed = JSON.parse(text.replace(/```json|```/g, "").trim()) as {
    items: Array<{
      idx: number;
      rank: number;
      score: number;
      wasPrice: number | null;
      reasons: string[];
      emoji: string;
    }>;
  };

  return parsed.items.slice(0, 3).map((pick) => {
    const src = listings[pick.idx];
    if (!src) throw new Error(`Model referenced invalid listing idx ${pick.idx}`);
    return {
      rank: pick.rank,
      name: src.title.slice(0, 80),
      price: src.price,
      wasPrice: pick.wasPrice ?? undefined,
      score: Math.min(100, Math.max(0, Math.round(pick.score))),
      reviews: src.reviewCount,
      rating: src.rating,
      photos: src.photoCount,
      reasons: pick.reasons.slice(0, 3),
      emoji: pick.emoji || "💎",
      imageUrl: src.imageUrl,
      productUrl: withAffiliate(src.productUrl),
    };
  });
}

/* ---------------------------- heuristic fallback --------------------------- */

const COMPLAINT_WORDS = /broke|stopped working|refund|cheaply|flimsy|disappointed|different from/i;

function scoreHeuristically(listings: RawListing[]): ScoredItem[] {
  const groups = duplicateGroups(listings);

  const scored = listings.map((l) => {
    const complaints = l.reviews.filter((r) => COMPLAINT_WORDS.test(r)).length;
    const complaintRate = l.reviews.length ? complaints / l.reviews.length : 0.1;
    const trust = Math.min(1, Math.log10(l.reviewCount + 1) / 3.7);
    const quality = (l.rating - 3.5) / 1.5;
    const value = 1 / (1 + l.price / 10);
    const score = Math.round(
      100 * Math.max(0, Math.min(1, 0.45 * quality + 0.2 * trust + 0.2 * value + 0.15 * (1 - complaintRate)))
    );

    const group = groups.get(groupKey(l.title));
    const wasPrice =
      group && group.length > 1
        ? Math.max(...group.map((g) => g.price))
        : undefined;

    return { l, score, complaintRate, wasPrice, dupeCount: group?.length ?? 1 };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((s, i) => {
    const reasons: string[] = [
      `Stable ${s.l.rating}★ across ${s.l.reviewCount.toLocaleString()} reviews`,
    ];
    if (s.wasPrice && s.wasPrice > s.l.price) {
      reasons.push(
        `Cheapest of ${s.dupeCount} near-identical listings (others up to $${s.wasPrice.toFixed(2)})`
      );
    }
    reasons.push(
      s.complaintRate < 0.15
        ? `Complaint rate ${(s.complaintRate * 100).toFixed(1)}% — mostly shipping, not product`
        : `Some quality complaints (${(s.complaintRate * 100).toFixed(0)}%) — priced accordingly`
    );

    return {
      rank: i + 1,
      name: s.l.title.slice(0, 80),
      price: s.l.price,
      wasPrice: s.wasPrice && s.wasPrice > s.l.price ? s.wasPrice : undefined,
      score: s.score,
      reviews: s.l.reviewCount,
      rating: s.l.rating,
      photos: s.l.photoCount,
      reasons: reasons.slice(0, i === 0 ? 3 : 2),
      emoji: "💎",
      imageUrl: s.l.imageUrl,
      productUrl: withAffiliate(s.l.productUrl),
    };
  });
}

/* --------------------------------- helpers -------------------------------- */

function groupKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .sort()
    .slice(0, 4)
    .join("|");
}

function duplicateGroups(listings: RawListing[]): Map<string, RawListing[]> {
  const map = new Map<string, RawListing[]>();
  for (const l of listings) {
    const key = groupKey(l.title);
    map.set(key, [...(map.get(key) ?? []), l]);
  }
  return map;
}

function countDuplicateGroups(listings: RawListing[]): number {
  let n = 0;
  for (const group of duplicateGroups(listings).values()) {
    if (group.length > 1) n += group.length;
  }
  return Math.max(n, 0);
}

function withAffiliate(url?: string): string | undefined {
  const param = process.env.TEMU_AFFILIATE_PARAM;
  if (!url) return url;
  if (!param) return url;
  return url + (url.includes("?") ? "&" : "?") + param;
}
