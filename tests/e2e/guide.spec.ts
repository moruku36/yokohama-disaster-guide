import { LOCALES, LOCALE_NAMES, MESSAGES } from "../../src/i18n/messages.ts";
import { YOKOHAMA_PORTAL_URL } from "../../src/links.ts";
import { DATASET_SHORT_CREDIT } from "../../src/miniature/credits.ts";
import {
  expect,
  expectMapStatus,
  floodCard,
  manifest,
  openFlatMap,
  openGuide,
  openGuideAndPicker,
  openSection,
  setLanguage,
  test,
} from "./support.ts";

const EXPECTED_STATUS = {
  inside: "inside",
  quarantined: "data_unavailable",
  boundary: "boundary_uncertain",
  no_polygon: "coverage_unknown",
  outside_bounds: "coverage_unknown",
} as const;

test("shows the local map with its limits, edition, and sources", async ({ page }) => {
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await expect(page.locator(".ward-label").first()).toBeVisible();
  // The short credit is beside the map; the full attribution is one click away.
  const credit = page.getByTestId("map-credit");
  await expect(credit.getByRole("link")).toHaveCount(manifest.datasets.length);
  for (const dataset of manifest.datasets) {
    const link = credit.locator(`a[href="${dataset.sourceUrl}"]`);
    await expect(link).toBeVisible();
    await expect(link).toHaveText(DATASET_SHORT_CREDIT[dataset.role]);
  }
  await expect(
    page.getByTestId("safety-note").locator(`a[href="${YOKOHAMA_PORTAL_URL}"]`),
  ).toBeVisible();

  await openSection(page, "map-guide");
  await expect(page.getByRole("heading", { name: "行政界＋洪水想定図" })).toBeVisible();
  await expect(page.getByText("現在の状況や予報ではありません")).toBeVisible();
  const flood = manifest.datasets.find((dataset) => dataset.role === "flood")!;
  await expect(page.getByTestId("map-guide")).toContainText(flood.version);
  await openSection(page, "sources");
  const sources = page.getByTestId("sources");
  for (const dataset of manifest.datasets) {
    await expect(sources.getByText(dataset.attribution)).toBeVisible();
    await expect(sources.locator(`a[href="${dataset.sourceUrl}"]`)).toBeVisible();
    await expect(sources.locator(`a[href="${dataset.licenseUrl}"]`).first()).toBeVisible();
  }
});

test("the main limits are visible without opening anything, in every language", async ({ page }) => {
  test.slow();
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    await expect(page.getByRole("heading", { name: t.mapHeading })).toHaveCount(1);
    const note = page.getByTestId("safety-note");
    await expect(note).toBeVisible();
    await expect(note).toContainText(t.safetyNote);
    await expect(note.getByRole("link", { name: t.officialPortal })).toBeVisible();
    for (const key of ["floodShown", "unofficial", "creditLabel"] as const) {
      await expect(page.getByText(t[key], { exact: true })).toBeVisible();
    }
    await expect(page.locator(".legend")).toBeVisible();
    await expect(page.locator(".legend")).toContainText(t.keyUnknown);
    await expect(page.locator(".legend")).toContainText(t.keyOutside);
    // The drawn town is only a logo: in the header, and never announced as a map.
    await expect(page.locator(".model-town")).toHaveCount(1);
    await expect(page.locator('.masthead .model-town[aria-hidden="true"]')).toHaveCount(1);
  }
});

test("the full notes open from every view, in every language", async ({ page }) => {
  test.slow();
  await openGuide(page);
  await openSection(page, "sources");
  const sources = page.getByTestId("sources");
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    for (const view of [t.viewLearn, t.viewRead, t.viewExplore]) {
      await page.getByRole("button", { name: view, exact: true }).click();
      for (const key of ["notice", "processedNote", "translationNote", "marginNote"] as const) {
        await expect(sources.getByText(t[key])).toBeVisible();
      }
    }
  }
});

test("before a lookup, no empty result takes up space", async ({ page }) => {
  await openGuide(page);
  await expect(page.locator('[data-lookup="idle"]')).toHaveClass("visually-hidden");
  await expect(floodCard(page)).toHaveCount(0);
  await expect(page.getByTestId("point-picker")).not.toHaveAttribute("open");
});

test("warns about invalid source areas in every language and in the sources", async ({ page }) => {
  await openGuide(page);
  await openSection(page, "map-guide");
  await openSection(page, "sources");
  const { featureCount, invalidFeatureCount, excludedFromRender } = manifest.topologyAudit;
  const disclaimers = {
    ja: "浸水しないという意味ではありません",
    "ja-easy": "という 意味（いみ）では ありません",
    en: "does not mean a place will stay dry",
    "zh-Hans": "并不表示不会被淹",
    ko: "침수되지 않는다는 뜻은 아닙니다",
    vi: "không có nghĩa là nơi đó sẽ không bị ngập",
    "zh-Hant": "並不表示不會淹水",
    ne: "यसको अर्थ त्यहाँ डुबान हुँदैन भन्ने होइन",
    fil: "nangangahulugang hindi babahain ang lugar",
    id: "tidak berarti tempat itu tidak akan tergenang",
    my: "ရေမလွှမ်းနိုင်ဟု မဆိုလိုပါ",
    es: "no significa que el lugar no se vaya a inundar",
  };
  for (const locale of LOCALES) {
    const disclaimer = disclaimers[locale];
    await setLanguage(page, locale);
    for (const testId of ["topology-warning", "topology-note"]) {
      const warning = page.getByTestId(testId);
      await expect(warning).toBeVisible();
      for (const count of [featureCount, invalidFeatureCount, excludedFromRender]) {
        await expect(warning).toContainText(String(count));
      }
      await expect(warning).toContainText(disclaimer);
    }
  }
});

test("one labelled list offers every language and keeps the result", async ({ page }) => {
  await openGuideAndPicker(page);
  const selector = page.getByRole("combobox", { name: MESSAGES.ja.languageLabel });
  await expect(selector.locator("option")).toHaveText(LOCALES.map((l) => LOCALE_NAMES[l]));
  await page.getByTestId("demo-1").click();
  const status = await floodCard(page).first().getAttribute("data-status");

  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    await setLanguage(page, locale);
    await expect(page).toHaveTitle(t.appTitle);
    await expect(page.getByRole("combobox", { name: t.languageLabel })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(t.appTitle);
    await expect(floodCard(page).first()).toHaveAttribute("data-status", status!);
    await expect(floodCard(page).first()).toContainText(t.hazard_flood);
  }
});

test("ward names on the flat map follow the language", async ({ page }) => {
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  const label = (text: string) => page.locator(".ward-label").getByText(text, { exact: true });
  await expect(label("西区").first()).toBeAttached();
  for (const locale of LOCALES) {
    if (locale === "ja" || locale === "ja-easy") continue;
    await setLanguage(page, locale);
    await expect(label(locale === "en" ? "Nishi Ward" : "Nishi-ku").first()).toBeAttached();
  }
});

for (const point of manifest.demoPoints) {
  test(`${point.id} (${point.kind}) gives ${EXPECTED_STATUS[point.kind]}`, async ({ page }) => {
    await openGuideAndPicker(page);
    await page.getByTestId(point.id).click();
    const card = floodCard(page);
    await expect(card).toHaveCount(1);
    await expect(card).toHaveAttribute("data-status", EXPECTED_STATUS[point.kind]);
    await expect(card.locator(".depth")).toHaveCount(point.kind === "inside" ? 1 : 0);
    if (point.kind !== "inside") await expect(card).not.toContainText(/\dm(以上|未満)/);
    // The short reason is on the card itself; the full one opens below it.
    const quarantined = point.kind === "quarantined";
    if (quarantined) await expect(card.getByText(MESSAGES.ja.brief_quarantined)).toBeVisible();
    await openSection(page, "flood-more");
    if (quarantined) await expect(card.getByText("形に不備がある元データ")).toBeVisible();
    await openSection(page, "result-more");
    await expect(page.locator(".result-point")).toContainText(String(point.lon));
    await expect(page.locator(".result-point")).toBeVisible();
    await expect(page.locator(".not-included li")).toHaveCount(5);
    await expect(page.locator(".not-included")).toBeVisible();
    for (const hazard of ["tsunami", "landslide"]) {
      const row = page.locator(`li[data-hazard="${hazard}"]`);
      await expect(row).toHaveAttribute("data-status", "not_loaded");
      await expect(row).toBeVisible();
    }
  });
}

test("the lookup works with the keyboard alone", async ({ page }) => {
  await openGuide(page);
  await page.getByTestId("point-picker").locator("summary").focus();
  await page.keyboard.press("Enter");
  await page.getByTestId("demo-1").focus();
  await page.keyboard.press("Enter");
  await expect(floodCard(page).first()).toBeVisible();

  await page.getByLabel("経度").fill("abc");
  await page.keyboard.press("Enter");
  await expect(page.locator(".form-error")).toBeVisible();

  // Always present, and its status differs from demo-1, so the form must have replaced the result.
  const { lon, lat } = manifest.demoPoints.find((point) => point.kind === "outside_bounds")!;
  await page.getByLabel("経度").fill(String(lon));
  await page.getByLabel("緯度").fill(String(lat));
  await page.keyboard.press("Enter");
  await expect(floodCard(page)).toHaveAttribute("data-status", "coverage_unknown");
});

test("a map click sends the point in a POST body and marks it", async ({ page }) => {
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  const sent = page.waitForRequest("**/api/hazards");
  await page.getByTestId("map").click({ position: { x: 200, y: 200 } });
  const request = await sent;
  expect(request.method()).toBe("POST");
  expect(new URL(request.url()).search).toBe("");
  const body = request.postDataJSON() as { lon: number; lat: number; uncertaintyM: number };
  const [west, south, east, north] = manifest.workBounds;
  expect(body.lon).toBeGreaterThan(west);
  expect(body.lon).toBeLessThan(east);
  expect(body.lat).toBeGreaterThan(south);
  expect(body.lat).toBeLessThan(north);
  expect(body.uncertaintyM).toBeGreaterThan(0);
  await expect(floodCard(page).first()).toBeVisible();
  await expect(page.locator(".maplibregl-marker svg")).toHaveCount(1);
});

test("a slow earlier reply never replaces a newer one", async ({ page }) => {
  await openGuideAndPicker(page);
  let releaseFirst = () => {};
  const firstHeld = new Promise<void>((resolve) => {
    releaseFirst = resolve;
  });
  let requests = 0;
  await page.route("**/api/hazards", async (route) => {
    requests += 1;
    if (requests === 1) await firstHeld;
    // The held request has been aborted by then, so continuing it may be refused.
    await route.continue().catch(() => {});
  });

  const outside = manifest.demoPoints.find((point) => point.kind === "outside_bounds")!;
  const quarantined = manifest.demoPoints.find((point) => point.kind === "quarantined")!;
  await page.getByTestId(quarantined.id).click();
  await expect(page.locator('[data-lookup="loading"]')).toBeVisible();
  await page.getByTestId(outside.id).click();
  await expect(floodCard(page)).toHaveAttribute("data-status", "coverage_unknown");
  releaseFirst();
  await page.waitForTimeout(500);
  await expect(floodCard(page)).toHaveAttribute("data-status", "coverage_unknown");
});

test("a failed request shows an error and can be retried", async ({ page }) => {
  await openGuideAndPicker(page);
  await page.route("**/api/hazards", (route) => route.abort());
  await page.getByTestId("demo-1").click();
  await expect(page.locator('[data-lookup="error"]')).toBeVisible();
  await expect(floodCard(page)).toHaveCount(0);

  await page.unroute("**/api/hazards");
  await page.getByRole("button", { name: "もう一度調べる" }).click();
  await expect(floodCard(page).first()).toBeVisible();
});

test("without WebGL the demo coordinates still work", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await openGuideAndPicker(page);
  await openFlatMap(page);
  await expectMapStatus(page, "no-webgl");
  await page.getByTestId("demo-1").click();
  await expect(floodCard(page).first()).toBeVisible();
});

test("a map file from another release is not drawn", async ({ page }) => {
  await page.route("**/data/flood-render.geojson", (route) =>
    route.fulfill({
      json: { type: "FeatureCollection", dataRelease: "another", features: [{}] },
    }),
  );
  await openGuide(page);
  await openFlatMap(page);
  await expectMapStatus(page, "data-failed");
});

test("the API accepts only valid POST requests and is never cached", async ({ request }) => {
  const valid = await request.post("/api/hazards", { data: { lon: 0, lat: 0, uncertaintyM: 0 } });
  expect(valid.status()).toBe(200);
  expect(valid.headers()["cache-control"]).toContain("no-store");
  expect((await valid.json()).facts[0].status).toBe("coverage_unknown");

  const invalid = await request.post("/api/hazards", { data: { lon: 999, lat: 0 } });
  expect(invalid.status()).toBe(400);
  expect((await invalid.json()).error.code).toBe("INVALID_INPUT");

  expect((await request.get("/api/hazards?lon=139.6&lat=35.4")).status()).toBe(405);
});
