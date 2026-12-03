import { isClerkAPIResponseError, useAuth, useSignIn, useSignInWithApple, useSignUp, useSSO } from "@clerk/clerk-expo";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useState } from "react";
import { Platform } from "react-native";
import { ACCOUNTS_ON } from "~/account/auth";
import { track } from "~/track/track";

/* The account's three doors: Apple, Google and an email code, all through the
   app's Clerk application. Signing in is all a door does; the backup follows
   from the sign-in itself (src/account/auth.tsx). */

// On the web the Google window comes back to this page and closes itself here.
WebBrowser.maybeCompleteAuthSession();

export type EmailStage = "closed" | "address" | "code";

export type AccountActions = {
  /** False when this build carries no Clerk key: the card and the prompt stay hidden. */
  available: boolean;
  signedIn: boolean;
  /** A door is open and waiting on Apple, Google or Clerk. */
  busy: boolean;
  /** The last attempt stopped short; the card says to try once more. */
  failed: boolean;
  apple: () => void;
  google: () => void;
  email: {
    stage: EmailStage;
    /** The address the code went to, once it went. */
    address: string;
    open: () => void;
    close: () => void;
    send: (address: string) => void;
    confirm: (code: string) => void;
  };
};

type Via = "apple" | "google" | "email";

/** What a door ends with: the session to set active, and whether a sign-up made it. */
type Outcome = { session: string | null | undefined; fresh: boolean };

/** Apple and Google finish as a sign-in or as a sign-up; only the sign-up made an account. */
function outcome(r: { createdSessionId: string | null; signUp?: { createdSessionId: string | null } | null }): Outcome {
  const session = r.createdSessionId;
  return { session, fresh: !!session && r.signUp?.createdSessionId === session };
}

const nothing = () => {};

function useNoAccount(): AccountActions {
  return {
    available: false,
    signedIn: false,
    busy: false,
    failed: false,
    apple: nothing,
    google: nothing,
    email: { stage: "closed", address: "", open: nothing, close: nothing, send: nothing, confirm: nothing },
  };
}

function useClerkAccount(): AccountActions {
  const { isSignedIn } = useAuth();
  const { signIn, setActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, isLoaded: signUpLoaded } = useSignUp();
  const { startSSOFlow } = useSSO();
  const { startAppleAuthenticationFlow } = useSignInWithApple();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [stage, setStage] = useState<EmailStage>("closed");
  const [address, setAddress] = useState("");
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");

  /** Run one door. A session made is set active; an account made is counted as account_made. */
  const attempt = useCallback(
    (via: Via, run: () => Promise<Outcome>) => {
      if (busy) return;
      setBusy(true);
      setFailed(false);
      run()
        .then(async ({ session, fresh }) => {
          if (!session || !setActive) return;
          await setActive({ session });
          if (fresh) track("account_made", { via });
        })
        .catch((e: unknown) => {
          console.warn("account: sign-in stopped", e);
          setFailed(true);
        })
        .finally(() => setBusy(false));
    },
    [busy, setActive],
  );

  const google = useCallback(
    () =>
      attempt("google", async () => {
        return outcome(await startSSOFlow({ strategy: "oauth_google", redirectUrl: AuthSession.makeRedirectUri() }));
      }),
    [attempt, startSSOFlow],
  );

  const apple = useCallback(
    () =>
      attempt("apple", async () => {
        // iOS asks Apple natively; elsewhere Apple signs in through the browser.
        if (Platform.OS === "ios") return outcome(await startAppleAuthenticationFlow());
        return outcome(await startSSOFlow({ strategy: "oauth_apple", redirectUrl: AuthSession.makeRedirectUri() }));
      }),
    [attempt, startAppleAuthenticationFlow, startSSOFlow],
  );

  const send = useCallback(
    (raw: string) => {
      const email = raw.trim();
      if (!email || !signInLoaded || !signUpLoaded) return;
      attempt("email", async () => {
        try {
          const si = await signIn.create({ identifier: email });
          const factor = si.supportedFirstFactors?.find((f) => f.strategy === "email_code");
          if (!factor || !("emailAddressId" in factor)) throw new Error("email code is off for this account");
          await si.prepareFirstFactor({ strategy: "email_code", emailAddressId: factor.emailAddressId });
          setMode("signIn");
        } catch (e) {
          // A new address makes a new account with the same code.
          if (!isClerkAPIResponseError(e) || !e.errors.some((x) => x.code === "form_identifier_not_found")) throw e;
          await signUp.create({ emailAddress: email });
          await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
          setMode("signUp");
        }
        setAddress(email);
        setStage("code");
        return { session: null, fresh: false };
      });
    },
    [attempt, signIn, signUp, signInLoaded, signUpLoaded],
  );

  const confirm = useCallback(
    (raw: string) => {
      const code = raw.trim();
      if (!code || !signInLoaded || !signUpLoaded) return;
      attempt("email", async () => {
        const r =
          mode === "signIn"
            ? await signIn.attemptFirstFactor({ strategy: "email_code", code })
            : await signUp.attemptEmailAddressVerification({ code });
        if (r.status !== "complete") throw new Error(`email code: ${r.status}`);
        setStage("closed");
        return { session: r.createdSessionId, fresh: mode === "signUp" };
      });
    },
    [attempt, mode, signIn, signUp, signInLoaded, signUpLoaded],
  );

  return {
    available: true,
    signedIn: isSignedIn === true,
    busy,
    failed,
    apple,
    google,
    email: {
      stage,
      address,
      open: () => {
        setFailed(false);
        setStage("address");
      },
      close: () => {
        setFailed(false);
        setStage("closed");
      },
      send,
      confirm,
    },
  };
}

/** The account's doors. Fixed per build: with no Clerk key, every door is shut and the card hides. */
export const useAccountActions: () => AccountActions = ACCOUNTS_ON ? useClerkAccount : useNoAccount;
