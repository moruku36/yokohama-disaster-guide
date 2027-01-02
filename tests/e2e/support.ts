import { readFileSync } from "node:fs";
import path from "node:path";
import { test as base, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { NoticeId } from "../../src/domain/notice.ts";
import { manifestSchema } from "../../src/domain/release.ts";
import { HTML_LANG } from "../../src/i18n/messages.ts";
import type { Locale } from "../../src/i18n/messages.ts";

const manifestFile = path.resolve(import.meta.dirname, "../../data/manifest/release.json");
export const manifest = manifestSchema.parse(JSON.parse(readFileSync(manifestFile, "utf8")));

/** Every test fails if the page contacts another host or runs into a script error. */
export const test = base.extend<{ cleanPage: void }>({
  cleanPage: [
    async ({ page, baseURL }, use) => {
      const external: string[] = [];
      const errors: string[] = [];
      page.on("request", (request) => {
        const url = new URL(request.url());
        const isLocal = ["blob:", "data:"].includes(url.protocol) || url.origin === baseURL;
        if (!isLocal) external.push(request.url());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await use();
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function openGuide(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator('[data-interactive="true"]')).toBeVisible();
}

export async function setLanguage(page: Page, locale: Locale): Promise<void> {
  const selector = page.getByTestId("language");
  await selector.selectOption(locale);
  await expect(selector).toHaveValue(locale);
  await expect(page.locator("html")).toHaveAttribute("lang", HTML_LANG[locale]);
}

export async function expectNoSidewaysScroll(page: Page, label: string): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, label).toBeLessThanOrEqual(0);
}

/** One native list holds every practice notice, and one button reads the chosen one. */
export async function chooseNotice(page: Page, fixtureId: NoticeId): Promise<void> {
  await page.getByTestId("notice-choice").selectOption(fixtureId);
  await expect(page.getByTestId("notice-choice")).toHaveValue(fixtureId);
}

export function readButton(page: Page) {
  return page.getByTestId("read-button");
}

/** The link from the shown mode of the Read view to another one. */
export function modeLink(page: Page, mode: "notice" | "drill" | "gemini") {
  return page.locator(`[data-read-mode="${mode}"]`);
}

/** The illustration comes first. Tests of the flat map and its lookup open it as a reader does. */
export async function openFlatMap(page: Page): Promise<void> {
  const button = page.getByTestId("map-kind");
  await expect(button).toHaveAttribute("data-map-kind", "miniature");
  await button.click();
  await expect(button).toHaveAttribute("data-map-kind", "flat");
}

export async function expectMiniatureStatus(page: Page, status: string): Promise<void> {
  await expect(page.locator("[data-miniature-status]")).toHaveAttribute(
    "data-miniature-status",
    status,
    { timeout: 30_000 },
  );
}

/** Opens a section the way a reader does. Its content must be hidden before and visible after. */
export async function openSection(page: Page, testId: string): Promise<void> {
  const section = page.getByTestId(testId);
  await expect(section).not.toHaveAttribute("open");
  await section.locator("summary").click();
  await expect(section).toHaveAttribute("open");
}

/** For tests that choose a demo point or type coordinates. */
export async function openGuideAndPicker(page: Page): Promise<void> {
  await openGuide(page);
  await openSection(page, "point-picker");
}

/** Waits for what MapLibre reports after drawing, which is not the state of the switch. */
export async function expectFloodLayer(page: Page, layer: "visible" | "hidden"): Promise<void> {
  const frame = page.locator("[data-map-status]");
  await expect(frame).toHaveAttribute("data-flood-layer", layer, { timeout: 30_000 });
  await expect(frame).toHaveAttribute("data-flood-areas", layer === "hidden" ? "0" : /^[1-9]\d*$/, {
    timeout: 30_000,
  });
}

export async function expectMapStatus(page: Page, status: string): Promise<void> {
  await expect(page.locator("[data-map-status]")).toHaveAttribute("data-map-status", status, {
    timeout: 30_000,
  });
}

type Point = { x: number; y: number };

/** The part of the picture that the illustration shows, in picture pixels. */
export async function shownPart(page: Page) {
  const viewBox = await page.getByTestId("miniature").getAttribute("viewBox");
  const [x, y, width, height] = viewBox!.split(" ").map(Number) as [number, number, number, number];
  return { x, y, width, height };
}

/** The picture point that the illustration shows at a point of the screen. */
export async function pictureAt(page: Page, at: Point): Promise<Point> {
  const part = await shownPart(page);
  const box = (await page.getByTestId("miniature").boundingBox())!;
  return {
    x: part.x + ((at.x - box.x) / box.width) * part.width,
    y: part.y + ((at.y - box.y) / box.height) * part.height,
  };
}

/** Where MapLibre has drawn two ward names: `x` and `y` follow a move, and `spread` a zoom. */
export async function drawnWards(page: Page) {
  const [first, second] = await page.locator(".ward-label").evaluateAll((labels) =>
    labels.slice(0, 2).map((label) => {
      const { left, top, width, height } = label.getBoundingClientRect();
      return { x: left + width / 2, y: top + height / 2 };
    }),
  );
  return { ...first!, spread: Math.hypot(first!.x - second!.x, first!.y - second!.y) };
}

/** The same, once the flat map has come to rest. */
export async function settledWards(page: Page) {
  await expect(page.locator(".ward-label").nth(1)).toBeAttached();
  let last = "";
  await expect
    .poll(
      async () => {
        const previous = last;
        last = JSON.stringify(await drawnWards(page));
        return last === previous;
      },
      { intervals: [400] },
    )
    .toBe(true);
  return drawnWards(page);
}

export function floodCard(page: Page) {
  return page.locator('article[data-hazard="flood"]');
}
