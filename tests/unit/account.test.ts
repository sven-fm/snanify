import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

/* /settings/account, drawn from what the page read: signed out it asks for a
   sign-in; signed in it lists the old sheets, offers the saved sheet, and
   says nothing about mornings bought or left. */

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock("@/app/[lang]/(app)/settings/account/actions", () => ({ setReminder: async () => {}, deleteAccount: async () => {} }));

const { AccountView } = await import("@/components/account/AccountView");

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

const data = {
  sheets: [
    { id: "sheetB", keptOn: "2026-10-12", waterSlug: "yamuna-mathura" },
    { id: "sheetA", keptOn: "2026-10-10", waterSlug: "ganga-haridwar" },
  ],
  saved: {
    sheet: { place: null, water: "ganga-haridwar" as const, prayerId: "gayatri", names: ["Rekha", "Anil"], photoUri: null, sankalp: "Peace." },
    portraitUrl: null,
  },
  reminder: { hour: 6, on: true, tz: "Asia/Kolkata" },
};

const view = (lang: "en" | "hi", props: Record<string, unknown> = {}) =>
  html(React.createElement(AccountView, { lang, data, ...props } as never));

describe("/settings/account", () => {
  it("asks for a sign-in when nobody is signed in, and comes back here after it", () => {
    const out = html(React.createElement(AccountView, { lang: "en", data: null }));
    expect(out).toContain("Keep your mornings safe");
    expect(out).toContain("/sign-in?redirect_url=%2Fsettings%2Faccount");
    expect(out).not.toContain("data-old-sheet");
  });

  it("lists the account's sheets, newest first, each at its own link", () => {
    const out = view("en");
    expect(count(out, /data-old-sheet/g)).toBe(2);
    expect(out.indexOf('href="/p/sheetB"')).toBeLessThan(out.indexOf('href="/p/sheetA"'));
    expect(view("hi")).toContain('href="/hi/p/sheetB"');
  });

  it("offers the saved sheet with its names, as the one press", () => {
    const out = view("en");
    expect(out).toContain("Use my saved sheet here");
    expect(out).toContain("Rekha, Anil");
    expect(count(out, /data-use-saved/g)).toBe(1);
  });

  it("speaks of nothing bought or left, in either edition", () => {
    for (const lang of ["en", "hi"] as const) {
      expect(view(lang)).not.toMatch(/credit|pack|purchase|mornings left|\/begin|बाकी|ख़रीद/i);
    }
  });

  it("keeps deleting the account closed until opened, and open after a misspelling", () => {
    expect(view("en")).not.toMatch(/<details[^>]* open/);
    expect(view("en", { misstyped: true })).toMatch(/<details[^>]* open/);
  });
});
