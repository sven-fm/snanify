import { act, renderHook, waitFor } from "@testing-library/react-native";
import { deleteBackup } from "~/account/backup";
import { useAccount } from "~/store/account";
import { usePatras, type PatraEntry } from "~/store/patras";
import { EMPTY_PROFILE, useProfile } from "~/store/profile";

/* Signing out keeps the phone as it is; deleting the account removes the
   server's copy first, then the Clerk user, then signs out. A server that
   refuses leaves everything signed in, and says so. */

const order: string[] = [];
const mockClerk = {
  signOut: jest.fn(async () => {
    order.push("signOut");
  }),
  remove: jest.fn(async () => {
    order.push("user.delete");
  }),
  email: "asha@example.com" as string | null,
  provider: "google",
};

jest.mock("~/account/auth", () => ({ ACCOUNTS_ON: true }));
jest.mock("~/account/backup", () => ({ deleteBackup: jest.fn() }));
jest.mock("@clerk/clerk-expo", () => ({
  useAuth: () => ({ isSignedIn: true, signOut: mockClerk.signOut }),
  useUser: () => ({
    user: {
      delete: mockClerk.remove,
      primaryEmailAddress: mockClerk.email ? { emailAddress: mockClerk.email } : null,
      externalAccounts: [{ provider: mockClerk.provider }],
    },
  }),
}));

import { useAccountManage } from "~/account/manage";

const entry = { day: "2026-10-28", sankalp: "Peace for my home." } as PatraEntry;

beforeEach(() => {
  jest.clearAllMocks();
  order.length = 0;
  mockClerk.email = "asha@example.com";
  usePatras.setState({ entries: [entry] });
  useProfile.setState({ ...EMPTY_PROFILE, names: ["Asha"] });
  useAccount.setState({ accountId: "user_a", restored: true, photoSent: "file:///docs/portrait.jpg", promptSeen: true, deleting: false });
  (deleteBackup as jest.Mock).mockImplementation(async () => {
    order.push("server");
    return true;
  });
});

describe("the signed-in account", () => {
  it("names the email, or the provider when Clerk holds none", async () => {
    const view = await renderHook(() => useAccountManage());
    expect(view.result.current.email).toBe("asha@example.com");
    mockClerk.email = null;
    const bare = await renderHook(() => useAccountManage());
    expect(bare.result.current.email).toBeNull();
    expect(bare.result.current.provider).toBe("Google");
  });

  it("signs out, keeping every entry and the profile on the phone and clearing the account store", async () => {
    const view = await renderHook(() => useAccountManage());
    await act(async () => view.result.current.signOut());
    await waitFor(() => expect(mockClerk.signOut).toHaveBeenCalled());
    expect(usePatras.getState().entries).toEqual([entry]);
    expect(useProfile.getState().names).toEqual(["Asha"]);
    expect(useAccount.getState()).toEqual(expect.objectContaining({ accountId: null, restored: false, photoSent: null }));
  });

  it("deletes on the server, then the Clerk user, then signs out", async () => {
    const view = await renderHook(() => useAccountManage());
    let done = false;
    await act(async () => {
      done = await view.result.current.remove();
    });
    expect(done).toBe(true);
    expect(order).toEqual(["server", "user.delete", "signOut"]);
    expect(useAccount.getState().accountId).toBeNull();
    expect(useAccount.getState().deleting).toBe(false);
    expect(usePatras.getState().entries).toEqual([entry]);
    expect(view.result.current.failed).toBe(false);
  });

  it("signs nothing out when the server call fails, and shows the line", async () => {
    (deleteBackup as jest.Mock).mockResolvedValueOnce(false);
    const view = await renderHook(() => useAccountManage());
    let done = true;
    await act(async () => {
      done = await view.result.current.remove();
    });
    expect(done).toBe(false);
    expect(mockClerk.remove).not.toHaveBeenCalled();
    expect(mockClerk.signOut).not.toHaveBeenCalled();
    expect(useAccount.getState().accountId).toBe("user_a");
    expect(useAccount.getState().restored).toBe(true);
    expect(useAccount.getState().deleting).toBe(false);
    expect(view.result.current.failed).toBe(true);
    expect(view.result.current.busy).toBe(false);
  });

  it("keeps the person signed in when Clerk refuses the delete, so the press works again", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    mockClerk.remove.mockRejectedValueOnce(new Error("offline"));
    const view = await renderHook(() => useAccountManage());
    let done = true;
    await act(async () => {
      done = await view.result.current.remove();
    });
    expect(done).toBe(false);
    expect(mockClerk.signOut).not.toHaveBeenCalled();
    expect(view.result.current.failed).toBe(true);
    // The server copy is gone: a save before the retry reads first, and finds nothing to merge.
    expect(useAccount.getState().restored).toBe(false);
    expect(useAccount.getState().deleting).toBe(true);
    await act(async () => view.result.current.keep());
    expect(useAccount.getState().deleting).toBe(false);
    warn.mockRestore();
  });
});
