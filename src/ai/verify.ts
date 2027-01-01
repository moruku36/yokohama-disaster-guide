import { isDeepStrictEqual } from "node:util";
import type { z } from "zod";
import { explanationProblem, explanationSchema } from "../domain/explanation.ts";
import type { Explanation, ExplanationFact } from "../domain/explanation.ts";
import { noticeReadingSchema, readingProblem } from "../domain/notice.ts";
import type { NoticeReading, NoticeRequest } from "../domain/notice.ts";
import { preparedReading } from "../notices/readings.ts";
import type { ProviderReply } from "./provider.ts";

const MAX_REPLY_CHARS = 20_000;

/** A reply is accepted whole or not at all; nothing is repaired or dropped from it. */
export type Verified<T> = { ok: true; value: T } | { ok: false; reason: string };

export function verifyNotice(
  reply: ProviderReply,
  { fixtureId, locale }: NoticeRequest,
): Verified<NoticeReading> {
  const parsed = parseReply(reply, noticeReadingSchema);
  if (!parsed.ok) return parsed;
  const problem = readingProblem(parsed.value, locale);
  if (problem) return { ok: false, reason: problem };
  // Possible only because every correct answer is known in advance. A real photo has no such list.
  if (!isDeepStrictEqual(parsed.value, preparedReading(fixtureId, locale))) {
    return { ok: false, reason: "fixture_mismatch" };
  }
  return parsed;
}

export function verifyExplanation(
  reply: ProviderReply,
  facts: readonly ExplanationFact[],
): Verified<Explanation> {
  const parsed = parseReply(reply, explanationSchema);
  if (!parsed.ok) return parsed;
  const problem = explanationProblem(parsed.value, facts);
  return problem ? { ok: false, reason: problem } : parsed;
}

function parseReply<T>(reply: ProviderReply, schema: z.ZodType<T>): Verified<T> {
  // The type already says this. It is checked again because the value decides what users are told.
  if (reply.source !== "mock" || reply.servedModel !== null) {
    return { ok: false, reason: "not_the_mock" };
  }
  if (reply.text.length > MAX_REPLY_CHARS) return { ok: false, reason: "too_long" };
  let content: unknown;
  try {
    content = JSON.parse(reply.text);
  } catch {
    return { ok: false, reason: "not_json" };
  }
  const parsed = schema.safeParse(content);
  return parsed.success
    ? { ok: true, value: parsed.data }
    : { ok: false, reason: "schema_mismatch" };
}
