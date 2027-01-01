import { MockGeminiProvider } from "../../../../src/ai/mock-provider.ts";
import { handleExplanationMockRequest } from "../../../../src/server/handle-explanation-mock.ts";
import { getRelease } from "../../../../src/server/release.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const provider = new MockGeminiProvider();

export function POST(request: Request): Promise<Response> {
  return handleExplanationMockRequest(request, getRelease, provider);
}
