import { hazardResponseSchema } from "../domain/schema.ts";
import type { HazardQuery, HazardResponse } from "../domain/schema.ts";
import { createLatestRequest } from "./latest-request.ts";
import type { RequestState } from "./latest-request.ts";

export type LookupState = RequestState<HazardQuery, HazardResponse>;

export type LookupController = {
  lookup(query: HazardQuery): Promise<void>;
  dispose(): void;
};

type Options = {
  fetchImpl: (url: string, init: RequestInit) => Promise<Response>;
  onChange: (state: LookupState) => void;
  timeoutMs?: number;
};

export function createLookupController(options: Options): LookupController {
  const { run, dispose } = createLatestRequest({ ...options, url: "/api/hazards", readReply });
  return { lookup: run, dispose };
}

async function readReply(reply: Response, query: HazardQuery): Promise<LookupState> {
  if (reply.status === 400) return { kind: "error", query, code: "invalid_input" };
  // 503 carries a normal body whose flood fact is `data_unavailable`.
  if (reply.status === 200 || reply.status === 503) {
    const response = hazardResponseSchema.safeParse(await reply.json());
    if (response.success) return { kind: "ready", query, response: response.data };
  }
  return { kind: "error", query, code: "server" };
}
