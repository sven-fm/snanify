import { useAuth, useUser } from "@clerk/clerk-expo";
import { useCallback, useEffect, useRef, useState } from "react";
import { ACCOUNTS_ON } from "~/account/auth";
import { deleteBackup } from "~/account/backup";
import { useAccount } from "~/store/account";

/* The signed-in account, as settings shows it: who it is, signing out, and
   deleting it. Signing out keeps everything on the phone. Deleting removes
   the server's copy first, then the Clerk user, then signs out; until the
   server answers, the account stays whole and signed in. */

export type AccountManage = {
  /** False when this build carries no Clerk key: settings shows no account. */
  available: boolean;
  signedIn: boolean;
  /** The account's email address, when Clerk holds one. */
  email: string | null;
  /** The sign-in it came from ("Apple", "Google"), for an account without an email. */
  provider: string | null;
  /** A delete is under way. */
  busy: boolean;
  /** The last delete stopped short; the confirm screen says so and offers the press again. */
  failed: boolean;
  signOut: () => void;
  /** Keep the account after a delete stopped short: saves resume. */
  keep: () => void;
  /** True once the account is gone and the phone signed out. */
  remove: () => Promise<boolean>;
};

const nothing = () => {};

function useNoAccount(): AccountManage {
  return {
    available: false,
    signedIn: false,
    email: null,
    provider: null,
    busy: false,
    failed: false,
    signOut: nothing,
    keep: nothing,
    remove: () => Promise.resolve(false),
  };
}

/** "oauth_google" or "google" as "Google". */
function providerName(raw: string | undefined): string | null {
  if (!raw) return null;
  const bare = raw.replace(/^oauth_/, "");
  return bare.charAt(0).toUpperCase() + bare.slice(1);
}

function useClerkManage(): AccountManage {
  const { isSignedIn, signOut: clerkSignOut } = useAuth();
  const { user } = useUser();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // This screen paused the saves, a delete is running, and the screen is still open.
  const paused = useRef(false);
  const running = useRef(false);
  const open = useRef(true);

  // Leaving without the delete (a back gesture, Android's back) keeps the account, as Keep it does.
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
      if (paused.current && !running.current) {
        paused.current = false;
        useAccount.getState().keepAccount();
      }
    };
  }, []);

  const signOut = useCallback(() => {
    clerkSignOut()
      .then(() => useAccount.getState().signedOut())
      .catch((e: unknown) => console.warn("account: sign-out stopped", e));
  }, [clerkSignOut]);

  const remove = useCallback(async () => {
    if (busy || !user) return false;
    setBusy(true);
    setFailed(false);
    running.current = true;
    const stop = () => {
      running.current = false;
      // The person left while it ran: the account stays, and saves resume.
      if (paused.current && !open.current) {
        paused.current = false;
        useAccount.getState().keepAccount();
      }
      setFailed(true);
      setBusy(false);
      return false;
    };
    if (!(await deleteBackup())) return stop();
    // The server holds nothing now: saves wait until the delete ends or the person keeps the account.
    useAccount.getState().startDeleting();
    paused.current = true;
    try {
      await user.delete();
    } catch (e) {
      // The server's copy is gone already; the press runs both steps again.
      console.warn("account: the Clerk user stayed", e);
      return stop();
    }
    // The user is gone; a sign-out that stumbles now still leaves the phone signed out.
    await clerkSignOut().catch(() => {});
    useAccount.getState().signedOut();
    running.current = false;
    paused.current = false;
    setBusy(false);
    return true;
  }, [busy, user, clerkSignOut]);

  return {
    available: true,
    signedIn: isSignedIn === true,
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    provider: providerName(user?.externalAccounts[0]?.provider),
    busy,
    failed,
    signOut,
    keep: () => {
      paused.current = false;
      useAccount.getState().keepAccount();
    },
    remove,
  };
}

/** The signed-in account's controls. Fixed per build: with no Clerk key, there is no account to show. */
export const useAccountManage: () => AccountManage = ACCOUNTS_ON ? useClerkManage : useNoAccount;
