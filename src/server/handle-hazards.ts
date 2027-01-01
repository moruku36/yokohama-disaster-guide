import { buildHazardResponse } from "../domain/hazards.ts";
import type { Release } from "../domain/release.ts";
import { hazardQuerySchema } from "../domain/schema.ts";
import type { ErrorResponse, HazardQuery, HazardResponse } from "../domain/schema.ts";

const MAX_BODY_BYTES = 1024;

/** Coordinates arrive in the body only, and are neither logged nor echoed back. */
export async function handleHazardsRequest(
  request: Request,
  getRelease: () => Promise<Release | null>,
): Promise<Response> {
  const query = hazardQuerySchema.safeParse(await readSmallJson(request));
  if (!query.success) {
    return reply(400, {
      error: {
        code: "INVALID_INPUT",
        messageKey: "error_invalid_input",
        retryable: false,
        requestId: crypto.randomUUID(),
      },
    });
  }
  const response = evaluateOrUnavailable(await getRelease(), query.data);
  return reply(response.dataRelease === null ? 503 : 200, response);
}

/** A geometry failure during lookup means the data cannot be trusted, not "no result". */
function evaluateOrUnavailable(release: Release | null, query: HazardQuery): HazardResponse {
  try {
    return buildHazardResponse(release, query);
  } catch {
    return buildHazardResponse(null, query);
  }
}

/** Returns undefined, which fails validation, for anything that is not a small JSON body. */
async function readSmallJson(request: Request): Promise<unknown> {
  const mediaType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json" || !request.body) return undefined;

  const decoder = new TextDecoder("utf-8", { fatal: true });
  const reader = request.body.getReader();
  let received = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > MAX_BODY_BYTES) {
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

function reply(status: number, body: HazardResponse | ErrorResponse): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
