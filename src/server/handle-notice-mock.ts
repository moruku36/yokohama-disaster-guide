import type { GeminiProvider, ProviderReply } from "../ai/provider.ts";
import { verifyNotice } from "../ai/verify.ts";
import { noticeRequestSchema } from "../domain/notice.ts";
import type { NoticeResponse } from "../domain/notice.ts";
import { errorReply, readSmallJson, reply } from "./http.ts";

/** Room for the two short allowlisted values, and nothing else. */
const MAX_NOTICE_BYTES = 256;

export async function handleNoticeMockRequest(
  request: Request,
  provider: GeminiProvider,
): Promise<Response> {
  const input = noticeRequestSchema.safeParse(await readSmallJson(request, MAX_NOTICE_BYTES));
  if (!input.success) return errorReply(400, "INVALID_INPUT", "mockError_invalid_input");

  let answer: ProviderReply;
  try {
    answer = await provider.readNotice(input.data);
  } catch {
    return errorReply(503, "AI_UNAVAILABLE", "mockError_server", true);
  }
  const reading = verifyNotice(answer, input.data);
  if (!reading.ok) return errorReply(502, "AI_INVALID_OUTPUT", "mockError_server");

  const body: NoticeResponse = {
    source: answer.source,
    servedModel: answer.servedModel,
    ...input.data,
    ...reading.value,
  };
  return reply(200, body);
}
