import { isClerkAPIResponseError, useAuth, useSignIn, useSignInWithApple, useSignUp, useSSO } from "@clerk/clerk-expo";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useRef, useState } from "react";
import { Platform } from "react-native";
import { ACCOUNTS_ON } from "~/account/auth";
import { track } from "~/track/track";

/* The account's doors: Google and an email link, the website's own two, through
   the website's Clerk instance, and Apple on iOS. Signing in is all a door
   does; the backup follows from the sign-in itself (src/account/auth.tsx). */

/** Where the email link lands once Clerk has checked it: the app's smart link, which opens the app. */
export const LINK_LANDING = "https://www.snanify.com/a";

// On the web the Google window comes back to this page and closes itself here.
WebBrowser.maybeCompleteAuthSession();

export type EmailStage = "closed" | "address" | "sent";

export type AccountActions = {
  /** False when this build carries no Clerk key: the card and the prompt stay hidden. */
  available: boolean;
  signedIn: boolean;
  /** A door is open and waiting on Apple, Google or Clerk. */
  busy: boolean;
  /** The last attempt stopped short; the card says to try once more. */
  failed: boolean;
  /** Apple's door shows on iOS only, where Sign in with Apple is native. */
  appleShown: boolean;
  apple: () => void;
  google: () => void;
  email: {
    stage: EmailStage;
    /** The address the link went to, once it went. */
    address: string;
    open: () => void;
    close: () => void;
    /** Sends the link and waits, signed in the moment it is opened. */
    send: (address: string) => void;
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
    appleShown: false,
    apple: nothing,
    google: nothing,
    email: { stage: "closed", address: "", open: nothing, close: nothing, send: nothing },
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
  const cancel = useRef<(() => void) | null>(null);
  /** Counts email waits; Back moves it on, so a wait it left behind ends quietly. */
  const waits = useRef(0);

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
      const mine = ++waits.current;
      attempt("email", async () => {
        const wait = async (): Promise<Outcome> => {
          try {
            const si = await signIn.create({ identifier: email });
            const factor = si.supportedFirstFactors?.find((f) => f.strategy === "email_link");
            if (!factor || !("emailAddressId" in factor)) throw new Error("email link is off for this account");
            const flow = si.createEmailLinkFlow();
            cancel.current = flow.cancelEmailLinkFlow;
            setAddress(email);
            setStage("sent");
            const r = await flow.startEmailLinkFlow({ emailAddressId: factor.emailAddressId, redirectUrl: LINK_LANDING });
            if (r.firstFactorVerification.status !== "verified") throw new Error(`email link: ${r.firstFactorVerification.status}`);
            return { session: r.createdSessionId, fresh: false };
          } catch (e) {
            // A new address makes a new account through the same link.
            if (!isClerkAPIResponseError(e) || !e.errors.some((x) => x.code === "form_identifier_not_found")) throw e;
            const su = await signUp.create({ emailAddress: email });
            const flow = su.createEmailLinkFlow();
            cancel.current = flow.cancelEmailLinkFlow;
            setAddress(email);
            setStage("sent");
            const r = await flow.startEmailLinkFlow({ redirectUrl: LINK_LANDING });
            if (r.status !== "complete") throw new Error(`email link: ${r.status}`);
            return { session: r.createdSessionId, fresh: true };
          }
        };
        try {
          const done = await wait();
          if (mine !== waits.current) return { session: null, fresh: false };
          setStage("closed");
          return done;
        } catch (e) {
          if (mine !== waits.current) return { session: null, fresh: false };
          throw e;
        } finally {
          if (mine === waits.current) cancel.current = null;
        }
      });
    },
    [attempt, signIn, signUp, signInLoaded, signUpLoaded],
  );

  return {
    available: true,
    signedIn: isSignedIn === true,
    busy,
    failed,
    appleShown: Platform.OS === "ios",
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
        waits.current += 1;
        cancel.current?.();
        cancel.current = null;
        // A cancelled wait may never settle, so the doors open again here.
        setBusy(false);
        setFailed(false);
        setStage("closed");
      },
      send,
    },
  };
}

/** The account's doors. Fixed per build: with no Clerk key, every door is shut and the card hides. */
export const useAccountActions: () => AccountActions = ACCOUNTS_ON ? useClerkAccount : useNoAccount;
