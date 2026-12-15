import type { Composition, SheetAbilities, SheetUnit, SheetUnitDetails, Weapon } from "@/components/crusade/lab-5/data";

const API_URL = process.env.NEXT_PUBLIC_CRUSHEET_API_URL;
if (!API_URL) throw new Error("NEXT_PUBLIC_CRUSHEET_API_URL is not set");

export const API_ORIGIN = API_URL.replace(/\/+$/, "");

export const API = `${API_ORIGIN}/api/sheets`;

export function is_broken(target: "units" | "details") {
  const value = new URLSearchParams(window.location.search).get("broken");
  return value === target || (target === "units" && value === "");
}

export function units_url() {
  return `${API}/${is_broken("units") ? "broken" : "units"}`;
}

export async function fetch_unit_details(unit: SheetUnit, signal: AbortSignal): Promise<SheetUnitDetails> {
  const broken = is_broken("details");
  const fetch_sheet = async <T,>(sheet: string): Promise<T> => {
    const response = await fetch(
      `${API}/${broken ? "broken" : sheet}?datasheet_id=${encodeURIComponent(unit.datasheet_id)}`,
      { signal },
    );
    if (!response.ok) throw new Error(`${sheet} request failed: ${response.status}`);
    return response.json();
  };

  const [wargear, { abilities, orders }, leader, composition, supply_limits, keywords, detachment_abilities] = await Promise.all([
    fetch_sheet<Weapon[]>("wargear"),
    fetch_sheet<SheetAbilities>("abilities"),
    fetch_sheet<string[]>("leader"),
    fetch_sheet<string[]>("composition"),
    fetch_sheet<Composition[]>("supply_limits"),
    fetch_sheet<string[]>("keywords"),
    fetch_sheet<string[]>("detachment_abilities"),
  ]);
  return { wargear, abilities, orders, leader, composition, supply_limits, keywords, detachment_abilities };
}

export function format_stats(unit: SheetUnit) {
  return [unit.movement, unit.toughness, unit.save, unit.save_invul ?? "-", unit.wounds];
}
