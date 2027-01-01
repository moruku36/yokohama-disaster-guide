import type { GeminiFixtureId } from "../domain/gemini-notice.ts";
import { GEMINI_ANSWERS } from "./gemini-fixtures.ts";

/** In pixels of the PNG files, which are GEMINI_IMAGE_SIZE. */
export type Box = { x: number; y: number; width: number; height: number };

export type Evidence = {
  /** The Japanese words in the image, or null when the image does not show them. */
  printed: string | null;
  /** Fixed English text, prepared in advance. */
  english: string;
  /** Where to look, or null when the notice says nothing about it. */
  box: Box | null;
};

export const DRILL_TOPICS = ["issuer", "level", "kind", "hazard", "area", "time"] as const;
export type DrillTopic = (typeof DRILL_TOPICS)[number];

const surge = GEMINI_ANSWERS["storm-surge-alert"];
const order = GEMINI_ANSWERS["evacuation-order"];

/**
 * The answers of the practice drill. People placed every box by hand, from the SVG sources and the
 * PNG files. No model located anything. If the images are drawn again, check the boxes again.
 */
export const DRILL: Record<GeminiFixtureId, Record<DrillTopic, Evidence>> = {
  "storm-surge-alert": {
    issuer: {
      printed: surge.issuerName,
      english: "Japan Meteorological Agency, the national weather agency",
      box: { x: 56, y: 272, width: 298, height: 54 },
    },
    level: {
      printed: "レベル４",
      english: "Level 4",
      box: { x: 60, y: 124, width: 278, height: 80 },
    },
    kind: {
      printed: "高潮危険警報",
      english: "Storm surge danger warning",
      box: { x: 334, y: 124, width: 414, height: 80 },
    },
    hazard: {
      printed: "高潮",
      english: "Storm surge",
      box: { x: 334, y: 124, width: 140, height: 80 },
    },
    area: {
      printed: surge.areaText,
      english: "Northern Mihon City, a made-up place",
      box: { x: 56, y: 362, width: 550, height: 54 },
    },
    time: {
      printed: surge.time,
      english: "Unknown (null). The time is cut off at the edge of the image, and not guessed.",
      box: { x: 782, y: 452, width: 178, height: 54 },
    },
  },
  "evacuation-order": {
    issuer: {
      printed: order.issuerName,
      english: "The town office of a made-up town",
      box: { x: 56, y: 272, width: 298, height: 54 },
    },
    level: {
      printed: "警戒レベル４",
      english: "Alert level 4",
      box: { x: 60, y: 124, width: 414, height: 80 },
    },
    kind: {
      printed: "避難指示",
      english: "Evacuation order",
      box: { x: 490, y: 124, width: 280, height: 80 },
    },
    hazard: {
      printed: null,
      english: "Not stated (null). The notice gives no cause, so none is guessed.",
      box: null,
    },
    area: {
      printed: order.areaText,
      english: "Hibari district of a made-up town",
      box: { x: 56, y: 362, width: 508, height: 54 },
    },
    time: {
      printed: order.time,
      english: "10:15",
      box: { x: 56, y: 452, width: 380, height: 54 },
    },
  },
};
