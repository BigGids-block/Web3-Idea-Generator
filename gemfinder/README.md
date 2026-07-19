# GemFinder 💎

AI deal-finder for Temu. Tell it what you want; it pulls 20–30 listings, reads the
review text, compares duplicate listings, and returns the 3 best quality-per-dollar
picks — each with cited evidence.

## Architecture

```
/api/search?q=...
  1. normalize query → check Supabase cache (7-day TTL) → cached = instant, $0
  2. cache miss → rate limit (3 free uncached searches/day per IP)
  3. data source pulls 20–30 listings WITH review text
       DATA_SOURCE=mock   → deterministic fake listings (default; works offline)
       DATA_SOURCE=apify  → your Apify Temu-scraper actor (Step 0)
  4. ONE batched Claude call scores everything → top 3 + evidence
       (no ANTHROPIC_API_KEY? a heuristic scorer keeps the app functional)
  5. store in cache, return to the frontend
```

Everything degrades gracefully: with **zero env vars set** the app runs end-to-end
on mock data, in-memory cache, and heuristic scoring — so you can develop the UX
while Step 0 (real data) is being resolved.

## Quick start

```bash
cd gemfinder
npm install
cp .env.example .env.local   # fill in what you have; empty is fine for dev
npm run dev                  # http://localhost:3000
```

## Going live, in order

1. **Step 0 — real data.** Test Apify Temu scrapers (must return review TEXT).
   When one works: set `DATA_SOURCE=apify`, `APIFY_TOKEN`, `APIFY_ACTOR_ID`, and
   adjust the field mapping in `lib/datasource/apify.ts` (`mapItem()`) to that
   actor's output shape. If you get Temu affiliate/partner API access instead,
   add a third adapter next to `apify.ts` — the interface is just
   `(query) => RawListing[]`.
2. **AI scoring.** Set `ANTHROPIC_API_KEY`. Model defaults to the one from the
   prototype (`claude-sonnet-4-6`, ~$0.03–0.08 per uncached search); override
   with `ANTHROPIC_MODEL`.
3. **Supabase.** Create a free project, run `supabase/schema.sql` in the SQL
   editor, set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`. This makes the
   cache and rate limiting real (the in-memory fallback doesn't persist on
   serverless).
4. **Deploy on Vercel.** Import the repo, set **Root Directory** to `gemfinder`,
   add the env vars. Done.
5. **Monetization knobs.** `TEMU_AFFILIATE_PARAM` is appended to every
   "View on Temu" link; `FREE_SEARCHES_PER_DAY` is the future paywall boundary.

## Costs (until serious traffic)

| Piece | Cost |
|---|---|
| Vercel + Supabase | free tiers |
| Apify | ~$30–50/mo |
| Claude API | ~$0.03–0.08 per **uncached** search (cache hits are $0) |

## File map

- `app/page.tsx` — the prototype UI, ported (search box wired to `/api/search`,
  real product images with emoji fallback, affiliate links)
- `app/api/search/route.ts` — the pipeline
- `lib/datasource/` — pluggable data sources (`mock`, `apify`)
- `lib/scoring.ts` — batched Claude scoring + heuristic fallback
- `lib/cache.ts`, `lib/ratelimit.ts` — Supabase with in-memory dev fallback
- `supabase/schema.sql` — run once in Supabase
- `app/opengraph-image.tsx` — OG share card
