import { useEffect } from "react";
import { AppState } from "react-native";
import type { AppRivers } from "@/lib/app-rivers";
import { fetchFeed } from "~/rivers/feed";
import { useRiversCache } from "~/rivers/store";

/** The feed refreshes at most this often. */
export const REFRESH_MS = 30 * 60 * 1000;

async function refresh(force = false): Promise<void> {
  const s = useRiversCache.getState();
  const now = Date.now();
  // Failed tries count too, so a phone with no signal does not retry on every foreground.
  // A pull to refresh (force) is the person asking: it goes to the network.
  if (!force) {
    if (now - s.triedAt < REFRESH_MS) return;
    if (s.feed && now - s.fetchedAt < REFRESH_MS) {
      if (!s.live) s.setLive(s.feed);
      return;
    }
  }
  s.tried(now);
  const next = await fetchFeed();
  if (next) useRiversCache.getState().keep(next, Date.now());
}

/** A pull to refresh: one fetch now, outside the 30 minute window. */
const forceRefresh = () => refresh(true);

/**
 * The river feed. Fetches on mount and whenever the app returns to the foreground,
 * at most once every 30 minutes, and keeps the last good feed on the phone.
 * `feed` is this session's live feed, shared by every consumer; `cached` is the last good one on disk.
 * `refresh` is the pull to refresh: it fetches now, whatever the window says.
 */
export function useRivers(): { feed: AppRivers | null; cached: AppRivers | null; refresh: () => Promise<void> } {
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

  return { feed, cached, refresh: forceRefresh };
}
