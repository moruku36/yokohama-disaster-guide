import {
  ACCESS_CODE_HEADER,
  BUDGET_NOT_CONFIRMED,
  GEMINI_MODEL,
  GEMINI_PROVIDER,
  geminiRequestSchema,
} from "../domain/gemini-notice.ts";
import type { GeminiFixtureId, GeminiResponse } from "../domain/gemini-notice.ts";
import { mismatchedField } from "../notices/gemini-fixtures.ts";
import type { BudgetCheck } from "./budget-guard.ts";
import { isAccessCode } from "./gemini-config.ts";
import type { GeminiConfig } from "./gemini-config.ts";
import { readSyntheticImage } from "./gemini-gateway.ts";
import type { FetchImpl } from "./gemini-gateway.ts";
import { readSmallJson, reply } from "./http.ts";

/** Room for the two short allowlisted values, and nothing else. */
const MAX_REQUEST_BYTES = 256;

export type GeminiDeps = {
  /** Null when the trial is not set up. Nothing is then read or sent. */
  config: GeminiConfig | null;
  loadImage: (fixtureId: GeminiFixtureId) => Promise<Uint8Array>;
  /** Asked only for an accepted request, right before the call that may cost money. */
  checkBudget: (apiKey: string) => Promise<BudgetCheck>;
  fetchImpl: FetchImpl;
};

/** Every check that can fail without the gateway comes before the single call that may cost money. */
export async function handleNoticeGeminiRequest(
  request: Request,
  { config, loadImage, checkBudget, fetchImpl }: GeminiDeps,
): Promise<Response> {
  if (!config) return refuse(404, "NOT_CONFIGURED");
  if (!isSameOrigin(request)) return refuse(403, "FOREIGN_ORIGIN");
  if (!isAccessCode(request.headers.get(ACCESS_CODE_HEADER), config)) {
    return refuse(403, "WRONG_ACCESS_CODE");
  }
  const input = geminiRequestSchema.safeParse(await readSmallJson(request, MAX_REQUEST_BYTES));
  if (!input.success) return refuse(400, "INVALID_INPUT");
  const { fixtureId, locale } = input.data;

  let png: Uint8Array;
  try {
    png = await loadImage(fixtureId);
  } catch {
    return refuse(503, "IMAGE_UNAVAILABLE");
  }

  const budget = await checkBudget(config.apiKey);
  if (!budget.ok) return refuse(503, BUDGET_NOT_CONFIRMED, budget.reason);

  const result = await readSyntheticImage({ png, locale }, { apiKey: config.apiKey, fetchImpl });
  if (!result.ok) return refuse(502, "AI_NOT_CONFIRMED", result.reason);
  const field = mismatchedField(fixtureId, result.reading);
  if (field) return refuse(502, "AI_NOT_CONFIRMED", `wrong_${field}`);

  const body: GeminiResponse = {
    source: "gemini-gateway",
    // The adapter accepts a reply only when its headers carry exactly these values.
    requestedModel: GEMINI_MODEL,
    servedModel: GEMINI_MODEL,
    servedProvider: GEMINI_PROVIDER,
    fallbackCount: 0,
    fixtureId,
    locale,
    reading: result.reading,
  };
  return reply(200, body);
}

/** `reason` names the failed check, so that one paid attempt is enough to see what went wrong. */
function refuse(status: number, code: string, reason?: string): Response {
  return reply(status, { error: { code, reason, requestId: crypto.randomUUID() } });
}

/** Stops other websites from using a visitor's browser. It is not a login; the code is. */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin === null || !URL.canParse(origin)) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return false;

  const { protocol, host, hostname } = new URL(origin);
  const isLocal = hostname === "127.0.0.1" || hostname === "localhost";
  // The access code must not cross a network in the clear.
  if (protocol !== "https:" && !isLocal) return false;
  return host === (request.headers.get("host") ?? new URL(request.url).host);
}
