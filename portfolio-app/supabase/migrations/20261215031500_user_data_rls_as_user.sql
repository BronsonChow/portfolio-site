-- crusheet-api now reaches user_data as the logged-in user (publishable key + their token),
-- so row level security decides. This brings back the "own rows" policies that
-- user_data_api_only dropped. Visitors (anon) still get nothing.

alter table public.user_data enable row level security;

drop policy if exists "Users can read their own data" on public.user_data;
create policy "Users can read their own data"
  on public.user_data for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own data" on public.user_data;
create policy "Users can add their own data"
  on public.user_data for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can change their own data" on public.user_data;
create policy "Users can change their own data"
  on public.user_data for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own data" on public.user_data;
create policy "Users can delete their own data"
  on public.user_data for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;
