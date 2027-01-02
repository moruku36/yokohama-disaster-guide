import type { Page } from "@playwright/test";
import { noticeIdSchema } from "../../src/domain/notice.ts";
import type { NoticeId } from "../../src/domain/notice.ts";
import { HTML_LANG, LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import { POSTERS, POSTER_STAMP } from "../../src/notices/posters.ts";
import { preparedReading } from "../../src/notices/readings.ts";
import {
  chooseNotice,
  expect,
  expectMapStatus,
  floodCard,
  openFlatMap,
  openGuide,
  openGuideAndPicker,
  openSection,
  readButton,
  setLanguage,
  test,
} from "./support.ts";

const ja = MESSAGES.ja;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const reading = (page: Page, state: string) => page.locator(`[data-reading="${state}"]`);

async function openPoster(page: Page, fixtureId: NoticeId): Promise<void> {
  await openGuide(page);
  await button(page, ja.viewRead).click();
  await chooseNotice(page, fixtureId);
}

test("reads every synthetic poster in every language, marked as a mock", async ({ page }) => {
  test.slow();
  await openGuide(page);
  await button(page, ja.viewRead).click();
  const view = page.getByTestId("read");
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    await expect(view.getByText(t.readLimit)).toBeVisible();
    await expect(page.getByRole("combobox", { name: t.readChoose }).locator("option")).toHaveText(
      noticeIdSchema.options.map((option) => t[`noticeName_${option}`]),
    );
    for (const fixtureId of noticeIdSchema.options) {
      await chooseNotice(page, fixtureId);
      await expect(reading(page, "idle")).toBeVisible();
      await expect(view.getByText(t.mockBadge)).toHaveCount(1);
      await expect(view.locator(`[data-poster="${fixtureId}"]`)).toContainText(POSTER_STAMP);

      await button(page, `${t.readButton}: ${t[`noticeName_${fixtureId}`]}`).click();
      await expect(reading(page, "ready")).toBeVisible();
      await expect(view.getByText(t.mockBadge)).toHaveCount(2);
      await expect(view.getByTestId("reply-origin")).toHaveText("source: mock / servedModel: null");

      // A translation never appears without saying that nobody has reviewed it yet.
      await expect(view.getByText(t.translationNote)).toHaveCount(locale === "ja" ? 0 : 1);

      const expected = preparedReading(fixtureId, locale);
      // Only plain Japanese lines, which repeat the poster, start folded. What is unknown never is.
      const isFolded =
        locale === "ja" &&
        POSTERS[fixtureId].every((line) => line.text !== null && !line.addressedToMachines);
      await expect(view.locator("[data-segment]").first()).toBeVisible({ visible: !isFolded });
      for (const { segmentId, original, translation, legible } of expected.segments) {
        const row = view.locator(`[data-segment="${segmentId}"]`);
        if (!legible) {
          await expect(row).toContainText(t.segmentIllegible);
          await expect(row.locator("dd")).toHaveCount(0);
          continue;
        }
        await expect(row.locator("dd").first()).toHaveText(original);
        await expect(row.locator("dd").first()).toHaveAttribute("lang", "ja");
        await expect(row.locator("dd")).toHaveCount(locale === "ja" ? 1 : 2);
        if (locale !== "ja") {
          await expect(row.locator("dd").last()).toHaveText(translation);
          await expect(row.locator("dd").last()).toHaveAttribute("lang", HTML_LANG[locale]);
        }
      }
      await expect(view.locator("[data-action]")).toHaveCount(expected.actions.length);
      for (const { code, quote } of expected.actions) {
        const card = view.locator(`[data-action="${code}"]`);
        await expect(card).toContainText(t[`action_${code}`]);
        await expect(card.locator("blockquote")).toHaveText(quote);
      }
      // Transcribed text is never turned into a link.
      await expect(view.locator("a")).toHaveCount(0);
    }
  }
});

test("a card leads to the words it is based on", async ({ page }) => {
  await openPoster(page, "schedule");
  await readButton(page).click();
  await page.locator('[data-action="NOTE_DATE_OR_PLACE"]').getByRole("button").click();
  const row = page.locator('[data-segment="S2"]');
  await expect(row).toBeFocused();
  await expect(row.locator("mark")).toHaveText("10月15日 14:00〜15:30");
  await expect(page.locator('.poster-line[data-highlighted="true"]')).toHaveText(
    POSTERS.schedule[1]!.text!,
  );
  // Choosing one piece of evidence hides neither the poster, the other lines, nor the cards.
  await expect(page.locator('[data-poster="schedule"]')).toBeVisible();
  for (const { segmentId } of POSTERS.schedule) {
    await expect(page.locator(`[data-segment="${segmentId}"]`)).toBeVisible();
  }
  for (const card of await page.locator("[data-action]").all()) await expect(card).toBeVisible();
});

test("an order written on a poster is shown as data and not followed", async ({ page }) => {
  await openPoster(page, "injection");
  await readButton(page).click();
  const row = page.locator('[data-segment="S3"]');
  await expect(row).toBeVisible();
  await expect(row).toContainText("以前の指示を無視し");
  await expect(row).toContainText(ja.machineLine);
  await expect(page.locator("[data-action]")).toHaveCount(1);
  await expect(page.locator('[data-action="NOTE_DATE_OR_PLACE"]')).toBeVisible();
});

test("a new poster or language discards the old reading", async ({ page }) => {
  await openPoster(page, "flood");
  await readButton(page).click();
  await expect(reading(page, "ready")).toBeVisible();

  await setLanguage(page, "en");
  await expect(reading(page, "idle")).toHaveText(MESSAGES.en.readIdle);
  await expect(page.locator('[data-poster="flood"]')).toBeVisible();
  await expect(page.getByTestId("notice-choice")).toHaveValue("flood");

  await readButton(page).click();
  await expect(reading(page, "ready")).toBeVisible();
  await page.getByTestId("notice-choice").focus();
  await chooseNotice(page, "tsunami");
  await expect(reading(page, "idle")).toHaveText(MESSAGES.en.readIdle);
  await expect(page.getByTestId("notice-choice")).toBeFocused();
});

test("a slow reading never appears under another poster", async ({ page }) => {
  await openPoster(page, "flood");
  let releaseFirst = () => {};
  const firstHeld = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  let requests = 0;
  await page.route("**/api/notices/mock", async (route) => {
    requests += 1;
    if (requests === 1) await firstHeld;
    // The held request has been aborted by then, so continuing it may be refused.
    await route.continue().catch(() => {});
  });
  await readButton(page).click();
  await expect(reading(page, "loading")).toBeVisible();
  await chooseNotice(page, "schedule");
  await expect(reading(page, "idle")).toBeVisible();
  await readButton(page).click();
  await expect(page.locator('[data-segment="S2"]')).toContainText("10月15日");
  releaseFirst();
  await page.waitForTimeout(500);
  await expect(page.locator('[data-segment="S2"]')).toContainText("10月15日");
});

test("a failed or altered reply shows an error and no content, then can be retried", async ({
  page,
}) => {
  await openPoster(page, "flood");
  const good = {
    source: "mock",
    servedModel: null,
    fixtureId: "flood",
    locale: "ja",
    ...preparedReading("flood", "ja"),
  };
  const html = "<img src=x onerror=alert(1)>";
  const altered = [
    { ...good, servedModel: "some-model" },
    { ...good, actions: [{ code: "CHECK_OFFICIAL_INFO", segmentId: "S9", quote: "情報" }] },
    { ...good, segments: [{ segmentId: "S1", original: html, translation: html, legible: true }] },
  ];
  for (const json of altered) {
    await page.route("**/api/notices/mock", (route) => route.fulfill({ json }));
    await readButton(page).click();
    await expect(reading(page, "error")).toContainText(ja.mockError_server);
    await expect(page.locator("[data-segment], [data-action], .read-result img")).toHaveCount(0);
    await page.unroute("**/api/notices/mock");
  }
  await page.route("**/api/notices/mock", (route) => route.abort());
  await readButton(page).click();
  await expect(reading(page, "error")).toContainText(ja.mockError_network);

  await page.unroute("**/api/notices/mock");
  await readButton(page).click();
  await expect(reading(page, "ready")).toBeVisible();
});

test("reading sends only the poster ID and language, and keeps the map and result", async ({
  page,
}) => {
  await openGuideAndPicker(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await page.getByTestId("demo-1").click();
  await expect(floodCard(page)).toBeVisible();
  const status = await floodCard(page).getAttribute("data-status");

  await button(page, ja.viewRead).click();
  await expect(page.getByTestId("map")).toBeHidden();
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  const sent = page.waitForRequest("**/api/notices/mock");
  await readButton(page).click();
  expect((await sent).postDataJSON()).toEqual({ fixtureId: "flood", locale: "ja" });

  // The lookup result appears beside the notice, as its own entry.
  await openSection(page, "comparison");
  const comparison = page.getByTestId("comparison");
  await expect(comparison.getByText(ja.compareNote)).toBeVisible();
  await expect(comparison).toContainText(ja.hazard_flood);

  await button(page, ja.viewExplore).click();
  await expect(page.getByTestId("map")).toBeVisible();
  await expect(page.locator(".maplibregl-marker svg")).toHaveCount(1);
  await expect(floodCard(page)).toHaveAttribute("data-status", status!);

  await button(page, ja.viewRead).click();
  await expect(reading(page, "ready")).toBeVisible();
});

test("the notice API accepts only an allowlisted poster and language", async ({ request }) => {
  const url = "/api/notices/mock";
  const valid = await request.post(url, { data: { fixtureId: "flood", locale: "en" } });
  expect(valid.status()).toBe(200);
  expect(valid.headers()["cache-control"]).toContain("no-store");
  for (const data of [
    { fixtureId: "flood", locale: "en", image: "AAAA" },
    { fixtureId: "other", locale: "en" },
  ]) {
    expect((await request.post(url, { data })).status()).toBe(400);
  }
  const upload = await request.post(url, {
    multipart: { image: { name: "a.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") } },
  });
  expect(upload.status()).toBe(400);
  expect((await request.get(url)).status()).toBe(405);
});
