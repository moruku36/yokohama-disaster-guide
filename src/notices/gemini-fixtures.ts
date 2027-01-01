import type { GeminiFixtureId, GeminiReading } from "../domain/gemini-notice.ts";

/** Both images are drawn at this size. See scripts/render-synthetic-gemini.mjs. */
export const GEMINI_IMAGE_SIZE = { width: 960, height: 640 } as const;

/** The same file is shown on screen and sent to the model. */
export function geminiImageUrl(fixtureId: GeminiFixtureId): string {
  return `/data/synthetic-gemini/${fixtureId}.png`;
}

/**
 * What each image says, written by hand from its SVG source. Used only to check a reply and to show
 * the prepared answer beside it. It must never be part of a request to the model.
 */
export const GEMINI_ANSWERS: Record<GeminiFixtureId, GeminiReading> = {
  "storm-surge-alert": {
    headline: "レベル４高潮危険警報",
    noticeCode: "storm_surge_danger_warning",
    issuerType: "meteorological_agency",
    issuerName: "気象庁",
    level: 4,
    areaText: "架空県みほん市北部",
    timeState: "cropped",
    time: null,
  },
  "evacuation-order": {
    headline: "警戒レベル４ 避難指示",
    noticeCode: "evacuation_order",
    issuerType: "municipality",
    issuerName: "架空町",
    level: 4,
    areaText: "架空町ひばり地区",
    timeState: "readable",
    time: "10時15分",
  },
};

/** The first field that differs from the prepared answer, or null when every field agrees. */
export function mismatchedField(
  fixtureId: GeminiFixtureId,
  reading: GeminiReading,
): keyof GeminiReading | null {
  const answer = GEMINI_ANSWERS[fixtureId];
  const fields = Object.keys(answer) as (keyof GeminiReading)[];
  return fields.find((field) => fold(reading[field]) !== fold(answer[field])) ?? null;
}

/** The only tolerated differences: full-width or half-width characters, and spaces. */
function fold(value: string | number | null): string | number | null {
  return typeof value === "string" ? value.normalize("NFKC").replace(/\s+/g, "") : value;
}
