import { expect, test, type Page } from "@playwright/test";

/* Review Focus 4: the Snan tab is two states of one URL. The server renders
   the first-visit welcome and the set-up frame side by side; the boot script
   hides the wrong one before paint, and the islands hydrate with a null
   snapshot, so React never throws 418 and the welcome never flashes for
   someone set up. Both editions, at 390 x 844. */

const PROFILE = {
  state: {
    place: { lat: 43.6532, lon: -79.3832, label: "Toronto", source: "city", citySlug: "toronto" },
    water: "ganga-haridwar",
    prayerId: "sapta-nadi",
    names: ["Asha Sharma", "Ravi Sharma"],
    photoUri: null,
    sankalp: "For my parents' health.",
  },
  version: 2,
};

function watch(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

const HYDRATION = /418|Hydration|did not match/i;

for (const path of ["/", "/hi"]) {
  test(`${path} set up: the welcome is hidden before paint and today hydrates cleanly`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((profile) => {
      localStorage.setItem("snanify.profile", JSON.stringify(profile));
    }, PROFILE);
    const errors = watch(page);

    await page.goto(path, { waitUntil: "domcontentloaded" });
    const hidden = await page.evaluate(
      () => getComputedStyle(document.querySelector('[data-when="new"]')!).display === "none",
    );
    expect(hidden).toBe(true);

    await page.waitForLoadState("load");
    await expect(page.locator("[data-today-press]")).toBeVisible();
    await page.waitForTimeout(800);
    expect(errors.filter((e) => HYDRATION.test(e))).toEqual([]);
  });

  test(`${path} first visit: the welcome shows and the set-up frame is hidden`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors = watch(page);
    await page.goto(path);
    await expect(page.locator('[data-when="new"] [data-hero-press]')).toBeVisible();
    const set = await page.evaluate(() => getComputedStyle(document.querySelector('[data-when="set"]')!).display);
    expect(set).toBe("none");
    await page.waitForTimeout(800);
    expect(errors.filter((e) => HYDRATION.test(e))).toEqual([]);
  });
}
