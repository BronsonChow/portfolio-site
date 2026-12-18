// routes/sheets.ts: the navigator for the Google Sheet's data, read-only and open to everyone.
// The data comes from the sheet_* tables, filled by `npm run sync:sheets`.
//
// GET /api/sheets/units                                every unit profile
// GET /api/sheets/wargear?datasheet_id=1               one datasheet's weapons
// GET /api/sheets/abilities?datasheet_id=1             ... and so on for the rest below
//
// The names and JSON match the old portfolio-app route (/api/csc-436/lab-3/<name>),
// so the frontend only has to change its base URL.

import { Router, type Request, type Response } from "express";
import { config } from "../config/env.js";
import { checkDatasheetQuery, checkNoQuery } from "../middleware/validate.js";
import {
  listSheetUnits,
  getWargear,
  getAbilities,
  getLeaders,
  getComposition,
  getWargearOptions,
  getSupplyLimits,
  getKeywords,
  getDetachmentAbilities,
} from "../services/sheets.js";

const router = Router();

// The data only changes when someone runs the sync, so a browser may reuse a response for 5 minutes
// (reopening the modal, picking the same unit again) instead of asking again.
//   private:     only the user's own browser keeps it, never Vercel's CDN or any shared cache.
//   max-age=300: for 300 seconds. After that the browser asks again; Express's ETag lets
//                the reply be a short "304 Not Modified" when nothing changed.
// Only the success path calls this, so errors (400, 404, 500, 503) are never cached.
function sendCached(res: Response, data: unknown) {
  res.set("Cache-Control", "private, max-age=300");
  res.json(data);
}

// There are no sample sheets to fall back on, unlike /api/units.
router.use((req, res, next) => {
  if (!config.useSupabase) {
    return res.status(503).json({
      error: "The sheet data needs Supabase. Set SUPABASE_URL and SUPABASE_SECRET_KEY, then run npm run sync:sheets.",
    });
  }
  next();
});

// GET /api/sheets/units
router.get("/units", checkNoQuery, async (req, res) => {
  sendCached(res, await listSheetUnits());
});

// GET /api/sheets/<name>?datasheet_id=1
// An id the sheet doesn't have is not an error: it gets [] (or nulls for abilities), like the old route.
const byDatasheet: Record<string, (datasheetId: string) => Promise<unknown>> = {
  wargear: getWargear,
  abilities: getAbilities,
  leader: getLeaders,
  composition: getComposition,
  wargear_options: getWargearOptions,
  supply_limits: getSupplyLimits,
  keywords: getKeywords,
  detachment_abilities: getDetachmentAbilities,
};

for (const [name, get] of Object.entries(byDatasheet)) {
  router.get(`/${name}`, checkDatasheetQuery, async (req: Request, res: Response) => {
    sendCached(res, await get(req.datasheetId!));
  });
}

export default router;
