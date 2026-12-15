// routes/units.ts: the navigator. Owns req and res, picks status codes,
// and asks the service for data. It never talks to Supabase directly.
//
// Types: the req.unitId / req.user / ... fields are declared in types/express.d.ts.
// They are optional there, because they only exist once their middleware has run.
// Each route below lists that middleware, so the `!` after them is safe:
// it tells TypeScript "checkId (or requireAuth, ...) already set this".

import { Router, type Request, type Response } from "express";
import {
  checkId,
  checkIndex,
  checkEntryChanges,
  validateListQuery,
  validateUnit,
  validateUnitPatch,
  mergeWargearEntry,
  mergeAbilityEntry,
} from "../middleware/validate.js";
import { requireAuth } from "../middleware/require-auth.js";
import { limitWrites } from "../middleware/rate-limit.js";
import { listUnits, getUnit, createUnit, updateUnit, deleteUnit } from "../services/units.js";
import type { Json } from "../types/database.types.js";

const router = Router();

// GET /api/units   (anyone can read)
// Optional query: ?name=gun&sort=wounds&order=desc&limit=5&offset=0
router.get("/", validateListQuery, async (req, res) => {
  res.json(await listUnits(req.listOptions!));
});

// GET /api/units/3   (anyone can read)
router.get("/:id", checkId, async (req, res) => {
  const id = req.unitId!;
  const unit = await getUnit(id);
  if (!unit) return res.status(404).json({ error: `No unit with id ${id}` });
  res.json(unit);
});

// POST /api/units   (login required)
// The owner comes from the TOKEN (req.user), never from the body.
router.post("/", requireAuth, limitWrites, validateUnit, async (req, res) => {
  res.status(201).json(await createUnit(req.token!, { ...req.unit!, user_id: req.user!.id }));
});

// PATCH /api/units/3   (login required, and it has to be yours)
// Send only the fields to change, e.g. { "wounds": 12 }.
router.patch("/:id", requireAuth, limitWrites, checkId, validateUnitPatch, async (req, res) => {
  const unit = await updateUnit(req.token!, req.unitId!, req.user!.id, req.changes!);
  if (!unit) return res.status(404).json({ error: "Unit not found" });
  res.json(unit);
});

// PATCH /api/units/3/wargear/0     { "Range": 13 }
// PATCH /api/units/3/abilities/1   { "Desc": "Deep Strike" }
// (login required, and it has to be yours)
// Changes ONE entry, keeping the rest of it and the rest of the list as they are.
// Supabase can't edit inside a jsonb list, so we read the list, swap the entry, and save the list.

// The two jsonb list columns. Using the column names as the type means
// patchListEntry("wargaer", ...) is a type error instead of a silent bug.
type ListColumn = "wargear" | "abilities";

// The merge functions in middleware/validate.js: { value } when the entry is fine, { error } when not.
type MergeEntry = (
  entry: any,
  changes: Record<string, unknown>,
  index: number,
) => { value?: unknown; error?: string };

function patchListEntry(listName: ListColumn, merge: MergeEntry) {
  return async (req: Request, res: Response) => {
    const id = req.unitId!;
    const index = req.index!;

    const unit = await getUnit(id);
    if (!unit) return res.status(404).json({ error: "Unit not found" });

    // jsonb comes back as Json (any JSON value), so check that it really is a list.
    const stored = unit[listName];
    const list: Json[] = Array.isArray(stored) ? stored : [];
    if (index >= list.length) {
      return res.status(404).json({ error: `Unit ${id} has no ${listName} entry ${index}` });
    }

    const result = merge(list[index], req.entryChanges!, index);
    if (result.error) return res.status(400).json({ error: result.error });

    const newList = list.map((entry, i) => (i === index ? (result.value as Json) : entry));
    const saved = await updateUnit(req.token!, id, req.user!.id, { [listName]: newList });
    if (!saved) return res.status(404).json({ error: "Unit not found" }); // not yours
    res.json(saved);
  };
}

const entryChecks = [requireAuth, limitWrites, checkId, checkIndex, checkEntryChanges];
router.patch("/:id/wargear/:index", ...entryChecks, patchListEntry("wargear", mergeWargearEntry));
router.patch("/:id/abilities/:index", ...entryChecks, patchListEntry("abilities", mergeAbilityEntry));

// DELETE /api/units/3   (login required, and it has to be yours)
router.delete("/:id", requireAuth, limitWrites, checkId, async (req, res) => {
  const deleted = await deleteUnit(req.token!, req.unitId!, req.user!.id);
  if (!deleted) return res.status(404).json({ error: "Unit not found" });
  res.status(204).end();
});

export default router;
