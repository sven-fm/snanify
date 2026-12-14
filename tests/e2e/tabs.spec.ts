import { expect, test, type Page } from "@playwright/test";

/* The Rivers and Muhurat tabs (Task 10 of the free web). They are the site's
   search surface, so a visitor from search with nothing stored gets the page
   whole from the server, in the right edition, with the tab bar and a sit
   press that carries the water. Someone set up gets their own water first. */

const PROFILE = {
  state: {
    place: { lat: 43.6532, lon: -79.3832, label: "Toronto", source: "city", citySlug: "toronto" },
    water: "ganga-haridwar",
    prayerId: "gayatri",
    names: ["Asha"],
    photoUri: null,
    sankalp: "For my family's health.",
  },
  version: 2,
};

/* Development only: the CSP in next.config.ts omits 'unsafe-eval', and React's
   dev build logs that it cannot use eval for its call stacks. Production React
   never calls eval, so this line says nothing about the page. */
const DEV_ONLY = /eval\(\) is not supported in this environment/;

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !DEV_ONLY.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

test.describe("a visitor from search, nothing stored", () => {
  test("/hi/muhurat/kartik-snan-2026 renders whole, in Hindi, with the sit press", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/hi/muhurat/kartik-snan-2026");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();

    const bar = page.locator("[data-tabbar]");
    await expect(bar).toBeVisible();
    for (const label of ["स्नान", "मुहूर्त", "नदियाँ", "पत्र"]) await expect(bar).toContainText(label);

    const sit = page.locator('main a[href^="/hi/sit?water="]');
    await expect(sit).toHaveCount(1);
    const href = (await sit.getAttribute("href")) ?? "";
    expect(href).toMatch(/^\/hi\/sit\?water=[a-z]+-[a-z]+$/);

    // The local islands stay quiet for a visitor who has set nothing up.
    await expect(page.locator('[data-when="set"]').first()).toBeHidden();
    await expect(page.locator("[data-next-occasion], [data-reminders], [data-my-water]")).toHaveCount(0);

    await page.waitForLoadState("networkidle");
    expect(errors.filter((e) => !/favicon/i.test(e))).toEqual([]);
    expect(errors.join("\n")).not.toMatch(/418|Hydration|did not match/);
  });

  // The sitting and the onboarding are Tasks 7 and 6: /sit forwards a visitor
  // who is not set up to /start with the water chosen. Unskip when both land.
  test.fixme("the sit press lands on /hi/start with the water chosen", async ({ page }) => {
    await page.goto("/hi/muhurat/kartik-snan-2026");
    const sit = page.locator('main a[href^="/hi/sit?water="]');
    const water = new URL((await sit.getAttribute("href")) ?? "", "http://x").searchParams.get("water");
    await sit.click();
    await expect(page).toHaveURL(new RegExp(`/hi/start\\?water=${water}&then=sit$`));
    await expect(page.locator(`[aria-checked="true"][data-water="${water}"], [aria-pressed="true"][data-water="${water}"]`)).toHaveCount(1);
  });

  test("/rivers keeps the six waters, and every river page sits at its own water", async ({ page }) => {
    await page.goto("/rivers");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("[data-river]:visible")).toHaveCount(6);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);

    await page.goto("/rivers/godavari-nashik");
    await expect(page.locator('main a.press[href="/sit?water=godavari-nashik"], main a[href="/sit?water=godavari-nashik"] .press').first()).toBeVisible();
    await expect(page.locator("main")).toContainText("Sit with the Godavari");
  });

  test("/muhurat keeps its register and one press", async ({ page }) => {
    await page.goto("/muhurat");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("#spine")).toBeVisible();
    await expect(page.locator("#remind")).toBeHidden();
    await expect(page.locator("main .press")).toHaveCount(1);
  });
});

test.describe("someone set up on the Ganga", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((profile) => {
      localStorage.setItem("snanify.profile", JSON.stringify(profile));
    }, PROFILE);
  });

  test("/rivers shows the Ganga block once and five compact rows", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/rivers");
    const mine = page.locator("[data-my-water]");
    await expect(mine).toHaveCount(1);
    await expect(mine).toBeVisible();
    await expect(mine).toHaveAttribute("data-my-water", "ganga-haridwar");
    await expect(mine).toContainText("Ganga");
    await expect(mine.locator("[data-gauge]")).toHaveCount(1);
    await expect(page.locator("[data-river]:visible")).toHaveCount(5);
    await expect(page.locator('[data-river="ganga-haridwar"]')).toBeHidden();
    expect(errors.join("\n")).not.toMatch(/418|Hydration|did not match/);
  });

  test("/hi/muhurat shows the next day for my river and the five switches", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/hi/muhurat");
    await expect(page.locator("[data-next-occasion]")).toBeVisible();
    await expect(page.locator("[data-next-occasion]")).toContainText("गंगा");
    const remind = page.locator("[data-reminders]");
    await expect(remind.locator('[role="switch"]')).toHaveCount(5);

    // A switch is saved at once, in the app's envelope.
    const moon = remind.locator('[role="switch"]').nth(2);
    const before = await moon.getAttribute("aria-checked");
    await moon.click();
    await expect(moon).toHaveAttribute("aria-checked", before === "true" ? "false" : "true");
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("snanify.settings") ?? "null"));
    expect(stored.version).toBe(1);
    expect(stored.state.reminders.moon).toBe(before !== "true");

    // The one press hands the plan to the calendar as a file.
    const download = page.waitForEvent("download");
    await remind.locator("[data-add-calendar]").click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("snanify-reminders.ics");
    const text = await new Promise<string>((resolve, reject) => {
      file.createReadStream().then((stream) => {
        const chunks: Buffer[] = [];
        stream.on("data", (c: Buffer) => chunks.push(c));
        stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
        stream.on("error", reject);
      }, reject);
    });
    expect(text.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(text.split("BEGIN:VEVENT").length - 1).toBeGreaterThan(0);
    expect(errors.join("\n")).not.toMatch(/418|Hydration|did not match/);
  });
});
