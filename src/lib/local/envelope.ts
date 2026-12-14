/* The three stores as they lie in storage: the phone's zustand `persist` writes
   `{ "state": T, "version": n }` under each key, and the website writes the
   same envelope under the same keys, so one shape and one version serve both. */

export const STORE_KEYS = {
  profile: "snanify.profile",
  patras: "snanify.patras",
  settings: "snanify.settings",
} as const;

export const STORE_VERSIONS = { profile: 2, patras: 2, settings: 1 } as const;

export type Envelope<T> = { state: T; version: number };

/**
 * The state inside a stored envelope, read through `parse`. Anything that is
 * not an envelope (missing, garbage, a throw from `parse`) reads as `fallback`.
 */
export function readEnvelope<T>(raw: string | null, parse: (s: unknown) => T, fallback: T): T {
  if (raw === null) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("state" in value)) return fallback;
    return parse((value as Envelope<unknown>).state);
  } catch {
    return fallback;
  }
}
