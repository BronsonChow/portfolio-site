// Finds units by name for Search And Add and Add From List.
// A faction can follow the name: "Rhino (Grey Knights)", "rhino grey knights" or "rhino space marines".

import Fuse from "fuse.js";
import type { SheetUnit } from "@/components/crusade/sheet/lib/data";

const faction_nicknames: Record<string, string[]> = {
  "Adepta Sororitas": ["Sisters of Battle", "SOB"],
  "Adeptus Astartes": ["Space Marines", "SM"],
  "Adeptus Custodes": ["Custodians"],
  "Adeptus Mechanicus": ["AdMech"],
  "Agents of the Imperium": ["Imperial Agents"],
  "Astra Militarum": ["Imperial Guard"],
  "Asuryani": ["Eldar", "Aeldari", "Craftworlds"],
  "Drukhari": ["Dark Eldar"],
  "Genestealer Cults": ["GSC"],
  "Heretic Astartes": ["Chaos Space Marines", "CSM"],
  "Leagues of Votann": ["Squats"],
  "Legiones Daemonica": ["Chaos Daemons", "Daemons", "Demons"],
  "Orks": ["Orcs"],
  "Tyranids": ["Nids"],
};

type Entry = { unit: SheetUnit; name: string; faction_words: string[]; nicknames: string[] };
type Match = { unit: SheetUnit | null; fuzzy: boolean };

// "T’au (Kâhl)" -> "tau kahl"
function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Nicknames are matched whole, so "space marines" doesn't find Chaos Space Marines
function in_faction({ faction_words, nicknames }: Entry, faction: string) {
  if (nicknames.some((nickname) => nickname.startsWith(faction))) return true;
  const others = nicknames.reduce((text, nickname) => text.replace(` ${nickname} `, " "), ` ${faction} `).trim();
  return others === "" || others.split(" ").every((typed) => faction_words.some((word) => word.startsWith(typed)));
}

// Every way to read the query as a name and then a faction, longest faction first
function name_and_faction(query: string): [name: string, faction: string][] {
  const bracket = query.indexOf("(");
  if (bracket !== -1) return [[plain(query.slice(0, bracket)), plain(query.slice(bracket))]];
  const words = plain(query).split(" ");
  return words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
}

export function create_unit_search(units: SheetUnit[]) {
  const entries = units.map<Entry>((unit) => ({
    unit,
    name: plain(unit.name),
    faction_words: (unit.factions ?? []).flatMap((faction) => plain(faction).split(" ")),
    nicknames: (unit.factions ?? []).flatMap((faction) => (faction_nicknames[faction] ?? []).map(plain)),
  }));
  const fuse = new Fuse(entries, { keys: ["name"], threshold: 0.3, ignoreLocation: true });

  // Closest first: the same name, then names containing it, then similar ones
  const find = (name: string) => {
    const rank = (entry: Entry) => (entry.name === name ? 0 : entry.name.includes(name) ? 1 : 2);
    const found = name ? fuse.search(name).map((result) => result.item) : [];
    return found.sort((a, b) => rank(a) - rank(b));
  };

  const find_in_faction = (query: string) => {
    for (const [name, faction] of name_and_faction(query)) {
      if (!entries.some((entry) => in_faction(entry, faction))) continue;
      const found = find(name).filter((entry) => in_faction(entry, faction));
      if (found.length > 0) return found;
    }
    return [];
  };

  const search = (query: string): SheetUnit[] => {
    const name = plain(query);
    // Brackets always hold a faction, so a wrong one finds nothing
    const named = query.includes("(") ? [] : find(name);
    const containing = named.filter((entry) => entry.name.includes(name));
    return [...new Set([...containing, ...find_in_faction(query), ...named])].map((entry) => entry.unit);
  };

  const find_match = (query: string): Match => {
    const typed = plain(query);
    const [exact] = entries
      .filter(
        (entry) =>
          entry.name === typed ||
          (typed.startsWith(`${entry.name} `) && in_faction(entry, typed.slice(entry.name.length + 1))),
      )
      .sort((a, b) => b.name.length - a.name.length);
    if (exact) return { unit: exact.unit, fuzzy: false };
    const closest = search(query)[0] ?? null;
    return { unit: closest, fuzzy: closest !== null };
  };

  // The one unit a list entry means. Searching is slow for long lists, so each entry is only looked up once.
  const matches = new Map<string, Match>();
  const match = (query: string): Match => {
    if (!matches.has(query)) matches.set(query, find_match(query));
    return matches.get(query)!;
  };

  return { search, match };
}
