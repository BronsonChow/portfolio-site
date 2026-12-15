// services/units-sample.js: the cook, using the sample_units array in memory.
// Same function names and same answers as the Supabase version,
// so the routes cannot tell the difference. The token goes unused: there is no database to check it.
//
// Heads up: on Vercel this array starts fresh whenever Vercel starts a new copy
// of the API, so units you add here will not stick around. Supabase fixes that.

import { sample_units } from "../data/crusade.js";

// Deep copy, so edits here never touch the original array.
let units = structuredClone(sample_units);
let nextId = Math.max(0, ...units.map((unit) => unit.id)) + 1;

// Drop user_id on the way out, like the Supabase version does.
const strip = ({ user_id, ...unit }) => unit;

// Same filter / sort / paging as the Supabase version.
export async function listUnits({ name, sort = "id", order = "asc", limit, offset = 0 } = {}) {
  const needle = name?.toLowerCase();
  const found = needle ? units.filter((u) => u.name.toLowerCase().includes(needle)) : [...units];

  const direction = order === "desc" ? -1 : 1;
  found.sort((a, b) => {
    const x = a[sort];
    const y = b[sort];
    const diff = typeof x === "string" ? x.localeCompare(y) : x - y;
    return diff * direction || a.id - b.id;
  });

  const end = limit === undefined ? undefined : offset + limit;
  return found.slice(offset, end).map(strip);
}

export async function getUnit(id) {
  const unit = units.find((u) => u.id === id);
  return unit ? strip(unit) : null;
}

export async function createUnit(_token, unit) {
  const saved = { id: nextId++, ...unit };
  units.push(saved);
  return strip(saved);
}

export async function updateUnit(_token, id, userId, changes) {
  const unit = units.find((u) => u.id === id && u.user_id === userId);
  if (!unit) return null;
  Object.assign(unit, changes);
  return strip(unit);
}

export async function deleteUnit(_token, id, userId) {
  const before = units.length;
  units = units.filter((unit) => !(unit.id === id && unit.user_id === userId));
  return units.length < before;
}
