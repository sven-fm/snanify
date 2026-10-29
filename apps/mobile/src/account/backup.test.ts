import { backupNow, deleteBackup, mergeEntries, restore, setTokenSource, syncAccount } from "~/account/backup";
import { File } from "expo-file-system";
import { drawEntryImage } from "~/patra/draw";
import { forgetPortrait } from "~/photo/portrait";
import { DOCS, files } from "~/test/files";
import { useAccount } from "~/store/account";
import { useDevice } from "~/store/device";
import { usePatras, type PatraEntry } from "~/store/patras";
import { EMPTY_PROFILE, profileOf, useProfile, type Profile } from "~/store/profile";

jest.mock("~/patra/draw", () => ({ drawEntryImage: jest.fn(() => Promise.resolve("file:///drawn.png")) }));
jest.mock("~/photo/portrait", () => ({ forgetPortrait: jest.fn() }));
jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());

const reading = { kind: "normal" } as unknown as PatraEntry["reading"];
const entry = (day: string, over: Partial<PatraEntry> = {}): PatraEntry => ({
  day,
  water: "ganga-haridwar",
  madeAt: `${day}T05:00:00.000Z`,
  timeZone: "UTC",
  morningNo: 1,
  tithi: { en: "Shukla Saptami", hi: "शुक्ल सप्तमी" },
  occasion: null,
  reading,
  imageUri: null,
  shared: false,
  sankalp: "Peace for my home.",
  ...over,
});

const remoteProfile: Profile = {
  place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city", citySlug: "toronto" },
  water: "yamuna-mathura",
  prayerId: "peace",
  names: ["Asha", "Ravi"],
  photoUri: "file:///other-phone/portrait.jpg",
  sankalp: "Peace for my home.",
};

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

function answer(status: number, body?: unknown) {
  fetchMock.mockResolvedValueOnce({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) });
}

beforeEach(() => {
  fetchMock.mockReset();
  (drawEntryImage as jest.Mock).mockClear();
  setTokenSource(() => Promise.resolve("token-a"));
  usePatras.setState({ entries: [] });
  useProfile.setState({ ...EMPTY_PROFILE });
  useAccount.setState({ accountId: "user_a", restored: true, photoSent: null, promptSeen: false, deleting: false });
  useDevice.setState({ id: "6f1c2b9e-1111-4222-8333-444455556666" });
});

describe("mergeEntries", () => {
  it("keeps the phone's entry for a day both hold, adds the rest by day, and drops the other phone's image paths", () => {
    const phone = [entry("2026-10-28", { shared: true, imageUri: "file:///mine.png" })];
    const remote = [entry("2026-10-27", { imageUri: "file:///theirs.png", shared: true }), entry("2026-10-28", { shared: false })];
    const merged = mergeEntries(phone, remote);
    expect(merged.map((e) => e.day)).toEqual(["2026-10-27", "2026-10-28"]);
    expect(merged[0].imageUri).toBeNull();
    // The phone's own entry, counted again as the 2nd morning.
    expect(merged[1]).toEqual({ ...phone[0], morningNo: 2 });
  });
});

describe("morning numbers after a merge", () => {
  it("counts the mornings again in day order, so there is one 1st morning", () => {
    const phone = [entry("2026-10-27", { morningNo: 1 }), entry("2026-10-28", { morningNo: 2 })];
    const remote = [entry("2026-10-20", { morningNo: 1 }), entry("2026-10-21", { morningNo: 2 })];
    const merged = mergeEntries(phone, remote);
    expect(merged.map((e) => [e.day, e.morningNo])).toEqual([
      ["2026-10-20", 1],
      ["2026-10-21", 2],
      ["2026-10-27", 3],
      ["2026-10-28", 4],
    ]);
  });

  it("draws again a phone's sheet whose number moved, and leaves one that kept its number", async () => {
    usePatras.setState({ entries: [entry("2026-10-27", { morningNo: 1, imageUri: "patras/2026-10-27.png" })] });
    useProfile.setState({ ...remoteProfile, names: ["Meera"] });
    answer(200, { profile: remoteProfile, patras: [entry("2026-10-20")], photoUrl: null });
    expect(await restore()).toBe("restored");
    expect(usePatras.getState().entries.map((e) => e.morningNo)).toEqual([1, 2]);
    expect((drawEntryImage as jest.Mock).mock.calls.map(([e]) => [e.day, e.morningNo])).toEqual([
      ["2026-10-20", 1],
      ["2026-10-27", 2],
    ]);
  });
});

describe("restore", () => {
  it("fills an empty phone with the backup's profile and entries, then draws each sheet", async () => {
    answer(200, {
      profile: remoteProfile,
      patras: [entry("2026-10-27", { imageUri: "file:///x.png" }), entry("2026-10-28", { morningNo: 2 })],
      photoUrl: "https://blob.test/app/user_a/portrait-abc.jpg",
    });
    expect(await restore()).toBe("restored");
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/api/app/v1/backup"), expect.objectContaining({ method: "GET", headers: expect.objectContaining({ authorization: "Bearer token-a" }) }));
    const entries = usePatras.getState().entries;
    expect(entries.map((e) => e.day)).toEqual(["2026-10-27", "2026-10-28"]);
    expect(entries.every((e) => e.imageUri === null)).toBe(true);
    const profile = profileOf(useProfile.getState());
    expect(profile.names).toEqual(["Asha", "Ravi"]);
    expect(profile.water).toBe("yamuna-mathura");
    // Kept by its name in the documents folder, so a moved app container still finds it.
    expect(profile.photoUri).toMatch(/^portrait-\d+\.jpg$/);
    expect(files.has(`${DOCS}${profile.photoUri}`)).toBe(true);
    // The downloaded photograph is the one the backup holds: it is not sent back.
    expect(useAccount.getState().photoSent).toBe(profile.photoUri);
    expect((drawEntryImage as jest.Mock).mock.calls.map(([e]) => e.day)).toEqual(["2026-10-27", "2026-10-28"]);
  });

  it("merges into a phone with entries by day, keeping the phone's shared flags and its own profile", async () => {
    useProfile.setState({ ...remoteProfile, names: ["Meera"], photoUri: null });
    usePatras.setState({ entries: [entry("2026-10-28", { shared: true, imageUri: "file:///mine.png" })] });
    answer(200, { profile: remoteProfile, patras: [entry("2026-10-27", { shared: true }), entry("2026-10-28", { shared: false })], photoUrl: null });
    expect(await restore()).toBe("restored");
    const entries = usePatras.getState().entries;
    expect(entries.map((e) => [e.day, e.shared])).toEqual([["2026-10-27", true], ["2026-10-28", true]]);
    expect(entries[1].imageUri).toBe("file:///mine.png");
    expect(useProfile.getState().names).toEqual(["Meera"]);
    // The 28th was this phone's 1st morning and is now its 2nd: its sheet is drawn again with the new number.
    expect((drawEntryImage as jest.Mock).mock.calls.map(([e]) => e.day)).toEqual(["2026-10-27", "2026-10-28"]);
  });

  it("keeps the photograph this phone just chose when the backup has none, or its download fails", async () => {
    for (const [photoUrl, fail] of [[null, false], ["https://blob.test/app/user_a/portrait-abc.jpg", true]] as const) {
      (forgetPortrait as jest.Mock).mockClear();
      usePatras.setState({ entries: [] });
      useProfile.setState({ ...remoteProfile, photoUri: "file:///docs/mine.jpg" });
      useAccount.setState({ restored: false, photoSent: null });
      if (fail) (File.downloadFileAsync as jest.Mock).mockRejectedValueOnce(new Error("offline"));
      answer(200, { profile: remoteProfile, patras: [entry("2026-10-27")], photoUrl });
      expect(await restore()).toBe("restored");
      expect(useProfile.getState().photoUri).toBe("file:///docs/mine.jpg");
      expect(useProfile.getState().names).toEqual(["Asha", "Ravi"]);
      // The backup lacks it, so the next save sends it.
      expect(useAccount.getState().photoSent).toBeNull();
      expect(forgetPortrait).not.toHaveBeenCalled();
    }
  });

  it("leaves the phone as it is when the account holds no backup", async () => {
    usePatras.setState({ entries: [entry("2026-10-28")] });
    answer(404, { error: "no backup" });
    expect(await restore()).toBe("none");
    expect(usePatras.getState().entries).toHaveLength(1);
  });

  it("does nothing while signed out", async () => {
    setTokenSource(null);
    expect(await restore()).toBe("signed-out");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("backupNow", () => {
  it("sends the profile and the entries without image paths, and the photograph once", async () => {
    useProfile.setState({ ...remoteProfile, photoUri: "file:///docs/portrait-1.jpg" });
    usePatras.setState({ entries: [entry("2026-10-28", { imageUri: "file:///mine.png" })] });
    answer(200, { ok: true });
    expect(await backupNow()).toBe("saved");
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("PUT");
    const body = JSON.parse(init.body);
    expect(body.deviceId).toBe("6f1c2b9e-1111-4222-8333-444455556666");
    expect(body.profile.names).toEqual(["Asha", "Ravi"]);
    expect(body.patras[0].imageUri).toBeNull();
    expect(body.photo).toBe("/9j/AAAA");

    answer(200, { ok: true });
    await backupNow();
    expect("photo" in JSON.parse(fetchMock.mock.calls[1][1].body)).toBe(false);

    useProfile.setState({ photoUri: null });
    answer(200, { ok: true });
    await backupNow();
    expect(JSON.parse(fetchMock.mock.calls[2][1].body).photo).toBeNull();
  });

  it("reads a new account's backup before its first save, and saves nothing while that read fails", async () => {
    useAccount.getState().signedInAs("user_b");
    usePatras.setState({ entries: [entry("2026-10-28")] });
    answer(503);
    expect(await backupNow()).toBe("retry");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].method).toBe("GET");

    answer(200, { profile: remoteProfile, patras: [entry("2026-10-27")], photoUrl: null });
    answer(200, { ok: true });
    expect(await backupNow()).toBe("saved");
    const put = JSON.parse(fetchMock.mock.calls[2][1].body);
    expect(put.patras.map((e: PatraEntry) => e.day)).toEqual(["2026-10-27", "2026-10-28"]);
  });

  it("keeps the photograph to send again when the save fails", async () => {
    useProfile.setState({ ...remoteProfile, photoUri: "file:///docs/portrait-1.jpg" });
    answer(503);
    expect(await backupNow()).toBe("retry");
    expect(useAccount.getState().photoSent).toBeNull();
  });
});

describe("the place in the backup", () => {
  it("sends a GPS place at one decimal, while the phone keeps its own two", async () => {
    const gps = { lat: 43.66, lon: -79.39, label: "Toronto", source: "gps" as const, citySlug: "toronto" };
    useProfile.setState({ ...remoteProfile, place: gps, photoUri: null });
    useAccount.setState({ photoSent: null });
    answer(200, { ok: true });
    expect(await backupNow()).toBe("saved");
    const sent = JSON.parse(fetchMock.mock.calls[0][1].body).profile.place;
    expect(sent).toEqual({ ...gps, lat: 43.7, lon: -79.4 });
    expect(useProfile.getState().place).toEqual(gps);
  });

  it("sends a listed city at its own point", async () => {
    useProfile.setState({ ...remoteProfile, photoUri: null });
    answer(200, { ok: true });
    await backupNow();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).profile.place).toEqual(remoteProfile.place);
  });
});

describe("restoring the place", () => {
  it("keeps the phone's own GPS place when the backup holds the same place at one decimal", async () => {
    const mine = { lat: 43.66, lon: -79.39, label: "Toronto", source: "gps" as const, citySlug: "toronto" };
    useProfile.setState({ ...EMPTY_PROFILE, place: mine });
    answer(200, { profile: { ...remoteProfile, place: { ...mine, lat: 43.7, lon: -79.4 } }, patras: [], photoUrl: null });
    expect(await restore()).toBe("restored");
    expect(useProfile.getState().place).toEqual(mine);
    expect(useProfile.getState().water).toBe("yamuna-mathura");
  });

  it("takes the backup's place when it is another place", async () => {
    const mine = { lat: 19.08, lon: 72.88, label: "Mumbai", source: "gps" as const, citySlug: "mumbai" };
    useProfile.setState({ ...EMPTY_PROFILE, place: mine });
    const theirs = { lat: 43.7, lon: -79.4, label: "Toronto", source: "gps" as const, citySlug: "toronto" };
    answer(200, { profile: { ...remoteProfile, place: theirs }, patras: [], photoUrl: null });
    await restore();
    expect(useProfile.getState().place).toEqual(theirs);
  });
});

describe("while the account is being deleted", () => {
  it("sends nothing, and a read finding no backup leaves the account unread", async () => {
    usePatras.setState({ entries: [entry("2026-10-28")] });
    useAccount.setState({ restored: false });
    useAccount.getState().startDeleting();
    expect(await backupNow()).toBe("deleting");
    expect(fetchMock).not.toHaveBeenCalled();
    answer(404, { error: "no backup" });
    expect(await restore()).toBe("none");
    expect(useAccount.getState().restored).toBe(false);
  });

  it("sends again once the person keeps the account, rebuilding the backup from the phone", async () => {
    usePatras.setState({ entries: [entry("2026-10-28")] });
    useAccount.setState({ restored: false });
    useAccount.getState().startDeleting();
    useAccount.getState().keepAccount();
    answer(404, { error: "no backup" });
    answer(200, { ok: true });
    expect(await backupNow()).toBe("saved");
    expect(fetchMock.mock.calls.map(([, init]) => init.method)).toEqual(["GET", "PUT"]);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).patras.map((e: PatraEntry) => e.day)).toEqual(["2026-10-28"]);
  });

  it("resumes at a signed-in open: the Clerk user is still there, so the delete stopped short", async () => {
    usePatras.setState({ entries: [entry("2026-10-28")] });
    useAccount.setState({ restored: false });
    useAccount.getState().startDeleting();
    answer(404, { error: "no backup" });
    answer(200, { ok: true });
    await syncAccount("user_a");
    expect(useAccount.getState().deleting).toBe(false);
    expect(fetchMock.mock.calls.map(([, init]) => init.method)).toEqual(["GET", "PUT"]);
  });

  it("ends with the sign-out that clears the store", () => {
    useAccount.getState().startDeleting();
    useAccount.getState().signedOut();
    expect(useAccount.getState().deleting).toBe(false);
  });
});

describe("deleteBackup", () => {
  it("sends a DELETE with the bearer, and answers true on 204", async () => {
    answer(204);
    expect(await deleteBackup()).toBe(true);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/app/v1/backup");
    expect(init).toEqual(expect.objectContaining({ method: "DELETE", headers: expect.objectContaining({ authorization: "Bearer token-a" }) }));
  });

  it("answers false when the server refuses, the network drops, or nobody is signed in", async () => {
    answer(500);
    expect(await deleteBackup()).toBe(false);
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await deleteBackup()).toBe(false);
    setTokenSource(null);
    expect(await deleteBackup()).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
