import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SearchResult } from "./types";

const TTL_MS =
  (parseInt(process.env.CACHE_TTL_DAYS ?? "7", 10) || 7) * 24 * 60 * 60 * 1000;

let supabase: SupabaseClient | null | undefined;

function getSupabase(): SupabaseClient | null {
  if (supabase !== undefined) return supabase;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  supabase = url && key ? createClient(url, key) : null;
  return supabase;
}

// In-memory fallback for local dev without Supabase. Note: on serverless this
// only survives per-instance — configure Supabase before launch.
const memoryCache = new Map<string, { result: SearchResult; at: number }>();

export function normalizeQuery(q: string): string {
  return q.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function getCached(query: string): Promise<SearchResult | null> {
  const sb = getSupabase();
  if (!sb) {
    const hit = memoryCache.get(query);
    if (hit && Date.now() - hit.at < TTL_MS) return hit.result;
    return null;
  }

  const { data, error } = await sb
    .from("search_cache")
    .select("result, created_at")
    .eq("query", query)
    .maybeSingle();
  if (error || !data) return null;
  if (Date.now() - new Date(data.created_at).getTime() > TTL_MS) return null;
  return data.result as SearchResult;
}

export async function setCached(query: string, result: SearchResult): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    memoryCache.set(query, { result, at: Date.now() });
    return;
  }
  await sb
    .from("search_cache")
    .upsert({ query, result, created_at: new Date().toISOString() });
}
