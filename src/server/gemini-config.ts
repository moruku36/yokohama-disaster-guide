import { createHash, timingSafeEqual } from "node:crypto";
import { MAX_ACCESS_CODE_CHARS } from "../domain/gemini-notice.ts";

export type GeminiConfig = { apiKey: string; accessCode: string };

const API_KEY_SHAPE = /^[!-~]{16,512}$/;
/** Long enough that guessing is hopeless, because nothing here limits the number of attempts. */
const ACCESS_CODE_SHAPE = new RegExp(`^[!-~]{16,${MAX_ACCESS_CODE_CHARS}}$`);

/** Null unless all three settings are present and usable. The trial does not exist without them. */
export function readGeminiConfig(env: Record<string, string | undefined>): GeminiConfig | null {
  const apiKey = env.AI_GATEWAY_API_KEY ?? "";
  const accessCode = env.YDG_GEMINI_ACCESS_CODE ?? "";
  if (env.YDG_GEMINI_ENABLED !== "true") return null;
  if (!API_KEY_SHAPE.test(apiKey) || !ACCESS_CODE_SHAPE.test(accessCode)) return null;
  // Otherwise people would type the gateway key into a web page.
  if (apiKey === accessCode) return null;
  return { apiKey, accessCode };
}

export function isAccessCode(given: string | null, { accessCode }: GeminiConfig): boolean {
  if (given === null || given.length > MAX_ACCESS_CODE_CHARS) return false;
  // Equal-length digests: timingSafeEqual would otherwise throw and reveal the length.
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(given), digest(accessCode));
}
