import { keepTail } from "~/sitting/Reading";
import { keepWindow } from "~/ui/NextCard";

const NBSP = " ";

describe("lines that wrap whole", () => {
  it("holds the figure's last four words together", () => {
    expect(keepTail("303 m³/s, higher than on 95% of days this time of year")).toBe(
      `303 m³/s, higher than on 95% of days this${NBSP}time${NBSP}of${NBSP}year`,
    );
    expect(keepTail("Usual flow")).toBe("Usual flow");
  });

  it("holds a window together from its first clock time", () => {
    expect(keepWindow("Brahma muhurat 11:16 AM to 12:15 PM")).toBe(
      `Brahma muhurat 11:16${NBSP}AM${NBSP}to${NBSP}12:15${NBSP}PM`,
    );
    expect(keepWindow("ब्रह्म मुहूर्त सुबह 5:07 से सुबह 6:02")).toBe(
      `ब्रह्म मुहूर्त सुबह${NBSP}5:07${NBSP}से${NBSP}सुबह${NBSP}6:02`,
    );
    expect(keepWindow("All day")).toBe("All day");
  });
});
