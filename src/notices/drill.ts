import type { GeminiFixtureId } from "../domain/gemini-notice.ts";
import type { Messages } from "../i18n/messages.ts";
import { GEMINI_ANSWERS } from "./gemini-fixtures.ts";

/** In pixels of the PNG files, which are GEMINI_IMAGE_SIZE. */
export type Box = { x: number; y: number; width: number; height: number };

export type Evidence = {
  /** The Japanese words in the image, or null when the image does not show them. */
  printed: string | null;
  /** The same in the reader's language, from the fixed messages. Says "unknown" in words, not null. */
  answer: (t: Messages) => string;
  /** Where to look, or null when the notice says nothing about it. */
  box: Box | null;
};

export const DRILL_TOPICS = ["issuer", "level", "kind", "hazard", "area", "time"] as const;
export type DrillTopic = (typeof DRILL_TOPICS)[number];

const surge = GEMINI_ANSWERS["storm-surge-alert"];
const order = GEMINI_ANSWERS["evacuation-order"];

/**
 * The answers of the practice drill. The boxes are fixed coordinates taken from the SVG sources and
 * the PNG files. No model located anything. If the images are drawn again, check the boxes again.
 */
export const DRILL: Record<GeminiFixtureId, Record<DrillTopic, Evidence>> = {
  "storm-surge-alert": {
    issuer: {
      printed: surge.issuerName,
      answer: (t) => t.geminiIssuer_meteorological_agency,
      box: { x: 56, y: 272, width: 298, height: 54 },
    },
    level: {
      printed: "レベル４",
      answer: (t) => `${t.geminiField_level} ${surge.level}`,
      box: { x: 60, y: 124, width: 278, height: 80 },
    },
    kind: {
      printed: "高潮危険警報",
      answer: (t) => t["geminiName_storm-surge-alert"],
      box: { x: 334, y: 124, width: 414, height: 80 },
    },
    hazard: {
      printed: "高潮",
      answer: (t) => t["mapHazard_storm-surge"],
      box: { x: 334, y: 124, width: 140, height: 80 },
    },
    area: {
      printed: surge.areaText,
      answer: (t) => t["drillArea_storm-surge-alert"],
      box: { x: 56, y: 362, width: 550, height: 54 },
    },
    time: {
      printed: surge.time,
      answer: (t) => `${t.drillUnknown}: ${t.geminiCropped}`,
      box: { x: 782, y: 452, width: 178, height: 54 },
    },
  },
  "evacuation-order": {
    issuer: {
      printed: order.issuerName,
      answer: (t) => t.geminiIssuer_municipality,
      box: { x: 56, y: 272, width: 298, height: 54 },
    },
    level: {
      printed: "警戒レベル４",
      answer: (t) => `${t.geminiField_level} ${order.level}`,
      box: { x: 60, y: 124, width: 414, height: 80 },
    },
    kind: {
      printed: "避難指示",
      answer: (t) => t["geminiName_evacuation-order"],
      box: { x: 490, y: 124, width: 280, height: 80 },
    },
    hazard: {
      printed: null,
      answer: (t) => `${t.drillUnknown}: ${t.drillNoCause}`,
      box: null,
    },
    area: {
      printed: order.areaText,
      answer: (t) => t["drillArea_evacuation-order"],
      box: { x: 56, y: 362, width: 508, height: 54 },
    },
    time: {
      printed: order.time,
      answer: () => "10:15",
      box: { x: 56, y: 452, width: 380, height: 54 },
    },
  },
};
