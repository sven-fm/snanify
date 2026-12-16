import { describe, expect, it } from "vitest";
import { almanac } from "@/lib/almanac";

/* The Muhurat tab's register says a named day once, as the app's 60-day list does. */

const { out } = almanac(new Date("2026-12-16T09:00:00Z"));
const month = (key: string) => out.find((m) => m.month === key)!.rows;
const on = (key: string, date: string) =>
  month(key)
    .filter((r) => r.dates.some((d) => d.date === date))
    .map((r) => r.o.slug);

describe("almanac", () => {
  it("lists Vaikuntha Ekadashi once on 20 December, in place of the month's Ekadashi", () => {
    expect(on("2026-12", "2026-12-20")).toEqual(["vaikuntha-ekadashi-2026"]);
  });

  it("lists Makar Sankranti once, in place of the month's Sankranti a day before it", () => {
    const jan = month("2027-01").map((r) => r.o.slug);
    expect(jan).toContain("makar-sankranti-2027");
    expect(jan).not.toContain("sankranti");
  });

  it("lists Paush Purnima once, in place of the month's Purnima on the same day", () => {
    expect(on("2027-01", "2027-01-22")).toEqual(["paush-purnima-2027"]);
  });

  it("keeps the month's own days where no named day falls on them", () => {
    const ekadashi = month("2027-01").find((r) => r.o.slug === "ekadashi");
    expect(ekadashi?.dates.map((d) => d.date)).toEqual(["2027-01-03", "2027-01-19"]);
    expect(on("2026-12", "2026-12-23")).toEqual(["purnima"]);
  });
});
