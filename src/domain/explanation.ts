import { z } from "zod";
import { hazardQuerySchema, localeSchema } from "./schema.ts";
import type { RiskFact, RiskStatus } from "./schema.ts";

export const explanationRequestSchema = hazardQuerySchema.extend({ locale: localeSchema });
export type ExplanationRequest = z.infer<typeof explanationRequestSchema>;

/** Each code selects a fixed sentence. There is no code for "safe" or for what to do. */
export const explanationCodeSchema = z.enum([
  "AREA_INSIDE",
  "BOUNDARY_UNCERTAIN",
  "COVERAGE_UNKNOWN",
  "DATA_UNAVAILABLE",
  "HAZARD_NOT_LOADED",
]);
export type ExplanationCode = z.infer<typeof explanationCodeSchema>;

export const CODE_FOR_STATUS: Record<RiskStatus, ExplanationCode> = {
  inside: "AREA_INSIDE",
  boundary_uncertain: "BOUNDARY_UNCERTAIN",
  coverage_unknown: "COVERAGE_UNKNOWN",
  data_unavailable: "DATA_UNAVAILABLE",
  not_loaded: "HAZARD_NOT_LOADED",
};

/** Everything a provider learns about a point: no position, place name, or dataset identity. */
export type ExplanationFact = Pick<RiskFact, "factId" | "hazard" | "status" | "scenario"> & {
  categoryCode: string | null;
};

export function toExplanationFacts(facts: readonly RiskFact[]): ExplanationFact[] {
  return facts.map(({ factId, hazard, status, category, scenario }) => ({
    factId,
    hazard,
    status,
    categoryCode: category?.code ?? null,
    scenario,
  }));
}

/** What a provider may return: codes and references only, so there is no text to trust. */
export const explanationSchema = z.strictObject({
  sentences: z
    .array(
      z.strictObject({
        code: explanationCodeSchema,
        facts: z
          .array(
            z.strictObject({
              factId: z.string().regex(/^F[1-9]\d?$/),
              categoryCode: z.enum(["1", "2", "3", "4", "5", "6"]).nullable(),
            }),
          )
          .min(1)
          .max(20),
      }),
    )
    .min(1)
    .max(4),
});
export type Explanation = z.infer<typeof explanationSchema>;

export const explanationResponseSchema = explanationSchema.extend({
  source: z.literal("mock"),
  servedModel: z.null(),
  locale: localeSchema,
  /** Lets the browser reject an explanation of a different data release than the one it shows. */
  dataRelease: z.string(),
});
export type ExplanationResponse = z.infer<typeof explanationResponseSchema>;

/** Every fact must be explained exactly once, by the code that matches its status. */
export function explanationProblem(
  { sentences }: Explanation,
  facts: readonly ExplanationFact[],
): string | null {
  const byId = new Map(facts.map((fact) => [fact.factId, fact]));
  const codes = new Set<ExplanationCode>();
  const cited = new Set<string>();
  for (const sentence of sentences) {
    if (codes.has(sentence.code)) return "duplicate_code";
    codes.add(sentence.code);
    for (const { factId, categoryCode } of sentence.facts) {
      const fact = byId.get(factId);
      if (!fact) return "unknown_fact";
      if (cited.has(factId)) return "duplicate_fact";
      cited.add(factId);
      if (CODE_FOR_STATUS[fact.status] !== sentence.code) return "code_mismatch";
      if (fact.categoryCode !== categoryCode) return "category_mismatch";
    }
  }
  return cited.size === byId.size ? null : "missing_fact";
}
