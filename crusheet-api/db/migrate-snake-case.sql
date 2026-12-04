-- db/migrate-snake-case.sql: moves an existing units table to the snake_case field names.
-- Run it once in the Supabase dashboard (SQL Editor, New query, paste, Run), then
-- regenerate types/database.types.ts (see data/supabase.ts).
-- Safe to run again: each step skips rows and columns that are already converted.
-- It runs as one transaction, so if any step fails nothing changes.
--
--   column       invuln_save -> save_invul
--   weapon keys  Name, Abilities, Range, A, BS, S, AP, D
--             -> name, abilities, range, attacks, skill, strength, armor_pen, damage
--   note keys    Desc -> desc
--   armor_pen    stored as a number, 0 or less ("-3" and 3 both become -3)

begin;

do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'units' and column_name = 'invuln_save') then
    alter table public.units rename column invuln_save to save_invul;
  end if;
  -- The check keeps working after the column rename. This only renames it to match.
  if exists (select 1 from pg_constraint where conname = 'units_invuln_save_check') then
    alter table public.units rename constraint units_invuln_save_check to units_save_invul_check;
  end if;
end $$;

-- Old weapons are the entries with a "Name" key, old notes the ones with "Desc".
-- Anything else (already converted) is kept as it is.
-- An AP that is not a whole number (e.g. "-1/-2") stops the script: fix that row first.
update public.units
set
  wargear = coalesce((
    select jsonb_agg(
      case
        when e ? 'Name' then jsonb_build_object(
          'name',      e -> 'Name',
          'abilities', coalesce(e -> 'Abilities', 'null'::jsonb),
          'range',     e -> 'Range',
          'attacks',   e -> 'A',
          'skill',     e -> 'BS',
          'strength',  e -> 'S',
          'armor_pen', to_jsonb(-abs((e ->> 'AP')::integer)),
          'damage',    e -> 'D'
        )
        when e ? 'Desc' then jsonb_build_object('desc', e -> 'Desc')
        else e
      end
      order by idx)
    from jsonb_array_elements(wargear) with ordinality as entries(e, idx)
  ), '[]'::jsonb),
  abilities = coalesce((
    select jsonb_agg(
      case when a ? 'Desc' then jsonb_build_object('desc', a -> 'Desc') else a end
      order by idx)
    from jsonb_array_elements(abilities) with ordinality as entries(a, idx)
  ), '[]'::jsonb)
where wargear::text ~ '"(Name|Desc)"' or abilities::text ~ '"Desc"';

commit;
