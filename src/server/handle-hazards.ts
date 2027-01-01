import { buildHazardResponse } from "../domain/hazards.ts";
import type { Release } from "../domain/release.ts";
import { hazardQuerySchema } from "../domain/schema.ts";
import type { HazardQuery, HazardResponse } from "../domain/schema.ts";
import { errorReply, readSmallJson, reply } from "./http.ts";

export const MAX_QUERY_BYTES = 1024;

/** Coordinates arrive in the body only, and are neither logged nor echoed back. */
export async function handleHazardsRequest(
  request: Request,
  getRelease: () => Promise<Release | null>,
): Promise<Response> {
  const query = hazardQuerySchema.safeParse(await readSmallJson(request, MAX_QUERY_BYTES));
  if (!query.success) return errorReply(400, "INVALID_INPUT", "error_invalid_input");
  const response = evaluateOrUnavailable(await getRelease(), query.data);
  return reply(response.dataRelease === null ? 503 : 200, response);
}

/** A geometry failure during lookup means the data cannot be trusted, not "no result". */
export function evaluateOrUnavailable(
  release: Release | null,
  query: HazardQuery,
): HazardResponse {
  try {
    return buildHazardResponse(release, query);
  } catch {
    return buildHazardResponse(null, query);
  }
}
