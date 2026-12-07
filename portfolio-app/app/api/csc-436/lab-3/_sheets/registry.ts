import type { SheetDefinition } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";
import { abilities } from "@/app/api/csc-436/lab-3/_sheets/abilities";
import { composition } from "@/app/api/csc-436/lab-3/_sheets/composition";
import { detachment_abilities } from "@/app/api/csc-436/lab-3/_sheets/detachment-abilities";
import { keywords } from "@/app/api/csc-436/lab-3/_sheets/keywords";
import { leader } from "@/app/api/csc-436/lab-3/_sheets/leader";
import { supply_limits } from "@/app/api/csc-436/lab-3/_sheets/supply-limits";
import { units } from "@/app/api/csc-436/lab-3/_sheets/units";
import { wargear } from "@/app/api/csc-436/lab-3/_sheets/wargear";

export const sheets: Record<string, SheetDefinition> = {
  units,
  wargear,
  abilities,
  leader,
  composition,
  supply_limits,
  keywords,
  detachment_abilities,
};

export function find_sheet(name: string) {
  return Object.hasOwn(sheets, name) ? sheets[name] : null;
}
