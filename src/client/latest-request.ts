export type RequestErrorCode = "network" | "timeout" | "server" | "invalid_input";

export type RequestState<Query, Result> =
  | { kind: "idle" }
  | { kind: "loading"; query: Query }
  | { kind: "ready"; query: Query; response: Result }
  | { kind: "error"; query: Query; code: RequestErrorCode };

export type LatestRequest<Query> = {
  run(query: Query): Promise<void>;
  dispose(): void;
};

export type ReadReply<Query, Result> = (
  reply: Response,
  query: Query,
) => Promise<RequestState<Query, Result>>;

type Options<Query, Result> = {
  url: string;
  readReply: ReadReply<Query, Result>;
  fetchImpl: (url: string, init: RequestInit) => Promise<Response>;
  onChange: (state: RequestState<Query, Result>) => void;
  timeoutMs?: number;
};

/** Keeps only the newest request: starting one aborts the previous and silences its result. */
export function createLatestRequest<Query, Result>({
  url,
  readReply,
  fetchImpl,
  onChange,
  timeoutMs = 10_000,
}: Options<Query, Result>): LatestRequest<Query> {
  let active: AbortController | null = null;

  async function run(query: Query): Promise<void> {
    active?.abort();
    const request = new AbortController();
    active = request;
    const publish = (state: RequestState<Query, Result>) => {
      if (active === request) onChange(state);
    };
    const timer = setTimeout(() => request.abort(), timeoutMs);

    publish({ kind: "loading", query });
    try {
      const reply = await fetchImpl(url, {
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
    run,
    dispose() {
      const request = active;
      active = null;
      request?.abort();
    },
  };
}
