jest.mock("expo-image-manipulator", () => ({ ImageManipulator: {}, SaveFormat: { JPEG: "jpeg" } }));
jest.mock("expo-file-system", () => ({ File: class {}, Paths: {} }));

import { portraitWindow } from "~/photo/portrait";

describe("portraitWindow", () => {
  it("starts a tall photograph's window 30% into its excess", () => {
    // 3024 x 4032 phone portrait: the window is 3024 x 3780, 252 px of excess, 76 px from the top.
    expect(portraitWindow(3024, 4032)).toEqual({ originX: 0, originY: 76, width: 3024, height: 3780 });
  });

  it("centres a wide photograph's window across", () => {
    expect(portraitWindow(4000, 3000)).toEqual({ originX: 800, originY: 0, width: 2400, height: 3000 });
  });

  it("keeps a photograph already 4 : 5 whole", () => {
    expect(portraitWindow(800, 1000)).toEqual({ originX: 0, originY: 0, width: 800, height: 1000 });
  });
});
