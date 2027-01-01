import { useEffect, useState } from "react";
import { createLatestRequest } from "./latest-request.ts";
import type { ReadReply, RequestState } from "./latest-request.ts";

/**
 * `url` and `readReply` are read once. Give the component a `key` made of everything the answer
 * depends on: a change then remounts it, which aborts the request and drops the old answer.
 */
export function useLatestRequest<Query, Result>(
  url: string,
  readReply: ReadReply<Query, Result>,
): [RequestState<Query, Result>, (query: Query) => void] {
  const [state, setState] = useState<RequestState<Query, Result>>({ kind: "idle" });
  const [request] = useState(() =>
    createLatestRequest<Query, Result>({
      url,
      readReply,
      fetchImpl: (target, init) => fetch(target, init),
      onChange: setState,
    }),
  );
  useEffect(() => () => request.dispose(), [request]);
  return [state, (query) => void request.run(query)];
}
