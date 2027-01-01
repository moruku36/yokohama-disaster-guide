import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";
import { hazardText } from "../../src/components/hazard-text.ts";
import { EXTRA_HAZARDS, MAP_HAZARDS } from "../../src/domain/map-hazard.ts";
import type { ExtraHazard, MapHazard } from "../../src/domain/map-hazard.ts";
import { LOCALES, MESSAGES, depthText } from "../../src/i18n/messages.ts";
import type { Locale } from "../../src/i18n/messages.ts";
import { HAZARD_PORTAL_URL, OFFICIAL_MAP_URLS } from "../../src/links.ts";
import { EXTRA_SHORT_CREDIT, MINIATURE_CREDITS } from "../../src/miniature/credits.ts";
import { TILES } from "../../src/miniature/scene.ts";
import {
  expect,
  expectMapStatus,
  expectMiniatureStatus,
  floodCard,
  openFlatMap,
  openGuide,
  openGuideAndPicker,
  openSection,
  setLanguage,
  test,
} from "./support.ts";

type Source = {
  hazard: ExtraHazard;
  title: string;
  version: string;
  dataAsOf: string | null;
  retrievedAt: string;
  sourceUrl: string;
  sourceSha256: string;
  sourceCrs: string;
  crsNote: string | null;
  licenseName: string;
  termsUrl: string;
  attribution: string;
  processingNote: string;
  caveats: string[];
  legend: { rank: number; minM: number; maxM: number | null }[];
};

const DATA_DIR = path.resolve(import.meta.dirname, "../../public/data/extra-hazards");
const dataFile = (hazard: ExtraHazard) => readFileSync(path.join(DATA_DIR, `${hazard}.geojson`));
const extraManifest = JSON.parse(readFileSync(path.join(DATA_DIR, "manifest.json"), "utf8")) as {
  dataRelease: string;
  datasets: Source[];
};

/** The classes that occur in each file, counted in an independent audit. */
const CODES: Record<ExtraHazard, number[]> = {
  "storm-surge": [1, 2, 3, 4, 5, 6],
  tsunami: [1, 2, 3, 4, 5, 6, 7],
  landslide: [1, 2],
};

const ja = MESSAGES.ja;
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const picture = (page: Page) => page.getByTestId("miniature");
const layer = (page: Page) => page.getByTestId("miniature-extra");
const tag = (page: Page) => page.locator(".miniature-tag");
const choose = (page: Page, hazard: MapHazard) =>
  page.locator(`[data-hazard-option="${hazard}"]`).click();

function legendTexts(hazard: ExtraHazard, locale: Locale): string[] {
  const t = MESSAGES[locale];
  if (hazard === "landslide") return [t.zoneWarning, t.zoneSpecial];
  const { legend } = extraManifest.datasets.find((dataset) => dataset.hazard === hazard)!;
  return legend
    .filter(({ rank }) => CODES[hazard].includes(rank))
    .map((entry) => depthText(locale, entry));
}

/** Exactly this hazard is drawn and named, and nothing of any other. */
async function expectOnly(page: Page, hazard: MapHazard): Promise<void> {
  await expectMiniatureStatus(page, "ready");
  await expect(page.locator("[data-miniature-status]")).toHaveAttribute(
    "data-miniature-hazard",
    hazard,
  );
  for (const option of MAP_HAZARDS) {
    await expect(page.locator(`[data-hazard-option="${option}"]`)).toHaveAttribute(
      "aria-pressed",
      String(option === hazard),
    );
  }
  await expect(page.getByTestId("miniature-flood")).toHaveCount(hazard === "flood" ? 1 : 0);
  await expect(layer(page)).toHaveCount(hazard === "flood" ? 0 : 1);
  if (hazard !== "flood") await expect(layer(page)).toHaveAttribute("data-hazard", hazard);
  await expect(tag(page)).toHaveText(hazardText(hazard, ja).shown);
}

for (const hazard of EXTRA_HAZARDS) {
  test(`${hazard}: its classes are drawn on the same picture, in the colours of its legend`, async ({
    page,
  }) => {
    await openGuide(page);
    await expectOnly(page, "flood");
    const viewBox = await picture(page).getAttribute("viewBox");
    await choose(page, hazard);
    await expectOnly(page, hazard);

    await expect(picture(page)).toHaveAttribute("viewBox", viewBox!);
    await expect(picture(page).locator("image")).toHaveCount(TILES.length);
    await expect(
      picture(page).locator("g[transform], path[transform], image[transform]"),
    ).toHaveCount(0);

    // One path per class, however many areas it has, and all of its rings filled by one rule.
    const drawn = await layer(page)
      .locator("path")
      .evaluateAll((paths) =>
        paths.map((shape) => ({
          code: Number(shape.getAttribute("data-code")),
          areas: Number(shape.getAttribute("data-areas")),
          rule: shape.getAttribute("fill-rule"),
          color: getComputedStyle(shape).fill,
        })),
      );
    expect(drawn.map(({ code }) => code)).toEqual(CODES[hazard]);
    for (const { areas, rule } of drawn) {
      expect(areas).toBeGreaterThan(0);
      expect(rule).toBe("nonzero");
    }
    const swatches = await page
      .getByTestId("extra-legend")
      .locator("li[data-code] .key-swatch")
      .evaluateAll((items) => items.map((item) => getComputedStyle(item).backgroundColor));
    expect(swatches).toEqual(drawn.map(({ color }) => color));

    // Only the tsunami source has invalid shapes. Their grey boxes lie above its colours.
    const grey = page.getByTestId("miniature-quarantine");
    await expect(grey).toHaveCount(hazard === "tsunami" ? 1 : 0);
    if (hazard === "tsunami") {
      const isAbove = await grey.evaluate((boxes) => {
        const colours = document.querySelector('[data-testid="miniature-extra"]')!;
        const order = colours.compareDocumentPosition(boxes);
        return (order & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      });
      expect(isAbove).toBe(true);
    }
  });

  test(`${hazard}: its name, limits, legend, and links are visible in every language`, async ({
    page,
  }) => {
    test.slow();
    await openGuide(page);
    await choose(page, hazard);
    await expectOnly(page, hazard);
    const source = extraManifest.datasets.find((dataset) => dataset.hazard === hazard)!;
    await openSection(page, "map-guide");

    for (const locale of LOCALES) {
      const t = MESSAGES[locale];
      const text = hazardText(hazard, t);
      await setLanguage(page, locale);
      await expect(button(page, text.name)).toHaveAttribute("aria-pressed", "true");
      await expect(button(page, text.layerOn)).toHaveAttribute("aria-pressed", "true");
      await expect(tag(page)).toHaveText(text.shown);
      await expect(picture(page)).toHaveAttribute("aria-label", text.label);
      await expect(page.locator("#map-title")).toHaveText(text.heading);

      const note = page.getByTestId("safety-note");
      await expect(note).toBeVisible();
      await expect(note).toContainText(text.safetyNote);
      await expect(note).not.toContainText(t.safetyNote);

      const legend = page.getByTestId("extra-legend");
      await expect(page.locator(".legend")).toHaveCount(1);
      await expect(legend.getByRole("heading")).toHaveText(
        hazard === "landslide" ? t.legendZones : t.legendTitle,
      );
      await expect(legend.locator("li[data-code]")).toHaveText(legendTexts(hazard, locale));
      await expect(legend.getByText(t.keyUnknown)).toHaveCount(hazard === "tsunami" ? 1 : 0);

      const official = page.getByTestId("official-map");
      await expect(official).toBeVisible();
      await expect(official).toHaveText(t.openOfficialMap);
      await expect(official).toHaveAttribute("href", OFFICIAL_MAP_URLS[hazard]);
      await expect(page.getByText(t.displayOnly)).toBeVisible();

      const limits = page.getByTestId("extra-limits");
      await expect(limits).toBeVisible();
      await expect(limits).not.toContainText("{");
      if (hazard === "tsunami") await expect(limits).toContainText("170");

      const credits = page.getByTestId("map-credit").getByRole("link");
      await expect(credits).toHaveText([
        ...MINIATURE_CREDITS.map(({ short }) => short),
        EXTRA_SHORT_CREDIT[hazard],
      ]);
      await expect(credits.last()).toHaveAttribute("href", source.sourceUrl);
    }
  });
}

test("the sources list everything the manifest says about each hazard", async ({ page }) => {
  await openGuide(page);
  await openSection(page, "sources");
  expect(extraManifest.datasets.map(({ hazard }) => hazard)).toEqual([...EXTRA_HAZARDS]);
  for (const source of extraManifest.datasets) {
    const section = page.getByTestId(`source-${source.hazard}`);
    await expect(section).toBeVisible();
    const facts = [
      source.title,
      source.version,
      source.dataAsOf,
      source.retrievedAt,
      source.sourceCrs,
      source.crsNote,
      source.licenseName,
      source.attribution,
      source.processingNote,
      ...source.caveats,
      source.sourceSha256,
      extraManifest.dataRelease,
    ];
    for (const fact of facts) {
      if (fact !== null) await expect(section).toContainText(fact);
    }
    for (const url of [source.sourceUrl, source.termsUrl]) {
      await expect(section.locator(`a[href="${url}"]`).first()).toBeVisible();
    }
  }
});

test("the switch hides one hazard without calling it safe, and a new choice is shown", async ({
  page,
}) => {
  await openGuide(page);
  await choose(page, "tsunami");
  await expectOnly(page, "tsunami");
  await button(page, ja.layerOff).click();
  await expect(layer(page)).toBeHidden();
  await expect(tag(page)).toHaveText(ja.hidden_tsunami);
  await expect(page.getByTestId("miniature-quarantine")).toBeVisible();
  await expect(page.getByTestId("safety-note")).toContainText(ja.safetyNote_tsunami);

  await choose(page, "landslide");
  await expectOnly(page, "landslide");
  await expect(layer(page)).toBeVisible();
});

test("a fast change of mind cancels the slow files and shows only the last choice", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const seen: { url: string; signal: AbortSignal | null | undefined }[] = [];
    const original = window.fetch;
    window.fetch = (input, init) => {
      seen.push({ url: String(input), signal: init?.signal });
      return original(input, init);
    };
    Object.assign(window, { seenRequests: seen });
  });
  const wasCancelled = (hazard: ExtraHazard) =>
    page.evaluate((name) => {
      const { seenRequests } = window as unknown as {
        seenRequests: { url: string; signal?: AbortSignal | null }[];
      };
      return seenRequests
        .filter(({ url }) => url.endsWith(`/${name}.geojson`))
        .map(({ signal }) => signal?.aborted);
    }, hazard);

  let releaseSlowFiles = () => {};
  const held = new Promise<void>((resolve) => {
    releaseSlowFiles = resolve;
  });
  for (const hazard of ["storm-surge", "landslide"]) {
    await page.route(`**/data/extra-hazards/${hazard}.geojson`, async (route) => {
      await held;
      await route.continue().catch(() => {});
    });
  }

  await openGuide(page);
  await expectOnly(page, "flood");
  await choose(page, "storm-surge");
  // While it loads, neither the flood nor an empty picture may stand in for it.
  await expectMiniatureStatus(page, "loading");
  await expect(page.getByTestId("miniature-flood")).toHaveCount(0);
  await expect(layer(page)).toHaveCount(0);
  await expect(page.getByTestId("miniature-quarantine")).toHaveCount(0);
  await expect(tag(page)).toHaveCount(0);
  await expect(page.getByText(ja.mapLoading)).toBeVisible();
  await expect(button(page, ja["layerOn_storm-surge"])).toBeDisabled();

  await choose(page, "landslide");
  await choose(page, "tsunami");
  await expectOnly(page, "tsunami");
  releaseSlowFiles();
  await page.waitForTimeout(500);
  await expectOnly(page, "tsunami");
  expect(await wasCancelled("storm-surge")).toEqual([true]);
  expect(await wasCancelled("landslide")).toEqual([true]);
  expect(await wasCancelled("tsunami")).toEqual([false]);
});

/** One digit differs, so the size and the JSON are still fine and only the hash can tell. */
function withOneChangedDigit(): Buffer {
  const content = dataFile("tsunami");
  const position = content.indexOf("139.6");
  expect(position).toBeGreaterThan(0);
  content[position + 2] = "8".charCodeAt(0);
  return content;
}

const BAD_REPLIES: Record<string, () => { status: number; body: Buffer }> = {
  "a missing file": () => ({ status: 404, body: Buffer.from("") }),
  "an empty file": () => ({ status: 200, body: Buffer.from("") }),
  "one changed digit": () => ({ status: 200, body: withOneChangedDigit() }),
  "the file of another hazard": () => ({ status: 200, body: dataFile("landslide") }),
};

for (const [name, badReply] of Object.entries(BAD_REPLIES)) {
  test(`${name} is never drawn, and choosing again recovers`, async ({ page }) => {
    const url = "**/data/extra-hazards/tsunami.geojson";
    const reply = badReply();
    await page.route(url, (route) =>
      route.fulfill({ ...reply, contentType: "application/geo+json" }),
    );
    await openGuide(page);
    await expectOnly(page, "flood");
    await choose(page, "tsunami");
    await expectMiniatureStatus(page, "data-failed");
    await expect(page.getByText(ja.extraFailed)).toBeVisible();
    await expect(
      page.locator(`[data-miniature-status] a[href="${HAZARD_PORTAL_URL}"]`),
    ).toBeVisible();
    for (const drawing of [picture(page), layer(page), page.getByTestId("miniature-flood")]) {
      await expect(drawing).toHaveCount(0);
    }
    await expect(tag(page)).toHaveCount(0);
    for (const label of [ja.layerOff, ja.layerOn_tsunami]) {
      await expect(button(page, label)).toBeDisabled();
      await expect(button(page, label)).toHaveAttribute("aria-pressed", "false");
    }

    // The failure belongs to one hazard. The others still work, and so does a second attempt.
    await choose(page, "flood");
    await expectOnly(page, "flood");
    await page.unroute(url);
    await choose(page, "tsunami");
    await expectOnly(page, "tsunami");
  });
}

test("a flood result is hidden beside another hazard and comes back with the flood", async ({
  page,
}) => {
  await openGuideAndPicker(page);
  await expectOnly(page, "flood");
  await page.getByTestId("demo-1").click();
  await expect(floodCard(page)).toBeVisible();
  const card = await floodCard(page).textContent();

  for (const hazard of EXTRA_HAZARDS) {
    await choose(page, hazard);
    await expectOnly(page, hazard);
    await expect(page.getByTestId("side")).toBeHidden();
    await expect(floodCard(page)).toBeHidden();
    await expect(page.getByTestId("point-picker")).toBeHidden();
    await expect(page.getByTestId("map-kind")).toHaveCount(0);
  }
  await choose(page, "flood");
  await expectOnly(page, "flood");
  await expect(floodCard(page)).toBeVisible();
  expect(await floodCard(page).textContent()).toBe(card);
  await expect(page.getByTestId("official-map")).toHaveCount(0);
});

test("a flood result that arrives late stays hidden beside another hazard", async ({ page }) => {
  let releaseReply = () => {};
  const held = new Promise<void>((resolve) => {
    releaseReply = resolve;
  });
  await page.route("**/api/hazards", async (route) => {
    await held;
    await route.continue();
  });
  await openGuideAndPicker(page);
  await page.getByTestId("demo-1").click();
  await choose(page, "tsunami");
  await expectOnly(page, "tsunami");
  const arrived = page.waitForResponse("**/api/hazards");
  releaseReply();
  await arrived;
  await expect(floodCard(page)).toHaveCount(1);
  await expect(floodCard(page)).toBeHidden();
  await choose(page, "flood");
  await expect(floodCard(page)).toBeVisible();
});

test("the flat map stays a flood map, and is still open after another hazard", async ({ page }) => {
  await openGuideAndPicker(page);
  await page.getByTestId("demo-1").click();
  await openFlatMap(page);
  await expectMapStatus(page, "ready");
  await expect(page.locator(".maplibregl-marker svg")).toHaveCount(1);

  await choose(page, "storm-surge");
  await expect(page.getByTestId("map")).toBeHidden();
  await expect(picture(page)).toBeVisible();
  await expectOnly(page, "storm-surge");

  await choose(page, "flood");
  await expect(page.getByTestId("map")).toBeVisible();
  await expect(page.getByTestId("map-kind")).toHaveAttribute("data-map-kind", "flat");
  await expect(page.locator(".maplibregl-marker svg")).toHaveCount(1);
  await expect(floodCard(page)).toBeVisible();
});

test("a click on another hazard checks nothing", async ({ page }) => {
  await openGuide(page);
  await choose(page, "landslide");
  await expectOnly(page, "landslide");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await picture(page).click();
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  await expect(floodCard(page)).toHaveCount(0);
});

test("the map, Learn, and Read keep separate choices", async ({ page }) => {
  await openGuide(page);
  await choose(page, "tsunami");
  await expectOnly(page, "tsunami");

  await button(page, ja.viewLearn).click();
  await expect(page.locator('[data-scene="flood"]')).toBeVisible();
  await expect(page.getByTestId("safety-note")).toContainText(ja.noticeShort);
  await button(page, ja.learnName_landslide).click();
  await expect(page.locator('[data-scene="landslide"]')).toBeVisible();

  await button(page, ja.viewRead).click();
  await expect(page.locator("[data-poster]")).toBeVisible();
  await expect(page.getByTestId("map-hazards")).toBeHidden();

  await button(page, ja.viewExplore).click();
  await expectOnly(page, "tsunami");
  await expect(page.getByTestId("safety-note")).toContainText(ja.safetyNote_tsunami);
});

test("the hazard can be chosen with the keyboard alone", async ({ page }) => {
  await openGuide(page);
  await page.locator('[data-hazard-option="flood"]').focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expectOnly(page, "storm-surge");
});
