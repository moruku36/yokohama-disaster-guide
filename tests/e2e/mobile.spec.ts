import type { Page } from "@playwright/test";
import { hazardText } from "../../src/components/hazard-text.ts";
import { EXTRA_HAZARDS, MAP_HAZARDS } from "../../src/domain/map-hazard.ts";
import type { MapHazard } from "../../src/domain/map-hazard.ts";
import { noticeIdSchema } from "../../src/domain/notice.ts";
import { hazardSchema } from "../../src/domain/schema.ts";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import type { Locale } from "../../src/i18n/messages.ts";
import {
  chooseNotice,
  drawnWards,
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
  pictureAt,
  readButton,
  setLanguage,
  settledWards,
  shownPart,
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

/** How to move the map: one short text directly below it, whole, and without opening anything. */
async function expectGestureHint(page: Page, mapTestId: string, locale: Locale): Promise<void> {
  const hint = page
    .getByText(MESSAGES[locale].mapGestures, { exact: true })
    .filter({ visible: true });
  await expect(hint).toHaveCount(1);
  const box = (await hint.boundingBox())!;
  const map = (await page.getByTestId(mapTestId).boundingBox())!;
  expect(box.y, locale).toBeGreaterThanOrEqual(map.y + map.height);
  expect(box.y - map.y - map.height, locale).toBeLessThanOrEqual(32);
  expect(box.x, locale).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, locale).toBeLessThanOrEqual(page.viewportSize()!.width);
}

type Finger = { id: number; x: number; y: number };

/**
 * Touch input sent through the browser, which makes the pointer events itself. A new finger in `move`
 * is put down. One that is left out stays where it is, until `lift` names it or `up` ends them all.
 */
async function touchScreen(page: Page) {
  const session = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel", touchPoints: Finger[]) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints });
  return {
    down: (...fingers: Finger[]) => send("touchStart", fingers),
    move: (...fingers: Finger[]) => send("touchMove", fingers),
    lift: (...fingers: Finger[]) => send("touchEnd", fingers),
    up: () => send("touchEnd", []),
    cancel: () => send("touchCancel", []),
  };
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
      await expectGestureHint(page, "miniature", locale);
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
      await expectGestureHint(page, "map", locale);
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

type Part = Awaited<ReturnType<typeof shownPart>>;

/** Within `tolerance` picture pixels. Waits, because the page draws after the input has arrived. */
async function expectPart(page: Page, expected: Part, tolerance: number): Promise<void> {
  await expect
    .poll(async () => {
      const part = await shownPart(page);
      return Math.max(
        Math.abs(part.x - expected.x),
        Math.abs(part.y - expected.y),
        Math.abs(part.width - expected.width),
      );
    })
    .toBeLessThan(tolerance);
}

test("one finger moves the illustration, two zoom it, and changing fingers never makes it jump", async ({
  page,
}) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  const touch = await touchScreen(page);
  const box = (await page.getByTestId("miniature").boundingBox())!;
  const x = Math.round(box.x + box.width / 2) - 20;
  const y = Math.round(box.y + box.height * 0.35);
  const first = await shownPart(page);
  /** Picture pixels per CSS pixel. Everything below is exact to about one CSS pixel. */
  const scale = first.width / box.width;
  const expectStill = async (part: Part) => {
    await page.waitForTimeout(200);
    await expectPart(page, part, scale);
  };

  // One finger.
  await touch.down({ id: 1, x, y });
  await touch.move({ id: 1, x: x + 30, y });
  await touch.move({ id: 1, x: x + 60, y });
  await expectPart(page, { ...first, x: first.x - 60 * scale }, scale);

  // A second finger joins, and then both move apart to twice the distance.
  const panned = await shownPart(page);
  const left = { id: 2, x: x - 40, y };
  await touch.move({ id: 1, x: x + 60, y }, left);
  await expectStill(panned);
  const place = await pictureAt(page, left);
  await touch.move({ id: 1, x: x + 85, y }, { ...left, x: x - 65 });
  await touch.move({ id: 1, x: x + 110, y }, { ...left, x: x - 90 });
  await expect
    .poll(async () => Math.abs((await shownPart(page)).width / panned.width - 0.5))
    .toBeLessThan(0.01);
  const pinched = await shownPart(page);
  const held = await pictureAt(page, { x: x - 90, y });
  expect(Math.hypot(held.x - place.x, held.y - place.y)).toBeLessThan(scale);

  // A third finger changes nothing. Then the fingers leave, the first one before the others.
  const right = { id: 1, x: x + 110, y };
  const moved = { ...left, x: x - 90 };
  await touch.move(right, moved, { id: 3, x, y: y + 50 });
  await touch.move(right, moved, { id: 3, x: x + 40, y: y + 90 });
  await expectStill(pinched);
  await touch.lift(right);
  await expectStill(pinched);
  await touch.lift({ id: 3, x: x + 40, y: y + 90 });
  await expectStill(pinched);

  // The finger that stayed moves the map on from there.
  const closeScale = pinched.width / box.width;
  await touch.move({ ...moved, x: moved.x + 40 });
  await expectPart(page, { ...pinched, x: pinched.x - 40 * closeScale }, scale);

  // After a cancelled touch, one finger is one finger again.
  await touch.cancel();
  const cancelled = await shownPart(page);
  await touch.down({ id: 1, x, y });
  await touch.move({ id: 1, x: x + 50, y });
  await expectPart(page, { ...cancelled, x: cancelled.x - 50 * closeScale }, scale);
  await touch.up();

  // The page itself was neither zoomed nor scrolled, and no point was checked.
  expect(await page.evaluate(() => [window.visualViewport!.scale, window.scrollY])).toEqual([1, 0]);
  expect(requests).toEqual([]);
  await expect(page.locator('[data-lookup="idle"]')).toHaveCount(1);

  // Outside the map a finger scrolls the page.
  const note = (await page.getByTestId("safety-note").boundingBox())!;
  const start = Math.round(note.y + note.height / 2);
  await touch.down({ id: 1, x: 40, y: start });
  for (const up of [30, 60, 90]) await touch.move({ id: 1, x: 40, y: start - up });
  await touch.up();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("a finger still down when the view changes does not move the hidden map", async ({ page }) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  const touch = await touchScreen(page);
  const box = (await page.getByTestId("miniature").boundingBox())!;
  const x = Math.round(box.x + box.width / 2) - 20;
  const y = Math.round(box.y + box.height * 0.35);
  const first = await shownPart(page);
  const scale = first.width / box.width;
  await touch.down({ id: 1, x, y });
  await touch.move({ id: 1, x: x + 40, y });
  await expectPart(page, { ...first, x: first.x - 40 * scale }, scale);
  const held = await shownPart(page);

  // Pressed from the page, because the finger on the map is still there.
  const press = (name: string) =>
    button(page, name).evaluate((element: HTMLElement) => element.click());
  await press(MESSAGES.ja.viewLearn);
  await touch.move({ id: 1, x: x + 80, y: y + 40 });
  await expect(page.getByTestId("miniature")).toBeHidden();
  await touch.move({ id: 1, x: x + 100, y: y + 60 });
  await touch.up();
  await press(MESSAGES.ja.viewExplore);
  await expect(page.getByTestId("miniature")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(await shownPart(page)).toEqual(held);

  await touch.down({ id: 1, x, y });
  await touch.move({ id: 1, x: x + 40, y });
  await expectPart(page, { ...held, x: held.x - 40 * scale }, scale);
  await touch.up();
});

test("two fingers zoom the flat map and one moves it, without checking a point", async ({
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
  const touch = await touchScreen(page);
  const box = (await page.getByTestId("map").boundingBox())!;
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height * 0.4);
  const first = await settledWards(page);

  const apart = (half: number) => [
    { id: 1, x: x - half, y },
    { id: 2, x: x + half, y },
  ];
  await touch.down(...apart(30));
  for (const half of [50, 70, 90]) await touch.move(...apart(half));
  await expect
    .poll(async () => (await drawnWards(page)).spread)
    .toBeGreaterThan(first.spread * 1.5);
  await touch.up();
  const zoomed = await settledWards(page);

  await touch.down({ id: 1, x: x - 40, y });
  for (const along of [20, 40, 60, 80]) await touch.move({ id: 1, x: x - 40 + along, y });
  await expect.poll(async () => (await drawnWards(page)).x).toBeGreaterThan(zoomed.x + 40);
  await touch.up();
  await settledWards(page);
  await page.waitForTimeout(500);
  expect(lookups).toEqual([]);
  await expect(page.locator('[data-lookup="idle"]')).toHaveCount(1);
  await expect(page.locator(".map-hint.is-active")).toHaveCount(0);
});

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
