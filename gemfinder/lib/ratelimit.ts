import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const LIMIT = parseInt(process.env.FREE_SEARCHES_PER_DAY ?? "3", 10) || 3;

let supabase: SupabaseClient | null | undefined;

function getSupabase(): SupabaseClient | null {
  if (supabase !== undefined) return supabase;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  supabase = url && key ? createClient(url, key) : null;
  return supabase;
}

// Per-instance fallback for dev; use Supabase in production.
const memoryCounts = new Map<string, { day: string; count: number }>();

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Consume one search for this IP. Returns { allowed, remaining }.
 * Only called on cache misses — cached searches are free by design
 * (they cost nothing, so they don't burn the user's daily quota).
 */
export async function consumeSearch(
  ip: string
): Promise<{ allowed: boolean; remaining: number }> {
  const day = today();
  const sb = getSupabase();

  if (!sb) {
    const entry = memoryCounts.get(ip);
    const count = entry && entry.day === day ? entry.count : 0;
    if (count >= LIMIT) return { allowed: false, remaining: 0 };
    memoryCounts.set(ip, { day, count: count + 1 });
    return { allowed: true, remaining: LIMIT - count - 1 };
  }

  const { data } = await sb
    .from("rate_limits")
    .select("count")
    .eq("ip", ip)
    .eq("day", day)
    .maybeSingle();

  const count = data?.count ?? 0;
  if (count >= LIMIT) return { allowed: false, remaining: 0 };

  await sb.from("rate_limits").upsert({ ip, day, count: count + 1 });
  return { allowed: true, remaining: LIMIT - count - 1 };
}
