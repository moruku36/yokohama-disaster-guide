import { CODE_FOR_STATUS } from "../domain/explanation.ts";
import type { ExplanationCode } from "../domain/explanation.ts";
import type { NoticeRequest } from "../domain/notice.ts";
import { preparedReading } from "../notices/readings.ts";
import type { ExplanationInput, GeminiProvider, ProviderReply } from "./provider.ts";

/** Looks up prepared answers. No model, image recognition, translation, or network is involved. */
export class MockGeminiProvider implements GeminiProvider {
  async readNotice({ fixtureId, locale }: NoticeRequest): Promise<ProviderReply> {
    return mockReply(preparedReading(fixtureId, locale));
  }

  /** One sentence per status, so overlapping areas are listed together but never merged. */
  async explain({ facts }: ExplanationInput): Promise<ProviderReply> {
    const sentences = new Map<
      ExplanationCode,
      { factId: string; categoryCode: string | null }[]
    >();
    for (const { factId, status, categoryCode } of facts) {
      const code = CODE_FOR_STATUS[status];
      sentences.set(code, [...(sentences.get(code) ?? []), { factId, categoryCode }]);
    }
    return mockReply({
      sentences: [...sentences].map(([code, cited]) => ({ code, facts: cited })),
    });
  }
}

function mockReply(content: unknown): ProviderReply {
  return { source: "mock", servedModel: null, text: JSON.stringify(content) };
}
