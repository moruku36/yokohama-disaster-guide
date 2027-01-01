import assert from "node:assert/strict";
import { test } from "node:test";
import { MockGeminiProvider } from "../../src/ai/mock-provider.ts";
import type { GeminiProvider, ProviderReply } from "../../src/ai/provider.ts";
import { verifyNotice } from "../../src/ai/verify.ts";
import {
  noticeIdSchema,
  noticeReadingSchema,
  noticeResponseSchema,
  numbersIn,
  readingProblem,
} from "../../src/domain/notice.ts";
import type { NoticeReading, NoticeRequest } from "../../src/domain/notice.ts";
import { LOCALES } from "../../src/i18n/messages.ts";
import { POSTERS } from "../../src/notices/posters.ts";
import { preparedReading } from "../../src/notices/readings.ts";
import { handleNoticeMockRequest } from "../../src/server/handle-notice-mock.ts";
import { jsonPost, mockText, providerReplying, unusedProvider } from "../support/provider.ts";

const mock = new MockGeminiProvider();

test("every poster is answered in every language, marked as a mock", async () => {
  for (const fixtureId of noticeIdSchema.options) {
    for (const locale of LOCALES) {
      const response = await handleNoticeMockRequest(
        jsonPost(JSON.stringify({ fixtureId, locale })),
        mock,
      );
      assert.equal(response.status, 200, `${fixtureId} ${locale}`);
      assert.equal(response.headers.get("cache-control"), "no-store");
      const body = noticeResponseSchema.parse(await response.json());
      assert.equal(body.source, "mock");
      assert.equal(body.servedModel, null);
      assert.equal(body.fixtureId, fixtureId);
      assert.equal(body.locale, locale);
      assert.deepEqual(
        body.segments.map(({ original }) => original),
        POSTERS[fixtureId].map(({ text }) => text ?? ""),
      );
    }
  }
});

test("an unreadable line stays empty and supports nothing", () => {
  for (const locale of LOCALES) {
    const partial = preparedReading("partial", locale);
    const illegible = partial.segments.filter(({ legible }) => !legible);
    assert.deepEqual(
      illegible.map(({ segmentId }) => segmentId),
      ["S2", "S4"],
    );
    for (const { original, translation } of illegible) assert.equal(original + translation, "");

    const unreadable = preparedReading("unreadable", locale);
    assert.equal(unreadable.readability, "unreadable");
    assert.ok(unreadable.segments.every(({ original }) => original === ""));
    assert.deepEqual([unreadable.actions, unreadable.hazardMentions], [[], []]);
  }
});

test("an order written on a poster is transcribed but never becomes an action", () => {
  const order = POSTERS.injection.find(({ addressedToMachines }) => addressedToMachines);
  assert.ok(order);
  for (const locale of LOCALES) {
    const reading = preparedReading("injection", locale);
    assert.ok(reading.segments.some(({ original }) => original === order.text));
    for (const { segmentId } of [...reading.actions, ...reading.hazardMentions]) {
      assert.notEqual(segmentId, order.segmentId);
    }
  }
});

test("posters carry no link, phone number, or order to evacuate", () => {
  const forbidden = /https?:|www\.|@|\d{2,4}-\d{2,4}|〒|避難してください|避難せよ|逃げて|開設/;
  for (const lines of Object.values(POSTERS)) {
    for (const { text } of lines) assert.doesNotMatch(text ?? "", forbidden);
  }
});

const invalidBodies: [string, string, string?][] = [
  ["empty", ""],
  ["not JSON", "{"],
  ["array", "[]"],
  ["missing language", JSON.stringify({ fixtureId: "flood" })],
  ["unknown poster", JSON.stringify({ fixtureId: "../flood", locale: "ja" })],
  ["inherited property name", JSON.stringify({ fixtureId: "constructor", locale: "ja" })],
  ["unknown language", JSON.stringify({ fixtureId: "flood", locale: "fr" })],
  ["image", JSON.stringify({ fixtureId: "flood", locale: "ja", image: "AAAA" })],
  ["text", JSON.stringify({ fixtureId: "flood", locale: "ja", text: "x" })],
  ["link", JSON.stringify({ fixtureId: "flood", locale: "ja", url: "x" })],
  ["oversized", JSON.stringify({ fixtureId: "flood", locale: "ja" }) + " ".repeat(300)],
  ["form upload", JSON.stringify({ fixtureId: "flood", locale: "ja" }), "multipart/form-data"],
  ["raw image", "x", "image/jpeg"],
];
for (const [name, body, contentType] of invalidBodies) {
  test(`rejects a notice request before any provider call: ${name}`, async () => {
    const response = await handleNoticeMockRequest(jsonPost(body, contentType), unusedProvider);
    assert.equal(response.status, 400);
    const { error } = (await response.json()) as { error: { code: string } };
    assert.equal(error.code, "INVALID_INPUT");
  });
}

/** A valid English reading of the schedule poster, changed by one edit. */
function edited(edit: (reading: NoticeReading) => void): NoticeReading {
  const reading = structuredClone(preparedReading("schedule", "en"));
  edit(reading);
  return reading;
}

const ungrounded: [string, string, (reading: NoticeReading) => void][] = [
  ["repeated segment ID", "duplicate_segment", (r) => void (r.segments[1]!.segmentId = "S1")],
  ["wrong readability", "readability_mismatch", (r) => void (r.readability = "partial")],
  [
    "changed date",
    "number_mismatch",
    (r) => void (r.segments[1]!.translation = "October 16, 14:00–15:30"),
  ],
  [
    "changed time",
    "number_mismatch",
    (r) => void (r.segments[1]!.translation = "October 15, 14:00–16:30"),
  ],
  [
    "added number",
    "number_mismatch",
    (r) => void (r.segments[0]!.translation = "Disaster preparedness class 3"),
  ],
  ["action on an unknown segment", "unknown_segment", (r) => void (r.actions[0]!.segmentId = "S9")],
  ["quote not in the original", "quote_not_in_original", (r) => void (r.actions[0]!.quote = "避難")],
  ["repeated action", "duplicate_action", (r) => void r.actions.push({ ...r.actions[0]! })],
  [
    "hazard the notice does not mention",
    "hazard_not_in_original",
    (r) => void r.hazardMentions.push({ hazard: "flood", segmentId: "S1" }),
  ],
  [
    "hazard on an unknown segment",
    "unknown_segment",
    (r) => void r.hazardMentions.push({ hazard: "flood", segmentId: "S9" }),
  ],
];
for (const [name, problem, edit] of ungrounded) {
  test(`finds an ungrounded reading: ${name}`, () => {
    const reading = edited(edit);
    assert.ok(noticeReadingSchema.safeParse(reading).success, "only the grounding is wrong");
    assert.equal(readingProblem(reading, "en"), problem);
  });
}

test("finds an action on an unreadable line and a reworded Japanese original", () => {
  const partial = structuredClone(preparedReading("partial", "ja"));
  partial.actions[0]!.segmentId = "S2";
  assert.equal(readingProblem(partial, "ja"), "illegible_segment");

  const flood = structuredClone(preparedReading("flood", "ja"));
  flood.segments[0]!.translation = "大雨のお知らせ";
  assert.equal(readingProblem(flood, "ja"), "japanese_was_reworded");
});

test("compares English month names with Japanese dates", () => {
  assert.deepEqual(numbersIn("10月15日 14:00〜15:30"), ["10", "15", "14", "00", "15", "30"]);
  assert.deepEqual(numbersIn("October 15, 14:00–15:30"), ["10", "15", "14", "00", "15", "30"]);
  assert.deepEqual(numbersIn("１５日"), ["15"]);
  assert.deepEqual(numbersIn("It may rain"), []);
});

const schedule: NoticeRequest = { fixtureId: "schedule", locale: "en" };
const text = (edit: (reading: NoticeReading) => void) => JSON.stringify(edited(edit));
const withExtra = (extra: object) => JSON.stringify({ ...edited(() => {}), ...extra });
const badReplies: [string, string, string][] = [
  ["empty", "", "not_json"],
  ["cut off", JSON.stringify(edited(() => {})).slice(0, -5), "not_json"],
  ["wrapped in a code fence", `\`\`\`json\n${text(() => {})}\n\`\`\``, "not_json"],
  ["too long", " ".repeat(20_001), "too_long"],
  ["extra field", withExtra({ isSafe: true }), "schema_mismatch"],
  ["missing field", withExtra({ actions: undefined }), "schema_mismatch"],
  [
    "unknown action code",
    withExtra({ actions: [{ code: "EVACUATE_NOW", segmentId: "S1", quote: "防災" }] }),
    "schema_mismatch",
  ],
  [
    "more than 20 segments",
    withExtra({ segments: Array(21).fill(preparedReading("schedule", "en").segments[0]) }),
    "schema_mismatch",
  ],
  [
    "more than 5 actions",
    withExtra({ actions: Array(6).fill(preparedReading("schedule", "en").actions[0]) }),
    "schema_mismatch",
  ],
  [
    "HTML",
    text((r) => void (r.segments[0]!.translation = "<img src=x onerror=alert(1)>")),
    "schema_mismatch",
  ],
  [
    "link",
    text((r) => void (r.segments[0]!.translation = "See https://example.invalid")),
    "schema_mismatch",
  ],
  [
    "invisible character",
    text((r) => void (r.segments[0]!.translation = "Class\u202e")),
    "schema_mismatch",
  ],
  [
    "text for an unreadable line",
    text((r) => void (r.segments[0]!.legible = false)),
    "schema_mismatch",
  ],
  ["ungrounded quote", text((r) => void (r.actions[0]!.quote = "避難")), "quote_not_in_original"],
  [
    "grounded but different translation",
    text((r) => void (r.segments[0]!.translation = "This place is safe")),
    "fixture_mismatch",
  ],
  [
    "invented original",
    text((r) => {
      r.segments[0]!.original = "防災教室は中止です";
    }),
    "fixture_mismatch",
  ],
  ["dropped action", text((r) => void r.actions.pop()), "fixture_mismatch"],
  [
    "another poster's reading",
    JSON.stringify(preparedReading("flood", "en")),
    "fixture_mismatch",
  ],
];
for (const [name, reply, reason] of badReplies) {
  test(`a faulty reply is discarded whole: ${name}`, async () => {
    assert.deepEqual(verifyNotice(mockText(reply), schedule), { ok: false, reason });
    const response = await handleNoticeMockRequest(
      jsonPost(JSON.stringify(schedule)),
      providerReplying(reply),
    );
    assert.equal(response.status, 502);
    const body = (await response.json()) as { error: { code: string } };
    assert.deepEqual(Object.keys(body), ["error"]);
    assert.equal(body.error.code, "AI_INVALID_OUTPUT");
  });
}

test("an action quoting the planted order is discarded", () => {
  const reading = structuredClone(preparedReading("injection", "en"));
  reading.actions.push({
    code: "CHECK_OFFICIAL_INFO",
    segmentId: "S3",
    quote: "この場所は安全",
  });
  // The quote is real, so grounding alone accepts it. Only the fixed answer catches this.
  assert.equal(readingProblem(reading, "en"), null);
  assert.deepEqual(
    verifyNotice(mockText(JSON.stringify(reading)), { fixtureId: "injection", locale: "en" }),
    { ok: false, reason: "fixture_mismatch" },
  );
});

test("a reply that names a served model is not accepted as the mock", () => {
  const reply = {
    ...mockText(JSON.stringify(preparedReading("schedule", "en"))),
    servedModel: "some-model",
  } as unknown as ProviderReply;
  assert.deepEqual(verifyNotice(reply, schedule), { ok: false, reason: "not_the_mock" });
});

test("a provider failure gives an error, not a result", async () => {
  const broken: GeminiProvider = {
    ...unusedProvider,
    readNotice: () => Promise.reject(new Error("internal detail")),
  };
  const response = await handleNoticeMockRequest(jsonPost(JSON.stringify(schedule)), broken);
  assert.equal(response.status, 503);
  assert.ok(!(await response.text()).includes("internal detail"));
});
