import { useSyncExternalStore } from "react";
import { readEnvelope, type Envelope } from "@/lib/local";
import { localKV, type KeyValue } from "./storage";

/* One stored value, read through `useSyncExternalStore`. The server snapshot
   is null, so the hydrating render matches the server HTML, and the stored
   value arrives on the render after. The envelope is the one zustand
   `persist` writes on the phone: `{ "state": T, "version": n }`. */

export type Stored<T> = {
  read(): T;
  write(next: T): void;
  subscribe(cb: () => void): () => void;
};

export function localStore<T>(
  key: string,
  version: number,
  parse: (s: unknown) => T,
  fallback: T,
  kv?: KeyValue,
): Stored<T> {
  const store = () => kv ?? localKV();
  const listeners = new Set<() => void>();
  // The parsed value is kept per raw string, so read() hands back the same
  // reference until the raw changes, as useSyncExternalStore requires.
  let lastRaw: string | null | undefined;
  let lastValue: T = fallback;

  function emit() {
    for (const cb of [...listeners]) cb();
  }

  function onStorage(e: StorageEvent) {
    if (e.key === key || e.key === null) emit();
  }

  return {
    read() {
      let raw: string | null = null;
      try {
        raw = store().getItem(key);
      } catch {
        raw = null;
      }
      if (raw !== lastRaw) {
        lastRaw = raw;
        lastValue = readEnvelope(raw, parse, fallback);
      }
      return lastValue;
    },
    write(next) {
      const envelope: Envelope<T> = { state: next, version };
      const raw = JSON.stringify(envelope);
      try {
        store().setItem(key, raw);
      } catch {
        /* the guarded storage has already moved to memory */
      }
      lastRaw = raw;
      lastValue = next;
      emit();
    },
    subscribe(cb) {
      listeners.add(cb);
      // Another tab's write arrives as a storage event.
      if (listeners.size === 1 && typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
      }
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0 && typeof window !== "undefined") {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
  };
}

const serverNull = () => null;

/** The stored value, or null on the server and in the hydrating render. */
export function useStored<T>(s: Stored<T>): T | null {
  return useSyncExternalStore(s.subscribe, s.read, serverNull);
}

const never = () => () => {};

/** False on the server and in the hydrating render, true after. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
