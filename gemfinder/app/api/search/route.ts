import { NextRequest, NextResponse } from "next/server";
import { getCached, setCached, normalizeQuery } from "@/lib/cache";
import { consumeSearch } from "@/lib/ratelimit";
import { fetchListings } from "@/lib/datasource";
import { scoreListings } from "@/lib/scoring";

export const maxDuration = 60;

/**
 * The GemFinder pipeline:
 *   1. normalize query → check cache (7-day TTL) → cached results are instant and free
 *   2. cache miss → rate limit (3 free uncached searches/day per IP)
 *   3. pull 20–30 listings with review text from the data source
 *   4. one batched Claude call scores the lot → top 3 with evidence
 *   5. store in cache, return
 */
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("q") ?? "";
  const query = normalizeQuery(raw);

  if (!query || query.length < 2) {
    return NextResponse.json({ error: "Missing or too-short query" }, { status: 400 });
  }
  if (query.length > 200) {
    return NextResponse.json({ error: "Query too long" }, { status: 400 });
  }

  try {
    const cached = await getCached(query);
    if (cached) {
      return NextResponse.json({ ...cached, cached: true });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const { allowed, remaining } = await consumeSearch(ip);
    if (!allowed) {
      return NextResponse.json(
        { error: "Daily free search limit reached. Try again tomorrow!" },
        { status: 429 }
      );
    }

    const listings = await fetchListings(query);
    if (listings.length === 0) {
      return NextResponse.json(
        { error: "No listings found for that search." },
        { status: 404 }
      );
    }

    const result = await scoreListings(query, listings);
    await setCached(query, result);

    return NextResponse.json({ ...result, cached: false, remaining });
  } catch (err) {
    console.error("Search pipeline error:", err);
    return NextResponse.json(
      { error: "Something went wrong sifting Temu. Try again in a minute." },
      { status: 500 }
    );
  }
}
