import { act } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { keptExists, keptUri, migratePortraitUri, migrateSheetUri, presentUri, sheetName, thumbName } from "~/store/kept";
import { useAccount } from "~/store/account";
import { usePatras } from "~/store/patras";
import { useProfile } from "~/store/profile";
import { DOCS, files } from "~/test/files";

jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());

/* The stores hold kept files by a name relative to the documents folder, and
   resolve it when the file is used: iOS moves the app's container on an update
   or a restore, and last month's absolute path points nowhere. */

const OLD = "file:///var/mobile/Containers/Data/Application/0A1B-OLD/Documents/";

beforeEach(() => files.clear());

describe("kept names", () => {
  it("names a day's sheet and its thumbnail inside patras/", () => {
    expect(sheetName("2026-10-28")).toBe("patras/2026-10-28.png");
    expect(thumbName("2026-10-28")).toBe("patras/2026-10-28.thumb.png");
  });

  it("resolves a name against today's documents folder, and leaves a blob or https uri as it is", () => {
    expect(keptUri("patras/2026-10-28.png")).toBe(`${DOCS}patras/2026-10-28.png`);
    expect(keptUri("blob:http://localhost/abc")).toBe("blob:http://localhost/abc");
    expect(keptUri(null)).toBeNull();
  });

  it("answers whether the file is on the phone", () => {
    expect(keptExists("patras/2026-10-28.png")).toBe(false);
    expect(presentUri("patras/2026-10-28.png")).toBeNull();
    files.add(`${DOCS}patras/2026-10-28.png`);
    expect(presentUri("patras/2026-10-28.png")).toBe(`${DOCS}patras/2026-10-28.png`);
    expect(keptExists("blob:http://localhost/abc")).toBe(true);
  });

  it("turns an older absolute path into the name, keeping the file name", () => {
    expect(migrateSheetUri(`${OLD}patras/2026-10-28.png`)).toBe("patras/2026-10-28.png");
    expect(migratePortraitUri(`${OLD}portrait-1761000000000.jpg`)).toBe("portrait-1761000000000.jpg");
    expect(migratePortraitUri("blob:http://localhost/abc")).toBe("blob:http://localhost/abc");
    expect(migrateSheetUri(null)).toBeNull();
  });
});

describe("hydrating a version 1 store", () => {
  it("migrates the sheets' absolute paths to names", async () => {
    const e = { day: "2026-10-28", morningNo: 1, imageUri: `${OLD}patras/2026-10-28.png`, shared: false };
    await AsyncStorage.setItem("snanify.patras", JSON.stringify({ state: { entries: [e, { ...e, day: "2026-10-29", imageUri: null }] }, version: 1 }));
    await act(async () => {
      await usePatras.persist.rehydrate();
    });
    expect(usePatras.getState().entries.map((x) => x.imageUri)).toEqual(["patras/2026-10-28.png", null]);
  });

  it("migrates the portrait, and the account's record of the one it sent", async () => {
    await AsyncStorage.setItem("snanify.profile", JSON.stringify({ state: { names: ["Asha"], photoUri: `${OLD}portrait-1.jpg` }, version: 1 }));
    await AsyncStorage.setItem("snanify.account", JSON.stringify({ state: { accountId: "user_a", photoSent: `${OLD}portrait-1.jpg` }, version: 1 }));
    await act(async () => {
      await useProfile.persist.rehydrate();
      await useAccount.persist.rehydrate();
    });
    expect(useProfile.getState().photoUri).toBe("portrait-1.jpg");
    expect(useProfile.getState().names).toEqual(["Asha"]);
    expect(useAccount.getState().photoSent).toBe("portrait-1.jpg");
  });
});
