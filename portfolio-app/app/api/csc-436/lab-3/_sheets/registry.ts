import type { SheetDefinition } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";
import { units } from "@/app/api/csc-436/lab-3/_sheets/units";
import { wargear } from "@/app/api/csc-436/lab-3/_sheets/wargear";

export const sheets: Record<string, SheetDefinition> = {
  units,
  wargear,
};

export function find_sheet(name: string) {
  return Object.hasOwn(sheets, name) ? sheets[name] : null;
}
