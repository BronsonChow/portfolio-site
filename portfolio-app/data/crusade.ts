export type Weapon = {
  name: string;
  abilities: string[] | null;
  range: number | "Melee";
  attacks: number | string;
  skill: number;
  strength: number;
  armor_pen: number;
  damage: number | string;
};

// free-text entry (placeholder wargear / ability descriptions)
export type Note = { desc: string };

export type Unit = {
  id: number;
  name: string;
  movement: number;
  toughness: number;
  save: number;
  save_invul: number | null;
  wounds: number;
  wargear?: (Weapon | Note)[];
  abilities?: Note[];
};

export function is_weapon(entry: Weapon | Note): entry is Weapon {
  return "name" in entry;
}

export const sample_units: Unit[] = [
  {
    id: 8000,
    name: "Gundam RX-93 v Nu",
    movement: 4,
    toughness: 16,
    save: 3,
    save_invul: 4,
    wounds: 20,
    wargear: [
      {
        name: "OP Lasers",
        abilities: ["Ability 1", "Ability 2"],
        range: 12,
        attacks: 20,
        skill: 2,
        strength: 50,
        armor_pen: -3,
        damage: "2d6",
      },
      {
        name: "Punch",
        abilities: null,
        range: "Melee",
        attacks: 1,
        skill: 5,
        strength: 10,
        armor_pen: 0,
        damage: 1,
      },
    ],
    abilities: [
      { desc: "Ability 1" },
      { desc: "Ability 2" },
    ],
  },
  {
    id: 8001,
    name: "Gundam RX-0 Unicorn",
    movement: 8,
    toughness: 20,
    save: 2,
    save_invul: 3,
    wounds: 10,
    wargear: [
      { desc: "Weapon stats & abilities go here." },
    ],
  },
  {
    id: 8002,
    name: "Average guy",
    movement: 2,
    toughness: 1,
    save: 6,
    save_invul: null,
    wounds: 1,
    wargear: [
      { desc: "He's just an average guy." },
    ],
  },
];