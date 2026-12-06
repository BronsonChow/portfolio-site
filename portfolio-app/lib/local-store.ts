export function create_local_store<T>(
  key: string,
  empty: T,
  parse: (data: unknown) => T,
  to_json: (value: T) => unknown = (value) => value,
) {
  const listeners = new Set<() => void>();
  let memory: string | null = null;
  let cached_raw: string | null = null;
  let cached: T = empty;

  function subscribe(listener: () => void) {
    const on_storage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== key) return;
      memory = null;
      listener();
    };
    listeners.add(listener);
    window.addEventListener("storage", on_storage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", on_storage);
    };
  }

  function read_raw() {
    if (memory !== null) return memory;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function read(): T {
    const raw = read_raw();
    if (raw === cached_raw) return cached;

    let value = empty;
    if (raw) {
      try {
        value = parse(JSON.parse(raw));
      } catch {
        console.warn(`Ignoring unreadable "${key}" in localStorage`);
      }
    }
    cached_raw = raw;
    cached = value;
    return value;
  }

  function write(value: T) {
    const raw = JSON.stringify(to_json(value));
    try {
      localStorage.setItem(key, raw);
      memory = null;
    } catch {
      memory = raw;
    }
    listeners.forEach((listener) => listener());
  }

  return { subscribe, read, write };
}
