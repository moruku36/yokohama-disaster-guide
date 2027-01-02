import { createHash, createPublicKey, verify } from "node:crypto";
import type { KeyObject } from "node:crypto";
import { constants } from "node:fs";
import { open } from "node:fs/promises";
import path from "node:path";
import { budgetEvidenceSchema, signedEvidenceSchema } from "../domain/budget-evidence.ts";
import type { BudgetEvidence } from "../domain/budget-evidence.ts";

/** The project's own hard limits. Evidence of any looser limit is refused. */
const MAX_BUDGET_MICRO_JPY = 50_000_000;
const RPM_LIMIT = 1;
const TPM_LIMIT = 10_000;

const MAX_EVIDENCE_AGE_MS = 60_000;
const MAX_EVIDENCE_BYTES = 4_096;
const TIMEOUT_MS = 2_000;
const DAY_MS = 86_400_000;
const LONGEST_PERIOD_MS = { "1d": DAY_MS, "1w": 7 * DAY_MS, "1mo": 31 * DAY_MS };

export type BudgetSettings = {
  file: string;
  publicKey: KeyObject;
  projectId: string;
  /** The most that one request can cost, as verified by the owner. There is no default. */
  requestMicroJpy: number;
};

/** `reason` is one of this file's own short codes. It never carries an amount or an ID. */
export type BudgetCheck = { ok: true; spend: "zero" | "positive" } | { ok: false; reason: string };

/** Null unless all four settings are usable. The check then refuses every request. */
export function readBudgetSettings(
  env: Record<string, string | undefined>,
): BudgetSettings | null {
  const file = env.YDG_GEMINI_BUDGET_FILE ?? "";
  const x = env.YDG_GEMINI_BUDGET_PUBLIC_KEY ?? "";
  const projectId = env.YDG_GEMINI_BUDGET_PROJECT_ID ?? "";
  const amount = env.YDG_GEMINI_MAX_REQUEST_MICRO_JPY ?? "";
  if (!path.isAbsolute(file) || !/^[\w-]{43}$/.test(x)) return null;
  if (!/^[!-~]{1,128}$/.test(projectId) || !/^[1-9]\d{0,7}$/.test(amount)) return null;
  try {
    const publicKey = createPublicKey({ key: { kty: "OKP", crv: "Ed25519", x }, format: "jwk" });
    return { file, publicKey, projectId, requestMicroJpy: Number(amount) };
  } catch {
    return null;
  }
}

type Options = {
  settings: BudgetSettings | null;
  apiKey: string;
  readEvidence?: (file: string) => Promise<string>;
  now?: () => number;
  timeoutMs?: number;
};

/**
 * Passes only on fresh, signed evidence that the spend is known and leaves room for one request.
 * The spend is reported late and parallel requests see the same number, so this does not replace
 * the hard limits of the gateway project.
 */
export async function checkBudget({
  settings,
  apiKey,
  readEvidence = readEvidenceFile,
  now = Date.now,
  timeoutMs = TIMEOUT_MS,
}: Options): Promise<BudgetCheck> {
  if (!settings) return refused("not_set_up");
  let text: string;
  try {
    text = await within(timeoutMs, readEvidence(settings.file));
  } catch {
    return refused("unreadable");
  }
  const payload = signedPayload(text, settings.publicKey);
  if (payload === null) return refused("not_signed");
  const evidence = budgetEvidenceSchema.safeParse(parseJson(payload));
  if (!evidence.success) return refused("malformed");
  return judge(evidence.data, settings, apiKey, now());
}

const refused = (reason: string): BudgetCheck => ({ ok: false, reason });

function judge(
  { projectId, apiKeySha256, observedAt, expiresAt, budget }: BudgetEvidence,
  settings: BudgetSettings,
  apiKey: string,
  now: number,
): BudgetCheck {
  if (projectId !== settings.projectId) return refused("other_project");
  if (apiKeySha256 !== createHash("sha256").update(apiKey).digest("hex")) {
    return refused("other_key");
  }

  const observed = Date.parse(observedAt);
  const expires = Date.parse(expiresAt);
  if (observed > now) return refused("from_future");
  if (now >= expires || expires - observed > MAX_EVIDENCE_AGE_MS) return refused("stale");

  if (budget.state === "unconfirmed") return refused("unconfirmed");
  const reset = Date.parse(budget.nextBudgetResetAt);
  if (now >= reset || reset - observed > LONGEST_PERIOD_MS[budget.budgetDuration]) {
    return refused("reset_unknown");
  }
  if (budget.rpmLimit !== RPM_LIMIT || budget.tpmLimit !== TPM_LIMIT) return refused("rate_limit");
  if (budget.maxBudgetMicroJpy > MAX_BUDGET_MICRO_JPY) return refused("cap_too_high");
  if (budget.maxBudgetMicroJpy - budget.spendMicroJpy < settings.requestMicroJpy) {
    return refused("too_little_left");
  }
  return { ok: true, spend: budget.state };
}

/** The signature covers the exact text, which is parsed only after it has been verified. */
function signedPayload(text: string, publicKey: KeyObject): string | null {
  const { data } = signedEvidenceSchema.safeParse(parseJson(text));
  if (!data) return null;
  const signature = Buffer.from(data.signature, "base64url");
  return verify(null, Buffer.from(data.payload), publicKey, signature) ? data.payload : null;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** The path comes from the server's settings, never from a request. */
async function readEvidenceFile(file: string): Promise<string> {
  // Without O_NONBLOCK, opening a named pipe would wait for a writer.
  const flags = constants.O_RDONLY | constants.O_NONBLOCK;
  const handle = await open(/* turbopackIgnore: true */ file, flags);
  try {
    if (!(await handle.stat()).isFile()) throw new Error("not a regular file");
    const buffer = Buffer.alloc(MAX_EVIDENCE_BYTES + 1);
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    if (bytesRead > MAX_EVIDENCE_BYTES) throw new Error("too large");
    return buffer.toString("utf8", 0, bytesRead);
  } finally {
    await handle.close();
  }
}

async function within<T>(timeoutMs: number, work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
