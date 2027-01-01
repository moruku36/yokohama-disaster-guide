import { HTML_LANG, LOCALES, LOCALE_NAMES, MESSAGES } from "../../src/i18n/messages.ts";
import { hazardSchema } from "../../src/domain/schema.ts";
import { LEARN_SOURCE_URLS, YOKOHAMA_PORTAL_URL } from "../../src/links.ts";
import {
  expect,
  expectMapStatus,
  floodCard,
  openFlatMap,
  openGuide,
  openGuideAndPicker,
  test,
} from "./support.ts";

test("explains each hazard in every language, marked as a schematic", async ({ page }) => {
  await openGuide(page);
  await expect(page.getByTestId("learn")).toHaveCount(0);
  await page.getByRole("button", { name: MESSAGES.ja.viewLearn, exact: true }).click();
  const learn = page.getByTestId("learn");

  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await page.getByRole("button", { name: LOCALE_NAMES[locale], exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", HTML_LANG[locale]);
    for (const hazard of hazardSchema.options) {
      const choice = learn.getByRole("button", { name: t[`learnName_${hazard}`], exact: true });
      await choice.click();
      await expect(choice).toHaveAttribute("aria-pressed", "true");
      await expect(learn.locator("[data-scene]")).toHaveCount(1);
      await expect(learn.locator(`[data-scene="${hazard}"]`)).toBeVisible();
      await expect(learn.getByText(t.learnBadge, { exact: true })).toBeVisible();
      await expect(learn.getByText(t.learnLimit)).toBeVisible();
      await expect(learn.getByRole("heading", { level: 3 })).toHaveText(
        t[`learnHeadline_${hazard}`],
      );
      await expect(learn.getByRole("listitem")).toHaveCount(3);
      await expect(learn.locator(`a[href="${LEARN_SOURCE_URLS[hazard]}"]`)).toBeVisible();
      await expect(page.locator(`.notice a[href="${YOKOHAMA_PORTAL_URL}"]`)).toBeVisible();

      // Nothing that could be read as a lookup result or a depth.
      await expect(learn.locator("[data-status], .depth, .legend")).toHaveCount(0);
      await expect(learn).not.toContainText(/\d ?m\b/);
    }
  }
});

test("learning sends no request, and the map and result are still there on return", async ({
  page,
}) => {
  await openGuideAndPicker(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await page.getByTestId("demo-1").click();
  await expect(floodCard(page)).toBeVisible();
  const status = await floodCard(page).getAttribute("data-status");
  await page.waitForLoadState("networkidle");

  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.getByRole("button", { name: MESSAGES.ja.viewLearn, exact: true }).click();
  for (const hazard of hazardSchema.options) {
    await page
      .getByTestId("learn")
      .getByRole("button", { name: MESSAGES.ja[`learnName_${hazard}`], exact: true })
      .click();
  }
  await expect(floodCard(page)).toBeHidden();
  await expect(page.getByTestId("map")).toBeHidden();

  await page.getByRole("button", { name: MESSAGES.ja.viewExplore, exact: true }).click();
  await expect(page.getByTestId("learn")).toHaveCount(0);
  await expectMapStatus(page, "ready");
  await expect(page.getByTestId("map")).toBeVisible();
  await expect(page.locator(".maplibregl-marker svg")).toHaveCount(1);
  await expect(floodCard(page)).toBeVisible();
  await expect(floodCard(page)).toHaveAttribute("data-status", status!);
  expect(requests).toEqual([]);
});
