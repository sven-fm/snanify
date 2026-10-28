import { useEffect } from "react";
import { AppState } from "react-native";
import type { AppRivers } from "@/lib/app-rivers";
import { fetchFeed } from "~/rivers/feed";
import { useRiversCache } from "~/rivers/store";

/** The feed refreshes at most this often. */
export const REFRESH_MS = 30 * 60 * 1000;

async function refresh(): Promise<void> {
  const s = useRiversCache.getState();
  const now = Date.now();
  // Failed tries count too, so a phone with no signal does not retry on every foreground.
  if (now - s.triedAt < REFRESH_MS) return;
  if (s.feed && now - s.fetchedAt < REFRESH_MS) {
    if (!s.live) s.setLive(s.feed);
    return;
  }
  s.tried(now);
  const next = await fetchFeed();
  if (next) useRiversCache.getState().keep(next, Date.now());
}

/**
 * The river feed. Fetches on mount and whenever the app returns to the foreground,
 * at most once every 30 minutes, and keeps the last good feed on the phone.
 * `feed` is this session's live feed, shared by every consumer; `cached` is the last good one on disk.
 */
export function useRivers(): { feed: AppRivers | null; cached: AppRivers | null } {
  const feed = useRiversCache((s) => s.live);
  const cached = useRiversCache((s) => s.feed);

  useEffect(() => {
    const store = useRiversCache;
    // The unsubscribe of a pending hydration listener, or null when none waits.
    let off: (() => void) | null = null;
    const run = () => {
      if (store.persist.hasHydrated()) {
        void refresh();
        return;
      }
      // A listener still waiting for hydration already covers this foreground.
      if (off) return;
      const unsubscribe = store.persist.onFinishHydration(() => {
        unsubscribe();
        off = null;
        void refresh();
      });
      off = unsubscribe;
    };
    run();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") run();
    });
    return () => {
      off?.();
      sub.remove();
    };
  }, []);

  return { feed, cached };
}
