import { hazardResponseSchema } from "../domain/schema.ts";
import type { HazardQuery, HazardResponse } from "../domain/schema.ts";

export type LookupErrorCode = "network" | "timeout" | "server" | "invalid_input";

export type LookupState =
  | { kind: "idle" }
  | { kind: "loading"; query: HazardQuery }
  | { kind: "ready"; query: HazardQuery; response: HazardResponse }
  | { kind: "error"; query: HazardQuery; code: LookupErrorCode };

export type LookupController = {
  lookup(query: HazardQuery): Promise<void>;
  dispose(): void;
};

type Options = {
  fetchImpl: (url: string, init: RequestInit) => Promise<Response>;
  onChange: (state: LookupState) => void;
  timeoutMs?: number;
};

/** Keeps only the newest lookup: starting one aborts the previous and silences its result. */
export function createLookupController({
  fetchImpl,
  onChange,
  timeoutMs = 10_000,
}: Options): LookupController {
  let active: AbortController | null = null;

  async function lookup(query: HazardQuery): Promise<void> {
    active?.abort();
    const request = new AbortController();
    active = request;
    const publish = (state: LookupState) => {
      if (active === request) onChange(state);
    };
    const timer = setTimeout(() => request.abort(), timeoutMs);

    publish({ kind: "loading", query });
    try {
      const reply = await fetchImpl("/api/hazards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(query),
        cache: "no-store",
        signal: request.signal,
      });
      publish(await readReply(reply, query));
    } catch {
      // `publish` ignores superseded requests, so an abort seen here is always the timeout.
      publish({ kind: "error", query, code: request.signal.aborted ? "timeout" : "network" });
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    lookup,
    dispose() {
      const request = active;
      active = null;
      request?.abort();
    },
  };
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
