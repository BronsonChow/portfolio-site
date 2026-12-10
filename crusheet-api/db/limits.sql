-- db/limits.sql: abuse protection for the Crusade Sheet API.
-- Run it once in the Supabase dashboard: SQL Editor, New query, paste, Run.
-- Safe to run again: it replaces the functions and recreates the trigger.
-- After running it, regenerate types/database.types.ts (see data/supabase.ts).
--
-- 1. A cap on how many units one user can own.
--    It lives in the database, not the API, because the RLS policies in db/schema.sql let a
--    logged-in user insert units straight into Supabase without going through the API.
-- 2. Counters for the API's rate limits (middleware/rate-limit.ts).
--    Vercel runs several copies of the API that share no memory, so the counts live here.

-- ---------------------------------------------------------------------------
-- 1. At most 500 units per user. Seeded units (user_id null) don't count.

create or replace function public.enforce_unit_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  max_units constant integer := 500; -- change here, then run this file again
begin
  if new.user_id is null then
    return new;
  end if;

  -- Two inserts for the same user at the same moment would both count 499 and both get in.
  -- This lock makes the second one wait until the first is saved, so it counts 500.
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));

  if (select count(*) from public.units where user_id = new.user_id) >= max_units then
    -- UL001 is our own error code. middleware/errors.js turns it into a 403.
    raise exception using
      errcode = 'UL001',
      message = format('You can have at most %s units. Delete one before adding another.', max_units);
  end if;

  return new;
end;
$$;

drop trigger if exists units_limit_per_user on public.units;
create trigger units_limit_per_user
  before insert on public.units
  for each row execute function public.enforce_unit_limit();

-- ---------------------------------------------------------------------------
-- 2. Rate limit counters: one row per key per time window.
-- key is chosen by the API, e.g. "read:ip:203.0.113.7" or "write:user:<uuid>".

create table if not exists public.rate_limits (
  key           text        not null,
  window_start  timestamptz not null,
  hits          integer     not null,
  primary key (key, window_start)
);

-- RLS on with no policies: nobody can touch it with the public key.
-- The API uses the secret key, which skips RLS.
alter table public.rate_limits enable row level security;

-- Counts one request for `key` in the current window and returns the count so far.
-- Windows are fixed: with 60 seconds they start on each whole minute.
create or replace function public.rate_limit_hit(p_key text, p_window_seconds integer)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  current_window timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  hit_count integer;
begin
  -- One statement, so two requests at once can't both read the same count.
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, current_window, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning r.hits into hit_count;

  -- Now and then, clear out old windows so the table stays small.
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return hit_count;
end;
$$;

-- Only the API (secret key) may call it. Otherwise anyone could fill up someone else's limit.
revoke all on function public.rate_limit_hit(text, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer) to service_role;
