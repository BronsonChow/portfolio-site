// types/express.d.ts: the extra fields our middleware puts on req.
// Express's own Request type doesn't know about them, so we add them here.
// Each one is optional because it only exists after its middleware has run:
//
//   checkId           -> req.unitId
//   checkIndex        -> req.index
//   requireAuth       -> req.user
//   validateUnit      -> req.unit
//   validateUnitPatch -> req.changes
//   checkEntryChanges -> req.entryChanges

import type { User } from "@supabase/supabase-js";
import type { TablesInsert, TablesUpdate } from "./database.types.js";

declare global {
  namespace Express {
    interface Request {
      unitId?: number;
      index?: number;
      user?: User;
      unit?: TablesInsert<"units">;
      changes?: TablesUpdate<"units">;
      entryChanges?: Record<string, unknown>;
    }
  }
}

export {};
