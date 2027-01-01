import type { Page } from "@playwright/test";
import { geminiFixtureIdSchema } from "../../src/domain/gemini-notice.ts";
import type { Locale } from "../../src/i18n/messages.ts";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import { DRILL, DRILL_TOPICS } from "../../src/notices/drill.ts";
import { GEMINI_IMAGE_SIZE } from "../../src/notices/gemini-fixtures.ts";
import {
  expect,
  expectMiniatureStatus,
  expectNoSidewaysScroll,
  openGuide,
  setLanguage,
  test,
} from "./support.ts";

const en = MESSAGES.en;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const home = (page: Page, locale: Locale) =>
  button(page, `${MESSAGES[locale].appTitle}: ${MESSAGES[locale].viewExplore}`);
const hazardOption = (page: Page, hazard: string) =>
  page.locator(`[data-hazard-option="${hazard}"]`);
const notice = (page: Page, fixtureId: string) => page.locator(`[data-drill="${fixtureId}"]`);
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

async function openEnglishLink(page: Page): Promise<void> {
  await page.goto("/?lang=en");
  await expect(page.locator('[data-interactive="true"]')).toBeVisible();
}

test("the logo, the title, and the keyboard lead home and keep every choice", async ({ page }) => {
  await openGuide(page);
  await setLanguage(page, "en");
  await hazardOption(page, "tsunami").click();
  await expectMiniatureStatus(page, "ready");
  await button(page, en.zoomIn).click();
  const viewBox = await page.getByTestId("miniature").getAttribute("viewBox");
  await button(page, en.viewRead).click();
  await button(page, en.readButton).click();
  await expect(page.locator('[data-reading="ready"]')).toBeVisible();
  let pageLoads = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest()) pageLoads += 1;
  });

  const ways: [string, () => Promise<void>][] = [
    [en.viewLearn, () => page.locator(".masthead .model-town").click()],
    [en.viewRead, () => page.locator(".masthead h1 span").click()],
    [
      en.viewLearn,
      async () => {
        await home(page, "en").focus();
        await page.keyboard.press("Enter");
      },
    ],
    [
      en.viewRead,
      async () => {
        // Pressed without the scrolling that a pointer would need first.
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        expect(await scrollY(page)).toBeGreaterThan(0);
        await home(page, "en").evaluate((element) => (element as HTMLButtonElement).click());
      },
    ],
  ];
  for (const [view, goHome] of ways) {
    await button(page, view).click();
    await expect(page.getByTestId("miniature")).toBeHidden();
    await goHome();
    await expect(button(page, en.viewExplore)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("miniature")).toHaveAttribute("viewBox", viewBox!);
    await expect(page.getByTestId("miniature")).toBeVisible();
    await expect(hazardOption(page, "tsunami")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("language")).toHaveValue("en");
    await expect.poll(() => scrollY(page)).toBe(0);
  }
  await button(page, en.viewRead).click();
  await expect(page.locator('[data-reading="ready"]')).toBeVisible();
  expect(pageLoads).toBe(0);
});

test("the way home is a large target with a visible focus in every language", async ({ page }) => {
  test.slow();
  await openGuide(page);
  for (const width of [360, 320]) {
    await page.setViewportSize({ width, height: 740 });
    for (const locale of LOCALES) {
      const label = `${locale} ${width}`;
      await setLanguage(page, locale);
      await expect(
        page.getByRole("heading", { level: 1, name: MESSAGES[locale].appTitle, exact: true }),
      ).toBeVisible();
      const box = (await home(page, locale).boundingBox())!;
      expect(Math.min(box.width, box.height), label).toBeGreaterThanOrEqual(44);
      expect(box.x, label).toBeGreaterThanOrEqual(0);
      await expectNoSidewaysScroll(page, label);
    }
  }
  await page.keyboard.press("Tab");
  await home(page, LOCALES.at(-1)!).focus();
  await expect(home(page, LOCALES.at(-1)!)).toHaveCSS("outline-style", "solid");
});

test("only the English link opens in English and offers the drill at once", async ({ page }) => {
  for (const address of ["/", "/?lang=xx", "/?lang=en&lang=ko"]) {
    await page.goto(address);
    await expect(page.locator('[data-interactive="true"]')).toBeVisible();
    await expect(page.getByTestId("language"), address).toHaveValue("ja");
    await expect(page.getByTestId("drill-entry"), address).toHaveCount(0);
  }

  await openEnglishLink(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByTestId("language")).toHaveValue("en");
  await expect(hazardOption(page, "flood")).toHaveAttribute("aria-pressed", "true");
  await page.getByTestId("drill-entry").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#drill-title")).toBeFocused();
  await expect(page.locator("#drill-title")).toBeInViewport();

  // The reader's own choice of language wins from then on, and the drill says that it is English.
  await setLanguage(page, "ko");
  await home(page, "ko").click();
  await expect(page.getByTestId("language")).toHaveValue("ko");
  await expect(page.getByTestId("drill-entry")).toContainText("in English");
});

test("each question marks the printed words on both notices, and nothing is sent", async ({
  page,
}) => {
  await openEnglishLink(page);
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) sent.push(request.url());
  });
  await page.getByTestId("drill-entry").click();
  const drill = page.getByTestId("drill");
  await expect(drill.locator(".mock-badge")).toContainText("MOCK");
  await expect(drill.locator(".mock-badge")).toContainText("not read by Gemini");
  await expect(drill).toContainText("No AI located them");
  await expect(drill).toContainText("does not mean “wait for an order”");
  await expect(drill.getByTestId("drill-box")).toHaveCount(0);

  for (const topic of DRILL_TOPICS) {
    await drill.locator(`[data-topic="${topic}"]`).focus();
    await page.keyboard.press("Enter");
    await expect(drill.locator('[aria-pressed="true"]')).toHaveCount(1);
    for (const fixtureId of geminiFixtureIdSchema.options) {
      const { printed, english, box } = DRILL[fixtureId][topic];
      const card = notice(page, fixtureId);
      await expect(card.getByRole("status")).toContainText(english);
      await expect(card.locator('[lang="ja"]')).toHaveText(printed === null ? [] : [printed]);
      await expect(card.getByTestId("drill-box")).toHaveCount(box ? 1 : 0);
      if (!box) continue;
      await card.locator("img").scrollIntoViewIfNeeded();
      const isDrawn = (image: HTMLImageElement) => image.complete && image.naturalWidth === 960;
      await expect.poll(() => card.locator("img").evaluate(isDrawn)).toBe(true);
      const image = (await card.locator("img").boundingBox())!;
      const mark = (await card.getByTestId("drill-box").boundingBox())!;
      const scale = image.width / GEMINI_IMAGE_SIZE.width;
      expect(Math.abs(mark.x - image.x - box.x * scale), topic).toBeLessThan(2);
      expect(Math.abs(mark.y - image.y - box.y * scale), topic).toBeLessThan(2);
      expect(Math.abs(mark.width - box.width * scale), topic).toBeLessThan(2);
      expect(Math.abs(mark.height - box.height * scale), topic).toBeLessThan(2);
    }
  }
  await expect(notice(page, "storm-surge-alert").getByRole("status")).toContainText("Unknown (null)");

  // Answering questions never chooses a map.
  await home(page, "en").click();
  await expect(hazardOption(page, "flood")).toHaveAttribute("aria-pressed", "true");
  expect(sent).toEqual([]);
});

test("only a press opens the storm surge map, in the same language and position", async ({
  page,
}) => {
  await openGuide(page);
  await expectMiniatureStatus(page, "ready");
  await setLanguage(page, "ko");
  const t = MESSAGES.ko;
  await button(page, t.zoomIn).click();
  const viewBox = await page.getByTestId("miniature").getAttribute("viewBox");
  await button(page, t.viewRead).click();
  await expect(page.getByTestId("drill")).toContainText("no map is suggested for it");
  await page.getByTestId("drill-map").focus();
  await page.keyboard.press("Enter");

  await expect(button(page, t.viewExplore)).toHaveAttribute("aria-pressed", "true");
  await expect(hazardOption(page, "storm-surge")).toHaveAttribute("aria-pressed", "true");
  await expect(hazardOption(page, "storm-surge")).toBeFocused();
  await expect(page.getByTestId("miniature-extra")).toHaveAttribute("data-hazard", "storm-surge");
  await expectMiniatureStatus(page, "ready");
  await expect(page.getByTestId("miniature")).toHaveAttribute("viewBox", viewBox!);
  await expect(page.getByTestId("language")).toHaveValue("ko");
  await expect(page.getByTestId("safety-note")).toContainText(t["safetyNote_storm-surge"]);
  await expect.poll(() => scrollY(page)).toBe(0);
});

for (const width of [360, 320]) {
  test(`the English link and the drill fit a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openEnglishLink(page);
    await expectNoSidewaysScroll(page, "home");
    const entry = page.getByTestId("drill-entry");
    expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await entry.click();
    for (const topic of DRILL_TOPICS) {
      const option = page.locator(`[data-topic="${topic}"]`);
      expect((await option.boundingBox())!.height, topic).toBeGreaterThanOrEqual(44);
      await option.click();
      await expectNoSidewaysScroll(page, topic);
    }
  });
}
