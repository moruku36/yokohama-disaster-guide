import assert from "node:assert/strict";
import { test } from "node:test";
import { createLookupController } from "../../src/client/lookup-controller.ts";
import type { LookupState } from "../../src/client/lookup-controller.ts";
import { buildHazardResponse } from "../../src/domain/hazards.ts";
import type { HazardQuery } from "../../src/domain/schema.ts";

const first: HazardQuery = { lon: 140.01, lat: 30.01, uncertaintyM: 0 };
const second: HazardQuery = { lon: 140.02, lat: 30.02, uncertaintyM: 0 };

function unavailableReply(query: HazardQuery): Response {
  return Response.json(buildHazardResponse(null, query), { status: 503 });
}

/** A fetch that stays pending until the caller answers it, and rejects when aborted. */
function pendingFetch() {
  const calls: { init: RequestInit; answer: (response: Response) => void }[] = [];
  const fetchImpl = (_url: string, init: RequestInit) =>
    new Promise<Response>((resolve, reject) => {
      init.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      calls.push({ init, answer: resolve });
    });
  return { calls, fetchImpl };
}

test("sends coordinates only in a POST body", async () => {
  const urls: string[] = [];
  let sent: RequestInit | undefined;
  const controller = createLookupController({
    fetchImpl: async (url, init) => {
      urls.push(url);
      sent = init;
      return unavailableReply(first);
    },
    onChange: () => {},
  });
  await controller.lookup(first);
  assert.deepEqual(urls, ["/api/hazards"]);
  assert.equal(sent?.method, "POST");
  assert.deepEqual(JSON.parse(String(sent?.body)), first);
});

test("a newer lookup aborts the older one and its result is never shown", async () => {
  const states: LookupState[] = [];
  const { calls, fetchImpl } = pendingFetch();
  const controller = createLookupController({ fetchImpl, onChange: (s) => states.push(s) });

  const older = controller.lookup(first);
  const newer = controller.lookup(second);
  assert.equal(calls[0]?.init.signal?.aborted, true);
  assert.equal(calls[1]?.init.signal?.aborted, false);
  calls[1]?.answer(unavailableReply(second));
  await Promise.all([older, newer]);

  assert.deepEqual(
    states.map((state) => [state.kind, state.kind === "idle" ? null : state.query]),
    [
      ["loading", first],
      ["loading", second],
      ["ready", second],
    ],
  );
});

test("a late reply that ignores the abort is still dropped", async () => {
  const states: LookupState[] = [];
  const answers: ((response: Response) => void)[] = [];
  const controller = createLookupController({
    fetchImpl: () => new Promise((resolve) => answers.push(resolve)),
    onChange: (state) => states.push(state),
  });
  const older = controller.lookup(first);
  const newer = controller.lookup(second);
  answers[1]?.(unavailableReply(second));
  await newer;
  answers[0]?.(unavailableReply(first));
  await older;
  const last = states.at(-1);
  assert.ok(last?.kind === "ready" && last.query === second);
});

async function finalState(
  fetchImpl: (url: string, init: RequestInit) => Promise<Response>,
  timeoutMs?: number,
): Promise<LookupState | undefined> {
  const states: LookupState[] = [];
  const controller = createLookupController({
    fetchImpl,
    onChange: (state) => states.push(state),
    timeoutMs,
  });
  await controller.lookup(first);
  return states.at(-1);
}

test("reports failures without a result", async () => {
  const cases = [
    { code: "network", reply: () => Promise.reject(new Error("offline")) },
    { code: "server", reply: async () => new Response("{}", { status: 500 }) },
    { code: "server", reply: async () => Response.json({ unexpected: true }) },
    { code: "invalid_input", reply: async () => Response.json({}, { status: 400 }) },
  ];
  for (const { code, reply } of cases) {
    assert.deepEqual(await finalState(reply), { kind: "error", query: first, code });
  }
});

test("reports a timeout", async () => {
  const { fetchImpl } = pendingFetch();
  assert.deepEqual(await finalState(fetchImpl, 5), {
    kind: "error",
    query: first,
    code: "timeout",
  });
});

test("dispose stops updates", async () => {
  const states: LookupState[] = [];
  const { fetchImpl } = pendingFetch();
  const controller = createLookupController({ fetchImpl, onChange: (s) => states.push(s) });
  const running = controller.lookup(first);
  controller.dispose();
  await running;
  assert.deepEqual(
    states.map((state) => state.kind),
    ["loading"],
  );
});
