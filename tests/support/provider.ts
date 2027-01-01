import type { GeminiProvider, ProviderReply } from "../../src/ai/provider.ts";

export function mockText(text: string): ProviderReply {
  return { source: "mock", servedModel: null, text };
}

/** Answers every call with the same text, as a faulty provider might. */
export function providerReplying(text: string): GeminiProvider {
  return {
    readNotice: async () => mockText(text),
    explain: async () => mockText(text),
  };
}

const notCalled = async (): Promise<never> => {
  throw new Error("the provider must not be called");
};
export const unusedProvider: GeminiProvider = { readNotice: notCalled, explain: notCalled };

export function jsonPost(body: string, contentType = "application/json"): Request {
  return new Request("http://localhost/api/mock", {
    method: "POST",
    headers: { "Content-Type": contentType },
    body,
  });
}
