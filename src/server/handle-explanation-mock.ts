import type { GeminiProvider, ProviderReply } from "../ai/provider.ts";
import { verifyExplanation } from "../ai/verify.ts";
import { explanationRequestSchema, toExplanationFacts } from "../domain/explanation.ts";
import type { ExplanationResponse } from "../domain/explanation.ts";
import type { Release } from "../domain/release.ts";
import { MAX_QUERY_BYTES, evaluateOrUnavailable } from "./handle-hazards.ts";
import { errorReply, readSmallJson, reply } from "./http.ts";

/** Looks the point up again, so facts from the browser are neither accepted nor needed. */
export async function handleExplanationMockRequest(
  request: Request,
  getRelease: () => Promise<Release | null>,
  provider: GeminiProvider,
): Promise<Response> {
  const input = explanationRequestSchema.safeParse(await readSmallJson(request, MAX_QUERY_BYTES));
  if (!input.success) return errorReply(400, "INVALID_INPUT", "mockError_invalid_input");

  const { locale, ...query } = input.data;
  const { dataRelease, facts: riskFacts } = evaluateOrUnavailable(await getRelease(), query);
  if (dataRelease === null) {
    return errorReply(503, "DATA_UNAVAILABLE", "dataUnavailableBanner");
  }

  const facts = toExplanationFacts(riskFacts);
  let answer: ProviderReply;
  try {
    answer = await provider.explain({ facts, locale });
  } catch {
    return errorReply(503, "AI_UNAVAILABLE", "mockError_server", true);
  }
  const explanation = verifyExplanation(answer, facts);
  if (!explanation.ok) return errorReply(502, "AI_INVALID_OUTPUT", "mockError_server");

  const body: ExplanationResponse = {
    source: answer.source,
    servedModel: answer.servedModel,
    locale,
    dataRelease,
    ...explanation.value,
  };
  return reply(200, body);
}
