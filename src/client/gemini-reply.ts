import { BUDGET_NOT_CONFIRMED, geminiResponseSchema } from "../domain/gemini-notice.ts";
import type { GeminiRequest, GeminiResponse } from "../domain/gemini-notice.ts";
import { mismatchedField } from "../notices/gemini-fixtures.ts";
import type { ReadReply, RequestState } from "./latest-request.ts";

export type GeminiState = RequestState<GeminiRequest, GeminiResponse, "budget">;

/** These are refused before the gateway is contacted, so the page can say that nothing was sent. */
const REFUSED_BEFORE_SENDING = new Set([400, 403, 404]);

/** Checked again here. A reply that is not proved is an error, never a mock result in its place. */
export const readGeminiReply: ReadReply<GeminiRequest, GeminiResponse, "budget"> = async (
  reply,
  query,
) => {
  if (REFUSED_BEFORE_SENDING.has(reply.status)) {
    return { kind: "error", query, code: "invalid_input" };
  }
  if (reply.status === 503 && (await errorCode(reply)) === BUDGET_NOT_CONFIRMED) {
    return { kind: "error", query, code: "budget" };
  }
  if (reply.status === 200) {
    const { data } = geminiResponseSchema.safeParse(await reply.json());
    const isExpected =
      data !== undefined &&
      data.fixtureId === query.fixtureId &&
      data.locale === query.locale &&
      mismatchedField(data.fixtureId, data.reading) === null;
    if (isExpected) return { kind: "ready", query, response: data };
  }
  return { kind: "error", query, code: "server" };
};

async function errorCode(reply: Response): Promise<unknown> {
  try {
    const body = (await reply.json()) as { error?: { code?: unknown } } | null;
    return body?.error?.code;
  } catch {
    return undefined;
  }
}
