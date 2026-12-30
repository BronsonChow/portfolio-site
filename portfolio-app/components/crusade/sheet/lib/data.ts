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

export type Note = { desc: string };
export type UnitAbility = { name: string; desc: string };
export type Composition = {
  models: number;
  supply_limit: number;
  desc?: string;
  add_on?: boolean;
};

export type Abilities = {
  core: string[];
  faction: string | null;
  unit: UnitAbility[];
};

export type Unit = {
  id: number;
  name: string;
  original_name?: string;
  movement: number;
  toughness: number;
  save: number;
  save_invul: number | null;
  wounds: number;
  composition: Composition[];
  chosen_size?: number;
  chosen_add_ons?: number[];
  composition_desc?: string[];
  leader: string[] | null;
  orders?: number;
  orders_desc?: string;
  keywords: string[];
  notes?: string;
  wargear?: (Weapon | Note)[];
  wargear_options?: string[];
  abilities?: Abilities;
  det_abilities?: string[] | null;
  hidden_sections?: string[];
  hidden?: boolean;
};

export function base_name(name: string) {
  return name.replace(/ \(\d+\)$/, "");
}

export function renamed_from(unit: Unit | undefined) {
  const original = unit?.original_name;
  return original && original !== base_name(unit.name) ? original : undefined;
}

export function is_weapon(entry: Weapon | Note): entry is Weapon {
  return "name" in entry;
}

export function unit_sizes(unit: Unit) {
  return unit.composition.flatMap((size, index) => (size.add_on ? [] : [{ ...size, index }]));
}

export function unit_add_ons(unit: Unit) {
  return unit.composition.flatMap((size, index) =>
    size.add_on ? [{ ...size, index, on: unit.chosen_add_ons?.includes(index) ?? false }] : [],
  );
}

export function unit_supply(unit: Unit) {
  const sizes = unit_sizes(unit);
  const picked = sizes.find((size) => size.index === unit.chosen_size) ?? sizes[0];
  const added = unit_add_ons(unit).reduce((sum, add_on) => sum + (add_on.on ? add_on.supply_limit : 0), 0);
  return (picked?.supply_limit ?? 0) + added;
}

export type SheetAbilities = {
  abilities: Abilities | null;
  orders: string | null;
};

export type SheetUnitDetails = SheetAbilities & {
  wargear: Weapon[];
  leader: string[];
  composition: string[];
  wargear_options: string[];
  supply_limits: Composition[];
  keywords: string[];
  detachment_abilities: string[];
};

export type SheetUnit = {
  key: string;
  datasheet_id: string;
  name: string;
  factions?: string[];
  movement: string;
  toughness: string;
  save: string;
  save_invul: string | null;
  wounds: string;
};

function sheet_number(value: string) {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function sheet_unit_to_unit(unit: SheetUnit, details: SheetUnitDetails): Omit<Unit, "id"> {
  const { wargear, wargear_options, abilities, orders, leader, composition, supply_limits, keywords, detachment_abilities } = details;
  return {
    name: unit.name,
    movement: sheet_number(unit.movement),
    toughness: sheet_number(unit.toughness),
    save: sheet_number(unit.save),
    save_invul: unit.save_invul === null ? null : sheet_number(unit.save_invul),
    wounds: sheet_number(unit.wounds),
    composition: supply_limits,
    ...(composition.length > 0 && { composition_desc: composition }),
    leader: leader.length > 0 ? leader : null,
    ...(orders && { orders_desc: orders }),
    keywords,
    ...(wargear.length > 0 && { wargear }),
    ...(wargear_options.length > 0 && { wargear_options }),
    abilities: abilities ?? undefined,
    det_abilities: detachment_abilities.length > 0 ? detachment_abilities : null,
  };
}
