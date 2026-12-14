/* The browser's key-value storage, kept safe. localStorage throws in some
   private modes, when it is full, and on the server, where it does not exist.
   Any of those switches this browser to a memory Map for the visit: the snan
   still runs to its mark, and Settings can say once that nothing is kept. */

export type KeyValue = {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
};

type SafeStorage = KeyValue & { mode(): "local" | "memory" };

function defaultProbe(): Storage {
  const s = (globalThis as { localStorage?: Storage }).localStorage;
  if (!s) throw new Error("localStorage is unavailable");
  return s;
}

/**
 * localStorage behind a guard. A throw from the probe, or from any later
 * `setItem`, moves every read and write to memory for the rest of the visit.
 * The Map starts from the last good values: a key written in memory wins, a
 * key removed there reads as null, anything else still reads from storage.
 */
export function safeStorage(probe: () => Storage = defaultProbe): SafeStorage {
  let backing: Storage | null = null;
  try {
    backing = probe();
  } catch {
    backing = null;
  }
  // null marks a key removed while in memory.
  const memory = new Map<string, string | null>();
  let inMemory = backing === null;

  function fromBacking(k: string): string | null {
    if (!backing) return null;
    try {
      return backing.getItem(k);
    } catch {
      return null;
    }
  }

  return {
    getItem(k) {
      if (memory.has(k)) return memory.get(k) ?? null;
      return fromBacking(k);
    },
    setItem(k, v) {
      if (!inMemory && backing) {
        try {
          backing.setItem(k, v);
          return;
        } catch {
          inMemory = true;
        }
      }
      memory.set(k, v);
    },
    removeItem(k) {
      if (!inMemory && backing) {
        try {
          backing.removeItem(k);
          return;
        } catch {
          inMemory = true;
        }
      }
      memory.set(k, null);
    },
    mode: () => (inMemory ? "memory" : "local"),
  };
}

let shared: SafeStorage | null = null;

/** The one guarded localStorage the stores share, made on first use. */
export function localKV(): KeyValue {
  if (!shared) shared = safeStorage();
  return shared;
}

/** Whether this browser keeps the stores between visits. */
export function persistence(): "local" | "memory" {
  if (!shared) shared = safeStorage();
  return shared.mode();
}
