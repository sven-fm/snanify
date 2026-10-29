import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { useEffect, useRef, type ReactNode } from "react";
import { setTokenSource, syncAccount } from "~/account/backup";

/* The optional account. It runs on the app's own Clerk application, never the
   website's: its publishable key is EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Without
   that key the account is switched off whole: no provider, no card, no prompt,
   and the app runs as it did before. */

const PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

/** True when this build carries the app's Clerk key. Fixed for the life of the bundle. */
export const ACCOUNTS_ON = PUBLISHABLE_KEY.length > 0;

/** Hands the backup its token while someone is signed in, and saves once per signed-in open. */
function AccountSync() {
  const { isSignedIn, userId, getToken } = useAuth();
  const latest = useRef(getToken);
  latest.current = getToken;
  useEffect(() => {
    if (!isSignedIn || !userId) {
      setTokenSource(null);
      return;
    }
    setTokenSource(() => latest.current());
    syncAccount(userId).catch((e: unknown) => console.warn("account: the backup is still on the phone", e));
    return () => setTokenSource(null);
  }, [isSignedIn, userId]);
  return null;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  if (!ACCOUNTS_ON) return <>{children}</>;
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY} tokenCache={tokenCache}>
      <AccountSync />
      {children}
    </ClerkProvider>
  );
}
