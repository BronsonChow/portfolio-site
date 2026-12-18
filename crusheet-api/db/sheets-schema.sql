-- db/sheets-schema.sql: a copy of the Google Sheet's tabs, one table per tab.
-- Run it once in the Supabase dashboard: SQL Editor, New query, paste, Run.
-- Safe to run again: it skips what already exists and recreates the policies.
-- After running it, regenerate types/database.types.ts (see data/supabase.ts).
--
-- The naming rule, so the sync script can map a tab to its table without a lookup list:
--   table  = "sheet_" + tab name in lowercase   (Datasheets_models -> sheet_datasheets_models)
--   column = header in row 1, in lowercase      (M -> m, BS_WS -> bs_ws, inv_sv -> inv_sv)
--
-- Every value is text, exactly as the sheet has it ("6\"", "4+", "-", "TRUE", HTML in descriptions).
-- Turning it into numbers and clean text stays in the API, like the parsers do now.
--
-- sheet_row is the row number in the sheet (data starts at 2). It is the primary key because
-- no sheet column is unique everywhere (Abilities repeats an id once per faction), and
-- "order by sheet_row" gives back the sheet's order, which the parsers rely on.
--
-- The sync script replaces the whole table each time, so nothing here is edited by hand.

-- Datasheets_models: one line per model profile of a datasheet.
create table if not exists public.sheet_datasheets_models (
  sheet_row        integer primary key,
  datasheet_id     text,
  line             text,
  name             text,
  m                text, -- movement, e.g. 6"
  t                text, -- toughness
  sv               text, -- save, e.g. 4+
  inv_sv           text, -- invulnerable save, "-" or empty when none
  inv_sv_descr     text,
  w                text, -- wounds
  ld               text, -- leadership
  oc               text, -- objective control
  base_size        text,
  base_size_descr  text
);
create index if not exists sheet_datasheets_models_datasheet_id_idx
  on public.sheet_datasheets_models (datasheet_id);

-- Datasheets_models_cost: points per unit size (used for supply limits).
create table if not exists public.sheet_datasheets_models_cost (
  sheet_row     integer primary key,
  datasheet_id  text,
  line          text,
  description   text,
  cost          text -- a number, or "+55" for an add-on
);
create index if not exists sheet_datasheets_models_cost_datasheet_id_idx
  on public.sheet_datasheets_models_cost (datasheet_id);

-- Datasheets_wargear: weapon profiles of a datasheet.
create table if not exists public.sheet_datasheets_wargear (
  sheet_row        integer primary key,
  datasheet_id     text,
  line             text,
  line_in_wargear  text,
  dice             text,
  name             text,
  description      text, -- the weapon's abilities, comma separated
  range            text,
  type             text, -- Ranged or Melee
  a                text, -- attacks
  bs_ws            text, -- ballistic / weapon skill
  s                text, -- strength
  ap               text, -- armour penetration
  d                text  -- damage
);
create index if not exists sheet_datasheets_wargear_datasheet_id_idx
  on public.sheet_datasheets_wargear (datasheet_id);

-- Datasheets_abilities: which abilities a datasheet has.
-- ability_id points at sheet_abilities.id; when it is empty, name and description are the ability itself.
create table if not exists public.sheet_datasheets_abilities (
  sheet_row     integer primary key,
  datasheet_id  text,
  line          text,
  ability_id    text,
  model         text,
  name          text,
  description   text,
  type          text, -- Core, Faction, ...
  parameter     text
);
create index if not exists sheet_datasheets_abilities_datasheet_id_idx
  on public.sheet_datasheets_abilities (datasheet_id);

-- Abilities: shared abilities (Core and Faction). The same id appears once per faction.
create table if not exists public.sheet_abilities (
  sheet_row    integer primary key,
  id           text,
  name         text,
  legend       text,
  faction_id   text,
  description  text
);
create index if not exists sheet_abilities_id_idx
  on public.sheet_abilities (id);

-- Datasheets_leader: leader_id can lead the unit attached_id. Both are datasheet ids.
create table if not exists public.sheet_datasheets_leader (
  sheet_row    integer primary key,
  leader_id    text,
  attached_id  text
);
create index if not exists sheet_datasheets_leader_leader_id_idx
  on public.sheet_datasheets_leader (leader_id);

-- Datasheets_unit_composition: lines like "1 Boss Nob" and "9-19 Boyz".
create table if not exists public.sheet_datasheets_unit_composition (
  sheet_row     integer primary key,
  datasheet_id  text,
  line          text,
  description   text
);
create index if not exists sheet_datasheets_unit_composition_datasheet_id_idx
  on public.sheet_datasheets_unit_composition (datasheet_id);

-- Datasheets_options: wargear options, e.g. "This model's big choppa can be replaced with 1 power klaw."
-- description is HTML, sometimes with a list of choices.
create table if not exists public.sheet_datasheets_options (
  sheet_row     integer primary key,
  datasheet_id  text,
  line          text,
  button        text, -- always "•"
  description   text
);
create index if not exists sheet_datasheets_options_datasheet_id_idx
  on public.sheet_datasheets_options (datasheet_id);

-- Datasheets_keywords: one line per keyword per model, so keywords repeat.
create table if not exists public.sheet_datasheets_keywords (
  sheet_row           integer primary key,
  datasheet_id        text,
  keyword             text,
  model               text,
  is_faction_keyword  text -- TRUE or FALSE
);
create index if not exists sheet_datasheets_keywords_datasheet_id_idx
  on public.sheet_datasheets_keywords (datasheet_id);

-- Datasheets_detachment_abilities: which detachment abilities apply to a datasheet.
-- detachment_ability_id points at sheet_detachment_abilities.id.
create table if not exists public.sheet_datasheets_detachment_abilities (
  sheet_row              integer primary key,
  datasheet_id           text,
  detachment_ability_id  text
);
create index if not exists sheet_datasheets_detachment_abilities_datasheet_id_idx
  on public.sheet_datasheets_detachment_abilities (datasheet_id);

-- Detachment_abilities: the detachment abilities themselves.
create table if not exists public.sheet_detachment_abilities (
  sheet_row      integer primary key,
  id             text,
  faction_id     text,
  name           text,
  legend         text,
  description    text,
  detachment     text,
  detachment_id  text
);
create index if not exists sheet_detachment_abilities_id_idx
  on public.sheet_detachment_abilities (id);

-- Row Level Security: anyone may read, nobody may write.
-- The sync script and the API use the secret key, which skips these rules,
-- so only they can change the tables.
do $$
declare
  t text;
begin
  foreach t in array array[
    'sheet_datasheets_models',
    'sheet_datasheets_models_cost',
    'sheet_datasheets_wargear',
    'sheet_datasheets_abilities',
    'sheet_abilities',
    'sheet_datasheets_leader',
    'sheet_datasheets_unit_composition',
    'sheet_datasheets_options',
    'sheet_datasheets_keywords',
    'sheet_datasheets_detachment_abilities',
    'sheet_detachment_abilities'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Anyone can read" on public.%I', t);
    execute format('create policy "Anyone can read" on public.%I for select using (true)', t);
  end loop;
end $$;
