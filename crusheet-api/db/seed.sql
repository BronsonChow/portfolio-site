-- db/seed.sql: the sample_units from data/crusade.js, as rows.
-- Optional. Run AFTER schema.sql. Running it twice adds the units twice.
-- Supabase picks the ids, so they will not be 8000, 8001, 8002.

insert into public.units (user_id, name, movement, toughness, save, save_invul, wounds, wargear, abilities)
values
  (
    null, 'Gundam RX-93 v Nu', 4, 16, 3, 4, 20,
    '[
      {"name": "Fin Funnels", "abilities": ["Ability 1", "Ability 2"], "range": 12, "attacks": 6, "skill": 2, "strength": 50, "armor_pen": -3, "damage": "1d20"},
      {"name": "Punch", "abilities": null, "range": "Melee", "attacks": 1, "skill": 5, "strength": 10, "armor_pen": 0, "damage": 1}
    ]'::jsonb,
    '[{"desc": "Ability 1"}, {"desc": "Ability 2"}]'::jsonb
  ),
  (
    null, 'Average guy', 2, 1, 6, null, 1,
    '[{"desc": "He''s just an average guy."}]'::jsonb,
    '[]'::jsonb
  );
