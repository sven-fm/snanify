import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import { useAccountManage, type AccountManage } from "~/account/manage";
import { AccountSettings, DeleteAccount } from "~/account/settings";
import { useSettings } from "~/store/settings";

jest.mock("~/account/manage", () => ({ useAccountManage: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

function manage(over: Partial<AccountManage> = {}): AccountManage {
  return {
    available: true,
    signedIn: true,
    email: "asha@example.com",
    provider: "Google",
    busy: false,
    failed: false,
    signOut: jest.fn(),
    keep: jest.fn(),
    remove: jest.fn(async () => true),
    ...over,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  useSettings.setState({ lang: "en" });
});

describe("the account in settings", () => {
  it("names the account, signs out, and opens the confirm screen", async () => {
    const m = manage();
    (useAccountManage as jest.Mock).mockReturnValue(m);
    await render(<AccountSettings />);
    expect(screen.getByText("asha@example.com")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Sign out"));
    expect(m.signOut).toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText("Delete my account"));
    expect(router.push).toHaveBeenCalledWith("/delete-account");
  });

  it("names the provider when the account has no email", async () => {
    (useAccountManage as jest.Mock).mockReturnValue(manage({ email: null, provider: "Apple" }));
    await render(<AccountSettings />);
    expect(screen.getByText("Signed in with Apple")).toBeTruthy();
  });

  it("stays hidden without a Clerk key or while signed out", async () => {
    for (const over of [{ available: false }, { signedIn: false }]) {
      (useAccountManage as jest.Mock).mockReturnValue(manage(over));
      const r = await render(<AccountSettings />);
      expect(r.toJSON()).toBeNull();
    }
  });
});

describe("the confirm screen", () => {
  it("says what goes and what stays, deletes on the press, and goes back", async () => {
    const m = manage();
    (useAccountManage as jest.Mock).mockReturnValue(m);
    await render(<DeleteAccount />);
    expect(screen.getByText(/This deletes your backup from our server\./)).toBeTruthy();
    expect(router.back).not.toHaveBeenCalled();
    expect(screen.getByText(/Everything on this phone stays/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Delete my account"));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(m.remove).toHaveBeenCalled();
  });

  it("keeps the account on the quiet press", async () => {
    const m = manage();
    (useAccountManage as jest.Mock).mockReturnValue(m);
    await render(<DeleteAccount />);
    await fireEvent.press(screen.getByLabelText("Keep it"));
    expect(router.back).toHaveBeenCalled();
    expect(m.keep).toHaveBeenCalled();
    expect(m.remove).not.toHaveBeenCalled();
  });

  it("shows the calm line after a failure, with the press there again", async () => {
    (useAccountManage as jest.Mock).mockReturnValue(manage({ failed: true, remove: jest.fn(async () => false) }));
    await render(<DeleteAccount />);
    expect(screen.getByText("Your account is still here. Try once more.")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Delete my account"));
    expect(router.back).not.toHaveBeenCalled();
  });

  it("goes back at once when nobody is signed in, or accounts are off", async () => {
    for (const over of [{ signedIn: false }, { available: false, signedIn: false }]) {
      (router.back as jest.Mock).mockClear();
      (useAccountManage as jest.Mock).mockReturnValue(manage(over));
      const r = await render(<DeleteAccount />);
      expect(r.toJSON()).toBeNull();
      expect(router.back).toHaveBeenCalledTimes(1);
    }
  });
});
