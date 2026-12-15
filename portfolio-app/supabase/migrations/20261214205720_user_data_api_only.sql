-- user_data is now only reached through crusheet-api's /api/user-data, which uses the
-- secret key and checks the user's token itself. Browsers lose direct access.

drop policy "Users can read their own data" on public.user_data;
drop policy "Users can add their own data" on public.user_data;
drop policy "Users can change their own data" on public.user_data;
drop policy "Users can delete their own data" on public.user_data;

revoke all on public.user_data from anon, authenticated;
grant select, insert, update, delete on public.user_data to service_role;

-- Row level security stays on with no policies, so the publishable key can never
-- read or write a row, even if a grant is added back by mistake.
