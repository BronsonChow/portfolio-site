-- One JSON document per user per dataset (e.g. key = 'crusade-lab5').
create table public.user_data (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key),
  -- keeps one runaway client from storing huge documents (about 1 MB)
  constraint user_data_size check (pg_column_size(data) <= 1048576)
);

-- The publishable key in the browser is public, so row level security is what
-- stops one user from reading or changing another user's data.
alter table public.user_data enable row level security;

create policy "Users can read their own data"
  on public.user_data for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own data"
  on public.user_data for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can change their own data"
  on public.user_data for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own data"
  on public.user_data for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.user_data to authenticated;

-- updated_at is set by the database, so every client compares versions by
-- the same clock.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger user_data_set_updated_at
  before update on public.user_data
  for each row execute function public.set_updated_at();
