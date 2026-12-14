"use client";

import { useEffect, useState } from "react";
import type { Unit } from "@/components/crusade/lab-5/data";
import { parse_units, read_units, replace_units } from "@/components/crusade/lab-5/hooks/use-custom-units";
import { read_all_notes, replace_all_notes } from "@/components/crusade/lab-5/hooks/use-unit-notes";
import { on_local_change, read_meta, write_meta } from "@/components/crusade/lab-5/sync-state";
import { create_browser_supabase } from "@/lib/supabase/client";
import { useUser } from "@/lib/supabase/use-user";

const DATA_KEY = "crusade-lab5";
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

    const supabase = create_browser_supabase();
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

      const { data: row, error } = await supabase
        .from("user_data")
        .upsert({ user_id, key: DATA_KEY, data: local_snapshot() }, { onConflict: "user_id,key" })
        .select("updated_at")
        .single();

      uploading = false;
      if (cancelled) return;
      if (error) {
        set_status("error");
        return;
      }
      write_meta({ owner: user_id, version: row.updated_at, dirty: changes !== changes_at_start });
      set_status(changes !== changes_at_start ? "syncing" : "saved");
    };

    const first_sync = async () => {
      const { data: row, error } = await supabase
        .from("user_data")
        .select("data, updated_at")
        .eq("key", DATA_KEY)
        .maybeSingle();

      if (cancelled) return;
      if (error) {
        set_status("error");
        return;
      }

      const meta = read_meta();
      const local = local_snapshot();
      const remote = row ? parse_snapshot(row.data) : null;
      const version = row?.updated_at ?? null;
      ready = true;

      if (meta.owner !== null && meta.owner !== user_id) {
        apply_snapshot(remote ?? { units: [], notes: {} });
        write_meta({ owner: user_id, version, dirty: false });
        set_status("saved");
        return;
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
        set_status("saved");
        return;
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
