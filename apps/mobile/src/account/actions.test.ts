import { act, renderHook, waitFor } from "@testing-library/react-native";
import { track } from "~/track/track";

/* account_made counts accounts made, not sign-ins: a door that signs in to an
   existing account on a new phone sets the session and counts nothing. */

const mockClerk = {
  setActive: jest.fn(() => Promise.resolve()),
  startSSOFlow: jest.fn(),
  signIn: { create: jest.fn() },
  signUp: { create: jest.fn() },
};

jest.mock("~/account/auth", () => ({ ACCOUNTS_ON: true }));
jest.mock("~/track/track", () => ({ track: jest.fn() }));
jest.mock("expo-auth-session", () => ({ makeRedirectUri: () => "snanify://" }));
jest.mock("expo-web-browser", () => ({ maybeCompleteAuthSession: jest.fn() }));
jest.mock("@clerk/clerk-expo", () => ({
  isClerkAPIResponseError: (e: { clerk?: boolean }) => e?.clerk === true,
  useAuth: () => ({ isSignedIn: false }),
  useSignIn: () => ({ signIn: mockClerk.signIn, setActive: mockClerk.setActive, isLoaded: true }),
  useSignUp: () => ({ signUp: mockClerk.signUp, isLoaded: true }),
  useSSO: () => ({ startSSOFlow: mockClerk.startSSOFlow }),
  useSignInWithApple: () => ({ startAppleAuthenticationFlow: jest.fn() }),
}));

import { useAccountActions } from "~/account/actions";

beforeEach(() => jest.clearAllMocks());

async function press(fn: (a: ReturnType<typeof useAccountActions>) => void) {
  const view = await renderHook(() => useAccountActions());
  await act(async () => fn(view.result.current));
  await waitFor(() => expect(view.result.current.busy).toBe(false));
  return view;
}

describe("account_made", () => {
  it("counts a Google sign-up, and only sets the session for a Google sign-in", async () => {
    mockClerk.startSSOFlow.mockResolvedValueOnce({ createdSessionId: "sess_new", signUp: { createdSessionId: "sess_new" } });
    await press((a) => a.google());
    expect(mockClerk.setActive).toHaveBeenCalledWith({ session: "sess_new" });
    expect(track).toHaveBeenCalledWith("account_made", { via: "google" });

    (track as jest.Mock).mockClear();
    mockClerk.startSSOFlow.mockResolvedValueOnce({ createdSessionId: "sess_old", signUp: { createdSessionId: null } });
    await press((a) => a.google());
    expect(mockClerk.setActive).toHaveBeenLastCalledWith({ session: "sess_old" });
    expect(track).not.toHaveBeenCalled();
  });

  it("counts an email link that made the account, and stays quiet for one that signed in", async () => {
    const landing = { redirectUrl: "https://www.snanify.com/a" };
    const signUpFlow = jest.fn(() => Promise.resolve({ status: "complete", createdSessionId: "sess_new" }));
    mockClerk.signIn.create.mockRejectedValueOnce({ clerk: true, errors: [{ code: "form_identifier_not_found" }] });
    mockClerk.signUp.create.mockResolvedValueOnce({ createEmailLinkFlow: () => ({ startEmailLinkFlow: signUpFlow, cancelEmailLinkFlow: jest.fn() }) });
    await press((a) => a.email.send("asha@example.com"));
    expect(signUpFlow).toHaveBeenCalledWith(landing);
    expect(mockClerk.setActive).toHaveBeenCalledWith({ session: "sess_new" });
    expect(track).toHaveBeenCalledWith("account_made", { via: "email" });

    (track as jest.Mock).mockClear();
    const signInFlow = jest.fn(() => Promise.resolve({ firstFactorVerification: { status: "verified" }, createdSessionId: "sess_old" }));
    mockClerk.signIn.create.mockResolvedValueOnce({
      supportedFirstFactors: [{ strategy: "email_link", emailAddressId: "ema_1" }],
      createEmailLinkFlow: () => ({ startEmailLinkFlow: signInFlow, cancelEmailLinkFlow: jest.fn() }),
    });
    const view = await press((a) => a.email.send("ravi@example.com"));
    expect(signInFlow).toHaveBeenCalledWith({ emailAddressId: "ema_1", ...landing });
    expect(mockClerk.setActive).toHaveBeenLastCalledWith({ session: "sess_old" });
    expect(track).not.toHaveBeenCalled();
    expect(view.result.current.email.stage).toBe("closed");
  });

  it("stops waiting when Back is pressed, and sets no session", async () => {
    let finish: (v: unknown) => void = () => {};
    const cancelEmailLinkFlow = jest.fn();
    mockClerk.signIn.create.mockResolvedValueOnce({
      supportedFirstFactors: [{ strategy: "email_link", emailAddressId: "ema_1" }],
      createEmailLinkFlow: () => ({ startEmailLinkFlow: () => new Promise((r) => (finish = r)), cancelEmailLinkFlow }),
    });
    const view = await renderHook(() => useAccountActions());
    await act(async () => view.result.current.email.send("ravi@example.com"));
    await waitFor(() => expect(view.result.current.email.stage).toBe("sent"));
    await act(async () => view.result.current.email.close());
    expect(cancelEmailLinkFlow).toHaveBeenCalled();
    expect(view.result.current.email.stage).toBe("closed");
    expect(view.result.current.busy).toBe(false);
    await act(async () => finish({ firstFactorVerification: { status: "verified" }, createdSessionId: "sess_late" }));
    expect(mockClerk.setActive).not.toHaveBeenCalled();
    expect(view.result.current.failed).toBe(false);
  });
});
