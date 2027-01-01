import {
  explanationProblem,
  explanationResponseSchema,
  toExplanationFacts,
} from "../domain/explanation.ts";
import type { ExplanationRequest, ExplanationResponse } from "../domain/explanation.ts";
import { noticeResponseSchema, readingProblem } from "../domain/notice.ts";
import type { NoticeRequest, NoticeResponse } from "../domain/notice.ts";
import type { HazardResponse } from "../domain/schema.ts";
import { matchesPoster } from "../notices/posters.ts";
import type { ReadReply, RequestState } from "./latest-request.ts";

/** Checked again here, so a wrong reply is never drawn next to the poster the user selected. */
export const readNoticeReply: ReadReply<NoticeRequest, NoticeResponse> = async (reply, query) => {
  if (reply.status !== 200) return failed(reply, query);
  const { data } = noticeResponseSchema.safeParse(await reply.json());
  const isExpected =
    data !== undefined &&
    data.fixtureId === query.fixtureId &&
    data.locale === query.locale &&
    matchesPoster(query.fixtureId, data.segments) &&
    readingProblem(data, query.locale) === null;
  return isExpected ? { kind: "ready", query, response: data } : failed(reply, query);
};

/** Accepts only an explanation of exactly the facts already on screen. */
export function readExplanationReply(
  shown: HazardResponse,
): ReadReply<ExplanationRequest, ExplanationResponse> {
  return async (reply, query) => {
    if (reply.status !== 200) return failed(reply, query);
    const { data } = explanationResponseSchema.safeParse(await reply.json());
    const isExpected =
      data !== undefined &&
      data.locale === query.locale &&
      data.dataRelease === shown.dataRelease &&
      explanationProblem(data, toExplanationFacts(shown.facts)) === null;
    return isExpected ? { kind: "ready", query, response: data } : failed(reply, query);
  };
}

function failed<Query>(reply: Response, query: Query): RequestState<Query, never> {
  return { kind: "error", query, code: reply.status === 400 ? "invalid_input" : "server" };
}
