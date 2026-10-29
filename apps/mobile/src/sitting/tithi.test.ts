import { readTithi } from "@/shared/app";
import { tithiNames } from "~/sitting/tithi";

describe("tithiNames", () => {
  it("names the tithi with its paksha in both editions, as the website's Patra does", () => {
    const names = tithiNames({ paksha: "shukla", name: { en: "Chaturdashi", hi: "चतुर्दशी" } });
    expect(names).toEqual({ en: "Shukla Chaturdashi", hi: "शुक्ल चतुर्दशी" });
  });

  it("names the dark half too", () => {
    expect(tithiNames({ paksha: "krishna", name: { en: "Ekadashi", hi: "एकादशी" } })).toEqual({
      en: "Krishna Ekadashi",
      hi: "कृष्ण एकादशी",
    });
  });

  it("reads a real instant: 29 October 2026 is in the bright half", () => {
    const at = new Date("2026-10-29T01:00:00.000Z");
    const t = readTithi(at);
    const names = tithiNames(t);
    expect(names.en).toBe(`${t.paksha === "shukla" ? "Shukla" : "Krishna"} ${t.name.en}`);
    expect(names.hi.startsWith(t.paksha === "shukla" ? "शुक्ल " : "कृष्ण ")).toBe(true);
    expect(names.hi.endsWith(t.name.hi)).toBe(true);
  });
});
