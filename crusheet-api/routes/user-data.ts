// routes/user-data.ts: each user's saved documents, e.g. lab 5's units and notes.
// Login is required for everything here, and the owner always comes from the token.

import { Router } from "express";
import { checkDataKey, validateSnapshot } from "../middleware/validate.js";
import { requireAuth } from "../middleware/require-auth.js";
import { limitWrites } from "../middleware/rate-limit.js";
import { getUserData, saveUserData } from "../services/user-data.js";

const router = Router();

// GET /api/user-data/crusade-lab5 -> { data, updated_at }, or null when nothing is saved yet
router.get("/:key", requireAuth, checkDataKey, async (req, res) => {
  res.json(await getUserData(req.token!, req.user!.id, req.dataKey!));
});

// PUT /api/user-data/crusade-lab5   { units: [...], notes: {...} } -> { updated_at }
router.put("/:key", requireAuth, limitWrites, checkDataKey, validateSnapshot, async (req, res) => {
  res.json(await saveUserData(req.token!, req.user!.id, req.dataKey!, req.snapshot!));
});

export default router;
