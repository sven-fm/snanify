import { describe, expect, it } from "vitest";
import { APP_PATH, foldedTarget } from "@/proxy";

/* ---------------------------------------------------------------------------
   The paid site's routes fold into the free one.

   Every old address keeps its reader: a bookmark to /today, an email's link
   to /account, an ad that pointed at /begin. Each lands on its new home in
   the same edition with one 308, and the old sheets at /p/[id] stay where
   they are. Clerk runs only where a session is read.
   --------------------------------------------------------------------------- */

describe("foldedTarget", () => {
  it("sends the paid flow to the Snan tab", () => {
    expect(foldedTarget("/begin")).toBe("/");
    expect(foldedTarget("/begin/done")).toBe("/");
    expect(foldedTarget("/begin/go")).toBe("/");
    expect(foldedTarget("/hi/begin")).toBe("/hi");
  });

  it("sends setup to /start and today to the Snan tab, in the edition asked for", () => {
    expect(foldedTarget("/setup")).toBe("/start");
    expect(foldedTarget("/hi/setup")).toBe("/hi/start");
    expect(foldedTarget("/today")).toBe("/");
    expect(foldedTarget("/hi/today")).toBe("/hi");
  });

  it("sends the old reminder calendar feed to the muhurat page", () => {
    expect(foldedTarget("/account/reminder.ics")).toBe("/muhurat");
    expect(foldedTarget("/hi/account/reminder.ics")).toBe("/hi/muhurat");
  });

  it("sends the account to its new place under settings", () => {
    expect(foldedTarget("/account")).toBe("/settings/account");
    expect(foldedTarget("/hi/account")).toBe("/hi/settings/account");
  });

  it("sends the old explainers to the Snan tab in one hop", () => {
    expect(foldedTarget("/specimen")).toBe("/");
    expect(foldedTarget("/snan")).toBe("/");
    expect(foldedTarget("/how-it-works")).toBe("/");
    expect(foldedTarget("/patra")).toBe("/");
    expect(foldedTarget("/patra/sample")).toBe("/");
    expect(foldedTarget("/hi/patra/sample")).toBe("/hi");
  });

  it("keeps the older folds", () => {
    expect(foldedTarget("/verify")).toBe("/faq");
    expect(foldedTarget("/ethics")).toBe("/faq#how");
  });

  it("leaves a sheet, the new routes and the reference pages alone", () => {
    expect(foldedTarget("/p/abc123")).toBeNull();
    expect(foldedTarget("/hi/p/abc123")).toBeNull();
    expect(foldedTarget("/")).toBeNull();
    expect(foldedTarget("/settings")).toBeNull();
    expect(foldedTarget("/settings/account")).toBeNull();
    expect(foldedTarget("/start")).toBeNull();
    expect(foldedTarget("/rivers")).toBeNull();
  });

  it("reads a trailing slash as the same route", () => {
    expect(foldedTarget("/today/")).toBe("/");
    expect(foldedTarget("/hi/account/")).toBe("/hi/settings/account");
  });
});

describe("APP_PATH", () => {
  it("runs Clerk on the account, the sheet and the sign-in pages", () => {
    expect(APP_PATH.test("/hi/p/abc123")).toBe(true);
    expect(APP_PATH.test("/p/abc123")).toBe(true);
    expect(APP_PATH.test("/settings/account")).toBe(true);
    expect(APP_PATH.test("/hi/settings/account")).toBe(true);
    expect(APP_PATH.test("/sign-in")).toBe(true);
    expect(APP_PATH.test("/sign-up/verify")).toBe(true);
    expect(APP_PATH.test("/sign-out")).toBe(true);
  });

  it("keeps Clerk off settings, the folded routes and the free pages", () => {
    for (const path of ["/settings", "/hi/settings", "/begin", "/today", "/setup", "/account", "/specimen", "/", "/sit", "/start", "/patras"]) {
      expect(APP_PATH.test(path), path).toBe(false);
    }
  });
});
