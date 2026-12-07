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
  // The sheet's wording when "N models" isn't enough, e.g. "1 Spanner and 4 Burna Boyz" or "Attack Bike".
  desc?: string;
  // An optional extra on top of another option (shown as "+55").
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
  movement: number;
  toughness: number;
  save: number;
  save_invul: number | null;
  wounds: number;
  composition: Composition[];
  // The sheet's composition lines (e.g. "1 Boss Nob", "9-19 Boyz") for units added from Search And Add.
  composition_desc?: string[];
  leader: string[] | null;
  orders?: number;
  orders_desc?: string;
  keywords: string[];
  notes?: string;
  wargear?: (Weapon | Note)[];
  abilities?: Abilities;
  det_abilities?: string[] | null;
};

export function is_weapon(entry: Weapon | Note): entry is Weapon {
  return "name" in entry;
}

export const sample_units: Unit[] = [
  {
    id: 2607,
    name: "Cadian Castellan (sample)",
    movement: 6,
    toughness: 3,
    save: 5,
    save_invul: 5,
    wounds: 4,
    composition: [{ models: 1, supply_limit: 55 }],
    leader: ["Cadian Shock Troops", "Kasrkin"],
    orders: 2,
    keywords: ["Infantry", "Character", "Grenades", "Imperium", "Officer", "Cadian Castellan"],
    wargear: [
      {
        name: "Boltgun",
        abilities: ["RAPID FIRE 1"],
        range: 24,
        attacks: 1,
        skill: 3,
        strength: 4,
        armor_pen: 0,
        damage: 1,
      },
      {
        name: "Bolt Pistol",
        abilities: ["PISTOL"],
        range: 12,
        attacks: 1,
        skill: 3,
        strength: 4,
        armor_pen: 0,
        damage: 1,
      },
      {
        name: "Laspistol",
        abilities: ["PISTOL"],
        range: 12,
        attacks: 1,
        skill: 3,
        strength: 3,
        armor_pen: 0,
        damage: 1,
      },
      {
        name: "Plasma Pistol - Standard",
        abilities: ["PISTOL"],
        range: 12,
        attacks: 1,
        skill: 3,
        strength: 7,
        armor_pen: -2,
        damage: 1,
      },
      {
        name: "Plasma Pistol - Supercharge",
        abilities: ["HAZARDOUS", "PISTOL"],
        range: 12,
        attacks: 1,
        skill: 3,
        strength: 8,
        armor_pen: -3,
        damage: 2,
      },
      {
        name: "Chainsword",
        abilities: null,
        range: "Melee",
        attacks: 5,
        skill: 3,
        strength: 3,
        armor_pen: 0,
        damage: 1,
      },
      {
        name: "Close Combat Weapon",
        abilities: null,
        range: "Melee",
        attacks: 3,
        skill: 3,
        strength: 3,
        armor_pen: 0,
        damage: 1,
      },
      {
        name: "Power Fist",
        abilities: null,
        range: "Melee",
        attacks: 3,
        skill: 3,
        strength: 6,
        armor_pen: -2,
        damage: 2,
      },
      {
        name: "Power Weapon",
        abilities: null,
        range: "Melee",
        attacks: 4,
        skill: 3,
        strength: 4,
        armor_pen: -2,
        damage: 1,
      },
    ],
    abilities: {
      core: ["Leader"],
      faction: "Voice of Command",
      unit: [
        { name: "Senior Officer", desc: "While this model is leading a unit, ranged weapons equipped by models in that unit have the [SUSTAINED HITS 1] ability." },
        { name: "Get Back in the Fight", desc: "While this model is leading a unit, that unit is eligible to shoot in a turn in which it Fell Back." },
      ],
    },
    det_abilities: [
      "Only the Best",
      "Artillery Support",
      "Armoured Fist",
      "Ruthless Discipline",
      "Squadron Command",
      "Get Down!",
    ],
  },
  {
    id: 8002,
    name: "Average guy (sample)",
    movement: 2,
    toughness: 1,
    save: 6,
    save_invul: null,
    wounds: 1,
    composition: [
      { models: 5, supply_limit: 55 },
      { models: 10, supply_limit: 110 },
    ],
    leader: null,
    keywords: ["Infantry"],
    wargear: [
      { desc: "He's just an average guy." },
    ],
  },
];

export type SheetAbilities = {
  abilities: Abilities | null;
  orders: string | null;
};

export type SheetUnitDetails = SheetAbilities & {
  wargear: Weapon[];
  leader: string[];
  composition: string[];
  supply_limits: Composition[];
  keywords: string[];
  detachment_abilities: string[];
};

export type SheetUnit = {
  key: string;
  datasheet_id: string;
  name: string;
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
  const { wargear, abilities, orders, leader, composition, supply_limits, keywords, detachment_abilities } = details;
  return {
    name: unit.name,
    movement: sheet_number(unit.movement),
    toughness: sheet_number(unit.toughness),
    save: sheet_number(unit.save),
    save_invul: unit.save_invul === null ? null : sheet_number(unit.save_invul),
    wounds: sheet_number(unit.wounds),
    composition: supply_limits,
    ...(composition.length > 0 && { composition_desc: composition }),
    leader,
    ...(orders && { orders_desc: orders }),
    keywords,
    wargear,
    abilities: abilities ?? undefined,
    det_abilities: detachment_abilities.length > 0 ? detachment_abilities : null,
  };
}
