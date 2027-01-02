import { createHash, createPrivateKey, createPublicKey, sign } from "node:crypto";
import { observeSettings } from "../../src/domain/budget-evidence.ts";
import type { BudgetEvidence } from "../../src/domain/budget-evidence.ts";
import { checkBudget, readBudgetSettings } from "../../src/server/budget-guard.ts";

// Synthetic evidence, which also shows what an observer has to produce. Every value is made up.

/** Test vector 1 of RFC 8032. It is printed in a public standard, so it must never be trusted. */
const PUBLISHED_SEED = "9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60";

const privateKeyFrom = (seed: string) =>
  createPrivateKey({
    key: Buffer.from(`302e020100300506032b657004220420${seed}`, "hex"),
    format: "der",
    type: "pkcs8",
  });
const observerKey = privateKeyFrom(PUBLISHED_SEED);
export const strangerKey = privateKeyFrom("00".repeat(32));

export const NOW = Date.parse("2027-01-02T00:30:00Z");
export const at = (offsetMs: number) => new Date(NOW + offsetMs).toISOString();

export const BUDGET_ENV = {
  YDG_GEMINI_BUDGET_FILE: "/synthetic/budget-evidence.json",
  YDG_GEMINI_BUDGET_PUBLIC_KEY: createPublicKey(observerKey).export({ format: "jwk" }).x!,
  YDG_GEMINI_BUDGET_PROJECT_ID: "synthetic-project",
  YDG_GEMINI_MAX_REQUEST_MICRO_JPY: "5000000",
};

/** The fields of a reply of the gateway's project settings API. */
export const SETTINGS_REPLY = {
  maxBudgetMicroJpy: 50_000_000,
  spendMicroJpy: 0,
  budgetDuration: "1mo",
  nextBudgetResetAt: "2027-02-01T00:00:00Z",
  rpmLimit: 1,
  tpmLimit: 10_000,
};

export function evidenceFor(apiKey: string, reply: unknown = SETTINGS_REPLY): BudgetEvidence {
  return {
    version: "ydg-budget-evidence/1",
    projectId: BUDGET_ENV.YDG_GEMINI_BUDGET_PROJECT_ID,
    apiKeySha256: createHash("sha256").update(apiKey).digest("hex"),
    observedAt: at(-10_000),
    expiresAt: at(50_000),
    budget: observeSettings(reply),
  };
}

/** The text of the evidence file. */
export function signEvidence(evidence: unknown, key = observerKey): string {
  const payload = typeof evidence === "string" ? evidence : JSON.stringify(evidence);
  const signature = sign(null, Buffer.from(payload), key).toString("base64url");
  return JSON.stringify({ payload, signature });
}

/** The real check at a fixed time, with the given text in place of the file. */
export const budgetCheckWith =
  (readEvidence: () => Promise<string>, env: Record<string, string | undefined> = BUDGET_ENV) =>
  (apiKey: string) =>
    checkBudget({
      settings: readBudgetSettings(env),
      apiKey,
      readEvidence,
      now: () => NOW,
      timeoutMs: 50,
    });
