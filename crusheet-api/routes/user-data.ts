// routes/user-data.ts: each user's saved documents
// Login is required for everything here, and the owner always comes from the token.

import { Router } from "express";
import { checkDataKey, validateSavedData } from "../middleware/validate.js";
import { requireAuth } from "../middleware/require-auth.js";
import { limitWrites } from "../middleware/rate-limit.js";
import { getUserData, saveUserData } from "../services/user-data.js";

const router = Router();

// GET /api/user-data/crusade -> { data, updated_at }, or null when nothing is saved yet
router.get("/:key", requireAuth, checkDataKey, async (req, res) => {
  res.json(await getUserData(req.token!, req.user!.id, req.dataKey!));
});

// PUT /api/user-data/crusade   { units: [...], notes: {...} } -> { updated_at }   (crusade-lab5 is the same)
// PUT /api/user-data/profile-icon   { locked: {...} or null, count: 12 } -> { updated_at }
// PUT /api/user-data/shrimp-scrapbook   { shrimp: [...] } -> { updated_at }
router.put("/:key", requireAuth, limitWrites, checkDataKey, validateSavedData, async (req, res) => {
  res.json(await saveUserData(req.token!, req.user!.id, req.dataKey!, req.snapshot!));
});

export default router;
