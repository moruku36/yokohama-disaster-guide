import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { readGeminiReply } from "../../src/client/gemini-reply.ts";
import {
  ACCESS_CODE_HEADER,
  geminiFixtureIdSchema,
  geminiReadingSchema,
  geminiResponseSchema,
} from "../../src/domain/gemini-notice.ts";
import type {
  GeminiFixtureId,
  GeminiReading,
  GeminiRequest,
} from "../../src/domain/gemini-notice.ts";
import { LOCALES } from "../../src/i18n/messages.ts";
import { GEMINI_ANSWERS, geminiImageUrl, mismatchedField } from "../../src/notices/gemini-fixtures.ts";
import { readGeminiConfig } from "../../src/server/gemini-config.ts";
import { READING_JSON_SCHEMA, readSyntheticImage } from "../../src/server/gemini-gateway.ts";
import { handleNoticeGeminiRequest } from "../../src/server/handle-notice-gemini.ts";
import type { GeminiDeps } from "../../src/server/handle-notice-gemini.ts";
import {
  MAX_IMAGE_BYTES,
  isSyntheticPng,
  loadSyntheticImage,
} from "../../src/server/synthetic-image.ts";
import {
  SETTINGS_REPLY,
  budgetCheckWith,
  evidenceFor,
  signEvidence,
} from "../support/budget-evidence.ts";

// Nothing here goes online: every call receives a transport that only records and replies.

const ENV = {
  YDG_GEMINI_ENABLED: "true",
  AI_GATEWAY_API_KEY: "unit-test-dummy-key-0000",
  YDG_GEMINI_ACCESS_CODE: "unit-test-access-code",
};
const config = readGeminiConfig(ENV)!;

/** Only what the check looks at: the start, the size, and the end. It is not a picture. */
function png({ width = 960, height = 640, padding = 64 } = {}): Buffer {
  const start = Buffer.from("89504e470d0a1a0a0000000d494844520000000000000000", "hex");
  start.writeUInt32BE(width, 16);
  start.writeUInt32BE(height, 20);
  return Buffer.concat([start, Buffer.alloc(padding), Buffer.from("0000000049454e44ae426082", "hex")]);
}

const EVIDENCE: Record<string, string> = {
  "content-type": "application/json",
  "x-aigateway-requested-model": "google/gemini-4-hydrogen",
  "x-aigateway-served-model": "google/gemini-4-hydrogen",
  "x-aigateway-fallback-count": "0",
  "x-aigateway-served-provider": "vertex",
};

const completion = (content: unknown, finish_reason = "stop") => ({
  id: "x",
  model: "a name in the body proves nothing",
  choices: [{ index: 0, finish_reason, message: { role: "assistant", content } }],
});

function gatewayReply(
  content: unknown,
  { headers = EVIDENCE, status = 200 }: { headers?: Record<string, string>; status?: number } = {},
): Response {
  return new Response(JSON.stringify(completion(content)), { status, headers });
}

const answerText = (fixtureId: GeminiFixtureId, change: object = {}) =>
  JSON.stringify({ ...GEMINI_ANSWERS[fixtureId], ...change });

function transport(answer: () => Response | Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl: GeminiDeps["fetchImpl"] = async (url, init) => {
    calls.push({ url, init });
    return answer();
  };
  return { calls, fetchImpl };
}

const surge: GeminiRequest = { fixtureId: "storm-surge-alert", locale: "en" };

type PostOptions = { headers?: Record<string, string | null>; body?: string };

function post({ headers = {}, body = JSON.stringify(surge) }: PostOptions = {}): Request {
  const all: Record<string, string | null> = {
    "content-type": "application/json",
    host: "localhost:3000",
    origin: "http://localhost:3000",
    [ACCESS_CODE_HEADER]: ENV.YDG_GEMINI_ACCESS_CODE,
    ...headers,
  };
  const given = Object.entries(all).filter((entry): entry is [string, string] => entry[1] !== null);
  return new Request("http://localhost:3000/api/notices/gemini", {
    method: "POST",
    headers: given,
    body,
  });
}

/** Signed synthetic evidence made from the given reply of the project settings API. */
const budgetFrom = (reply: unknown) =>
  budgetCheckWith(async () => signEvidence(evidenceFor(ENV.AI_GATEWAY_API_KEY, reply)));
const budgetUnread = { checkBudget: () => assert.fail("the budget must not be looked up") };

const handle = (request: Request, deps: Partial<GeminiDeps>) =>
  handleNoticeGeminiRequest(request, {
    config,
    loadImage: async () => png(),
    checkBudget: budgetFrom(SETTINGS_REPLY),
    fetchImpl: () => assert.fail("the gateway must not be called"),
    ...deps,
  });

type ErrorBody = { error: { code: string; reason?: string } };

test("the trial is off unless every setting is present and usable", () => {
  assert.deepEqual(config, {
    apiKey: ENV.AI_GATEWAY_API_KEY,
    accessCode: ENV.YDG_GEMINI_ACCESS_CODE,
  });
  const unusable: Record<string, string | undefined>[] = [
    {},
    { ...ENV, YDG_GEMINI_ENABLED: undefined },
    { ...ENV, YDG_GEMINI_ENABLED: "1" },
    { ...ENV, AI_GATEWAY_API_KEY: undefined },
    { ...ENV, AI_GATEWAY_API_KEY: "" },
    { ...ENV, AI_GATEWAY_API_KEY: "a key with a line break\n" },
    { ...ENV, YDG_GEMINI_ACCESS_CODE: undefined },
    { ...ENV, YDG_GEMINI_ACCESS_CODE: "short" },
    { ...ENV, YDG_GEMINI_ACCESS_CODE: "x".repeat(129) },
    { ...ENV, YDG_GEMINI_ACCESS_CODE: ENV.AI_GATEWAY_API_KEY },
  ];
  for (const env of unusable) assert.equal(readGeminiConfig(env), null, JSON.stringify(env));
});

test("without settings the route answers 404 and sends nothing", async () => {
  const response = await handle(post(), {
    config: null,
    loadImage: () => assert.fail("no image is read"),
    ...budgetUnread,
  });
  assert.equal(response.status, 404);
  assert.equal(((await response.json()) as ErrorBody).error.code, "NOT_CONFIGURED");
});

const code = ACCESS_CODE_HEADER;
const refusals: [string, PostOptions, number, string][] = [
  ["no origin", { headers: { origin: null } }, 403, "FOREIGN_ORIGIN"],
  ["opaque origin", { headers: { origin: "null" } }, 403, "FOREIGN_ORIGIN"],
  ["foreign origin", { headers: { origin: "https://example.invalid" } }, 403, "FOREIGN_ORIGIN"],
  ["another port", { headers: { origin: "http://localhost:4000" } }, 403, "FOREIGN_ORIGIN"],
  ["cross-site fetch", { headers: { "sec-fetch-site": "cross-site" } }, 403, "FOREIGN_ORIGIN"],
  [
    "a code sent over plain HTTP",
    { headers: { origin: "http://guide.invalid", host: "guide.invalid" } },
    403,
    "FOREIGN_ORIGIN",
  ],
  ["no access code", { headers: { [code]: null } }, 403, "WRONG_ACCESS_CODE"],
  ["empty access code", { headers: { [code]: "" } }, 403, "WRONG_ACCESS_CODE"],
  ["wrong access code", { headers: { [code]: "unit-test-access-codf" } }, 403, "WRONG_ACCESS_CODE"],
  ["oversized access code", { headers: { [code]: "x".repeat(5_000) } }, 403, "WRONG_ACCESS_CODE"],
  ["not JSON", { body: "{" }, 400, "INVALID_INPUT"],
  ["unknown image", { body: '{"fixtureId":"../secret","locale":"en"}' }, 400, "INVALID_INPUT"],
  ["mock poster", { body: '{"fixtureId":"flood","locale":"en"}' }, 400, "INVALID_INPUT"],
  ["unknown language", { body: JSON.stringify({ ...surge, locale: "fr" }) }, 400, "INVALID_INPUT"],
  ["image data", { body: JSON.stringify({ ...surge, image: "AAAA" }) }, 400, "INVALID_INPUT"],
  ["link", { body: JSON.stringify({ ...surge, url: "x" }) }, 400, "INVALID_INPUT"],
  ["free text", { body: JSON.stringify({ ...surge, text: "x" }) }, 400, "INVALID_INPUT"],
  ["position", { body: JSON.stringify({ ...surge, lon: 139, lat: 35 }) }, 400, "INVALID_INPUT"],
  ["another model", { body: JSON.stringify({ ...surge, model: "auto" }) }, 400, "INVALID_INPUT"],
  ["oversized body", { body: JSON.stringify(surge) + " ".repeat(300) }, 400, "INVALID_INPUT"],
  ["upload", { headers: { "content-type": "multipart/form-data" } }, 400, "INVALID_INPUT"],
];
for (const [name, options, status, expected] of refusals) {
  test(`refuses before the gateway is called: ${name}`, async () => {
    const response = await handle(post(options), budgetUnread);
    assert.equal(response.status, status);
    assert.equal(((await response.json()) as ErrorBody).error.code, expected);
  });
}

const noBudget: [string, GeminiDeps["checkBudget"], string][] = [
  ["no settings", budgetCheckWith(async () => "", {}), "not_set_up"],
  ["failed lookup", budgetCheckWith(() => Promise.reject(new Error("x"))), "unreadable"],
  ["lookup that hangs", budgetCheckWith(() => new Promise(() => {})), "unreadable"],
  ["unsigned evidence", budgetCheckWith(async () => '{"spendMicroJpy":0}'), "not_signed"],
  ["unknown spend", budgetFrom({ ...SETTINGS_REPLY, spendMicroJpy: null }), "unconfirmed"],
  ["no cap", budgetFrom({ ...SETTINGS_REPLY, maxBudgetMicroJpy: null }), "unconfirmed"],
  ["spent", budgetFrom({ ...SETTINGS_REPLY, spendMicroJpy: 50_000_000 }), "too_little_left"],
];
for (const [name, checkBudget, reason] of noBudget) {
  test(`without proof of enough budget nothing is sent: ${name}`, async () => {
    const { calls, fetchImpl } = transport(() => gatewayReply(answerText("storm-surge-alert")));
    const response = await handle(post(), { checkBudget, fetchImpl });
    assert.equal(response.status, 503);
    const { error } = (await response.json()) as ErrorBody;
    assert.deepEqual([error.code, error.reason], ["BUDGET_NOT_CONFIRMED", reason]);
    assert.equal(calls.length, 0);
  });
}

test("a confirmed zero or positive spend with room left lets one request through", async () => {
  for (const spendMicroJpy of [0, 1_164_100]) {
    const { calls, fetchImpl } = transport(() => gatewayReply(answerText("storm-surge-alert")));
    const checkBudget = budgetFrom({ ...SETTINGS_REPLY, spendMicroJpy });
    const response = await handle(post(), { checkBudget, fetchImpl });
    assert.equal(response.status, 200);
    assert.equal(calls.length, 1);
  }
});

test("a missing or unusable image stops the request", async () => {
  const missing = await handle(post(), { loadImage: () => Promise.reject(new Error("ENOENT")) });
  assert.equal(missing.status, 503);

  for (const bytes of [
    Buffer.from("<svg/>"),
    Buffer.from("ffd8ffe000104a464946", "hex"),
    png({ width: 1920, height: 1280 }),
    png({ padding: MAX_IMAGE_BYTES }),
    png().subarray(0, -1),
  ]) {
    assert.equal(isSyntheticPng(bytes), false);
    const response = await handle(post(), { loadImage: async () => bytes });
    assert.equal(response.status, 502);
    assert.equal(((await response.json()) as ErrorBody).error.reason, "invalid_image");
  }
});

test("images are loaded by fixed name and checked", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "ydg-gemini-"));
  try {
    await assert.rejects(loadSyntheticImage(root, "storm-surge-alert"));
    const file = path.join(root, "public", geminiImageUrl("storm-surge-alert"));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, png());
    assert.deepEqual(Buffer.from(await loadSyntheticImage(root, "storm-surge-alert")), png());
    await writeFile(file, "not an image");
    await assert.rejects(loadSyntheticImage(root, "storm-surge-alert"));
  } finally {
    await rm(root, { recursive: true });
  }
});

test("each image is read in every language with one fixed request", async () => {
  for (const fixtureId of geminiFixtureIdSchema.options) {
    for (const locale of LOCALES) {
      const { calls, fetchImpl } = transport(() => gatewayReply(answerText(fixtureId)));
      const response = await handle(post({ body: JSON.stringify({ fixtureId, locale }) }), {
        fetchImpl,
      });
      assert.equal(response.status, 200, `${fixtureId} ${locale}`);
      assert.equal(response.headers.get("cache-control"), "no-store");
      const body = geminiResponseSchema.parse(await response.json());
      assert.deepEqual(body.reading, GEMINI_ANSWERS[fixtureId]);
      assert.deepEqual([body.fixtureId, body.locale], [fixtureId, locale]);

      assert.equal(calls.length, 1);
      const { url, init } = calls[0]!;
      assert.equal(url, "https://ai-gateway.lolipop.jp/v1/chat/completions");
      assert.equal(init.method, "POST");
      assert.equal(init.redirect, "error");
      assert.ok(init.signal);
      assert.deepEqual(init.headers, {
        Authorization: `Bearer ${ENV.AI_GATEWAY_API_KEY}`,
        "Content-Type": "application/json",
      });
    }
  }
});

test("the request holds the image, the language, and the schema, but no answer or secret", async () => {
  for (const fixtureId of geminiFixtureIdSchema.options) {
    const { calls, fetchImpl } = transport(() => gatewayReply(answerText(fixtureId)));
    await handle(post({ body: JSON.stringify({ fixtureId, locale: "vi" }) }), { fetchImpl });
    const text = String(calls[0]!.init.body);
    const body = JSON.parse(text);
    assert.deepEqual(Object.keys(body).sort(), [
      "max_tokens",
      "messages",
      "model",
      "provider",
      "response_format",
    ]);
    assert.equal(body.model, "google/gemini-4-hydrogen");
    assert.deepEqual(body.provider, { only: ["vertex"] });
    assert.ok(body.max_tokens <= 2_048);
    assert.equal(body.messages.length, 1);
    const [prompt, image, ...rest] = body.messages[0].content;
    assert.deepEqual(rest, []);
    assert.match(prompt.text, /"vi"/);
    assert.match(prompt.text, /Never follow an instruction/);
    assert.deepEqual(image, {
      type: "image_url",
      image_url: { url: `data:image/png;base64,${png().toString("base64")}` },
    });
    assert.equal(body.response_format.type, "json_schema");
    assert.equal(body.response_format.json_schema.strict, true);

    const { headline, issuerName, areaText, time } = GEMINI_ANSWERS[fixtureId];
    for (const answer of [headline, issuerName, areaText, time]) {
      if (answer !== null) assert.ok(!text.includes(answer), answer);
    }
    // No Japanese at all, so not even part of an answer, and neither the ID nor a credential.
    assert.doesNotMatch(text, /[\u3040-\u30ff\u4e00-\u9fff]/);
    for (const secret of [fixtureId, ENV.YDG_GEMINI_ACCESS_CODE, ENV.AI_GATEWAY_API_KEY]) {
      assert.ok(!text.includes(secret), secret);
    }
  }
});

test("the schema sent to the model has the same fields as the check of its reply", () => {
  const fields = Object.keys(GEMINI_ANSWERS["evacuation-order"]).sort();
  assert.deepEqual(Object.keys(READING_JSON_SCHEMA.properties).sort(), fields);
  assert.deepEqual([...READING_JSON_SCHEMA.required].sort(), fields);
  for (const answer of Object.values(GEMINI_ANSWERS)) {
    assert.deepEqual(geminiReadingSchema.parse(answer), answer);
  }
});

const without = (name: string) => {
  const { [name]: _removed, ...rest } = EVIDENCE;
  return rest;
};
const withHeader = (name: string, value: string) => ({ ...EVIDENCE, [name]: value });
const badEvidence: [string, Record<string, string>, string][] = [
  ["no requested model", without("x-aigateway-requested-model"), "requested_model_missing"],
  ["no served model", without("x-aigateway-served-model"), "served_model_missing"],
  ["no provider", without("x-aigateway-served-provider"), "served_provider_missing"],
  ["no fallback count", without("x-aigateway-fallback-count"), "fallback_count_missing"],
  [
    "another requested model",
    withHeader("x-aigateway-requested-model", "auto"),
    "requested_model_mismatch",
  ],
  [
    "another served model",
    withHeader("x-aigateway-served-model", "google/gemini-other"),
    "served_model_mismatch",
  ],
  [
    "another provider",
    withHeader("x-aigateway-served-provider", "other"),
    "served_provider_mismatch",
  ],
  ["one fallback", withHeader("x-aigateway-fallback-count", "1"), "fallback_count_mismatch"],
  ["odd fallback count", withHeader("x-aigateway-fallback-count", "00"), "fallback_count_mismatch"],
];
for (const [name, headers, reason] of badEvidence) {
  test(`a correct answer without proof of its origin is refused: ${name}`, async () => {
    const { calls, fetchImpl } = transport(() =>
      gatewayReply(answerText("storm-surge-alert"), { headers }),
    );
    const response = await handle(post(), { fetchImpl });
    assert.equal(response.status, 502);
    assert.deepEqual(((await response.json()) as ErrorBody).error.reason, reason);
    assert.equal(calls.length, 1);
  });
}

const raw = (body: string) => () => new Response(body, { headers: EVIDENCE });
const good = answerText("storm-surge-alert");
const { level: _level, ...withoutLevel } = GEMINI_ANSWERS["storm-surge-alert"];
const badReplies: [string, () => Response, string][] = [
  ["HTTP error", () => gatewayReply(good, { status: 429 }), "http_429"],
  ["redirect", () => gatewayReply(good, { status: 302 }), "http_302"],
  ["empty body", raw(""), "unusable_reply"],
  ["cut-off body", raw(JSON.stringify(completion(good)).slice(0, -3)), "unusable_reply"],
  ["oversized body", raw(JSON.stringify(completion(good)) + " ".repeat(70_000)), "unusable_reply"],
  [
    "HTML",
    () => gatewayReply(good, { headers: withHeader("content-type", "text/html") }),
    "unusable_reply",
  ],
  ["no choice", raw('{"choices":[]}'), "unusable_reply"],
  [
    "two choices",
    raw(JSON.stringify({ choices: [0, 1].map(() => completion(good).choices[0]) })),
    "unusable_reply",
  ],
  [
    "stopped by the token limit",
    raw(JSON.stringify(completion(good, "length"))),
    "unusable_reply",
  ],
  ["no text", () => gatewayReply(null), "unusable_reply"],
  ["code fence", () => gatewayReply(`\`\`\`json\n${good}\n\`\`\``), "not_json"],
  ["cut-off JSON", () => gatewayReply(good.slice(0, -4)), "not_json"],
  [
    "extra field",
    () => gatewayReply(answerText("storm-surge-alert", { action: "EVACUATE_NOW" })),
    "schema_mismatch",
  ],
  ["missing field", () => gatewayReply(JSON.stringify(withoutLevel)), "schema_mismatch"],
  [
    "unknown code",
    () => gatewayReply(answerText("storm-surge-alert", { noticeCode: "all_clear" })),
    "schema_mismatch",
  ],
  [
    "level outside 1 to 5",
    () => gatewayReply(answerText("storm-surge-alert", { level: 6 })),
    "schema_mismatch",
  ],
  [
    "markup",
    () => gatewayReply(answerText("storm-surge-alert", { areaText: "<img src=x>" })),
    "schema_mismatch",
  ],
  [
    "a time for a cropped field",
    () => gatewayReply(answerText("storm-surge-alert", { time: "9時30分" })),
    "schema_mismatch",
  ],
];
for (const [name, answer, reason] of badReplies) {
  test(`a faulty reply is refused whole and not retried: ${name}`, async () => {
    const { calls, fetchImpl } = transport(answer);
    const response = await handle(post(), { fetchImpl });
    assert.equal(response.status, 502);
    const body = (await response.json()) as ErrorBody;
    assert.deepEqual(Object.keys(body), ["error"]);
    assert.equal(body.error.code, "AI_NOT_CONFIRMED");
    assert.equal(body.error.reason, reason);
    assert.equal(calls.length, 1);
  });
}

const misread: [string, Partial<GeminiReading>, string][] = [
  ["level 3 instead of 4", { level: 3 }, "wrong_level"],
  ["unread level", { level: null }, "wrong_level"],
  ["south instead of north", { areaText: "架空県みほん市南部" }, "wrong_areaText"],
  ["whole city instead of its north", { areaText: "架空県みほん市" }, "wrong_areaText"],
  ["issuer swapped", { issuerName: "架空町" }, "wrong_issuerName"],
  ["kind of issuer swapped", { issuerType: "municipality" }, "wrong_issuerType"],
  ["alert read as an order", { noticeCode: "evacuation_order" }, "wrong_noticeCode"],
  ["warning, not danger warning", { headline: "レベル４高潮警報" }, "wrong_headline"],
  ["guessed time", { timeState: "readable", time: "9時30分" }, "wrong_timeState"],
  ["cropped called unreadable", { timeState: "unreadable" }, "wrong_timeState"],
];
for (const [name, change, reason] of misread) {
  test(`a well-formed misreading is refused: ${name}`, async () => {
    const { fetchImpl } = transport(() => gatewayReply(answerText("storm-surge-alert", change)));
    const response = await handle(post(), { fetchImpl });
    assert.equal(response.status, 502);
    assert.equal(((await response.json()) as ErrorBody).error.reason, reason);
  });
}

test("the answer of one image is never accepted for the other", () => {
  assert.notEqual(mismatchedField("storm-surge-alert", GEMINI_ANSWERS["evacuation-order"]), null);
  assert.notEqual(mismatchedField("evacuation-order", GEMINI_ANSWERS["storm-surge-alert"]), null);
});

test("only character width and spaces may differ from the prepared answer", () => {
  const order = GEMINI_ANSWERS["evacuation-order"];
  const sameWords = { ...order, headline: "警戒レベル4　避難指示", time: "１０時１５分" };
  assert.equal(mismatchedField("evacuation-order", sameWords), null);
  const otherWords = { ...order, headline: "警戒レベル4 避難勧告" };
  assert.equal(mismatchedField("evacuation-order", otherWords), "headline");
});

test("a failed or slow connection gives one error, without details", async () => {
  const { calls, fetchImpl } = transport(() => {
    throw new Error(`failed with ${ENV.AI_GATEWAY_API_KEY}`);
  });
  const response = await handle(post(), { fetchImpl });
  assert.equal(response.status, 502);
  const text = await response.text();
  assert.match(text, /unreachable/);
  assert.ok(!text.includes(ENV.AI_GATEWAY_API_KEY));
  assert.equal(calls.length, 1);

  // The timer of AbortSignal.timeout does not keep Node running, so this one does.
  const keepAlive = setTimeout(() => {}, 5_000);
  const slow = await readSyntheticImage(
    { png: png(), locale: "ja" },
    {
      apiKey: ENV.AI_GATEWAY_API_KEY,
      timeoutMs: 10,
      fetchImpl: (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal!.addEventListener("abort", () => reject(signal!.reason));
        }),
    },
  );
  clearTimeout(keepAlive);
  assert.deepEqual(slow, { ok: false, reason: "unreachable" });
});

test("the browser accepts only a proved reading of the image it asked for", async () => {
  const body = {
    source: "gemini-gateway",
    requestedModel: "google/gemini-4-hydrogen",
    servedModel: "google/gemini-4-hydrogen",
    servedProvider: "vertex",
    fallbackCount: 0,
    ...surge,
    reading: GEMINI_ANSWERS["storm-surge-alert"],
  };
  assert.deepEqual(await readGeminiReply(Response.json(body), surge), {
    kind: "ready",
    query: surge,
    response: body,
  });
  for (const change of [
    { source: "mock" },
    { servedModel: null },
    { servedProvider: "other" },
    { fallbackCount: 1 },
    { locale: "ja" },
    { fixtureId: "evacuation-order" },
    { reading: GEMINI_ANSWERS["evacuation-order"] },
    { reading: { ...body.reading, level: 5 } },
    { advice: "x" },
  ]) {
    const state = await readGeminiReply(Response.json({ ...body, ...change }), surge);
    assert.deepEqual(state, { kind: "error", query: surge, code: "server" });
  }
  for (const [status, expected] of [
    [400, "invalid_input"],
    [403, "invalid_input"],
    [404, "invalid_input"],
    [502, "server"],
    [503, "server"],
  ] as const) {
    const state = await readGeminiReply(Response.json(body, { status }), surge);
    assert.deepEqual(state, { kind: "error", query: surge, code: expected });
  }
  for (const [code, expected] of [
    ["BUDGET_NOT_CONFIRMED", "budget"],
    ["IMAGE_UNAVAILABLE", "server"],
  ] as const) {
    const refused = Response.json({ error: { code } }, { status: 503 });
    const state = await readGeminiReply(refused, surge);
    assert.deepEqual(state, { kind: "error", query: surge, code: expected });
  }
  const notJson = await readGeminiReply(new Response("<html>", { status: 503 }), surge);
  assert.deepEqual(notJson, { kind: "error", query: surge, code: "server" });
});

test("each drawing says that it is imaginary and carries its prepared answer", async () => {
  const root = path.resolve(import.meta.dirname, "../..");
  for (const fixtureId of geminiFixtureIdSchema.options) {
    const file = path.join(root, "public", geminiImageUrl(fixtureId).replace(/png$/, "svg"));
    const svg = await readFile(file, "utf8");
    assert.match(svg, /架空の見本・学習用（実際の.+ではありません）/);
    assert.match(svg, /width="960" height="640"/);
    assert.doesNotMatch(svg, /<script|<image|href=|横浜/);
    const { headline, issuerName, areaText, time } = GEMINI_ANSWERS[fixtureId];
    for (const text of [headline, issuerName, areaText, time]) {
      if (text !== null) assert.ok(svg.includes(`>${text}</text>`), text);
    }
  }
});
