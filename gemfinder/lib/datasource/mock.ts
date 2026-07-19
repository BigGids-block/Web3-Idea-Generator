import type { RawListing } from "../types";

/**
 * Mock data source — deterministic, plausible Temu-style listings with real
 * review text so the whole pipeline (including AI scoring) can be exercised
 * before Step 0 (Apify / affiliate API) is resolved.
 *
 * Deterministic per query: the same search always yields the same listings,
 * which also makes the cache layer observable in dev.
 */

const ADJECTIVES = ["Upgraded", "Premium", "Portable", "Heavy-Duty", "Slim", "2-Pack", "Pro", "Mini"];
const SUFFIXES = ["with Storage Case", "for Home & Travel", "USB Rechargeable", "Anti-Slip", "New Version", "Multifunctional", ""];

const GOOD_REVIEWS = [
  "Better than expected for the price, feels solid and well made",
  "Exactly as pictured, arrived fast and works perfectly",
  "Bought a second one for my sister, quality is honestly surprising",
  "Been using it daily for two months and no issues at all",
  "Looks way more expensive than it is, very happy",
  "Material feels premium, not cheap or flimsy like I feared",
  "Does exactly what it says, would buy again",
  "The photos don't do it justice, nicer in person",
];

const MIXED_REVIEWS = [
  "Good for the price but the packaging was a bit dented",
  "Works fine, shipping took longer than expected though",
  "Decent quality, slightly smaller than I imagined from the photos",
  "It's okay — does the job but nothing amazing",
];

const BAD_REVIEWS = [
  "Stopped working after a week, disappointed",
  "Cheaply made, you get what you pay for",
  "Color was different from the listing photos",
  "Broke on first use, requesting a refund",
];

// FNV-1a — cheap deterministic hash for seeding
function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function titleCase(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function searchMock(query: string): Promise<RawListing[]> {
  const rand = mulberry32(hash(query.toLowerCase().trim()));
  const count = 20 + Math.floor(rand() * 10); // 20–29 listings
  const base = titleCase(query.replace(/under \$?\d+/i, "").trim() || "Gadget");

  const listings: RawListing[] = [];
  // A few "duplicate factory" groups sharing a base product at different prices
  const dupeGroups = 2 + Math.floor(rand() * 3);

  for (let i = 0; i < count; i++) {
    const adj = ADJECTIVES[Math.floor(rand() * ADJECTIVES.length)];
    const suf = SUFFIXES[Math.floor(rand() * SUFFIXES.length)];
    const inDupeGroup = i < dupeGroups * 2;
    const groupId = inDupeGroup ? Math.floor(i / 2) : -1;

    const basePrice = 2 + rand() * 18;
    const price = inDupeGroup
      ? +(basePrice * (1 + (i % 2) * (0.2 + rand() * 0.5))).toFixed(2)
      : +basePrice.toFixed(2);

    const quality = rand(); // hidden quality factor drives rating + review mix
    const rating = +(3.9 + quality * 1.0).toFixed(1);
    const reviewCount = Math.floor(50 + rand() * 5000);

    const reviews: string[] = [];
    const n = 8 + Math.floor(rand() * 8);
    for (let r = 0; r < n; r++) {
      const roll = rand();
      const pool =
        roll < quality * 0.85 ? GOOD_REVIEWS : roll < 0.85 ? MIXED_REVIEWS : BAD_REVIEWS;
      reviews.push(pool[Math.floor(rand() * pool.length)]);
    }

    listings.push({
      id: `mock-${hash(query)}-${i}`,
      title: inDupeGroup
        ? `${base} ${ADJECTIVES[groupId % ADJECTIVES.length]} ${SUFFIXES[groupId % SUFFIXES.length]}`.trim()
        : `${adj} ${base} ${suf}`.trim(),
      price,
      rating,
      reviewCount,
      photoCount: Math.floor(reviewCount * (0.05 + rand() * 0.15)),
      productUrl: `https://www.temu.com/search_result.html?search_key=${encodeURIComponent(query)}`,
      reviews,
    });
  }

  // Simulate network latency so the sifting animation feels real in dev
  await new Promise((r) => setTimeout(r, 600));
  return listings;
}
