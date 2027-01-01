import type { ErrorCode, ErrorResponse } from "../domain/schema.ts";
import type { MessageKey } from "../i18n/messages.ts";

/** Returns undefined, which fails validation, for anything that is not a small JSON body. */
export async function readSmallJson(
  message: Request | Response,
  maxBytes: number,
): Promise<unknown> {
  const mediaType = message.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json" || !message.body) return undefined;

  const decoder = new TextDecoder("utf-8", { fatal: true });
  const reader = message.body.getReader();
  let received = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxBytes) {
        await reader.cancel();
        return undefined;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return undefined;
  }
}

export function reply(status: number, body: unknown): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function errorReply(
  status: number,
  code: ErrorCode,
  messageKey: MessageKey,
  retryable = false,
): Response {
  const body: ErrorResponse = {
    error: { code, messageKey, retryable, requestId: crypto.randomUUID() },
  };
  return reply(status, body);
}
