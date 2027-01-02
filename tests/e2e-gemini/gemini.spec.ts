import type { Page, Route } from "@playwright/test";
import { TEST_ENV } from "../../playwright.gemini.config.ts";
import { ACCESS_CODE_HEADER } from "../../src/domain/gemini-notice.ts";
import { LOCALES, MESSAGES } from "../../src/i18n/messages.ts";
import { GEMINI_ANSWERS } from "../../src/notices/gemini-fixtures.ts";
import { readGeminiConfig } from "../../src/server/gemini-config.ts";
import { handleNoticeGeminiRequest } from "../../src/server/handle-notice-gemini.ts";
import { loadSyntheticImage } from "../../src/server/synthetic-image.ts";
import {
  SETTINGS_REPLY,
  budgetCheckWith,
  evidenceFor,
  signEvidence,
} from "../support/budget-evidence.ts";
import {
  expect,
  expectNoSidewaysScroll,
  modeLink,
  openGuide,
  setLanguage,
  test,
} from "../e2e/support.ts";

// The right access code is sent only while the app's own API is replaced by `page.route`, so the
// server never gets as far as calling the gateway.

const API = "**/api/notices/gemini";
const ja = MESSAGES.ja;
const panel = (page: Page) => page.getByTestId("gemini-trial");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

const proved = {
  source: "gemini-gateway",
  requestedModel: "google/gemini-4-hydrogen",
  servedModel: "google/gemini-4-hydrogen",
  servedProvider: "vertex",
  fallbackCount: 0,
  fixtureId: "storm-surge-alert",
  locale: "ja",
  reading: GEMINI_ANSWERS["storm-surge-alert"],
};

async function openPanel(page: Page): Promise<void> {
  await openGuide(page);
  await button(page, ja.viewRead).click();
  // A mode of its own: neither the mock nor the drill stands beside it.
  await expect(panel(page)).toBeHidden();
  await modeLink(page, "gemini").click();
  await expect(panel(page)).toBeVisible();
  await expect(page.locator("#gemini-title")).toBeFocused();
  await expect(page.getByTestId("read")).toBeHidden();
  await expect(page.getByTestId("drill")).toBeHidden();
}

async function send(page: Page, code: string): Promise<void> {
  await panel(page).locator('input[type="password"]').fill(code);
  await button(page, ja.geminiButton).click();
}

test("the panel starts unconfirmed in every language and sends nothing by itself", async ({
  page,
}) => {
  test.slow();
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/notices/")) sent.push(request.url());
  });
  await openPanel(page);
  for (const width of [1280, 360, 320]) {
    await page.setViewportSize({ width, height: 740 });
    for (const locale of LOCALES) {
      const t = MESSAGES[locale];
      await setLanguage(page, locale);
      await expect(panel(page)).toHaveAttribute("data-gemini", "idle");
      await expect(page.getByTestId("gemini-state")).toHaveText(t.geminiUnconfirmed);
      await expect(button(page, t.geminiButton)).toBeVisible();
      await expect(panel(page).getByText(t.geminiCost)).toBeVisible();
      for (const name of [t["geminiName_evacuation-order"], t["geminiName_storm-surge-alert"]]) {
        await button(page, name).click();
        const isDrawn = (image: HTMLImageElement) => image.complete && image.naturalWidth === 960;
        await expect.poll(() => panel(page).locator("img").evaluate(isDrawn)).toBe(true);
      }
      await expectNoSidewaysScroll(page, `${locale} ${width}`);
      // The mock stays as it was, one press away. Going there and back sends nothing either.
      await modeLink(page, "notice").click();
      await expect(panel(page)).toBeHidden();
      await expect(page.getByTestId("read").getByText(t.mockBadge)).toHaveCount(1);
      await expect(page.getByTestId("read").getByText(t.mockBadge)).toBeVisible();
      await expectNoSidewaysScroll(page, `${locale} ${width} notice`);
      await modeLink(page, "gemini").click();
    }
  }
  expect(sent).toEqual([]);
});

test("a wrong access code is refused by the real route, and the code is not kept", async ({
  page,
}) => {
  await openPanel(page);
  const answered = page.waitForResponse(API);
  await send(page, "wrong-access-code-0");
  const response = await answered;
  expect(response.status()).toBe(403);
  // The UI intentionally ignores the body of a request refused before sending. In some
  // Chromium builds the Playwright response body then never completes. Verify the exact
  // error using a separate same-origin browser fetch that consumes the body, also with a
  // wrong code (it is refused before the gateway, so neither request can incur a charge).
  await expect(panel(page)).toHaveAttribute("data-gemini", "error");
  const denied = await page.evaluate(async ({ header }) => {
    const reply = await fetch("/api/notices/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json", [header]: "wrong-access-code-0" },
      body: JSON.stringify({ fixtureId: "storm-surge-alert", locale: "ja" }),
    });
    return { status: reply.status, body: await reply.json() };
  }, { header: ACCESS_CODE_HEADER });
  expect(denied.status).toBe(403);
  expect(denied.body.error.code).toBe("WRONG_ACCESS_CODE");
  await expect(panel(page)).toContainText(ja.geminiError_invalid_input);
  await expect(page.getByTestId("gemini-state")).toHaveText(ja.geminiUnconfirmed);
  await expect(panel(page).locator('input[type="password"]')).toHaveValue("");
  const stored = await page.evaluate(() => localStorage.length + sessionStorage.length);
  expect(stored).toBe(0);
});

test("one press sends one request, and a proved reading is shown beside the answer", async ({
  page,
}) => {
  test.slow();
  await openPanel(page);
  let requests = 0;
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(API, async (route) => {
    requests += 1;
    const request = route.request();
    expect(request.postDataJSON()).toEqual({ fixtureId: "storm-surge-alert", locale: "ja" });
    expect(request.headers()[ACCESS_CODE_HEADER]).toBe(TEST_ENV.YDG_GEMINI_ACCESS_CODE);
    await held;
    await route.fulfill({ json: proved });
  });
  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "loading");
  await expect(page.getByTestId("gemini-state")).toHaveText(ja.geminiUnconfirmed);
  await expect(button(page, ja.geminiButton)).toBeDisabled();
  await expect(button(page, ja["geminiName_evacuation-order"])).toBeDisabled();
  // Looking at another mode meanwhile neither cancels the paid request nor sends a second one.
  await modeLink(page, "drill").click();
  await expect(panel(page)).toBeHidden();
  release();
  await modeLink(page, "gemini").click();

  await expect(panel(page)).toHaveAttribute("data-gemini", "ready");
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    await expect(page.getByTestId("gemini-state")).toHaveText(t.geminiConfirmed);
    await expect(panel(page).locator('[data-field="headline"] td')).toHaveText([
      "レベル４高潮危険警報",
      "レベル４高潮危険警報",
    ]);
    await expect(panel(page).locator('[data-field="time"] td').last()).toHaveText(t.geminiCropped);
    await expect(page.getByTestId("gemini-origin")).toContainText("provider: vertex / fallback: 0");
    const meaning = page.getByTestId("gemini-meaning");
    await expect(meaning).toContainText(t["geminiMeaning_storm-surge-alert"]);
    await expect(meaning).toContainText(t.geminiFixedNote);
    await page.setViewportSize({ width: 320, height: 740 });
    await expectNoSidewaysScroll(page, locale);
  }
  expect(requests).toBe(1);

  // The other image has not been read, and choosing it sends nothing.
  await setLanguage(page, "ja");
  await button(page, ja["geminiName_evacuation-order"]).click();
  await expect(panel(page)).toHaveAttribute("data-gemini", "idle");
  expect(requests).toBe(1);
});

test("only a proved storm surge reading offers its map, and a later failure removes both", async ({
  page,
}) => {
  await openPanel(page);
  let requests = 0;
  let answer: Parameters<Route["fulfill"]>[0] = { json: proved };
  await page.route(API, (route) => {
    requests += 1;
    return route.fulfill(answer);
  });
  const mapButton = page.getByTestId("gemini-map");
  await expect(mapButton).toHaveCount(0);
  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "ready");

  // A confirmed reading alone changes no map. The press does, and it sends nothing.
  await button(page, ja.viewExplore).click();
  await expect(page.locator('[data-hazard-option="flood"]')).toHaveAttribute("aria-pressed", "true");
  await button(page, ja.viewRead).click();
  await mapButton.click();
  const surge = page.locator('[data-hazard-option="storm-surge"]');
  await expect(surge).toBeVisible();
  await expect(surge).toHaveAttribute("aria-pressed", "true");
  await button(page, ja.viewRead).click();
  await expect(panel(page)).toHaveAttribute("data-gemini", "ready");
  expect(requests).toBe(1);

  answer = { status: 502, json: { error: { code: "AI_NOT_CONFIRMED", reason: "http_500" } } };
  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "error");
  await expect(panel(page).locator("table")).toHaveCount(0);
  await expect(mapButton).toHaveCount(0);

  // An evacuation order without a printed cause leads to no map, even when its reading is proved.
  const fixtureId = "evacuation-order";
  answer = { json: { ...proved, fixtureId, reading: GEMINI_ANSWERS[fixtureId] } };
  await button(page, ja[`geminiName_${fixtureId}`]).click();
  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "ready");
  await expect(mapButton).toHaveCount(0);
  expect(requests).toBe(3);
});

test("without proof of enough budget nothing goes to Gemini, and the page says so", async ({
  page,
}) => {
  test.slow();
  await openPanel(page);
  const signed = (reply: unknown) => async () =>
    signEvidence(evidenceFor(TEST_ENV.AI_GATEWAY_API_KEY, reply));
  let readEvidence: () => Promise<string> = () => Promise.reject(new Error("no evidence"));
  let inferences = 0;
  // The real handler runs here, inside the test, with synthetic evidence and a stand-in gateway.
  await page.route(API, async (route) => {
    const sent = route.request();
    const { origin, host } = new URL(sent.url());
    const request = new Request(sent.url(), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin,
        host,
        [ACCESS_CODE_HEADER]: sent.headers()[ACCESS_CODE_HEADER] ?? "",
      },
      body: sent.postData(),
    });
    const response = await handleNoticeGeminiRequest(request, {
      config: readGeminiConfig(TEST_ENV),
      loadImage: (fixtureId) => loadSyntheticImage(process.cwd(), fixtureId),
      checkBudget: budgetCheckWith(readEvidence),
      fetchImpl: async () => {
        inferences += 1;
        const content = JSON.stringify(proved.reading);
        return Response.json(
          { choices: [{ finish_reason: "stop", message: { content } }] },
          {
            headers: {
              "x-aigateway-requested-model": proved.requestedModel,
              "x-aigateway-served-model": proved.servedModel,
              "x-aigateway-served-provider": proved.servedProvider,
              "x-aigateway-fallback-count": "0",
            },
          },
        );
      },
    });
    await route.fulfill({
      status: response.status,
      contentType: "application/json",
      body: await response.text(),
    });
  });

  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "error");
  await page.setViewportSize({ width: 320, height: 740 });
  for (const locale of LOCALES) {
    await setLanguage(page, locale);
    await expect(panel(page)).toContainText(MESSAGES[locale].geminiError_budget);
    await expect(page.getByTestId("gemini-state")).toHaveText(MESSAGES[locale].geminiUnconfirmed);
    await expectNoSidewaysScroll(page, locale);
  }
  await setLanguage(page, "ja");
  expect(inferences).toBe(0);

  readEvidence = signed(SETTINGS_REPLY);
  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "ready");
  expect(inferences).toBe(1);

  // An unknown spend is not a spend of zero, and it also removes the earlier reading.
  readEvidence = signed({ ...SETTINGS_REPLY, spendMicroJpy: null });
  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "error");
  await expect(panel(page)).toContainText(ja.geminiError_budget);
  await expect(panel(page).locator("table")).toHaveCount(0);
  expect(inferences).toBe(1);

  readEvidence = signed({ ...SETTINGS_REPLY, spendMicroJpy: 1_164_100 });
  await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
  await expect(panel(page)).toHaveAttribute("data-gemini", "ready");
  expect(inferences).toBe(2);
});

test("an unproved reply or a failure shows no reading and no mock in its place", async ({
  page,
}) => {
  await openPanel(page);
  for (const answer of [
    { json: { ...proved, servedModel: "other" } },
    { json: { ...proved, source: "mock" } },
    { json: { ...proved, reading: { ...proved.reading, level: 3 } } },
    { status: 502, json: { error: { code: "AI_NOT_CONFIRMED", reason: "http_500" } } },
  ]) {
    await page.route(API, (route) => route.fulfill(answer));
    await send(page, TEST_ENV.YDG_GEMINI_ACCESS_CODE);
    await expect(panel(page)).toHaveAttribute("data-gemini", "error");
    await expect(panel(page)).toContainText(ja.geminiError_server);
    await expect(page.getByTestId("gemini-state")).toHaveText(ja.geminiUnconfirmed);
    await expect(panel(page).locator("table")).toHaveCount(0);
    await expect(page.getByTestId("gemini-origin")).toHaveCount(0);
    await page.unroute(API);
  }
});
