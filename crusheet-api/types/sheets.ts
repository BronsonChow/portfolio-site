// types/sheets.ts: what the /api/sheets routes send back.
// Copied from portfolio-app/components/crusade/sheet/lib/data.ts, which reads these responses.
// The API is its own package and can't import from portfolio-app, so keep the two in step.

export type SheetUnit = {
  key: string; // datasheet_id-line, unique per model profile
  datasheet_id: string;
  name: string;
  factions: string[]; // in A to Z order, empty when the sheet has none
  movement: string;
  toughness: string;
  save: string;
  save_invul: string | null; // "4+", or null when there is none
  wounds: string;
};

export type Weapon = {
  name: string;
  abilities: string[] | null;
  range: number | "Melee" | null;
  attacks: number | string;
  skill: number | null;
  strength: number | string;
  armor_pen: number;
  damage: number | string;
};

export type UnitAbility = { name: string; desc: string };

export type Abilities = {
  core: string[];
  faction: string | null;
  unit: UnitAbility[];
};

export type SheetAbilities = {
  abilities: Abilities | null;
  orders: string | null;
};

export type Composition = {
  models: number;
  supply_limit: number;
  desc?: string; // the sheet's wording when "N models" isn't enough
  add_on?: boolean; // an optional extra on top of another option ("+55")
};
