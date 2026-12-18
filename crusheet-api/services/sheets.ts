// services/sheets.ts: the cook for /api/sheets, reading the sheet_* tables (db/sheets-schema.sql).
// No req, no res, no status codes. Just "get me this unit's wargear".
//
// The tables hold the Google Sheet's cells as text (npm run sync:sheets copies them).
// Each function below turns them into the same JSON the old portfolio-app route
// (app/api/csc-436/lab-3/_sheets) built straight from Google, so the frontend can't tell the difference.
//
// Every query is ordered by sheet_row, so rows come back in the sheet's order,
// which decides the order of lists and which duplicate wins.

import type { PostgrestError } from "@supabase/supabase-js";
import { supabase } from "../data/supabase.js";
import type { Abilities, Composition, SheetAbilities, SheetUnit, UnitAbility, Weapon } from "../types/sheets.js";

// Supabase sends at most 1000 rows per request (the project's "Max rows" setting).
// If that setting is ever lowered, lower this to match, or allRows() stops early.
const PAGE_SIZE = 1000;

function db() {
  if (!supabase) throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.");
  return supabase;
}

type Page<T> = PromiseLike<{ data: T[] | null; error: PostgrestError | null }>;

// Asks for page after page until one comes back short, so a table bigger than PAGE_SIZE still arrives whole.
// `page` must order by a unique column (sheet_row), or rows could repeat or go missing between pages.
async function allRows<T>(page: (from: number, to: number) => Page<T>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await page(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if ((data ?? []).length < PAGE_SIZE) return rows;
  }
}

// The sheet's text is HTML; keep only the text, with line breaks and list bullets.
function htmlToText(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/?(div|ul)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\n+• /g, "\n• ")
    .trim();
}

// Adds value to list unless it's already there. Several sheets repeat entries.
function pushOnce(list: string[], value: string) {
  if (!list.includes(value)) list.push(value);
}

// "12" -> 12, anything else stays as it is ("D6", "2D3+1").
function numberOrText(value: string) {
  return /^-?\d+$/.test(value) ? Number(value) : value;
}

// GET /api/sheets/units: every model profile, minus exact repeats within the same factions.
export async function listSheetUnits(): Promise<SheetUnit[]> {
  const [rows, factionRows] = await Promise.all([
    allRows((from, to) =>
      db()
        .from("sheet_datasheets_models")
        .select("datasheet_id, line, name, m, t, sv, inv_sv, w")
        .order("sheet_row")
        .range(from, to),
    ),
    allRows((from, to) =>
      db()
        .from("sheet_datasheets_keywords")
        .select("datasheet_id, keyword")
        .eq("is_faction_keyword", "TRUE")
        .order("sheet_row")
        .range(from, to),
    ),
  ]);

  const factions = new Map<string, string[]>();
  for (const { datasheet_id, keyword } of factionRows) {
    const faction = keyword?.trim();
    if (!datasheet_id || !faction) continue;
    if (!factions.has(datasheet_id)) factions.set(datasheet_id, []);
    pushOnce(factions.get(datasheet_id)!, faction);
  }
  // The sheet lists them in either order
  for (const list of factions.values()) list.sort();

  const seen = new Set<string>();
  const units: SheetUnit[] = [];

  for (const row of rows) {
    const name = row.name?.trim();
    if (!name) continue;
    const unit: SheetUnit = {
      key: `${row.datasheet_id}-${row.line}`,
      datasheet_id: row.datasheet_id ?? "",
      name,
      factions: factions.get(row.datasheet_id ?? "") ?? [],
      movement: row.m ?? "",
      toughness: row.t ?? "",
      save: row.sv ?? "",
      save_invul: row.inv_sv && row.inv_sv !== "-" ? `${row.inv_sv}+` : null,
      wounds: row.w ?? "",
    };

    // Some datasheets list the same profile once per model; show it once.
    // Each faction's version stays, since its abilities and keywords differ.
    const signature = [unit.name, unit.factions, unit.movement, unit.toughness, unit.save, unit.save_invul, unit.wounds].join("|");
    if (seen.has(signature)) continue;
    seen.add(signature);
    units.push(unit);
  }

  return units;
}

// GET /api/sheets/wargear?datasheet_id=1
export async function getWargear(datasheetId: string): Promise<Weapon[]> {
  const rows = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_wargear")
      .select("dice, name, description, range, type, a, bs_ws, s, ap, d")
      .eq("datasheet_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );

  const weapons: Weapon[] = [];
  for (const row of rows) {
    const name = row.name?.trim();
    if (!name) continue;
    const abilities = (row.description ?? "")
      .split(",")
      .map((ability) => ability.trim().toUpperCase())
      .filter(Boolean);
    const range = row.range ?? "";
    const skill = row.bs_ws ?? "";
    weapons.push({
      name: row.dice ? `${name} (${row.dice})` : name,
      abilities: abilities.length > 0 ? abilities : null,
      range: row.type === "Melee" || range === "Melee" ? "Melee" : /^\d+$/.test(range) ? Number(range) : null,
      attacks: numberOrText(row.a ?? ""),
      skill: /^\d+/.test(skill) ? parseInt(skill, 10) : null, // "3+" -> 3
      strength: numberOrText(row.s ?? ""),
      armor_pen: /^-?\d+$/.test(row.ap ?? "") ? Number(row.ap) : 0,
      damage: numberOrText(row.d ?? ""),
    });
  }
  return weapons;
}

// GET /api/sheets/abilities?datasheet_id=1
// A datasheet row either points at a shared ability (ability_id, named in sheet_abilities)
// or is the ability itself (name + description). "ORDERS" rows are collected separately.
export async function getAbilities(datasheetId: string): Promise<SheetAbilities> {
  const links = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_abilities")
      .select("ability_id, name, description, type, parameter")
      .eq("datasheet_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );
  if (links.length === 0) return { abilities: null, orders: null };

  const abilityIds = [...new Set(links.map((link) => link.ability_id).filter((id): id is string => Boolean(id)))];
  const shared =
    abilityIds.length === 0
      ? []
      : await allRows((from, to) =>
          db().from("sheet_abilities").select("id, name").in("id", abilityIds).order("sheet_row").range(from, to),
        );

  // The same id appears once per faction; the first one in the sheet names it.
  const names = new Map<string, string>();
  for (const { id, name } of shared) {
    if (id && name && !names.has(id)) names.set(id, name.trim());
  }

  const abilities: Abilities = { core: [], faction: null, unit: [] };
  const factions: string[] = [];
  const orders: string[] = [];

  for (const { ability_id, name, description, type, parameter } of links) {
    if (ability_id) {
      const abilityName = names.get(ability_id);
      if (!abilityName) continue;
      if (type === "Faction") factions.push(abilityName);
      else abilities.core.push(parameter ? `${abilityName} ${parameter}` : abilityName);
    } else if (name?.trim().toUpperCase() === "ORDERS") {
      orders.push(htmlToText(description ?? ""));
    } else if (name?.trim()) {
      const ability: UnitAbility = { name: name.trim(), desc: htmlToText(description ?? "") };
      abilities.unit.push(ability);
    }
  }

  if (factions.length > 0) abilities.faction = factions.join(", ");
  return { abilities, orders: orders.length > 0 ? orders.join("\n") : null };
}

// GET /api/sheets/leader?datasheet_id=22 -> the units this leader can join, by their model names.
export async function getLeaders(datasheetId: string): Promise<string[]> {
  const links = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_leader")
      .select("attached_id")
      .eq("leader_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );

  const attachedIds = [...new Set(links.map((link) => link.attached_id).filter((id): id is string => Boolean(id)))];
  if (attachedIds.length === 0) return [];

  const models = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_models")
      .select("datasheet_id, name")
      .in("datasheet_id", attachedIds)
      .order("sheet_row")
      .range(from, to),
  );

  // A unit's name is its model names, e.g. "Boyz" or "Boss Nob / Boyz".
  const modelNames = new Map<string, string[]>();
  for (const { datasheet_id, name } of models) {
    const trimmed = name?.trim();
    if (!datasheet_id || !trimmed) continue;
    if (!modelNames.has(datasheet_id)) modelNames.set(datasheet_id, []);
    pushOnce(modelNames.get(datasheet_id)!, trimmed);
  }

  const canLead: string[] = [];
  for (const { attached_id } of links) {
    const names = attached_id ? modelNames.get(attached_id) : undefined;
    if (names) pushOnce(canLead, names.join(" / "));
  }
  return canLead;
}

// GET /api/sheets/composition?datasheet_id=16 -> ["1 Boss Nob", "9-19 Boyz"]
export async function getComposition(datasheetId: string): Promise<string[]> {
  const rows = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_unit_composition")
      .select("description")
      .eq("datasheet_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );

  // Some lines carry HTML, e.g. "1 Ghazghkull Thraka – <span>EPIC HERO</span>".
  return rows.map((row) => htmlToText(row.description ?? "")).filter(Boolean);
}

// GET /api/sheets/wargear_options?datasheet_id=1
// Some options carry an HTML list of choices, which becomes "•" lines.
export async function getWargearOptions(datasheetId: string): Promise<string[]> {
  const rows = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_options")
      .select("description")
      .eq("datasheet_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );
  return rows.map((row) => htmlToText(row.description ?? "")).filter(Boolean);
}

// GET /api/sheets/supply_limits?datasheet_id=16 -> [{ models: 10, supply_limit: 80 }, { models: 20, supply_limit: 170 }]
export async function getSupplyLimits(datasheetId: string): Promise<Composition[]> {
  const rows = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_models_cost")
      .select("description, cost")
      .eq("datasheet_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );

  const limits: Composition[] = [];
  for (const { description, cost } of rows) {
    // Costs are whole numbers, or "+55" for add-ons such as an Attack Bike.
    const match = /^(\+)?(\d+)$/.exec(cost?.trim() ?? "");
    if (!match) continue;

    // e.g. "6 models (<ky>AGENTS OF THE IMPERIUM</ky> Detachment)" -> "6 models (AGENTS OF THE IMPERIUM Detachment)"
    const text = htmlToText(description ?? "");
    // Add up every count outside parentheses: "1 Spanner and 4 Burna Boyz" -> 5. A name with no count is one model.
    const counts = (text.replace(/\([^)]*\)/g, "").match(/\d+/g) ?? []).map(Number);
    const models = counts.length > 0 ? counts.reduce((sum, n) => sum + n, 0) : 1;

    const entry: Composition = { models, supply_limit: Number(match[2]) };
    // Keep the sheet's wording only when "N models" would lose something.
    if (!/^\d+ models?$/.test(text)) entry.desc = text;
    if (match[1]) entry.add_on = true;
    limits.push(entry);
  }
  return limits;
}

// GET /api/sheets/keywords?datasheet_id=1 -> ["Orks", "Character", "Grenades", "Infantry", "Warboss"]
export async function getKeywords(datasheetId: string): Promise<string[]> {
  const rows = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_keywords")
      .select("keyword")
      .eq("datasheet_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );

  // Keywords repeat once per model (e.g. "ALL MODELS" and each named model), so keep each once.
  const keywords: string[] = [];
  for (const { keyword } of rows) {
    const trimmed = keyword?.trim();
    if (trimmed) pushOnce(keywords, trimmed);
  }
  return keywords;
}

// GET /api/sheets/detachment_abilities?datasheet_id=1 -> detachment ability names
export async function getDetachmentAbilities(datasheetId: string): Promise<string[]> {
  const links = await allRows((from, to) =>
    db()
      .from("sheet_datasheets_detachment_abilities")
      .select("detachment_ability_id")
      .eq("datasheet_id", datasheetId)
      .order("sheet_row")
      .range(from, to),
  );

  const abilityIds = [
    ...new Set(links.map((link) => link.detachment_ability_id).filter((id): id is string => Boolean(id))),
  ];
  if (abilityIds.length === 0) return [];

  const abilities = await allRows((from, to) =>
    db()
      .from("sheet_detachment_abilities")
      .select("id, name")
      .in("id", abilityIds)
      .order("sheet_row")
      .range(from, to),
  );

  // If an id is listed twice, the last one in the sheet names it.
  const names = new Map<string, string>();
  for (const { id, name } of abilities) {
    if (id && name?.trim()) names.set(id, name.trim());
  }

  // A few datasheets get same-named abilities from two detachments; the list is names only, so keep one.
  const result: string[] = [];
  for (const { detachment_ability_id } of links) {
    const name = detachment_ability_id ? names.get(detachment_ability_id) : undefined;
    if (name) pushOnce(result, name);
  }
  return result;
}
