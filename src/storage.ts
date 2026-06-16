function isAvailable(storage: Storage): boolean {
  try {
    const key = "__storage_test__";
    storage.setItem(key, "1");
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function createStorage(type: "local" | "session" = "local") {
  const store = type === "local" ? window.localStorage : window.sessionStorage;

  if (!isAvailable(store)) {
    console.warn(`[storage] ${type}Storage is not available — using in-memory fallback`);
    const mem = new Map<string, string>();
    return {
      get: <T>(key: string): T | null => {
        const raw = mem.get(key);
        if (raw === undefined) return null;
        return JSON.parse(raw) as T;
      },
      set: <T>(key: string, value: T): void => {
        mem.set(key, JSON.stringify(value));
      },
      remove: (key: string): void => { mem.delete(key); },
      clear: (): void => { mem.clear(); },
    };
  }

  return {
    get<T>(key: string): T | null {
      try {
        const raw = store.getItem(key);
        if (raw === null) return null;
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T): void {
      try {
        store.setItem(key, JSON.stringify(value));
      } catch (err) {
        console.warn("[storage] Failed to write", key, err);
      }
    },
    remove(key: string): void {
      store.removeItem(key);
    },
    clear(): void {
      store.clear();
    },
  };
}

export const localStore = typeof window !== "undefined"
  ? createStorage("local")
  : null;

export const sessionStore = typeof window !== "undefined"
  ? createStorage("session")
  : null;
