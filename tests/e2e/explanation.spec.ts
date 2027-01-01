import type { Page } from "@playwright/test";
import { CODE_FOR_STATUS } from "../../src/domain/explanation.ts";
import type { RiskStatus } from "../../src/domain/schema.ts";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import { YOKOHAMA_PORTAL_URL } from "../../src/links.ts";
import {
  expect,
  floodCard,
  manifest,
  openGuideAndPicker,
  setLanguage,
  test,
} from "./support.ts";

const ja = MESSAGES.ja;
const explanation = (page: Page) => page.locator("[data-explanation]");

test("explains each demo result with fixed sentences, marked as a mock", async ({ page }) => {
  await openGuideAndPicker(page);
  await expect(explanation(page)).toHaveCount(0);
  for (const point of manifest.demoPoints) {
    await page.getByTestId(point.id).click();
    await expect(page.locator(".result-point")).toContainText(String(point.lon));
    await expect(floodCard(page)).toBeVisible();
    const status = (await floodCard(page).getAttribute("data-status")) as RiskStatus;
    const code = CODE_FOR_STATUS[status];

    const panel = explanation(page);
    await expect(panel).toHaveAttribute("data-explanation", "idle");
    await expect(panel.getByText(ja.mockBadge)).toBeVisible();
    await panel.getByRole("button", { name: ja.explainButton }).click();
    await expect(panel).toHaveAttribute("data-explanation", "ready");
    await expect(panel.locator("[data-code]")).toHaveCount(2);
    await expect(panel.locator(`[data-code="${code}"]`)).toContainText(ja[`explain_${code}`]);
    await expect(panel.locator('[data-code="HAZARD_NOT_LOADED"]')).toContainText(
      ja.explain_HAZARD_NOT_LOADED,
    );
    await expect(panel.getByText(ja.explainNote)).toBeVisible();
    await expect(panel.getByTestId("reply-origin")).toHaveText("source: mock / servedModel: null");
    await panel.getByText(ja.originDetails, { exact: true }).click();
    await expect(panel.getByTestId("reply-origin")).toBeVisible();
    await expect(panel.locator(`a[href="${YOKOHAMA_PORTAL_URL}"]`)).toBeVisible();
  }
});

test("a sentence leads to the result it is based on", async ({ page }) => {
  await openGuideAndPicker(page);
  await page.getByTestId("demo-1").click();
  await explanation(page).getByRole("button", { name: ja.explainButton }).click();
  await explanation(page).getByRole("button", { name: /^F1 / }).click();
  await expect(floodCard(page)).toBeFocused();
});

test("a new language or point discards the old explanation", async ({ page }) => {
  await openGuideAndPicker(page);
  const [first, second] = manifest.demoPoints;
  await page.getByTestId(first!.id).click();
  for (const locale of LOCALES) {
    await setLanguage(page, locale);
    await expect(explanation(page)).toHaveAttribute("data-explanation", "idle");
    await explanation(page)
      .getByRole("button", { name: MESSAGES[locale].explainButton })
      .click();
    await expect(explanation(page)).toContainText(MESSAGES[locale].explain_HAZARD_NOT_LOADED);
  }
  await page.getByTestId(second!.id).click();
  await expect(explanation(page)).toHaveAttribute("data-explanation", "idle");
});

test("a slow explanation never appears under another point", async ({ page }) => {
  await openGuideAndPicker(page);
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/explanations/mock", async (route) => {
    await held;
    // The request has been aborted by then, so continuing it may be refused.
    await route.continue().catch(() => {});
  });
  const [first, second] = manifest.demoPoints;
  await page.getByTestId(first!.id).click();
  await explanation(page).getByRole("button", { name: ja.explainButton }).click();
  await expect(explanation(page)).toHaveAttribute("data-explanation", "loading");
  await page.getByTestId(second!.id).click();
  await expect(explanation(page)).toHaveAttribute("data-explanation", "idle");
  release();
  await page.waitForTimeout(500);
  await expect(explanation(page)).toHaveAttribute("data-explanation", "idle");
});

test("an explanation that does not match the result is not shown", async ({ page }) => {
  await openGuideAndPicker(page);
  await page.route("**/api/explanations/mock", (route) =>
    route.fulfill({
      json: {
        source: "mock",
        servedModel: null,
        locale: "ja",
        dataRelease: manifest.dataRelease,
        sentences: [{ code: "AREA_INSIDE", facts: [{ factId: "F1", categoryCode: "1" }] }],
      },
    }),
  );
  await page.getByTestId("demo-1").click();
  await explanation(page).getByRole("button", { name: ja.explainButton }).click();
  await expect(explanation(page)).toHaveAttribute("data-explanation", "error");
  await expect(explanation(page)).toContainText(ja.mockError_server);
  await expect(page.locator("[data-code]")).toHaveCount(0);
  await expect(floodCard(page)).toBeVisible();
});

test("the explanation API rejects facts from the browser", async ({ request }) => {
  const url = "/api/explanations/mock";
  const query = { lon: 0, lat: 0, uncertaintyM: 0, locale: "en" };
  const valid = await request.post(url, { data: query });
  expect(valid.status()).toBe(200);
  expect(await valid.json()).toMatchObject({ source: "mock", servedModel: null });
  expect((await request.post(url, { data: { ...query, facts: [] } })).status()).toBe(400);
  expect((await request.get(url)).status()).toBe(405);
});
