// middleware/validate.js: bouncers that check a request before the route runs.
// The shapes come from the Unit, Weapon and Note types in data/crusade.js.

// /api/units/7 is fine. /api/units/two is not.
export function checkId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: `No unit with id "${req.params.id}"` });
  }
  req.unitId = id;
  next();
}

// ---------------------------------------------------------------------------
// GET /api/units?name=gun&sort=wounds&order=desc&limit=5&offset=0
// Every query value arrives as text, so each one is checked and turned into
// the right type here. Anything wrong is a 400, never silently ignored.
function queryProblem(query, allowed) {
  const unknown = Object.keys(query).filter((key) => !allowed.includes(key));
  if (unknown.length > 0) {
    const takes = allowed.length > 0 ? `Allowed: ${allowed.join(", ")}` : "This path takes none";
    return `Unknown query parameter(s): ${unknown.join(", ")}. ${takes}`;
  }
  for (const [key, value] of Object.entries(query)) {
    if (typeof value !== "string") return `${key} can only be given once, as plain text`;
  }
  return null;
}

export function checkNoQuery(req, res, next) {
  const problem = queryProblem(req.query ?? {}, []);
  if (problem) return res.status(400).json({ error: problem });
  next();
}

export function checkDatasheetQuery(req, res, next) {
  const query = req.query ?? {};
  const problem = queryProblem(query, ["datasheet_id"]);
  if (problem) return res.status(400).json({ error: problem });

  const datasheetId = query.datasheet_id?.trim();
  if (!datasheetId) return res.status(400).json({ error: "datasheet_id query parameter is required" });
  if (datasheetId.length > 50) return res.status(400).json({ error: "datasheet_id must be 50 characters or fewer" });

  req.datasheetId = datasheetId;
  next();
}

export const SORTABLE = ["id", "name", "movement", "toughness", "save", "wounds"];
export const MAX_LIMIT = 100;
const QUERY_KEYS = ["name", "sort", "order", "limit", "offset"];

// "5" -> 5. "5.5", "-1", "five", "" -> null.
function parseWhole(text, min) {
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  return Number.isSafeInteger(number) && number >= min ? number : null;
}

export function validateListQuery(req, res, next) {
  const query = req.query ?? {};

  const unknown = Object.keys(query).filter((key) => !QUERY_KEYS.includes(key));
  if (unknown.length > 0) {
    return res.status(400).json({
      error: `Unknown query parameter(s): ${unknown.join(", ")}. Allowed: ${QUERY_KEYS.join(", ")}`,
    });
  }
  // ?limit=1&limit=2 or ?name[x]=1 arrive as a list/object, not text.
  for (const [key, value] of Object.entries(query)) {
    if (typeof value !== "string") {
      return res.status(400).json({ error: `${key} can only be given once, as plain text` });
    }
  }

  const { name, sort = "id", order = "asc", limit, offset = "0" } = query;
  const options = { sort, order, offset: 0 };

  if (name !== undefined) {
    if (name.trim() === "") return res.status(400).json({ error: "name cannot be empty" });
    if (name.length > 100) return res.status(400).json({ error: "name must be 100 characters or fewer" });
    options.name = name.trim();
  }
  if (!SORTABLE.includes(sort)) {
    return res.status(400).json({ error: `sort must be one of: ${SORTABLE.join(", ")}` });
  }
  if (order !== "asc" && order !== "desc") {
    return res.status(400).json({ error: 'order must be "asc" or "desc"' });
  }
  if (limit !== undefined) {
    const parsed = parseWhole(limit, 1);
    if (parsed === null || parsed > MAX_LIMIT) {
      return res.status(400).json({ error: `limit must be a whole number from 1 to ${MAX_LIMIT}` });
    }
    options.limit = parsed;
  }
  const parsedOffset = parseWhole(offset, 0);
  if (parsedOffset === null) {
    return res.status(400).json({ error: "offset must be a whole number, 0 or more" });
  }
  options.offset = parsedOffset;

  // Express 5 makes req.query read-only, so the clean version goes here.
  req.listOptions = options;
  next();
}

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isWhole = (value, min) => Number.isInteger(value) && value >= min;
const isStat = (value) => (typeof value === "number" && Number.isFinite(value)) || isText(value);

// Returns a clean Note or Weapon, or an error message string.
function checkWargear(entry, i) {
  if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
    return `wargear[${i}] must be an object`;
  }

  // Note: { desc }
  if (!("name" in entry)) {
    if (!isText(entry.desc)) return `wargear[${i}] needs a name (weapon) or a desc (note)`;
    return { desc: entry.desc.trim() };
  }

  // Weapon: { name, abilities, range, attacks, skill, strength, armor_pen, damage }
  const { name, abilities = null, range, attacks, skill, strength, armor_pen, damage } = entry;
  if (!isText(name)) return `wargear[${i}].name is required`;
  if (abilities !== null && !(Array.isArray(abilities) && abilities.every(isText))) {
    return `wargear[${i}].abilities must be a list of words or null`;
  }
  if (!(range === "Melee" || isWhole(range, 1))) {
    return `wargear[${i}].range must be a whole number greater than 0 or "Melee"`;
  }
  if (!isWhole(skill, 1)) return `wargear[${i}].skill must be a whole number greater than 0`;
  if (!isWhole(strength, 1)) return `wargear[${i}].strength must be a whole number greater than 0`;
  // Numbers only. 3 and -3 both mean -3, so the stored value is always 0 or less.
  if (!Number.isInteger(armor_pen)) return `wargear[${i}].armor_pen must be a whole number, like -3`;
  for (const [key, value] of Object.entries({ attacks, damage })) {
    if (!isStat(value)) return `wargear[${i}].${key} must be a number or text like "2d6"`;
  }

  return {
    name: name.trim(),
    abilities: abilities === null ? null : abilities.map((a) => a.trim()),
    range,
    attacks: typeof attacks === "string" ? attacks.trim() : attacks,
    skill,
    strength,
    armor_pen: -Math.abs(armor_pen) || 0, // `|| 0` turns -0 into 0
    damage: typeof damage === "string" ? damage.trim() : damage,
  };
}

// One checker per Unit field. Each returns { value } (cleaned) or { error }.
// POST checks every field; PATCH checks only the fields that were sent.
const fieldChecks = {
  name(value) {
    if (!isText(value)) return { error: "name is required" };
    return { value: value.trim() };
  },
  movement(value) {
    if (!isWhole(value, 0)) return { error: "movement must be a whole number, 0 or more" };
    return { value };
  },
  toughness: (value) => wholeAboveZero("toughness", value),
  save: (value) => wholeAboveZero("save", value),
  wounds: (value) => wholeAboveZero("wounds", value),
  save_invul(value) {
    if (value !== null && !isWhole(value, 1)) {
      return { error: "save_invul must be a whole number greater than 0, or null" };
    }
    return { value };
  },
  wargear(value) {
    if (!Array.isArray(value)) return { error: "wargear must be a list" };
    const clean = [];
    for (const [i, entry] of value.entries()) {
      const result = checkWargear(entry, i);
      if (typeof result === "string") return { error: result };
      clean.push(result);
    }
    return { value: clean };
  },
  abilities(value) {
    if (!Array.isArray(value) || !value.every((a) => a && isText(a.desc))) {
      return { error: 'abilities must be a list like [{ "desc": "..." }]' };
    }
    return { value: value.map((a) => ({ desc: a.desc.trim() })) };
  },
};

function wholeAboveZero(key, value) {
  if (!isWhole(value, 1)) return { error: `${key} must be a whole number greater than 0` };
  return { value };
}

// Runs the checker for each field given. Stops at the first problem.
function checkFields(fields) {
  const clean = {};
  for (const [key, value] of Object.entries(fields)) {
    const result = fieldChecks[key](value);
    if (result.error) return result;
    clean[key] = result.value;
  }
  return { value: clean };
}

// POST: a new unit needs a name and its stat line. wargear and abilities are optional.
export function validateUnit(req, res, next) {
  const {
    name,
    movement,
    toughness,
    save,
    save_invul = null,
    wounds,
    wargear = [],
    abilities = [],
  } = req.body ?? {};

  const result = checkFields({ name, movement, toughness, save, save_invul, wounds, wargear, abilities });
  if (result.error) return res.status(400).json({ error: result.error });

  req.unit = result.value;
  next();
}

// PATCH: send only the fields you want to change, e.g. { "wounds": 12 }.
// id, user_id and anything else unknown is refused, so nobody can steal a unit.
export function validateUnitPatch(req, res, next) {
  const body = req.body ?? {};
  if (typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "The request body must be a JSON object" });
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return res.status(400).json({ error: "Send at least one field to change" });
  }
  const unknown = keys.filter((key) => !Object.hasOwn(fieldChecks, key));
  if (unknown.length > 0) {
    return res.status(400).json({ error: `These fields cannot be changed: ${unknown.join(", ")}` });
  }

  const result = checkFields(body);
  if (result.error) return res.status(400).json({ error: result.error });

  req.changes = result.value;
  next();
}

// ---------------------------------------------------------------------------
// PATCH /api/units/:id/wargear/:index and /abilities/:index
// Change one entry in a list, sending only the fields that change.

// /wargear/0 is fine. /wargear/-1 and /wargear/first are not.
export function checkIndex(req, res, next) {
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || index < 0) {
    return res.status(404).json({ error: `No entry "${req.params.index}". Entries are numbered from 0.` });
  }
  req.index = index;
  next();
}

// The body has to be a non-empty object, e.g. { "range": 13 }.
// What each field is allowed to be is checked once it is merged with the entry.
export function checkEntryChanges(req, res, next) {
  const body = req.body ?? {};
  if (typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "The request body must be a JSON object" });
  }
  if (Object.keys(body).length === 0) {
    return res.status(400).json({ error: "Send at least one field to change" });
  }
  req.entryChanges = body;
  next();
}

const WEAPON_KEYS = ["name", "abilities", "range", "attacks", "skill", "strength", "armor_pen", "damage"];

function refuseUnknown(changes, allowed) {
  const unknown = Object.keys(changes).filter((key) => !allowed.includes(key));
  return unknown.length > 0 ? unknown : null;
}

// Merges changes into one wargear entry and checks the result.
// A weapon keeps being a weapon and a note keeps being a note.
// Returns { value } (the cleaned entry) or { error }.
export function mergeWargearEntry(entry, changes, i) {
  const isWeapon = "name" in entry;
  const unknown = refuseUnknown(changes, isWeapon ? WEAPON_KEYS : ["desc"]);
  if (unknown) {
    return {
      error: isWeapon
        ? `wargear[${i}] is a weapon. These fields cannot be changed: ${unknown.join(", ")}`
        : `wargear[${i}] is a note, so only desc can be changed. To turn it into a weapon, PATCH the whole wargear list.`,
    };
  }
  const result = checkWargear({ ...entry, ...changes }, i);
  return typeof result === "string" ? { error: result } : { value: result };
}

// Abilities are notes, so desc is the only field.
export function mergeAbilityEntry(entry, changes, i) {
  const unknown = refuseUnknown(changes, ["desc"]);
  if (unknown) return { error: `abilities[${i}] only has desc. These fields cannot be changed: ${unknown.join(", ")}` };
  if (!isText(changes.desc)) return { error: `abilities[${i}].desc must be text` };
  return { value: { desc: changes.desc.trim() } };
}
// ---------------------------------------------------------------------------
// GET/PUT /api/user-data/:key
// One saved document per user per key. Only the keys below are accepted.

export const DATA_KEYS = ["crusade", "crusade-lab5", "profile-icon", "shrimp-scrapbook"];
export const MAX_SAVED_UNITS = 500;
export const MAX_NOTE_LENGTH = 5000;

export function checkDataKey(req, res, next) {
  const key = req.params.key;
  if (!DATA_KEYS.includes(key)) {
    return res.status(404).json({ error: `No saved data called "${key}". Allowed: ${DATA_KEYS.join(", ")}` });
  }
  req.dataKey = key;
  next();
}

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// PUT body: { units: [{ id, name, ... }], notes: { "<unit id>": "text" } }
// Only the outline is checked. The frontend owns the rest of a unit's shape.
export function validateSnapshot(req, res, next) {
  const body = req.body ?? {};
  if (!isPlainObject(body)) {
    return res.status(400).json({ error: "The request body must be a JSON object" });
  }

  const unknown = Object.keys(body).filter((key) => key !== "units" && key !== "notes");
  if (unknown.length > 0) {
    return res.status(400).json({ error: `Unknown field(s): ${unknown.join(", ")}. Allowed: units, notes` });
  }

  const { units, notes } = body;
  if (!Array.isArray(units)) return res.status(400).json({ error: "units must be a list" });
  if (units.length > MAX_SAVED_UNITS) {
    return res.status(400).json({ error: `units can hold at most ${MAX_SAVED_UNITS} units` });
  }

  const ids = new Set();
  for (const [i, unit] of units.entries()) {
    if (!isPlainObject(unit)) return res.status(400).json({ error: `units[${i}] must be an object` });
    if (!isWhole(unit.id, 1)) return res.status(400).json({ error: `units[${i}].id must be a whole number greater than 0` });
    if (ids.has(unit.id)) return res.status(400).json({ error: `units[${i}].id ${unit.id} is used more than once` });
    if (!isText(unit.name)) return res.status(400).json({ error: `units[${i}].name is required` });
    ids.add(unit.id);
  }

  if (!isPlainObject(notes)) return res.status(400).json({ error: 'notes must be an object like { "12": "text" }' });
  for (const [unitId, text] of Object.entries(notes)) {
    if (!/^\d+$/.test(unitId)) return res.status(400).json({ error: `notes key "${unitId}" must be a unit id` });
    if (typeof text !== "string") return res.status(400).json({ error: `notes["${unitId}"] must be text` });
    if (text.length > MAX_NOTE_LENGTH) {
      return res.status(400).json({ error: `notes["${unitId}"] must be ${MAX_NOTE_LENGTH} characters or fewer` });
    }
  }

  req.snapshot = { units, notes };
  next();
}

const isColor = (value) => isText(value) && value.length <= 100;
const isDate = (value) => isText(value) && value.length <= 100 && !Number.isNaN(Date.parse(value));

// Returns { value } (the cleaned shrimp) or { error }. path says where it is, e.g. "locked".
function checkShrimp(shrimp, path) {
  const { colors, star, is_dragon, obtained_at } = shrimp;
  if (!isColor(colors?.color) || !isColor(colors.backgroundColor)) {
    return { error: `${path}.colors needs a color and a backgroundColor` };
  }
  if (star !== null && (!isColor(star?.color) || (star.stroke !== undefined && !isColor(star.stroke)))) {
    return { error: `${path}.star must be null or { color, stroke }` };
  }
  if (typeof is_dragon !== "boolean") return { error: `${path}.is_dragon must be true or false` };
  // Optional: shrimp from before dates were kept don't have one
  if (obtained_at !== undefined && !isDate(obtained_at)) return { error: `${path}.obtained_at must be a date` };

  return {
    value: {
      colors: { color: colors.color, backgroundColor: colors.backgroundColor },
      star: star && { color: star.color, ...(star.stroke && { stroke: star.stroke }) },
      is_dragon,
      ...(obtained_at && { obtained_at }),
    },
  };
}

// PUT body: { locked: { colors, star, is_dragon, obtained_at } or null, count: 12 }
// locked is the shrimp to keep showing, count is how many times it was randomized.
export function validateProfileIcon(req, res, next) {
  const { locked, count, ...unknown } = isPlainObject(req.body) ? req.body : {};
  if (Object.keys(unknown).length > 0) {
    return res.status(400).json({ error: `Unknown field(s): ${Object.keys(unknown).join(", ")}. Allowed: locked, count` });
  }
  if (!Number.isSafeInteger(count) || count < 0) {
    return res.status(400).json({ error: "count must be a whole number, 0 or more" });
  }
  if (locked === null) {
    req.snapshot = { locked, count };
    return next();
  }

  if (!isPlainObject(locked)) return res.status(400).json({ error: "locked must be an object or null" });
  const { value, error } = checkShrimp(locked, "locked");
  if (error) return res.status(400).json({ error });

  req.snapshot = { locked: value, count };
  next();
}

// PUT body: { shrimp: [{ colors, star, is_dragon, obtained_at }] }
export function validateScrapbook(req, res, next) {
  const { shrimp, ...unknown } = isPlainObject(req.body) ? req.body : {};
  if (Object.keys(unknown).length > 0) {
    return res.status(400).json({ error: `Unknown field(s): ${Object.keys(unknown).join(", ")}. Allowed: shrimp` });
  }
  if (!Array.isArray(shrimp)) return res.status(400).json({ error: "shrimp must be a list" });

  const saved = [];
  for (const [i, item] of shrimp.entries()) {
    if (!isPlainObject(item)) return res.status(400).json({ error: `shrimp[${i}] must be an object` });
    const { value, error } = checkShrimp(item, `shrimp[${i}]`);
    if (error) return res.status(400).json({ error });
    saved.push(value);
  }

  req.snapshot = { shrimp: saved };
  next();
}

const DATA_CHECKS = {
  crusade: validateSnapshot,
  "crusade-lab5": validateSnapshot,
  "profile-icon": validateProfileIcon,
  "shrimp-scrapbook": validateScrapbook,
};

// Each key has its own body shape. Goes after checkDataKey.
export function validateSavedData(req, res, next) {
  DATA_CHECKS[req.dataKey](req, res, next);
}
