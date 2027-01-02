import { z } from "zod";
import { plainText } from "./notice.ts";
import { localeSchema } from "./schema.ts";

/** The only model and provider the trial accepts. Anything else counts as a failure. */
export const GEMINI_MODEL = "google/gemini-4-hydrogen";
export const GEMINI_PROVIDER = "vertex";

/** Sent by the browser to this app only. It never goes to the gateway. */
export const ACCESS_CODE_HEADER = "x-ydg-access-code";
export const MAX_ACCESS_CODE_CHARS = 128;

/** The error code that means: no proof of enough budget, so nothing was sent to the gateway. */
export const BUDGET_NOT_CONFIRMED = "BUDGET_NOT_CONFIRMED";

/** Synthetic images made for this trial. No other image can be requested. */
export const geminiFixtureIdSchema = z.enum(["storm-surge-alert", "evacuation-order"]);
export type GeminiFixtureId = z.infer<typeof geminiFixtureIdSchema>;

export const geminiRequestSchema = z.strictObject({
  fixtureId: geminiFixtureIdSchema,
  locale: localeSchema,
});
export type GeminiRequest = z.infer<typeof geminiRequestSchema>;

/** Many kinds are offered, so the list does not give away what an image says. */
export const noticeCodeSchema = z.enum([
  "storm_surge_warning",
  "storm_surge_danger_warning",
  "heavy_rain_danger_warning",
  "river_flood_danger_warning",
  "landslide_danger_warning",
  "elderly_evacuation",
  "evacuation_order",
  "emergency_safety_measures",
  "other",
  "unknown",
]);

/** A weather alert and an evacuation order come from different bodies and mean different things. */
export const issuerTypeSchema = z.enum(["meteorological_agency", "municipality", "unknown"]);

export const timeStateSchema = z.enum(["readable", "cropped", "unreadable"]);

const printedText = (maxLength: number) =>
  plainText(maxLength)
    .refine((text) => text.trim() !== "")
    .nullable();

/** What the model may return. There is no field for advice, a translation, or a safety judgement. */
export const geminiReadingSchema = z
  .strictObject({
    headline: printedText(60),
    noticeCode: noticeCodeSchema,
    issuerType: issuerTypeSchema,
    issuerName: printedText(40),
    level: z.number().int().min(1).max(5).nullable(),
    areaText: printedText(60),
    timeState: timeStateSchema,
    time: printedText(20),
  })
  .refine(({ timeState, time }) => (timeState === "readable") === (time !== null));
export type GeminiReading = z.infer<typeof geminiReadingSchema>;

/** The origin fields admit only what the gateway's response headers must have proved. */
export const geminiResponseSchema = z.strictObject({
  source: z.literal("gemini-gateway"),
  requestedModel: z.literal(GEMINI_MODEL),
  servedModel: z.literal(GEMINI_MODEL),
  servedProvider: z.literal(GEMINI_PROVIDER),
  fallbackCount: z.literal(0),
  fixtureId: geminiFixtureIdSchema,
  locale: localeSchema,
  reading: geminiReadingSchema,
});
export type GeminiResponse = z.infer<typeof geminiResponseSchema>;
