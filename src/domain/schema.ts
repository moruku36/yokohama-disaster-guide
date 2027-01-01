import { z } from "zod";
import { LOCALES } from "../i18n/messages.ts";

export const MAX_UNCERTAINTY_M = 100;

export const localeSchema = z.enum(LOCALES);

export const hazardQuerySchema = z.strictObject({
  lon: z.number().min(-180).max(180),
  lat: z.number().min(-90).max(90),
  uncertaintyM: z.number().min(0).max(MAX_UNCERTAINTY_M),
});
export type HazardQuery = z.infer<typeof hazardQuerySchema>;

/** `no_mapped_zone` from the design is absent: no loaded dataset has proven coverage yet. */
export const riskStatusSchema = z.enum([
  "inside",
  "boundary_uncertain",
  "coverage_unknown",
  "data_unavailable",
  "not_loaded",
]);
export type RiskStatus = z.infer<typeof riskStatusSchema>;

export const hazardSchema = z.enum(["flood", "tsunami", "landslide"]);
export type Hazard = z.infer<typeof hazardSchema>;

export const notIncludedSchema = z.enum([
  "other_rivers",
  "inland_flood",
  "storm_surge",
  "earthquake",
  "facilities",
]);
export type NotIncluded = z.infer<typeof notIncludedSchema>;

export const scenarioSchema = z.literal("maximum_assumed");

export const riskFactSchema = z.strictObject({
  factId: z.string(),
  hazard: hazardSchema,
  status: riskStatusSchema,
  category: z
    .strictObject({
      code: z.string(),
      labelKey: z.enum([
        "depthRank1",
        "depthRank2",
        "depthRank3",
        "depthRank4",
        "depthRank5",
        "depthRank6",
      ]),
    })
    .nullable(),
  scenario: scenarioSchema.nullable(),
  sourceFeatureIds: z.array(z.string()),
  datasetId: z.string().nullable(),
});
export type RiskFact = z.infer<typeof riskFactSchema>;

const httpsUrl = z.string().startsWith("https://");

export const datasetInfoSchema = z.strictObject({
  datasetId: z.string(),
  role: z.enum(["flood", "admin"]),
  title: z.string(),
  publisher: z.string(),
  version: z.string(),
  dataAsOf: z.string().nullable(),
  retrievedAt: z.string(),
  coverageNote: z.string(),
  attribution: z.string(),
  licenseName: z.string(),
  licenseUrl: httpsUrl,
  termsUrl: httpsUrl,
  sourceUrl: httpsUrl,
});
export type DatasetInfo = z.infer<typeof datasetInfoSchema>;

export const hazardResponseSchema = z.strictObject({
  /** Null only when the data failed its integrity check. */
  dataRelease: z.string().nullable(),
  boundaryMarginM: z.number(),
  facts: z.array(riskFactSchema).min(1),
  datasets: z.array(datasetInfoSchema),
  notIncluded: z.array(notIncludedSchema),
});
export type HazardResponse = z.infer<typeof hazardResponseSchema>;

export type ErrorCode =
  | "INVALID_INPUT"
  | "AI_INVALID_OUTPUT"
  | "AI_UNAVAILABLE"
  | "DATA_UNAVAILABLE";

export type ErrorResponse = {
  error: { code: ErrorCode; messageKey: string; retryable: boolean; requestId: string };
};
