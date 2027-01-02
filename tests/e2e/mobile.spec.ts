import type { Page } from "@playwright/test";
import { hazardText } from "../../src/components/hazard-text.ts";
import { EXTRA_HAZARDS, MAP_HAZARDS } from "../../src/domain/map-hazard.ts";
import type { MapHazard } from "../../src/domain/map-hazard.ts";
import { noticeIdSchema } from "../../src/domain/notice.ts";
import { hazardSchema } from "../../src/domain/schema.ts";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import {
  chooseNotice,
  expect,
  expectFloodLayer,
  expectMapStatus,
  expectMiniatureStatus,
  expectNoSidewaysScroll,
  floodCard,
  openFlatMap,
  openGuide,
  openGuideAndPicker,
  openSection,
  readButton,
  setLanguage,
  test,
} from "./support.ts";

const HEIGHT = 740;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

/** Large enough for a finger, and not cut off at the side of the screen. */
async function expectTouchTarget(page: Page, name: string, label: string): Promise<void> {
  const box = (await button(page, name).boundingBox())!;
  expect(Math.min(box.width, box.height), `${label} ${name}`).toBeGreaterThanOrEqual(44);
  expect(box.x, `${label} ${name}`).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, `${label} ${name}`).toBeLessThanOrEqual(page.viewportSize()!.width);
}

/** The header, the safety note, both choices, and most of the map, before any scrolling. */
async function expectFirstScreen(
  page: Page,
  mapTestId: string,
  label: string,
  hazard: MapHazard = "flood",
): Promise<void> {
  const t = MESSAGES[label as keyof typeof MESSAGES];
  const hazardNames = MAP_HAZARDS.map((option) => t[`mapHazard_${option}`]);
  const { layerOn } = hazardText(hazard, t);
  await page.evaluate(() => window.scrollTo(0, 0));
  const selector = (await page.getByTestId("language").boundingBox())!;
  expect(selector.height, label).toBeGreaterThanOrEqual(44);
  expect(selector.x + selector.width, label).toBeLessThanOrEqual(page.viewportSize()!.width);
  const views = [t.viewExplore, t.viewLearn, t.viewRead];
  for (const name of [...views, ...hazardNames, t.layerOff, layerOn]) {
    await expectTouchTarget(page, name, label);
    const box = (await button(page, name).boundingBox())!;
    expect(box.y + box.height, `${label} ${name}`).toBeLessThanOrEqual(HEIGHT);
  }
  const map = (await page.getByTestId(mapTestId).boundingBox())!;
  const note = (await page.getByTestId("safety-note").boundingBox())!;
  expect(note.y + note.height, label).toBeLessThanOrEqual(map.y);
  const shownHeight = Math.min(map.y + map.height, HEIGHT) - map.y;
  expect(shownHeight, label).toBeGreaterThanOrEqual(map.height / 2);
}

for (const width of [360, 320]) {
  test(`the first ${width} px view shows the illustration and its switch in every language`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width, height: HEIGHT });
    await openGuide(page);
    await expectMiniatureStatus(page, "ready");
    for (const locale of LOCALES) {
      const t = MESSAGES[locale];
      await setLanguage(page, locale);
      await expectFirstScreen(page, "miniature", locale);
      for (const name of [t.zoomIn, t.zoomOut, t.resetView, t.homeView, t.openFlatMap]) {
        await expectTouchTarget(page, name, locale);
      }
      await expectNoSidewaysScroll(page, locale);
    }

    await setLanguage(page, "en");
    const flood = page.getByTestId("miniature-flood");
    await button(page, MESSAGES.en.layerOff).tap();
    await expect(flood).toBeHidden();
    await button(page, MESSAGES.en.layerOn).tap();
    await expect(flood).toBeVisible();
  });

  test(`the first ${width} px view shows the map and its switch in every language`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width, height: HEIGHT });
    await openGuide(page);
    await openFlatMap(page);
    await expectMapStatus(page, "ready");
    for (const locale of LOCALES) {
      const t = MESSAGES[locale];
      await setLanguage(page, locale);
      await expectFirstScreen(page, "map", locale);
      for (const name of [t.zoomIn, t.zoomOut, t.resetView, t.checkCenter, t.openMiniature]) {
        await expectTouchTarget(page, name, locale);
      }
      await expectNoSidewaysScroll(page, locale);
    }

    await setLanguage(page, "en");
    await button(page, MESSAGES.en.layerOff).tap();
    await expectFloodLayer(page, "hidden");
    await button(page, MESSAGES.en.layerOn).tap();
    await expectFloodLayer(page, "visible");
  });

  test(`every other hazard fits a ${width} px screen in every language`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: HEIGHT });
    await openGuide(page);
    for (const hazard of EXTRA_HAZARDS) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator(`[data-hazard-option="${hazard}"]`).tap();
      await expect(page.getByTestId("miniature-extra")).toHaveAttribute("data-hazard", hazard);
      await expectMiniatureStatus(page, "ready");
      // Once opened, it stays open from one of these hazards to the next.
      if (hazard === EXTRA_HAZARDS[0]) await openSection(page, "map-guide");
      for (const locale of LOCALES) {
        const label = `${locale} ${hazard}`;
        await setLanguage(page, locale);
        await expectFirstScreen(page, "miniature", locale, hazard);
        // The line over the picture names the hazard and must not cover the buttons.
        const tag = (await page.locator(".miniature-tag").boundingBox())!;
        const controls = (await page.locator(".map-controls").first().boundingBox())!;
        expect(tag.y + tag.height, label).toBeLessThanOrEqual(controls.y);
        const official = (await page.getByTestId("official-map").boundingBox())!;
        expect(official.height, label).toBeGreaterThanOrEqual(44);
        await expect(page.getByTestId("extra-legend")).toBeVisible();
        await expectNoSidewaysScroll(page, label);
      }
    }
  });

  test(`a result and every opened section fit a ${width} px screen in every language`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width, height: HEIGHT });
    await openGuideAndPicker(page);
    await page.getByTestId("demo-1").tap();
    await expect(floodCard(page).first()).toBeVisible();
    for (const section of ["flood-more", "result-more", "map-guide", "sources"]) {
      await openSection(page, section);
    }
    for (const locale of LOCALES) {
      await setLanguage(page, locale);
      await expectNoSidewaysScroll(page, locale);
    }
  });

  test(`the Learn view fits a ${width} px screen for every hazard and language`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width, height: HEIGHT });
    await openGuide(page);
    await button(page, MESSAGES.ja.viewLearn).tap();
    for (const locale of LOCALES) {
      await setLanguage(page, locale);
      for (const hazard of hazardSchema.options) {
        await button(page, MESSAGES[locale][`learnName_${hazard}`]).tap();
        const scene = page.locator(`[data-scene="${hazard}"]`);
        await expect(scene).toBeVisible();
        await expectNoSidewaysScroll(page, `${locale} ${hazard}`);
        // The picture comes before the words.
        const picture = (await scene.boundingBox())!;
        const headline = (await page.locator("#learn-headline").boundingBox())!;
        expect(picture.y, `${locale} ${hazard}`).toBeLessThan(headline.y);
      }
    }
  });

  test(`the mock views fit a ${width} px screen in every language`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: HEIGHT });
    await openGuideAndPicker(page);
    await page.getByTestId("demo-1").tap();
    for (const locale of LOCALES) {
      const t = MESSAGES[locale];
      await setLanguage(page, locale);
      await button(page, t.viewExplore).tap();
      await button(page, t.explainButton).tap();
      await expect(page.locator('[data-explanation="ready"]')).toBeVisible();
      await expectNoSidewaysScroll(page, `${locale} explanation`);

      await button(page, t.viewRead).tap();
      await page.evaluate(() => window.scrollTo(0, 0));
      const poster = (await page.locator("[data-poster]").boundingBox())!;
      expect(poster.y, `${locale} poster`).toBeLessThanOrEqual(HEIGHT / 2);
      // The list and its button are seen together, before any scrolling.
      for (const control of [page.getByTestId("notice-choice"), readButton(page)]) {
        const box = (await control.boundingBox())!;
        expect(Math.min(box.width, box.height), locale).toBeGreaterThanOrEqual(44);
        expect(box.x + box.width, locale).toBeLessThanOrEqual(width);
        expect(box.y + box.height, locale).toBeLessThanOrEqual(poster.y);
      }
      for (const fixtureId of noticeIdSchema.options) {
        await chooseNotice(page, fixtureId);
        await readButton(page).tap();
        await expect(page.locator('[data-reading="ready"]')).toBeVisible();
        await expect(page.locator('[data-reading="ready"] [role="status"]')).toBeInViewport();
        await page.getByTestId("comparison").locator("summary").tap();
        await expectNoSidewaysScroll(page, `${locale} ${fixtureId}`);
      }
    }
  });
}

test("an imprecise tap zooms in first, and a second tap checks the point", async ({ page }) => {
  await openGuide(page);
  await openFlatMap(page);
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
