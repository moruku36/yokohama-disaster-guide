import { noticeIdSchema } from "../../src/domain/notice.ts";
import { hazardSchema } from "../../src/domain/schema.ts";
import { LOCALES, LOCALE_NAMES, MESSAGES } from "../../src/i18n/messages.ts";
import { expect, expectMapStatus, floodCard, openGuide, test } from "./support.ts";

test("fits a 360 px screen in every language", async ({ page }) => {
  await openGuide(page);
  await page.getByTestId("demo-1").tap();
  await expect(floodCard(page).first()).toBeVisible();
  for (const language of ["日本語", "やさしい日本語", "English"]) {
    await page.getByRole("button", { name: language, exact: true }).tap();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, language).toBeLessThanOrEqual(0);
  }
});

test("the Learn view fits a 360 px screen for every hazard and language", async ({ page }) => {
  await openGuide(page);
  await page.getByRole("button", { name: MESSAGES.ja.viewLearn, exact: true }).tap();
  for (const locale of LOCALES) {
    await page.getByRole("button", { name: LOCALE_NAMES[locale], exact: true }).tap();
    for (const hazard of hazardSchema.options) {
      await page
        .getByRole("button", { name: MESSAGES[locale][`learnName_${hazard}`], exact: true })
        .tap();
      await expect(page.locator(`[data-scene="${hazard}"]`)).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${locale} ${hazard}`).toBeLessThanOrEqual(0);
    }
  }
});

for (const width of [360, 320]) {
  test(`the mock views fit a ${width} px screen in every language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    const expectNoOverflow = async (label: string) => {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, label).toBeLessThanOrEqual(0);
    };
    await openGuide(page);
    await page.getByTestId("demo-1").tap();
    for (const locale of LOCALES) {
      const t = MESSAGES[locale];
      const button = (name: string) => page.getByRole("button", { name, exact: true });
      await button(LOCALE_NAMES[locale]).tap();
      await button(t.viewExplore).tap();
      await button(t.explainButton).tap();
      await expect(page.locator('[data-explanation="ready"]')).toBeVisible();
      await expectNoOverflow(`${locale} explanation`);

      await button(t.viewRead).tap();
      for (const fixtureId of noticeIdSchema.options) {
        await button(t[`noticeName_${fixtureId}`]).tap();
        await button(t.readButton).tap();
        await expect(page.locator('[data-reading="ready"]')).toBeVisible();
        await expectNoOverflow(`${locale} ${fixtureId}`);
      }
    }
  });
}

test("an imprecise tap zooms in first, and a second tap checks the point", async ({ page }) => {
  await openGuide(page);
  await expectMapStatus(page, "ready");
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/api/hazards")) requests.push(request.url());
  });

  await page.getByTestId("map").tap();
  await expect(page.locator(".map-hint.is-active")).toBeVisible();
  expect(requests).toEqual([]);

  // The zoom animation has no DOM signal, so tap until the map is close enough.
  await expect(async () => {
    await page.getByTestId("map").tap();
    await expect(floodCard(page).first()).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
});
