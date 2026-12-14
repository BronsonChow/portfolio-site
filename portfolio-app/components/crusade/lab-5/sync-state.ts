// Bookkeeping for syncing lab 5's localStorage data with the user's account.

const META_KEY = "crusade-lab5-sync";

export type SyncMeta = {
  owner: string | null;
  version: string | null;
  dirty: boolean;
};

const NO_META: SyncMeta = { owner: null, version: null, dirty: false };

export function read_meta(): SyncMeta {
  try {
    const raw = localStorage.getItem(META_KEY);
    return raw ? { ...NO_META, ...JSON.parse(raw) } : NO_META;
  } catch {
    return NO_META;
  }
}

export function write_meta(meta: SyncMeta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {}
}

const change_listeners = new Set<() => void>();

export function mark_dirty() {
  write_meta({ ...read_meta(), dirty: true });
  change_listeners.forEach((listener) => listener());
}

export function on_local_change(listener: () => void) {
  change_listeners.add(listener);
  return () => {
    change_listeners.delete(listener);
  };
}
