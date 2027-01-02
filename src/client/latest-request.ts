export type RequestErrorCode = "network" | "timeout" | "server" | "invalid_input";

/** `Extra` names errors that only one kind of request can end with. */
export type RequestState<Query, Result, Extra extends string = never> =
  | { kind: "idle" }
  | { kind: "loading"; query: Query }
  | { kind: "ready"; query: Query; response: Result }
  | { kind: "error"; query: Query; code: RequestErrorCode | Extra };

export type LatestRequest<Query> = {
  run(query: Query): Promise<void>;
  dispose(): void;
};

export type ReadReply<Query, Result, Extra extends string = never> = (
  reply: Response,
  query: Query,
) => Promise<RequestState<Query, Result, Extra>>;

type Options<Query, Result, Extra extends string> = {
  url: string;
  readReply: ReadReply<Query, Result, Extra>;
  fetchImpl: (url: string, init: RequestInit) => Promise<Response>;
  onChange: (state: RequestState<Query, Result, Extra>) => void;
  timeoutMs?: number;
};

/** Keeps only the newest request: starting one aborts the previous and silences its result. */
export function createLatestRequest<Query, Result, Extra extends string = never>({
  url,
  readReply,
  fetchImpl,
  onChange,
  timeoutMs = 10_000,
}: Options<Query, Result, Extra>): LatestRequest<Query> {
  let active: AbortController | null = null;

  async function run(query: Query): Promise<void> {
    active?.abort();
    const request = new AbortController();
    active = request;
    const publish = (state: RequestState<Query, Result, Extra>) => {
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
