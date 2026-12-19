// types/express.d.ts: the extra fields our middleware puts on req.
// Express's own Request type doesn't know about them, so we add them here.
// Each one is optional because it only exists after its middleware has run:
//
//   checkId           -> req.unitId
//   checkIndex        -> req.index
//   requireAuth       -> req.user, req.token
//   validateUnit      -> req.unit
//   validateUnitPatch -> req.changes
//   checkEntryChanges -> req.entryChanges
//   validateListQuery -> req.listOptions
//   checkDatasheetQuery -> req.datasheetId
//   checkDataKey      -> req.dataKey
//   validateSavedData -> req.snapshot

import type { User } from "@supabase/supabase-js";
import type { Json, TablesInsert, TablesUpdate } from "./database.types.js";

// The cleaned GET /api/units query (see validateListQuery in middleware/validate.js).
export type ListOptions = {
  name?: string;
  sort: "id" | "name" | "movement" | "toughness" | "save" | "wounds";
  order: "asc" | "desc";
  limit?: number;
  offset: number;
};

// The checked PUT /api/user-data/:key bodies (see validateSavedData in middleware/validate.js).
export type Snapshot = {
  units: { [key: string]: Json }[];
  notes: Record<string, string>;
};

export type Shrimp = {
  colors: { color: string; backgroundColor: string };
  star: { color: string; stroke?: string } | null;
  is_dragon: boolean;
  obtained_at?: string;
};

export type ProfileIcon = {
  locked: Shrimp | null;
  count: number;
};

export type ShrimpScrapbook = {
  shrimp: Shrimp[];
};

declare global {
  namespace Express {
    interface Request {
      unitId?: number;
      index?: number;
      user?: User;
      token?: string;
      unit?: TablesInsert<"units">;
      changes?: TablesUpdate<"units">;
      entryChanges?: Record<string, unknown>;
      listOptions?: ListOptions;
      datasheetId?: string;
      dataKey?: string;
      snapshot?: Snapshot | ProfileIcon | ShrimpScrapbook;
    }
  }
}

export {};
