import type { Page } from "@playwright/test";
import { geminiFixtureIdSchema } from "../../src/domain/gemini-notice.ts";
import type { Locale } from "../../src/i18n/messages.ts";
import { LOCALES, MESSAGES, format } from "../../src/i18n/messages.ts";
import { DRILL, DRILL_TOPICS } from "../../src/notices/drill.ts";
import { GEMINI_IMAGE_SIZE } from "../../src/notices/gemini-fixtures.ts";
import {
  expect,
  expectMiniatureStatus,
  expectNoSidewaysScroll,
  modeLink,
  openGuide,
  readButton,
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
const topicList = (page: Page) => page.getByTestId("drill-topic");
/** Everything in the open view that can be pressed or chosen, without links and folded notes. */
const controls = (page: Page) => page.locator("main").locator("button:visible, select:visible");

async function openDrill(page: Page, locale: Locale = "ja"): Promise<void> {
  await button(page, MESSAGES[locale].viewRead).click();
  await modeLink(page, "drill").click();
  await expect(page.locator("#drill-title")).toBeFocused();
}

/** What a reader sees or hears, without the Japanese that is quoted from a notice on purpose. */
function wordsAround(page: Page, testId: string): Promise<string> {
  return page.getByTestId(testId).evaluate((panel) => {
    const copy = panel.cloneNode(true) as HTMLElement;
    for (const quoted of copy.querySelectorAll('[lang="ja"]')) quoted.remove();
    const labels = [...copy.querySelectorAll("[alt], [aria-label]")].map(
      (element) => element.getAttribute("alt") ?? element.getAttribute("aria-label"),
    );
    return [copy.textContent, ...labels].join(" ");
  });
}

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
  await readButton(page).click();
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
  await expect(page.getByTestId("drill-entry")).toHaveText(en.drillTitle);
  await page.getByTestId("drill-entry").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#drill-title")).toBeFocused();
  await expect(page.locator("#drill-title")).toBeInViewport();
  await expect(page.locator("#drill-title")).toHaveText(en.drillTitle);
  await expect(page.getByTestId("read")).toBeHidden();

  // The reader's own choice of language wins from then on, in the drill and on the way to it.
  await setLanguage(page, "ko");
  await expect(page.locator("#drill-title")).toHaveText(MESSAGES.ko.drillTitle);
  await home(page, "ko").click();
  await expect(page.getByTestId("language")).toHaveValue("ko");
  await expect(page.getByTestId("drill-entry")).toHaveText(MESSAGES.ko.drillTitle);
});

test("Read shows one mode at a time with few controls, and keeps both states", async ({ page }) => {
  await openGuide(page);
  const t = MESSAGES.ja;
  await button(page, t.viewRead).click();
  const read = page.getByTestId("read");
  const drill = page.getByTestId("drill");

  // Before this change the same screen offered 13 buttons for choosing alone, 15 in all.
  await expect(read).toBeVisible();
  await expect(drill).toBeHidden();
  await expect(controls(page)).toHaveCount(3);
  await expect(page.locator("main button.is-primary:visible")).toHaveCount(1);
  await expect(page.locator("main button.is-primary:visible")).toHaveText(t.readButton);
  await readButton(page).click();
  await expect(page.locator('[data-reading="ready"]')).toBeVisible();

  // There and back with the keyboard. The focus always lands on something that is visible.
  await modeLink(page, "drill").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#drill-title")).toBeFocused();
  await expect(drill).toBeVisible();
  await expect(read).toBeHidden();
  await expect(controls(page)).toHaveCount(2);
  await topicList(page).selectOption("time");
  await modeLink(page, "notice").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("notice-choice")).toBeFocused();
  await expect(drill).toBeHidden();
  await expect(page.locator('[data-reading="ready"]')).toBeVisible();

  await modeLink(page, "drill").click();
  await expect(topicList(page)).toHaveValue("time");
  await expect.poll(() => scrollY(page)).toBe(0);
});

test("both modes speak only the chosen language around the quoted Japanese", async ({ page }) => {
  test.slow();
  await openGuide(page);
  await openDrill(page);
  const english = /\b(the|of|and|is|not|this|with|for|are|was|from|has|have|null|unknown)\b/i;
  const kana = /[\u3041-\u3096\u30a1-\u30fa]/;
  const expectOneLanguage = async (testId: string, locale: Locale, label: string) => {
    const words = await wordsAround(page, testId);
    if (locale !== "en") expect(words, label).not.toMatch(english);
    if (!locale.startsWith("ja")) expect(words, label).not.toMatch(kana);
  };
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    const drill = page.getByTestId("drill");
    for (const key of ["drillTitle", "mockBadge", "drillCaution", "drillBoxes"] as const) {
      await expect(drill.getByText(t[key]), `${locale} ${key}`).toBeVisible();
    }
    for (const topic of DRILL_TOPICS) {
      const label = `${locale} ${topic}`;
      await topicList(page).selectOption(topic);
      for (const fixtureId of geminiFixtureIdSchema.options) {
        // Full-width digits and spaces aside, the answer is there once, printed or translated.
        const squeeze = (text: string) => text.normalize("NFKC").replace(/\s/g, "");
        const status = (await notice(page, fixtureId).getByRole("status").textContent())!;
        expect(squeeze(status), label).toContain(
          squeeze(DRILL[fixtureId][topic].answer(t)),
        );
        await expect(notice(page, fixtureId).locator("img")).toHaveAttribute(
          "alt",
          format(t.geminiImageAlt, { name: t[`geminiName_${fixtureId}`] }),
        );
      }
      await expectOneLanguage("drill", locale, label);
    }
    await expectOneLanguage("read", locale, `${locale} read`);
  }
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
  await expect(drill.locator(".mock-badge")).toContainText("Gemini API not connected");
  await expect(drill).toContainText("fixed coordinates defined in the teaching material");
  await expect(drill).toContainText("not the result of an AI reading");
  await expect(drill).toContainText("does not mean “wait for an evacuation order”");
  // The first question is answered at once, so the two notices already differ.
  await expect(topicList(page)).toHaveValue("issuer");
  await expect(drill.getByTestId("drill-box")).toHaveCount(2);

  for (const topic of DRILL_TOPICS) {
    await topicList(page).selectOption(topic);
    await expect(topicList(page)).toHaveValue(topic);
    // A map is offered only beside the hazard that a notice names.
    await expect(drill.getByTestId("drill-map")).toHaveCount(topic === "hazard" ? 1 : 0);
    for (const fixtureId of geminiFixtureIdSchema.options) {
      const { printed, answer, box } = DRILL[fixtureId][topic];
      const card = notice(page, fixtureId);
      await expect(card.getByRole("status")).toContainText(answer(en));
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
  await expect(notice(page, "storm-surge-alert").getByRole("status")).toContainText(
    `Unknown: ${en.geminiCropped}`,
  );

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
  await openDrill(page, "ko");
  await topicList(page).selectOption("hazard");
  const order = notice(page, "evacuation-order");
  await expect(order.getByRole("status")).toContainText(t.drillNoCause);
  await expect(order.getByTestId("drill-map")).toHaveCount(0);
  const surge = notice(page, "storm-surge-alert");
  await expect(surge).toContainText(t.drillMapNote);
  await expect(surge).toContainText(t["safetyNote_storm-surge"]);
  await expect(surge.getByTestId("drill-map")).toHaveText(t.drillMap);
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

  // The drill is still as it was left.
  await button(page, t.viewRead).click();
  await expect(topicList(page)).toHaveValue("hazard");
  await expect(page.getByTestId("drill-map")).toBeVisible();
});

for (const width of [360, 320]) {
  test(`the English link and the drill fit a ${width} px screen`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: 740 });
    await openEnglishLink(page);
    await expectNoSidewaysScroll(page, "home");
    const entry = page.getByTestId("drill-entry");
    expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await entry.click();
    for (const locale of LOCALES) {
      await setLanguage(page, locale);
      for (const control of [topicList(page), modeLink(page, "notice")]) {
        const box = (await control.boundingBox())!;
        expect(box.height, locale).toBeGreaterThanOrEqual(44);
        expect(box.x + box.width, locale).toBeLessThanOrEqual(width);
      }
      for (const topic of DRILL_TOPICS) {
        await topicList(page).selectOption(topic);
        await expectNoSidewaysScroll(page, `${locale} ${topic}`);
      }
    }
  });
}
