-- GemFinder Supabase schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query).

-- 7-day search result cache: identical searches are served instantly at $0.
create table if not exists search_cache (
  query      text primary key,
  result     jsonb not null,
  created_at timestamptz not null default now()
);

-- Daily free-search counter per IP (the future paywall boundary).
create table if not exists rate_limits (
  ip    text not null,
  day   date not null,
  count int  not null default 0,
  primary key (ip, day)
);

-- The app uses the service-role key from the server only, so RLS can stay
-- enabled with no public policies (nothing is exposed to the anon key).
alter table search_cache enable row level security;
alter table rate_limits  enable row level security;

-- Optional housekeeping: purge stale cache rows and old rate-limit days.
-- Schedule via Supabase cron (Dashboard → Database → Cron Jobs):
--   select cron.schedule('gemfinder-cleanup', '0 4 * * *', $$
--     delete from search_cache where created_at < now() - interval '14 days';
--     delete from rate_limits  where day < current_date - 7;
--   $$);
