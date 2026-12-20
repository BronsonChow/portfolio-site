// One-time copy of lab 5's saved data into this sheet's own.

export const LAB5_DATA_KEY = "crusade-lab5";

const UNITS_KEY = "crusade-custom-units";

export function copy_lab5_data() {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(UNITS_KEY) !== null) return;
    for (const key of Object.keys(localStorage)) {
      if (/^crusade-(lab5-|notes-lab5:)/.test(key)) {
        localStorage.setItem(key.replace("-lab5", ""), localStorage.getItem(key)!);
      }
    }
    localStorage.setItem(UNITS_KEY, localStorage.getItem(`${UNITS_KEY}-lab5`) ?? "[]");
  } catch {}
}
