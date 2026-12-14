import { expect, test } from "@playwright/test";

/**
 * The free site's primary action is the Snan tab, "/", and no page reaches
 * for the paid site's routes. Those are folded in src/proxy.ts; a link to one
 * here would be a needless redirect.
 */
const PAGES = ["/", "/live", "/rivers", "/calendar", "/patras", "/settings", "/faq", "/about", "/terms", "/hi", "/hi/faq", "/hi/calendar"];
const FOLDED = ["/begin", "/today", "/setup", "/account", "/snan", "/specimen", "/how-it-works", "/patra", "/verify", "/ethics"];

for (const path of PAGES) {
  test(`${path} links none of the folded routes`, async ({ page }) => {
    await page.goto(path);
    for (const dead of FOLDED) {
      const hrefs = [dead, `/hi${dead}`].flatMap((h) => [`a[href="${h}"]`, `a[href^="${h}?"]`, `a[href^="${h}/"]`]);
      expect(await page.locator(hrefs.join(", ")).count(), dead).toBe(0);
    }
    /* The retired landing anchors. /faq has a real "#how" section of its
       own, "How it is made", which every page may link to. */
    for (const dead of path.endsWith("/faq") ? ["#sankalp", "#prices"] : ["#sankalp", "#prices", "#how"]) {
      expect(await page.locator(`a[href="${dead}"], a[href="/${dead}"]`).count()).toBe(0);
    }
  });
}

/* Each folded route lands on the free site's own page for it. */
for (const [from, to] of [
  ["/begin?pack=eleven", "/"],
  ["/today", "/"],
  ["/setup", "/start"],
  ["/snan", "/"],
  ["/hi/setup", "/hi/start"],
  ["/hi/today", "/hi"],
  ["/account", "/settings/account"],
  ["/verify", "/faq"],
] as const) {
  test(`${from} folds into ${to}`, async ({ page }) => {
    const response = await page.request.get(from, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(new URL(response.headers()["location"], "http://x").pathname).toBe(to);
  });
}

/* The account sits under Settings; signed out, it shows one way in. */
for (const prefix of ["", "/hi"]) {
  test(`${prefix}/settings/account offers a signed-out reader the sign-in`, async ({ page }) => {
    await page.goto(`${prefix}/settings/account`);
    await expect(page.locator(`main a[href^="${prefix}/sign-in"]`)).toHaveCount(1);
  });
}

test("the Clerk card's primary button is the press", async ({ page }) => {
  await page.goto("/sign-in");
  const primary = page.locator(".cl-formButtonPrimary").first();
  await expect(primary).toBeVisible({ timeout: 30_000 });
  const look = await primary.evaluate((el) => {
    const s = getComputedStyle(el);
    return { shadow: s.boxShadow, border: s.borderTopWidth, height: el.getBoundingClientRect().height };
  });
  expect(look.border).toBe("2px");
  expect(look.shadow).toContain("6px 6px 0px");
  expect(look.height).toBeGreaterThanOrEqual(56);
});

/* The signed-in account (the saved sheet, the old sheets, the reminder and
   the delete fold) needs a Clerk session, which this suite does not make.
   Its view is rendered in tests/unit/account.test.ts. */
test.skip("the signed-in account lists the old sheets", () => {});
