/** Moving and zooming with the mouse. The same with fingers is in mobile.spec.ts. */
import type { Page } from "@playwright/test";
import { MESSAGES } from "../../src/i18n/messages.ts";
import { IMAGE } from "../../src/miniature/scene.ts";
import {
  drawnWards,
  expect,
  expectMapStatus,
  expectMiniatureStatus,
  floodCard,
  openFlatMap,
  openGuide,
  openSection,
  pictureAt,
  settledWards,
  shownPart,
  test,
} from "./support.ts";

const ja = MESSAGES.ja;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const picture = (page: Page) => page.getByTestId("miniature");
const shownWidth = async (page: Page) => (await shownPart(page)).width;
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

/** A point of the illustration away from its centre, its buttons, and its tag. */
async function cursorOnPicture(page: Page) {
  const box = (await picture(page).boundingBox())!;
  return { x: Math.round(box.x + box.width * 0.3), y: Math.round(box.y + box.height * 0.4) };
}

test("the wheel zooms the illustration around the cursor, and scrolls the page only outside it", async ({
  page,
}) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  // Makes the page long enough to scroll.
  await openSection(page, "sources");
  await page.evaluate(() => window.scrollTo(0, 0));
  const first = await shownPart(page);
  const frame = (await picture(page).boundingBox())!;
  const cursor = await cursorOnPicture(page);
  const place = await pictureAt(page, cursor);
  const expectSamePlace = async () => {
    const now = await pictureAt(page, cursor);
    expect(Math.hypot(now.x - place.x, now.y - place.y)).toBeLessThan(1);
  };

  await page.mouse.move(cursor.x, cursor.y);
  await page.mouse.wheel(0, -200);
  await expect.poll(() => shownWidth(page)).toBeLessThan(first.width * 0.8);
  await expectSamePlace();
  const near = await shownWidth(page);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => shownWidth(page)).toBeGreaterThan(near * 1.1);
  await expectSamePlace();

  // What browsers send for a trackpad pinch. It must not zoom the page itself.
  const beforePinch = await shownWidth(page);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -20);
  await page.keyboard.up("Control");
  await expect.poll(() => shownWidth(page)).toBeLessThan(beforePinch);
  await expectSamePlace();
  expect(await page.evaluate(() => [window.visualViewport!.scale, window.innerWidth])).toEqual([
    1,
    page.viewportSize()!.width,
  ]);

  // At both limits the wheel still does not reach the page.
  for (let turn = 0; turn < 10; turn += 1) await page.mouse.wheel(0, -5000);
  await expect.poll(async () => Math.abs((await shownWidth(page)) - frame.width)).toBeLessThan(1);
  await expectSamePlace();
  for (let turn = 0; turn < 10; turn += 1) await page.mouse.wheel(0, 5000);
  await expect.poll(() => shownWidth(page)).toBeGreaterThan(IMAGE.width - 1);
  await page.mouse.wheel(0, 5000);
  await page.waitForTimeout(300);
  expect(await scrollY(page)).toBe(0);

  await button(page, ja.homeView).click();
  expect(await shownPart(page)).toEqual(first);

  const note = (await page.getByTestId("safety-note").boundingBox())!;
  const outside = { x: note.x + 20, y: note.y + note.height / 2 };
  await page.mouse.move(outside.x, outside.y);
  // Right after the wheel was used on the map, when Chrome may still send its events there.
  const isOnNote = await page.evaluate(
    ({ x, y }) =>
      document.elementFromPoint(x, y)?.closest('[data-testid="safety-note"]') instanceof Element,
    outside,
  );
  expect(isOnNote).toBe(true);
  expect(await scrollY(page)).toBe(0);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
  await page.waitForTimeout(300);
  expect(await shownPart(page)).toEqual(first);
});

test("a double-click zooms in on that place", async ({ page }) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  const { width } = await shownPart(page);
  const cursor = await cursorOnPicture(page);
  const place = await pictureAt(page, cursor);
  await page.mouse.dblclick(cursor.x, cursor.y);
  await expect.poll(() => shownWidth(page)).toBeCloseTo(width / 2, 3);
  const now = await pictureAt(page, cursor);
  expect(Math.hypot(now.x - place.x, now.y - place.y)).toBeLessThan(1);
});

test("a drag that ends outside the map ends there", async ({ page }) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  const first = await shownPart(page);
  const box = (await picture(page).boundingBox())!;
  const cursor = await cursorOnPicture(page);
  await page.mouse.move(cursor.x, cursor.y);
  await page.mouse.down();
  await page.mouse.move(cursor.x + 50, box.y - 20, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => (await shownPart(page)).x).toBeLessThan(first.x);
  await page.waitForTimeout(200);
  const dragged = await shownPart(page);

  await page.mouse.move(cursor.x, cursor.y, { steps: 4 });
  await page.mouse.move(cursor.x + 200, cursor.y + 50, { steps: 4 });
  await page.waitForTimeout(200);
  expect(await shownPart(page)).toEqual(dragged);
});

test("gestures on the illustration change the view and nothing else", async ({ page }) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  await page.waitForLoadState("networkidle");
  const flood = page.getByTestId("miniature-flood");
  const first = await shownPart(page);
  const areas = await flood.innerHTML();
  await button(page, ja.layerOff).click();
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));

  const cursor = await cursorOnPicture(page);
  await page.mouse.move(cursor.x, cursor.y);
  await page.mouse.wheel(0, -200);
  await expect.poll(() => shownWidth(page)).toBeLessThan(first.width);
  const zoomed = await shownPart(page);
  await page.mouse.down();
  await page.mouse.move(cursor.x + 80, cursor.y + 30, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => (await shownPart(page)).x).toBeLessThan(zoomed.x);
  expect(await shownWidth(page)).toBeCloseTo(zoomed.width, 6);
  await page.mouse.dblclick(cursor.x, cursor.y);
  await expect.poll(() => shownWidth(page)).toBeLessThan(zoomed.width);
  await page.waitForTimeout(500);

  expect(requests).toEqual([]);
  await expect(page.locator('[data-lookup="idle"]')).toHaveCount(1);
  await expect(floodCard(page)).toHaveCount(0);
  // Not compared with toBe, which would print every coordinate.
  expect((await flood.innerHTML()) === areas, "the drawn areas are unchanged").toBe(true);
  await expect(flood).toBeHidden();
  await expect(button(page, ja.layerOff)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-hazard-option="flood"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // The keyboard carries on from wherever the mouse left the map.
  await picture(page).focus();
  await page.keyboard.press("0");
  expect(await shownPart(page)).toEqual(first);
});

test("the wheel and dragging move the flat map without checking a point, and a click still does", async ({
  page,
}) => {
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await page.evaluate(() => window.scrollTo(0, 0));
  const lookups: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) lookups.push(request.url());
  });
  const box = (await page.getByTestId("map").boundingBox())!;
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const first = await settledWards(page);

  await page.mouse.move(middle.x, middle.y);
  for (let turn = 0; turn < 3; turn += 1) await page.mouse.wheel(0, -300);
  await expect
    .poll(async () => (await drawnWards(page)).spread)
    .toBeGreaterThan(first.spread * 1.2);
  const zoomed = await settledWards(page);
  expect(await scrollY(page)).toBe(0);

  await page.mouse.down();
  await page.mouse.move(middle.x + 120, middle.y, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => (await drawnWards(page)).x).toBeGreaterThan(zoomed.x + 60);
  const dragged = await settledWards(page);
  expect(Math.abs(dragged.spread / zoomed.spread - 1)).toBeLessThan(0.02);
  await page.waitForTimeout(500);
  expect(lookups).toEqual([]);
  await expect(page.locator('[data-lookup="idle"]')).toHaveCount(1);

  await page.mouse.click(middle.x, middle.y);
  await expect(floodCard(page).first()).toBeVisible();
  expect(lookups).toHaveLength(1);
});
