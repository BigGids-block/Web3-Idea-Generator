import type { RawListing } from "../types";

/**
 * Apify data source (Step 0 of the build plan).
 *
 * Uses Apify's synchronous run endpoint: starts the actor with the search
 * query and returns the dataset items in one call. Works with any Temu
 * scraper actor from apify.com — set APIFY_ACTOR_ID to the actor you tested.
 *
 * IMPORTANT: field names vary per actor. Adjust mapItem() below once you've
 * run your chosen actor and inspected its output. The critical requirement:
 * the actor must return review TEXT, not just star counts.
 */
export async function searchApify(query: string): Promise<RawListing[]> {
  const token = process.env.APIFY_TOKEN;
  const actorId = process.env.APIFY_ACTOR_ID;
  if (!token || !actorId) {
    throw new Error(
      "DATA_SOURCE=apify but APIFY_TOKEN / APIFY_ACTOR_ID are not set"
    );
  }

  const url = `https://api.apify.com/v2/acts/${encodeURIComponent(
    actorId
  )}/run-sync-get-dataset-items?token=${token}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      // Common input shape for search-style actors; adjust to your actor's schema.
      searchQueries: [query],
      maxItems: 30,
      includeReviews: true,
      maxReviewsPerItem: 20,
    }),
    // Actor runs can take a while; Vercel functions allow up to 60s on hobby.
    signal: AbortSignal.timeout(55_000),
  });

  if (!res.ok) {
    throw new Error(`Apify request failed: ${res.status} ${await res.text()}`);
  }

  const items: unknown[] = await res.json();
  return items.map(mapItem).filter((l): l is RawListing => l !== null);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapItem(item: any): RawListing | null {
  const title = item.title ?? item.name ?? item.productName;
  const price = num(item.price ?? item.salePrice ?? item.priceValue);
  if (!title || price === null) return null;

  const reviews: string[] = (item.reviews ?? item.comments ?? [])
    .map((r: any) => (typeof r === "string" ? r : r.text ?? r.content ?? r.comment))
    .filter(Boolean);

  return {
    id: String(item.id ?? item.productId ?? item.goodsId ?? title),
    title,
    price,
    rating: num(item.rating ?? item.averageRating) ?? 0,
    reviewCount: num(item.reviewCount ?? item.reviewsCount ?? item.sales) ?? reviews.length,
    photoCount: num(item.photoReviewCount ?? item.imageReviewCount) ?? 0,
    imageUrl: item.imageUrl ?? item.image ?? item.thumbnail ?? undefined,
    productUrl: item.url ?? item.productUrl ?? item.link ?? undefined,
    reviews,
  };
}

function num(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = parseFloat(v.replace(/[^0-9.]/g, ""));
    if (Number.isFinite(n)) return n;
  }
  return null;
}
