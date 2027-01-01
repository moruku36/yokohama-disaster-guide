import type { Page } from "@playwright/test";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import { HAZARD_PORTAL_URL } from "../../src/links.ts";
import { DATASET_SHORT_CREDIT, MINIATURE_CREDITS } from "../../src/miniature/credits.ts";
import { TILES } from "../../src/miniature/scene.ts";
import {
  expect,
  expectFloodLayer,
  expectMapStatus,
  expectMiniatureStatus,
  floodCard,
  manifest,
  openFlatMap,
  openGuide,
  openGuideAndPicker,
  openSection,
  setLanguage,
  test,
} from "./support.ts";

const ja = MESSAGES.ja;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const picture = (page: Page) => page.getByTestId("miniature");
const flood = (page: Page) => page.getByTestId("miniature-flood");

/** The lower left of the frame, away from the tag, the buttons, and the switch. */
async function screenshotOfStreets(page: Page): Promise<Buffer> {
  const box = (await picture(page).boundingBox())!;
  return page.screenshot({
    clip: {
      x: box.x + 10,
      y: box.y + box.height * 0.3,
      width: box.width * 0.7,
      height: box.height * 0.65,
    },
  });
}

test("the illustration comes first, with the official areas in the same coordinates", async ({
  page,
}) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  await expect(picture(page)).toBeVisible();
  // The flat map is not even started until it is wanted.
  await expect(page.getByTestId("map")).toHaveCount(0);

  await expect(picture(page).locator("image")).toHaveCount(TILES.length);
  const areas = flood(page).locator("path");
  expect(await areas.count()).toBeGreaterThanOrEqual(681);
  await expect(flood(page).locator('path:not([fill-rule="evenodd"])')).toHaveCount(0);
  for (const rank of [1, 2, 3, 4]) {
    expect(await flood(page).locator(`[data-rank="${rank}"]`).count()).toBeGreaterThan(0);
  }

  // One viewBox, and nothing that could shift a layer against the picture.
  await expect(picture(page).locator("g[transform], path[transform], image[transform]")).toHaveCount(
    0,
  );
  const frame = (await picture(page).boundingBox())!;
  const shown = await areas.evaluateAll(
    (paths, { x, y, width, height }) =>
      paths.filter((path) => {
        const box = path.getBoundingClientRect();
        return (
          box.left >= x && box.right <= x + width && box.top >= y && box.bottom <= y + height
        );
      }).length,
    frame,
  );
  expect(shown).toBeGreaterThanOrEqual(100);
});

test("the switch hides and shows the drawn flood areas, and only those", async ({ page }) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  await expect(button(page, ja.layerOn)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".miniature-tag")).toHaveText(ja.miniatureShown);
  const viewBox = await picture(page).getAttribute("viewBox");
  const withFlood = await screenshotOfStreets(page);

  await button(page, ja.layerOff).click();
  await expect(flood(page)).toBeHidden();
  await expect(page.locator(".miniature-tag")).toHaveText(ja.floodHidden);
  // "Cannot be verified" and the limits stay, so the plain picture is not read as "nothing here".
  await expect(page.getByTestId("miniature-quarantine")).toBeVisible();
  await expect(page.getByTestId("safety-note")).toContainText(ja.safetyNote);
  await expect(page.locator(".legend")).toContainText(ja.keyUnknown);
  const withoutFlood = await screenshotOfStreets(page);
  expect(withoutFlood.equals(withFlood)).toBe(false);

  await button(page, ja.layerOn).click();
  await expect(flood(page)).toBeVisible();
  expect((await screenshotOfStreets(page)).equals(withoutFlood)).toBe(false);
  await expect(picture(page)).toHaveAttribute("viewBox", viewBox!);
});

test("moves with the mouse, the buttons, and the keyboard, and returns to the first view", async ({
  page,
}) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  const rect = async () => (await picture(page).getAttribute("viewBox"))!.split(" ").map(Number);
  const first = await rect();
  const [x, , width] = first as [number, number, number, number];

  const box = (await picture(page).boundingBox())!;
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.down();
  await page.mouse.move(middle.x + 100, middle.y);
  await page.mouse.up();
  // The picture follows the pointer, within about one CSS pixel.
  expect((await rect())[0]).toBeCloseTo(x - (100 * width) / box.width, -1);

  await button(page, ja.homeView).click();
  expect(await rect()).toEqual(first);
  await button(page, ja.zoomIn).click();
  expect((await rect())[2]).toBeCloseTo(width / 2, 3);
  await button(page, ja.resetView).click();
  const whole = await rect();
  expect(whole[0]).toBeLessThanOrEqual(0.001);
  expect(whole[0]! + whole[2]!).toBeGreaterThanOrEqual(15487.999);
  expect(whole[1]! + whole[3]!).toBeGreaterThanOrEqual(5887.999);

  await picture(page).focus();
  await page.keyboard.press("0");
  expect(await rect()).toEqual(first);
  await page.keyboard.press("ArrowRight");
  expect((await rect())[0]).toBeGreaterThan(x);
  await page.keyboard.press("-");
  expect((await rect())[2]).toBeGreaterThan(width);
});

test("the picture is credited, and its limits are visible in every language", async ({ page }) => {
  test.slow();
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  const floodSource = manifest.datasets.find((dataset) => dataset.role === "flood")!;
  const shortCredits = [
    ...MINIATURE_CREDITS.map(({ short, url }) => ({ short: short as string, url: url as string })),
    { short: DATASET_SHORT_CREDIT.flood, url: floodSource.sourceUrl },
  ];
  // Visible beside the picture in every language, without opening anything, in a readable size.
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    for (const { short, url } of shortCredits) {
      const credit = page.getByTestId("map-credit").locator(`a[href="${url}"]`);
      await expect(credit).toBeVisible();
      await expect(credit).toHaveText(short);
      const size = await credit.evaluate((link) => parseFloat(getComputedStyle(link).fontSize));
      expect(size).toBeGreaterThanOrEqual(13);
    }
    await expect(page.locator(".miniature-tag")).toHaveText(t.miniatureShown);
    await expect(page.getByTestId("safety-note")).toContainText(t.safetyNote);
    await expect(picture(page)).toHaveAttribute("aria-label", t.miniatureLabel);
  }

  await openSection(page, "map-guide");
  await openSection(page, "sources");
  for (const { attribution, url } of MINIATURE_CREDITS) {
    const credit = page.getByTestId("miniature-source").locator(`a[href="${url}"]`);
    await expect(credit).toBeVisible();
    await expect(credit).toHaveText(attribution);
  }
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    for (const key of ["miniatureNote", "miniatureGuide", "miniatureSource"] as const) {
      await expect(page.getByText(t[key])).toBeVisible();
    }
  }
});

test("a click on the illustration checks nothing", async ({ page }) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await picture(page).click();
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  await expect(page.locator('[data-lookup="idle"]')).toHaveCount(1);
  await expect(floodCard(page)).toHaveCount(0);
});

test("the result, the switch, and both maps survive going back and forth", async ({ page }) => {
  await openGuideAndPicker(page);
  await expectMiniatureStatus(page, "ready");
  await page.getByTestId("demo-1").click();
  await expect(floodCard(page)).toBeVisible();
  const card = await floodCard(page).textContent();
  await button(page, ja.zoomIn).click();
  const viewBox = await picture(page).getAttribute("viewBox");
  await button(page, ja.layerOff).click();

  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await expect(picture(page)).toBeHidden();
  await expect(page.locator(".maplibregl-marker svg")).toHaveCount(1);
  expect(await floodCard(page).textContent()).toBe(card);
  // One switch for both maps.
  await expectFloodLayer(page, "hidden");
  await button(page, ja.layerOn).click();
  await expectFloodLayer(page, "visible");

  await button(page, ja.openMiniature).click();
  await expect(page.getByTestId("map")).toBeHidden();
  await expect(flood(page)).toBeVisible();
  await expect(picture(page)).toHaveAttribute("viewBox", viewBox!);
  expect(await floodCard(page).textContent()).toBe(card);
});

/** Neither button may look active, and nothing may be drawn that suggests an empty map. */
async function expectNothingClaimed(page: Page): Promise<void> {
  await expect(picture(page)).toHaveCount(0);
  await expect(flood(page)).toHaveCount(0);
  await expect(page.locator(".miniature-tag")).toHaveCount(0);
  for (const name of [ja.layerOff, ja.layerOn]) {
    await expect(button(page, name)).toBeDisabled();
    await expect(button(page, name)).toHaveAttribute("aria-pressed", "false");
  }
  await expect(
    page.locator(`[data-miniature-status] a[href="${HAZARD_PORTAL_URL}"]`),
  ).toBeVisible();
}

test("one missing tile hides the whole illustration, and the flat map still works", async ({
  page,
}) => {
  await page.route("**/data/miniature/tiles/5_1.jpg", (route) => route.fulfill({ status: 404 }));
  await openGuide(page);
  await expectMiniatureStatus(page, "image-failed");
  await expect(page.getByText(ja.miniatureImageFailed)).toBeVisible();
  await expectNothingClaimed(page);

  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await expectFloodLayer(page, "visible");
});

test("flood data from another release is not drawn on the illustration", async ({ page }) => {
  await page.route("**/data/flood-render.geojson", (route) =>
    route.fulfill({
      json: { type: "FeatureCollection", dataRelease: "another", features: [{}] },
    }),
  );
  await openGuide(page);
  await expectMiniatureStatus(page, "data-failed");
  await expectNothingClaimed(page);
});

test("until every tile has arrived, the illustration says that it is loading", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/data/miniature/tiles/0_0.jpg", async (route) => {
    await held;
    await route.continue();
  });
  await openGuide(page);
  await expect(picture(page).locator("image")).toHaveCount(TILES.length);
  await expectMiniatureStatus(page, "loading");
  await expect(page.getByText(ja.mapLoading)).toBeVisible();
  await expect(button(page, ja.layerOff)).toBeDisabled();
  release();
  await expectMiniatureStatus(page, "ready");
});
