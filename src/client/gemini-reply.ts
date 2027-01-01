import { geminiResponseSchema } from "../domain/gemini-notice.ts";
import type { GeminiRequest, GeminiResponse } from "../domain/gemini-notice.ts";
import { mismatchedField } from "../notices/gemini-fixtures.ts";
import type { ReadReply } from "./latest-request.ts";

/** These are refused before the gateway is contacted, so the page can say that nothing was sent. */
const REFUSED_BEFORE_SENDING = new Set([400, 403, 404]);

/** Checked again here. A reply that is not proved is an error, never a mock result in its place. */
export const readGeminiReply: ReadReply<GeminiRequest, GeminiResponse> = async (reply, query) => {
  if (REFUSED_BEFORE_SENDING.has(reply.status)) {
    return { kind: "error", query, code: "invalid_input" };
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
