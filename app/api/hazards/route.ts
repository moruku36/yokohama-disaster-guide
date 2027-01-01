import { handleHazardsRequest } from "../../../src/server/handle-hazards.ts";
import { getRelease } from "../../../src/server/release.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request): Promise<Response> {
  return handleHazardsRequest(request, getRelease);
}
