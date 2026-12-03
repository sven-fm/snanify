import { deviceLang } from "~/i18n/lang";

describe("deviceLang", () => {
  it("gives Hindi to a Hindi phone", () => {
    expect(deviceLang([{ languageCode: "hi" }])).toBe("hi");
  });

  it("reads only the first locale", () => {
    expect(deviceLang([{ languageCode: "en" }, { languageCode: "hi" }])).toBe("en");
  });

  it("gives English when the phone lists no locale", () => {
    expect(deviceLang([])).toBe("en");
  });
});
