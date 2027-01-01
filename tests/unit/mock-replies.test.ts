import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { createLatestRequest } from "../../src/client/latest-request.ts";
import type { RequestState } from "../../src/client/latest-request.ts";
import { readExplanationReply, readNoticeReply } from "../../src/client/mock-replies.ts";
import type { ExplanationRequest, ExplanationResponse } from "../../src/domain/explanation.ts";
import { buildHazardResponse } from "../../src/domain/hazards.ts";
import type { NoticeRequest, NoticeResponse } from "../../src/domain/notice.ts";
import type { HazardResponse } from "../../src/domain/schema.ts";
import { preparedReading } from "../../src/notices/readings.ts";

const query: NoticeRequest = { fixtureId: "flood", locale: "en" };

function noticeReply({ fixtureId, locale }: NoticeRequest): NoticeResponse {
  return {
    source: "mock",
    servedModel: null,
    fixtureId,
    locale,
    ...preparedReading(fixtureId, locale),
  };
}

test("the browser accepts only a mock reading of the poster and language it asked for", async () => {
  const good = noticeReply(query);
  const accepted = await readNoticeReply(Response.json(good), query);
  assert.deepEqual(accepted, { kind: "ready", query, response: good });

  const rejected: unknown[] = [
    noticeReply({ ...query, fixtureId: "tsunami" }),
    noticeReply({ ...query, locale: "ja" }),
    { ...good, ...preparedReading("tsunami", "en") },
    { ...good, source: "gemini" },
    { ...good, servedModel: "some-model" },
    { ...good, actions: [{ code: "CHECK_OFFICIAL_INFO", segmentId: "S1", quote: "安全" }] },
    {},
  ];
  for (const body of rejected) {
    assert.deepEqual(await readNoticeReply(Response.json(body), query), {
      kind: "error",
      query,
      code: "server",
    });
  }
});

test("the browser shows no reading for an error reply", async () => {
  const body = noticeReply(query);
  for (const [status, code] of [
    [400, "invalid_input"],
    [502, "server"],
    [503, "server"],
  ] as const) {
    const state = await readNoticeReply(Response.json(body, { status }), query);
    assert.deepEqual(state, { kind: "error", query, code });
  }
});

test("the browser accepts only an explanation of the facts on screen", async () => {
  const point = { lon: 0, lat: 0, uncertaintyM: 0 };
  const shown: HazardResponse = { ...buildHazardResponse(null, point), dataRelease: "release-1" };
  const asked: ExplanationRequest = { ...point, locale: "ja" };
  const good: ExplanationResponse = {
    source: "mock",
    servedModel: null,
    locale: "ja",
    dataRelease: "release-1",
    sentences: [
      { code: "DATA_UNAVAILABLE", facts: [{ factId: "F1", categoryCode: null }] },
      {
        code: "HAZARD_NOT_LOADED",
        facts: [
          { factId: "F2", categoryCode: null },
          { factId: "F3", categoryCode: null },
        ],
      },
    ],
  };
  const read = readExplanationReply(shown);
  assert.equal((await read(Response.json(good), asked)).kind, "ready");
  for (const body of [
    { ...good, dataRelease: "release-2" },
    { ...good, locale: "en" },
    { ...good, sentences: good.sentences.slice(1) },
    { ...good, source: "gemini" },
  ]) {
    assert.equal((await read(Response.json(body), asked)).kind, "error");
  }
});

test("repeated reads keep only the newest answer", async () => {
  const states: RequestState<NoticeRequest, NoticeResponse>[] = [];
  const answers: ((response: Response) => void)[] = [];
  const urls: string[] = [];
  const request = createLatestRequest({
    url: "/api/notices/mock",
    readReply: readNoticeReply,
    fetchImpl: (url) => {
      urls.push(url);
      return new Promise((resolve) => answers.push(resolve));
    },
    onChange: (state) => states.push(state),
  });
  const newest: NoticeRequest = { fixtureId: "schedule", locale: "ja" };
  const older = request.run(query);
  const newer = request.run(newest);
  answers[1]?.(Response.json(noticeReply(newest)));
  await newer;
  answers[0]?.(Response.json(noticeReply(query)));
  await older;
  const last = states.at(-1);
  assert.ok(last?.kind === "ready" && last.query === newest);
  assert.deepEqual(urls, ["/api/notices/mock", "/api/notices/mock"]);
});

test("only the two server files of the Gemini trial name a model endpoint or key", async () => {
  const forbidden =
    /ai-gateway\.|generativelanguage|googleapis|@google\/|API_KEY|Bearer |type="file"/;
  const allowed = new Map([
    ["src/server/gemini-config.ts", ["API_KEY"]],
    ["src/server/gemini-gateway.ts", ["ai-gateway.", "Bearer "]],
  ]);
  const root = path.resolve(import.meta.dirname, "../..");
  for (const folder of ["src", "app"]) {
    for (const entry of await readdir(path.join(root, folder), { recursive: true })) {
      if (!/\.tsx?$/.test(entry)) continue;
      const file = `${folder}/${entry}`;
      const source = await readFile(path.join(root, file), "utf8");
      const found = source.match(new RegExp(forbidden, "g")) ?? [];
      assert.deepEqual([...new Set(found)].sort(), (allowed.get(file) ?? []).sort(), file);
      if (entry.startsWith("ai")) assert.doesNotMatch(source, /fetch\(|process\.env/, entry);
      // Code that reaches the browser, and the mock, never import anything from the server folder.
      if (folder === "src" && !entry.startsWith("server")) {
        assert.doesNotMatch(source, /from "[./]*server\//, file);
      }
    }
  }
});
