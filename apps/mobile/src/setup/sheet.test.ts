const mockForget = jest.fn();
jest.mock("~/photo/portrait", () => ({ forgetPortrait: (uri: string | null) => mockForget(uri) }));

const mockBackup = jest.fn(() => Promise.resolve("saved"));
jest.mock("~/account/backup", () => ({ backupNow: () => mockBackup() }));

import { beginEdit, discardEdit, photoChanged, releasePhoto, saveEdit, useDraft } from "~/setup/sheet";
import { profileOf, setupComplete, useProfile, type Profile } from "~/store/profile";

const FULL: Profile = {
  place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city", citySlug: "toronto" },
  water: "ganga-haridwar",
  prayerId: "ganga-stuti",
  names: ["Asha"],
  photoUri: "file:///doc/portrait-1.jpg",
  sankalp: "May my family be well.",
};

beforeEach(() => {
  mockForget.mockClear();
  mockBackup.mockClear();
  useProfile.setState({ ...FULL });
  beginEdit();
});

describe("the sheet reaching the backup", () => {
  it("saves to the account as soon as an edit is saved, and not for a refused one", () => {
    useDraft.getState().update({ names: [] });
    expect(saveEdit("New words")).toBe(false);
    expect(mockBackup).not.toHaveBeenCalled();
    beginEdit();
    expect(saveEdit("New words")).toBe(true);
    expect(mockBackup).toHaveBeenCalledTimes(1);
  });

  it("saves a photograph changed on first open at once; in an edit it waits for the save", () => {
    photoChanged("first");
    expect(mockBackup).toHaveBeenCalledTimes(1);
    photoChanged("edit");
    expect(mockBackup).toHaveBeenCalledTimes(1);
  });
});

describe("editing the sheet", () => {
  it("leaves the stored profile complete while the draft is half changed", () => {
    // Choosing another water clears the prayer in the draft only.
    useDraft.getState().update({ water: "kaveri-talakaveri", prayerId: null });
    expect(setupComplete(profileOf(useProfile.getState()))).toBe(true);
    expect(useProfile.getState().water).toBe("ganga-haridwar");
  });

  it("refuses to save an incomplete draft", () => {
    useDraft.getState().update({ prayerId: null });
    expect(saveEdit("New words")).toBe(false);
    expect(useProfile.getState().prayerId).toBe("ganga-stuti");
    expect(useProfile.getState().sankalp).toBe(FULL.sankalp);
  });

  it("saves a complete draft with its sankalp", () => {
    useDraft.getState().update({ water: "kaveri-talakaveri", prayerId: "kaveri-stuti", names: [" Ravi "] });
    expect(saveEdit("  New words ")).toBe(true);
    expect(profileOf(useProfile.getState())).toEqual({
      ...FULL,
      water: "kaveri-talakaveri",
      prayerId: "kaveri-stuti",
      names: ["Ravi"],
      sankalp: "New words",
    });
  });

  it("keeps the stored photograph until the edit is saved, then lets it go", () => {
    releasePhoto("edit", FULL.photoUri);
    expect(mockForget).not.toHaveBeenCalled();
    useDraft.getState().update({ photoUri: "file:///doc/portrait-2.jpg" });
    expect(saveEdit(FULL.sankalp)).toBe(true);
    expect(mockForget).toHaveBeenCalledWith(FULL.photoUri);
  });

  it("drops a photograph chosen in an edit that is left unsaved", () => {
    useDraft.getState().update({ photoUri: "file:///doc/portrait-2.jpg" });
    discardEdit();
    expect(mockForget).toHaveBeenCalledWith("file:///doc/portrait-2.jpg");
    expect(useProfile.getState().photoUri).toBe(FULL.photoUri);
  });
});
