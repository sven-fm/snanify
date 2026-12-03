import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { migratePortraitUri } from "~/store/kept";

/* What the phone remembers about its account: which one it last backed up to,
   whether that account's backup has come down to this phone yet, the
   photograph the backup already holds, and whether the second-session prompt
   has been shown. The token itself lives in the secure store, with Clerk. */

type AccountStore = {
  /** The Clerk user the backups go to, or null before the first sign-in. */
  accountId: string | null;
  /**
   * The account's backup has been read onto this phone. Until it has, the
   * phone saves nothing, so a save can never replace a backup it has not seen.
   */
  restored: boolean;
  /** The profile's photoUri the backup already holds, so an unchanged photograph travels once. */
  photoSent: string | null;
  /** The second-session sheet has been shown once. */
  promptSeen: boolean;
  /**
   * The server copy is deleted and the Clerk user is still to go. Until the
   * sign-out clears it, or the person keeps the account, the phone saves nothing.
   */
  deleting: boolean;
  /** A different account starts again: its backup is read first, its photograph sent afresh. */
  signedInAs: (accountId: string) => void;
  /** Signed out, or the account deleted: the next sign-in reads its backup first again. The phone's own data stays. */
  signedOut: () => void;
  startDeleting: () => void;
  /** The person kept the account after a delete stopped short: saves resume and rebuild the backup from the phone. */
  keepAccount: () => void;
  markRestored: () => void;
  setPhotoSent: (uri: string | null) => void;
  seePrompt: () => void;
};

export const useAccount = create<AccountStore>()(
  persist(
    (set, get) => ({
      accountId: null,
      restored: false,
      photoSent: null,
      promptSeen: false,
      deleting: false,
      signedInAs: (accountId) => {
        if (get().accountId !== accountId) set({ accountId, restored: false, photoSent: null });
      },
      signedOut: () => set({ accountId: null, restored: false, photoSent: null, deleting: false }),
      startDeleting: () => set({ deleting: true, restored: false }),
      keepAccount: () => set({ deleting: false }),
      markRestored: () => set({ restored: true }),
      setPhotoSent: (photoSent) => set({ photoSent }),
      seePrompt: () => set({ promptSeen: true }),
    }),
    {
      name: "snanify.account",
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // photoSent follows the profile's photoUri, a kept name from version 2.
      migrate: (persisted, version) => {
        const state = persisted as Partial<AccountStore>;
        if (version < 2) state.photoSent = migratePortraitUri(state.photoSent ?? null);
        return state as AccountStore;
      },
    },
  ),
);
