import type { Page } from "@playwright/test";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import {
  expect,
  expectFloodLayer,
  expectMapStatus,
  floodCard,
  openFlatMap,
  openGuide,
  openGuideAndPicker,
  setLanguage,
  test,
} from "./support.ts";

const ja = MESSAGES.ja;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const marker = (page: Page) => page.locator(".maplibregl-marker:has(svg)");

test("the flood layer starts on, and can be hidden and shown again", async ({ page }) => {
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await expectFloodLayer(page, "visible");
  await expect(button(page, ja.layerOn)).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, ja.layerOff)).toHaveAttribute("aria-pressed", "false");

  await button(page, ja.layerOff).click();
  await expectFloodLayer(page, "hidden");
  await expect(button(page, ja.layerOff)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".map-tag")).toHaveText(ja.floodHidden);
  // The limits and the colour scale stay, so a plain map is not read as "nothing here".
  await expect(page.getByTestId("safety-note")).toContainText(ja.safetyNote);
  await expect(page.getByTestId("safety-note")).toBeVisible();
  await expect(page.locator(".legend")).toBeVisible();

  await button(page, ja.layerOn).click();
  await expectFloodLayer(page, "visible");
  await expect(page.locator(".map-tag")).toHaveText(ja.floodShown);
});

test("switching the layer changes neither the point, the result, nor the view", async ({
  page,
}) => {
  await openGuideAndPicker(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await page.getByTestId("demo-2").click();
  await expect(floodCard(page)).toBeVisible();
  await button(page, ja.zoomIn).click();
  await expectFloodLayer(page, "visible");
  // The zoom animation moves the marker; wait until it has stopped.
  await expect(async () => {
    const before = await marker(page).getAttribute("style");
    await page.waitForTimeout(400);
    expect(await marker(page).getAttribute("style")).toBe(before);
  }).toPass();
  await page.waitForLoadState("networkidle");

  // The marker's offset and the scale bar depend on the centre and the zoom.
  const snapshot = async () => ({
    marker: await marker(page).getAttribute("style"),
    scale: await page.locator(".maplibregl-ctrl-scale").textContent(),
    status: await floodCard(page).getAttribute("data-status"),
    card: await floodCard(page).textContent(),
    point: await page.locator(".result-point").textContent(),
    edition: await page.getByTestId("map-guide").locator(".badges").textContent(),
  });
  const before = await snapshot();
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));

  await button(page, ja.layerOff).click();
  await expectFloodLayer(page, "hidden");
  expect(await snapshot()).toEqual(before);
  await button(page, ja.layerOn).click();
  await expectFloodLayer(page, "visible");
  expect(await snapshot()).toEqual(before);
  expect(requests.filter((url) => !url.startsWith("blob:"))).toEqual([]);
});

test("the switch keeps its state across languages and views", async ({ page }) => {
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await button(page, ja.layerOff).click();
  await expectFloodLayer(page, "hidden");

  for (const locale of LOCALES) {
    await setLanguage(page, locale);
    await expect(page.locator(".map-tag")).toHaveText(MESSAGES[locale].floodHidden);
  }
  await setLanguage(page, "en");
  await button(page, MESSAGES.en.viewLearn).click();
  await button(page, MESSAGES.en.viewExplore).click();
  await expect(button(page, MESSAGES.en.layerOff)).toHaveAttribute("aria-pressed", "true");
  await expectFloodLayer(page, "hidden");
});

test("the switch works with the keyboard", async ({ page }) => {
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await button(page, ja.layerOff).focus();
  await page.keyboard.press("Enter");
  await expectFloodLayer(page, "hidden");
  await page.keyboard.press("Tab");
  await expect(button(page, ja.layerOn)).toBeFocused();
  await page.keyboard.press("Space");
  await expectFloodLayer(page, "visible");
});

/** Without a map there is no layer to report, and neither button may look active. */
async function expectNoFloodLayer(page: Page): Promise<void> {
  const frame = page.locator("[data-map-status]");
  await expect(frame).not.toHaveAttribute("data-flood-layer");
  await expect(frame).not.toHaveAttribute("data-flood-areas");
  await expect(page.locator(".map-tag")).toHaveCount(0);
  for (const name of [ja.layerOff, ja.layerOn]) {
    await expect(button(page, name)).toBeDisabled();
    await expect(button(page, name)).toHaveAttribute("aria-pressed", "false");
  }
}

test("with map data from another release, no flood layer is claimed", async ({ page }) => {
  await page.route("**/data/flood-render.geojson", (route) =>
    route.fulfill({
      json: { type: "FeatureCollection", dataRelease: "another", features: [{}] },
    }),
  );
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "data-failed");
  await expectNoFloodLayer(page);
});

test("when drawing fails, no flood layer is claimed and the lookup still works", async ({
  page,
}) => {
  // The support check gets a context; the map itself does not.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    let isFirst = true;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      if (args[0] === "webgl2" && !isFirst) return null;
      if (args[0] === "webgl2") isFirst = false;
      return Reflect.apply(original, this, args);
    } as typeof original;
  });
  await openGuideAndPicker(page);
  await openFlatMap(page);
  await expectMapStatus(page, "failed");
  await expectNoFloodLayer(page);
  await page.getByTestId("demo-1").click();
  await expect(floodCard(page)).toBeVisible();
});
