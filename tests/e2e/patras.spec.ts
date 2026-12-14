import { expect, test, type Page } from "@playwright/test";

/* The Patras tab, read from this browser's own stores. Seeded entries carry
   no image file, so the sheets draw on demand, as they would for someone
   whose files have gone. */

const PROFILE = {
  state: {
    place: { lat: 43.6532, lon: -79.3832, label: "Toronto", source: "city", citySlug: "toronto" },
    water: "ganga-haridwar",
    prayerId: "gayatri",
    names: ["Asha", "Ravi"],
    photoUri: null,
    sankalp: "May my mother walk well again",
  },
  version: 2,
};

const entry = (day: string, shared: boolean, sankalp: string) => ({
  day,
  water: "ganga-haridwar",
  madeAt: `${day}T11:00:00.000Z`,
  timeZone: "America/Toronto",
  morningNo: day === "2026-11-30" ? 1 : 2,
  tithi: { en: "Shukla Ekadashi", hi: "शुक्ल एकादशी" },
  occasion: null,
  reading: { kind: "normal", cumecs: 380, forDate: day },
  imageUri: null,
  shared,
  sankalp,
});

const PATRAS = {
  state: {
    entries: [entry("2026-11-30", false, "For the whole house"), entry("2026-12-14", true, "May my mother walk well again")],
  },
  version: 2,
};

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    // Development only: React's dev build cannot use eval under the site's CSP.
    if (m.type() === "error" && !/eval\(\) is not supported/.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

test.describe("a shelf of two mornings", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(
      ([profile, patras]) => {
        localStorage.setItem("snanify.profile", JSON.stringify(profile));
        localStorage.setItem("snanify.patras", JSON.stringify(patras));
      },
      [PROFILE, PATRAS] as const,
    );
  });

  test("/patras shows two months, December first, and one Sent", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/patras");
    const months = page.locator("[data-month-heading]");
    await expect(months).toHaveCount(2);
    await expect(months.nth(0)).toContainText("December 2026");
    await expect(months.nth(1)).toContainText("November 2026");
    await expect(page.locator("[data-patra-row]")).toHaveCount(2);
    await expect(page.locator("[data-sent]")).toHaveCount(1);
    await expect(page.locator("[data-send]")).toHaveCount(1);
    await expect(page.locator("[data-patras-empty]")).toBeHidden();
    // Every row's thumbnail arrives, drawn on demand.
    await expect(page.locator("[data-patra-row] img")).toHaveCount(2, { timeout: 30_000 });
    expect(errors.join("\n")).not.toMatch(/418|Hydration|did not match/);
  });

  test("/patras/2026-12-14 shows the sheet, the sankalp and the share press", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/patras/2026-12-14");
    await expect(page.getByText("May my mother walk well again")).toBeVisible();
    await expect(page.locator("[data-patra-sheet] img")).toHaveCount(1, { timeout: 30_000 });
    await expect(page.locator("main .press")).toHaveCount(1);
    expect(errors.join("\n")).not.toMatch(/418|Hydration|did not match/);
  });

  test("a day this browser lacks shows the empty line and the way back", async ({ page }) => {
    await page.goto("/hi/patras/2026-12-01");
    await expect(page.locator("main h1")).toHaveText("यह सुबह कहीं और रखी है");
    await expect(page.getByText("इस ब्राउज़र का हर पत्र 'आपके पत्र' में है।", { exact: false })).toBeVisible();
    await expect(page.locator('main a[href="/hi/patras"]')).toBeVisible();
  });

  test("a day that is no day is a 404", async ({ page }) => {
    const res = await page.goto("/patras/2026-02-30");
    expect(res?.status()).toBe(404);
  });
});

test.describe("empty storage", () => {
  test("/patras shows the empty line and the way to begin", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/patras");
    await expect(page.getByText("Your first Sankalp Patra appears here after your first snan.")).toBeVisible();
    await expect(page.locator("[data-patra-row]")).toHaveCount(0);
    await expect(page.locator("main .press")).toHaveCount(1);
    expect(errors.join("\n")).not.toMatch(/418|Hydration|did not match/);
  });
});
