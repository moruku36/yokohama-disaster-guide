import type { ExplanationFact } from "../domain/explanation.ts";
import type { NoticeRequest } from "../domain/notice.ts";
import type { Locale } from "../i18n/messages.ts";

/**
 * `source` and `servedModel` admit only the mock. Connecting a real model therefore has to change
 * this type and the response schemas, which makes that step visible in review. The Gemini trial in
 * `src/server/gemini-gateway.ts` is separate: it has its own types and never passes through here.
 */
export type ProviderReply = {
  source: "mock";
  servedModel: null;
  /** Untrusted JSON text, as a model would return it. Only `src/ai/verify.ts` may read it. */
  text: string;
};

export type ExplanationInput = { facts: readonly ExplanationFact[]; locale: Locale };

/** Each method is called at most once per user action. There are no retries. */
export type GeminiProvider = {
  /** Takes the ID of a synthetic poster. Images, text, and links are not accepted. */
  readNotice(input: NoticeRequest): Promise<ProviderReply>;
  explain(input: ExplanationInput): Promise<ProviderReply>;
};
