import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import type { AppRivers } from "@/lib/app-rivers";
import { fetchFeed } from "~/rivers/feed";
import { useRiversCache } from "~/rivers/store";

/** The feed refreshes at most this often. */
export const REFRESH_MS = 30 * 60 * 1000;

// Failed tries count too, so a phone with no signal does not retry on every foreground.
let lastTry = 0;

/**
 * The river feed. Fetches on mount and whenever the app returns to the foreground,
 * at most once every 30 minutes, and keeps the last good feed on the phone.
 * `feed` is the live feed from this session; `cached` is the last good one on disk.
 */
export function useRivers(): { feed: AppRivers | null; cached: AppRivers | null } {
  const cached = useRiversCache((s) => s.feed);
  const [feed, setFeed] = useState<AppRivers | null>(null);

  const refresh = useCallback(async () => {
    const now = Date.now();
    if (now - lastTry < REFRESH_MS) return;
    const { fetchedAt, keep } = useRiversCache.getState();
    if (now - fetchedAt < REFRESH_MS && useRiversCache.getState().feed) {
      setFeed(useRiversCache.getState().feed);
      return;
    }
    lastTry = now;
    const next = await fetchFeed();
    if (next) {
      keep(next, Date.now());
      setFeed(next);
    }
  }, []);

  useEffect(() => {
    const run = () => {
      const store = useRiversCache;
      if (store.persist.hasHydrated()) void refresh();
      else store.persist.onFinishHydration(() => void refresh());
    };
    run();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") run();
    });
    return () => sub.remove();
  }, [refresh]);

  return { feed, cached };
}
