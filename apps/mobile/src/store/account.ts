import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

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
  /** A different account starts again: its backup is read first, its photograph sent afresh. */
  signedInAs: (accountId: string) => void;
  /** Signed out, or the account deleted: the next sign-in reads its backup first again. The phone's own data stays. */
  signedOut: () => void;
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
      signedInAs: (accountId) => {
        if (get().accountId !== accountId) set({ accountId, restored: false, photoSent: null });
      },
      signedOut: () => set({ accountId: null, restored: false, photoSent: null }),
      markRestored: () => set({ restored: true }),
      setPhotoSent: (photoSent) => set({ photoSent }),
      seePrompt: () => set({ promptSeen: true }),
    }),
    { name: "snanify.account", version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
