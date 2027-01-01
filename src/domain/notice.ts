import { z } from "zod";
import type { Locale } from "../i18n/messages.ts";
import { hazardSchema, localeSchema } from "./schema.ts";
import type { Hazard } from "./schema.ts";

/** The synthetic posters in `src/notices/posters.ts`. No other notice can be requested. */
export const noticeIdSchema = z.enum([
  "flood",
  "tsunami",
  "landslide",
  "schedule",
  "partial",
  "unreadable",
  "injection",
]);
export type NoticeId = z.infer<typeof noticeIdSchema>;

export const noticeRequestSchema = z.strictObject({
  fixtureId: noticeIdSchema,
  locale: localeSchema,
});
export type NoticeRequest = z.infer<typeof noticeRequestSchema>;

/** Each code selects a fixed sentence about what the notice says. None is advice from this app. */
export const actionCodeSchema = z.enum([
  "CHECK_OFFICIAL_INFO",
  "NOTE_DATE_OR_PLACE",
  "ASK_STAFF_OR_CITY",
  "PREPARE_IN_ADVANCE",
  "NOTICE_HAS_RESTRICTION",
  "NOTICE_HAS_EVACUATION_INFO",
]);
export type ActionCode = z.infer<typeof actionCodeSchema>;

/** Markup, links, and control or invisible characters have no place in transcribed text. */
const NOT_PLAIN_TEXT = /[<>\p{Cc}\p{Cf}]|:\/\/|\bwww\.|\b(?:javascript|mailto|tel):/iu;
export const plainText = (maxLength: number) =>
  z
    .string()
    .max(maxLength)
    .refine((text) => !NOT_PLAIN_TEXT.test(text));

const segmentIdSchema = z.string().regex(/^S(?:[1-9]|1\d|20)$/);

const noticeSegmentSchema = z
  .strictObject({
    segmentId: segmentIdSchema,
    original: plainText(200),
    translation: plainText(400),
    legible: z.boolean(),
  })
  .refine(({ legible, original, translation }) =>
    legible
      ? original.trim() !== "" && translation.trim() !== ""
      : original === "" && translation === "",
  );
export type NoticeSegment = z.infer<typeof noticeSegmentSchema>;

const noticeActionSchema = z.strictObject({
  code: actionCodeSchema,
  segmentId: segmentIdSchema,
  quote: plainText(200).refine((quote) => quote.trim() !== ""),
});
export type NoticeAction = z.infer<typeof noticeActionSchema>;

/** What a provider may return. Anything extra, missing, or oversized rejects the whole reading. */
export const noticeReadingSchema = z.strictObject({
  readability: z.enum(["readable", "partial", "unreadable"]),
  segments: z.array(noticeSegmentSchema).min(1).max(20),
  hazardMentions: z
    .array(z.strictObject({ hazard: hazardSchema, segmentId: segmentIdSchema }))
    .max(5),
  actions: z.array(noticeActionSchema).max(5),
});
export type NoticeReading = z.infer<typeof noticeReadingSchema>;

export const noticeResponseSchema = noticeReadingSchema.extend({
  source: z.literal("mock"),
  servedModel: z.null(),
  fixtureId: noticeIdSchema,
  locale: localeSchema,
});
export type NoticeResponse = z.infer<typeof noticeResponseSchema>;

const HAZARD_TERM: Record<Hazard, string> = {
  flood: "洪水",
  tsunami: "津波",
  landslide: "土砂災害",
};

/**
 * Checks that a reading is grounded in its own original text, and returns the first problem.
 * It cannot tell whether the original matches the picture or whether a translation is right.
 */
export function readingProblem(
  { readability, segments, hazardMentions, actions }: NoticeReading,
  locale: Locale,
): string | null {
  const byId = new Map(segments.map((segment) => [segment.segmentId, segment]));
  if (byId.size !== segments.length) return "duplicate_segment";

  const legible = segments.filter((segment) => segment.legible);
  const expected =
    legible.length === segments.length
      ? "readable"
      : legible.length === 0
        ? "unreadable"
        : "partial";
  if (readability !== expected) return "readability_mismatch";

  for (const { original, translation } of legible) {
    if (locale === "ja" && translation !== original) return "japanese_was_reworded";
    if (numbersIn(original).join() !== numbersIn(translation).join()) return "number_mismatch";
  }

  const seen = new Set<string>();
  for (const { hazard, segmentId } of hazardMentions) {
    const segment = byId.get(segmentId);
    if (!segment) return "unknown_segment";
    if (!segment.original.includes(HAZARD_TERM[hazard])) return "hazard_not_in_original";
    if (seen.has(`${hazard} ${segmentId}`)) return "duplicate_hazard";
    seen.add(`${hazard} ${segmentId}`);
  }
  for (const { code, segmentId, quote } of actions) {
    const segment = byId.get(segmentId);
    if (!segment) return "unknown_segment";
    if (!segment.legible) return "illegible_segment";
    if (!segment.original.includes(quote)) return "quote_not_in_original";
    if (seen.has(`${code} ${segmentId}`)) return "duplicate_action";
    seen.add(`${code} ${segmentId}`);
  }
  return null;
}

/** January to December in English, Filipino, Indonesian, Spanish, Nepali, and Burmese. */
const MONTHS = [
  "January February March April May June July August September October November December",
  "Enero Pebrero Marso Abril Mayo Hunyo Hulyo Agosto Setyembre Oktubre Nobyembre Disyembre",
  "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember",
  "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre",
  "जनवरी फेब्रुअरी मार्च अप्रिल मे जुन जुलाई अगस्ट सेप्टेम्बर अक्टोबर नोभेम्बर डिसेम्बर",
  "ဇန်နဝါရီ ဖေဖော်ဝါရီ မတ် ဧပြီ မေ ဇွန် ဇူလိုင် ဩဂုတ် စက်တင်ဘာ အောက်တိုဘာ နိုဝင်ဘာ ဒီဇင်ဘာ",
].map((names) => names.normalize("NFKC").split(" "));
const MONTH_NUMBER = new Map(
  MONTHS.flatMap((names) => names.map((name, index) => [name, index + 1] as const)),
);
const MONTH_NAME = [...MONTH_NUMBER.keys()].join("|");
/** "October 15". Burmese adds လ (month) to the name. */
const MONTH_BEFORE_DAY = new RegExp(`(?<![\\p{L}\\p{M}\\d_])(${MONTH_NAME})လ?\\s+(?=\\d)`, "gu");
/** "15 Oktober" in Indonesian and "15 de octubre" in Spanish. */
const DAY_BEFORE_MONTH = new RegExp(
  `(?<![\\d:.,])(\\d{1,2})\\s+(?:de\\s+)?(${MONTH_NAME})(?![\\p{L}\\p{M}])`,
  "gu",
);
/** Vietnamese writes the day first: "ngày 15 tháng 10" is 10月15日. */
const VIETNAMESE_DATE = /ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})(?!\d)/giu;

/**
 * Digit groups in order, with dates read as month then day. "October 15", "15 de octubre", and
 * "ngày 15 tháng 10" all give 10 and 15, so they compare with 10月15日, and a swapped day and
 * month does not.
 */
export function numbersIn(text: string): string[] {
  const numeric = text
    .normalize("NFKC")
    .replace(
      DAY_BEFORE_MONTH,
      (_match, day: string, month: string) => `${MONTH_NUMBER.get(month)} ${day}`,
    )
    .replace(MONTH_BEFORE_DAY, (_match, month: string) => `${MONTH_NUMBER.get(month)} `)
    .replace(VIETNAMESE_DATE, "$2 $1");
  return numeric.match(/\d+/g) ?? [];
}
