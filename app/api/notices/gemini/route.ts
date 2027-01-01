import { geminiDeps } from "../../../../src/server/gemini-trial.ts";
import { handleNoticeGeminiRequest } from "../../../../src/server/handle-notice-gemini.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Longer than the gateway timeout, so a slow reply ends as an error from this app. */
export const maxDuration = 60;

/** Answers 404 without contacting anyone unless the trial has been set up on the server. */
export function POST(request: Request): Promise<Response> {
  return handleNoticeGeminiRequest(request, geminiDeps());
}
