import { expect, test, type Page } from "@playwright/test";
import { STORES_LIVE } from "../../src/lib/stores-live";

/* The snan at /sit, all in the browser: the ready press, a hidden tab that
   pauses the clock (Review Focus 1), and a fast sitting that keeps one Patra
   per day. Nothing here signs in or reaches a database. */

const PROFILE = {
  state: {
    place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city", citySlug: "toronto" },
    water: "ganga-haridwar",
    prayerId: "gayatri",
    names: ["Anjali Sharma", "Vikram Sharma"],
    photoUri: null,
    sankalp: "For my mother, every morning this month.",
  },
  version: 2,
};

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

/** How far the reading's segment of the story bar has filled, in percent. */
async function readingFill(page: Page): Promise<number> {
  const style = await page.locator('[data-segment="reading"] > div').getAttribute("style");
  return Number(/width:\s*([\d.]+)%/.exec(style ?? "")?.[1] ?? NaN);
}

async function setVisibility(page: Page, state: "hidden" | "visible") {
  await page.evaluate((s) => {
    Object.defineProperty(document, "visibilityState", { value: s, configurable: true });
    Object.defineProperty(document, "hidden", { value: s === "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  }, state);
}

/** Runs a fast sitting from the ready press to the mark, holding the sankalp under the thumb. */
async function sitFast(page: Page, path: string) {
  await page.goto(path);
  await page.locator("[data-begin]").click();
  const sheet = page.locator("[data-sitting][data-phase]");
  await expect(sheet).toHaveAttribute("data-phase", "hold", { timeout: 15_000 });
  const press = page.locator('[data-phase="hold"] [role="button"]');
  await press.dispatchEvent("pointerdown");
  await expect(sheet).toHaveAttribute("data-phase", "stillness", { timeout: 10_000 });
  await expect.poll(() => sheet.getAttribute("data-phase"), { timeout: 15_000 }).toMatch(/^(mark|done)$/);
}

async function entries(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("snanify.patras") ?? "null"));
}

test.describe("a visitor who has not set up", () => {
  test("/hi/sit?water= goes to /hi/start with the water and the way back (Review Focus 3)", async ({ page }) => {
    await page.goto("/hi/sit?water=shipra-ujjain");
    await page.waitForURL(/\/hi\/start\?water=shipra-ujjain&then=sit$/);
  });
});

test.describe("someone set up on the Ganga", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((profile) => {
      localStorage.setItem("snanify.profile", JSON.stringify(profile));
    }, PROFILE);
  });

  test("the ready press begins the snan, and a hidden tab stops its clock (Review Focus 1)", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/sit");
    const begin = page.locator("[data-begin]");
    await expect(begin).toBeVisible();
    await expect(page.locator("h1")).toContainText("Ganga");
    await begin.click();

    const sheet = page.locator("[data-sitting][data-phase]");
    await expect(sheet).toHaveAttribute("data-phase", "reading");
    await expect(sheet).toContainText("m³/s");
    await page.waitForTimeout(800);

    await setVisibility(page, "hidden");
    const at = await readingFill(page);
    await page.waitForTimeout(3000);
    expect(await readingFill(page)).toBe(at);
    await expect(sheet).toHaveAttribute("data-phase", "reading");

    await setVisibility(page, "visible");
    await expect.poll(() => readingFill(page), { timeout: 5000 }).toBeGreaterThan(at);
    expect(errors.join("\n")).not.toMatch(/418|Hydration|did not match/);
  });

  test("a fast snan runs to the mark and keeps one Patra a day", async ({ page }) => {
    await sitFast(page, "/sit?speed=30");
    await expect(page.locator("[data-share] button, [data-share] a").first()).toBeVisible();
    await expect(page.locator("[data-leave]")).toHaveCount(0);
    let kept = await entries(page);
    expect(kept.version).toBe(2);
    expect(kept.state.entries).toHaveLength(1);
    expect(kept.state.entries[0].morningNo).toBe(1);
    expect(kept.state.entries[0].water).toBe("ganga-haridwar");

    // The mark finishes on its own and the cross comes back.
    await expect(page.locator("[data-sitting]")).toHaveAttribute("data-phase", "done", { timeout: 10_000 });
    await expect(page.locator("[data-leave]")).toBeVisible();
    // The app is offered only once both stores are live (src/lib/stores-live.ts).
    await expect(page.locator("[data-app-note]")).toHaveCount(STORES_LIVE ? 1 : 0);

    // A second snan the same day keeps the same one.
    await sitFast(page, "/sit?speed=30&water=kaveri-talakaveri");
    kept = await entries(page);
    expect(kept.state.entries).toHaveLength(1);
    expect(kept.state.entries[0].water).toBe("ganga-haridwar");
  });
});
