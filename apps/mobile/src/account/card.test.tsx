import { fireEvent, render, screen } from "@testing-library/react-native";
import type { AccountActions } from "~/account/actions";
import { AccountCard } from "~/account/card";
import { promptDue } from "~/account/prompt";
import { useSettings } from "~/store/settings";

jest.mock("~/account/actions", () => ({ useAccountActions: jest.fn() }));
jest.mock("expo-router", () => ({ usePathname: () => "/" }));

function actions(over: Partial<AccountActions> = {}, email: Partial<AccountActions["email"]> = {}): AccountActions {
  return {
    available: true,
    signedIn: false,
    busy: false,
    failed: false,
    apple: jest.fn(),
    google: jest.fn(),
    ...over,
    email: { stage: "closed", address: "", open: jest.fn(), close: jest.fn(), send: jest.fn(), confirm: jest.fn(), ...email },
  };
}

beforeEach(() => useSettings.setState({ lang: "en" }));

describe("the account card", () => {
  it("offers three doors, and hides without a Clerk key, once signed in, or before a morning", async () => {
    const a = actions();
    await render(<AccountCard mornings={3} actions={a} />);
    await fireEvent.press(screen.getByLabelText("Google"));
    expect(a.google).toHaveBeenCalled();
    expect(screen.getByText("Keep your 3 mornings safe.")).toBeTruthy();

    for (const [mornings, over] of [[3, { available: false }], [3, { signedIn: true }], [0, {}]] as const) {
      const r = await render(<AccountCard mornings={mornings} actions={actions(over)} />);
      expect(r.toJSON()).toBeNull();
    }
  });

  it("asks for the address, then the code, in place", async () => {
    const a = actions({}, { stage: "address" });
    const r = await render(<AccountCard mornings={1} actions={a} />);
    await fireEvent.changeText(screen.getByLabelText("Your email"), "asha@example.com");
    await fireEvent.press(screen.getByLabelText("Send the code"));
    expect(a.email.send).toHaveBeenCalledWith("asha@example.com");

    const b = actions({}, { stage: "code", address: "asha@example.com" });
    await r.rerender(<AccountCard mornings={1} actions={b} />);
    expect(screen.getByText("A code is on its way to asha@example.com.")).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText("The code from the email"), "424242");
    await fireEvent.press(screen.getByLabelText("Keep my mornings"));
    expect(b.email.confirm).toHaveBeenCalledWith("424242");
  });
});

describe("promptDue", () => {
  const base = { available: true, second: true, seen: false, signedIn: false, mornings: 1, path: "/patras" };
  it("opens on the second session over a tab, once, while nobody is signed in", () => {
    expect(promptDue(base)).toBe(true);
    expect(promptDue({ ...base, available: false })).toBe(false);
    expect(promptDue({ ...base, second: false })).toBe(false);
    expect(promptDue({ ...base, seen: true })).toBe(false);
    expect(promptDue({ ...base, signedIn: true })).toBe(false);
    expect(promptDue({ ...base, mornings: 0 })).toBe(false);
    expect(promptDue({ ...base, path: "/sitting" })).toBe(false);
  });
});
