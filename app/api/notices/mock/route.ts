import { MockGeminiProvider } from "../../../../src/ai/mock-provider.ts";
import { handleNoticeMockRequest } from "../../../../src/server/handle-notice-mock.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const provider = new MockGeminiProvider();

export function POST(request: Request): Promise<Response> {
  return handleNoticeMockRequest(request, provider);
}
