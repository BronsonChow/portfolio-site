// data/crusade.js: plain-JS copy of portfolio-app/data/crusade.ts.
// Plain JS (not .ts) so Vercel imports it without any TypeScript step.
// The types live in JSDoc comments so editors still check them.
// Keep this in sync with portfolio-app/data/crusade.ts.

/**
 * @typedef {object} Weapon
 * @property {string} name
 * @property {string[] | null} abilities
 * @property {number | "Melee"} range
 * @property {number | string} attacks
 * @property {number} skill
 * @property {number} strength
 * @property {number} armor_pen  0 or less: a positive value sent to the API is stored as its negative
 * @property {number | string} damage
 */

/**
 * Free-text entry (placeholder wargear / ability descriptions).
 * @typedef {{ desc: string }} Note
 */

/**
 * @typedef {object} Unit
 * @property {number} id
 * @property {string} name
 * @property {number} movement
 * @property {number} toughness
 * @property {number} save
 * @property {number | null} save_invul
 * @property {number} wounds
 * @property {(Weapon | Note)[]} [wargear]
 * @property {Note[]} [abilities]
 */

/**
 * @param {Weapon | Note} entry
 * @returns {entry is Weapon}
 */
export function is_weapon(entry) {
  return "name" in entry;
}

/** @type {Unit[]} */
export const sample_units = [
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
        name: "Fin Funnels",
        abilities: ["Ability 1", "Ability 2"],
        range: 12,
        attacks: 6,
        skill: 2,
        strength: 50,
        armor_pen: -3,
        damage: "1d20",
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
