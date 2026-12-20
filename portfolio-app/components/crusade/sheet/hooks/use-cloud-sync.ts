"use client";

import { useEffect, useState } from "react";
import type { Unit } from "@/components/crusade/sheet/lib/data";
import { parse_units, read_units, replace_units } from "@/components/crusade/sheet/hooks/use-custom-units";
import { read_all_notes, replace_all_notes } from "@/components/crusade/sheet/hooks/use-unit-notes";
import { LAB5_DATA_KEY } from "@/components/crusade/sheet/lib/copy-lab5-data";
import { on_local_change, read_meta, write_meta } from "@/components/crusade/sheet/lib/sync-state";
import { fetch_user_data, save_user_data, type SavedData } from "@/lib/cloud-api";
import { useUser } from "@/lib/supabase/use-user";

const DATA_KEY = "crusade";
const UPLOAD_DELAY_MS = 1500;

type Snapshot = { units: Unit[]; notes: Record<string, string> };

export type CloudSyncStatus = "loading" | "local" | "syncing" | "saved" | "error";

function local_snapshot(): Snapshot {
  return { units: read_units(), notes: read_all_notes() };
}

function apply_snapshot(snapshot: Snapshot) {
  replace_units(snapshot.units);
  replace_all_notes(snapshot.notes);
}

function parse_snapshot(data: unknown): Snapshot {
  const value = (data ?? {}) as Partial<Snapshot>;
  const notes = Object.fromEntries(
    Object.entries(value.notes ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
  return { units: parse_units(value.units), notes };
}

function has_data(snapshot: Snapshot) {
  return snapshot.units.length > 0 || Object.keys(snapshot.notes).length > 0;
}

function merge(local: Snapshot, remote: Snapshot): Snapshot {
  const local_ids = new Set(local.units.map((unit) => unit.id));
  return {
    units: [...local.units, ...remote.units.filter((unit) => !local_ids.has(unit.id))],
    notes: { ...remote.notes, ...local.notes },
  };
}

export function useCloudSync() {
  const { user, loading } = useUser();
  const [status, set_status] = useState<CloudSyncStatus>("syncing");
  const [attempt, set_attempt] = useState(0);
  const user_id = user?.id ?? null;

  useEffect(() => {
    if (!user_id) return;

    let cancelled = false;
    let ready = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let uploading = false;
    let changes = 0;

    const upload = async () => {
      if (uploading) {
        timer = setTimeout(upload, UPLOAD_DELAY_MS);
        return;
      }
      uploading = true;
      set_status("syncing");
      const changes_at_start = changes;

      let row: { updated_at: string };
      try {
        row = await save_user_data(DATA_KEY, local_snapshot());
      } catch {
        uploading = false;
        if (!cancelled) set_status("error");
        return;
      }

      uploading = false;
      if (cancelled) return;
      write_meta({ owner: user_id, version: row.updated_at, dirty: changes !== changes_at_start });
      set_status(changes !== changes_at_start ? "syncing" : "saved");
    };

    const first_sync = async () => {
      let row: SavedData | null;
      let from_lab5 = false;
      try {
        row = await fetch_user_data(DATA_KEY);
        if (!row) {
          row = await fetch_user_data(LAB5_DATA_KEY);
          from_lab5 = row !== null;
        }
      } catch {
        if (!cancelled) set_status("error");
        return;
      }

      if (cancelled) return;

      const meta = read_meta();
      const local = local_snapshot();
      const remote = row ? parse_snapshot(row.data) : null;
      const version = row?.updated_at ?? null;
      ready = true;

      const finish = () => {
        if (from_lab5) return upload();
        set_status("saved");
      };

      if (meta.owner !== null && meta.owner !== user_id) {
        apply_snapshot(remote ?? { units: [], notes: {} });
        write_meta({ owner: user_id, version, dirty: false });
        return finish();
      }

      const dirty = meta.dirty || (meta.owner === null && has_data(local));

      if (!remote) {
        if (dirty) return upload();
        write_meta({ owner: user_id, version: null, dirty: false });
        set_status("saved");
        return;
      }

      if (!dirty) {
        if (version !== meta.version) apply_snapshot(remote);
        write_meta({ owner: user_id, version, dirty: false });
        return finish();
      }

      if (meta.owner === user_id && version === meta.version) return upload();
      apply_snapshot(merge(local, remote));
      return upload();
    };

    const stop_listening = on_local_change(() => {
      changes++;
      if (!ready) return;
      set_status("syncing");
      clearTimeout(timer);
      timer = setTimeout(upload, UPLOAD_DELAY_MS);
    });

    first_sync();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stop_listening();
    };
  }, [user_id, attempt]);

  return {
    status: loading ? "loading" : user_id ? status : "local",
    retry: () => {
      set_status("syncing");
      set_attempt((count) => count + 1);
    },
  } satisfies { status: CloudSyncStatus; retry: () => void };
}
