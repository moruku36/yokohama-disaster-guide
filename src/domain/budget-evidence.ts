import { z } from "zod";

// What a trusted observer outside this app states about the budget of the dedicated gateway project.
// The app only checks such statements. It never holds a management token and never asks the gateway.

const dateTime = z.iso.datetime();
/** Whole micro-yen: 1 yen is 1,000,000. */
const microJpy = z.number().int().nonnegative();

const limits = {
  maxBudgetMicroJpy: microJpy,
  budgetDuration: z.enum(["1d", "1w", "1mo"]),
  nextBudgetResetAt: dateTime,
  rpmLimit: z.number().int().positive(),
  tpmLimit: z.number().int().positive(),
};

/** A spend of zero must be stated as such. Not knowing the spend is a state of its own. */
const budgetSchema = z.discriminatedUnion("state", [
  z.strictObject({ state: z.literal("zero"), spendMicroJpy: z.literal(0), ...limits }),
  z.strictObject({ state: z.literal("positive"), spendMicroJpy: microJpy.positive(), ...limits }),
  z.strictObject({
    state: z.literal("unconfirmed"),
    reason: z.enum(["source_failed", "incomplete_settings"]),
  }),
]);
export type ObservedBudget = z.infer<typeof budgetSchema>;

export const budgetEvidenceSchema = z.strictObject({
  version: z.literal("ydg-budget-evidence/1"),
  projectId: z.string().min(1).max(128),
  /** The issuer must check by hand that this key belongs to the project. No API proves it. */
  apiKeySha256: z.string().regex(/^[0-9a-f]{64}$/),
  observedAt: dateTime,
  expiresAt: dateTime,
  budget: budgetSchema,
});
export type BudgetEvidence = z.infer<typeof budgetEvidenceSchema>;

/** The file: the exact signed text, and its Ed25519 signature in base64url. */
export const signedEvidenceSchema = z.strictObject({
  payload: z.string(),
  signature: z.string().regex(/^[\w-]{86}$/),
});

const settingsReplySchema = z.object({
  ...limits,
  spendMicroJpy: microJpy,
  nextBudgetResetAt: z.iso.datetime({ offset: true }),
});

/**
 * For the observer, not for the app: turns a reply of the gateway's project settings API into a
 * statement. Pass undefined when the call failed. Nothing missing or odd ever becomes a zero.
 */
export function observeSettings(reply: unknown): ObservedBudget {
  if (reply === undefined) return { state: "unconfirmed", reason: "source_failed" };
  const settings = settingsReplySchema.safeParse(reply);
  if (!settings.success) return { state: "unconfirmed", reason: "incomplete_settings" };
  const { spendMicroJpy, ...rest } = settings.data;
  const budget = { ...rest, nextBudgetResetAt: new Date(rest.nextBudgetResetAt).toISOString() };
  return spendMicroJpy === 0
    ? { state: "zero", spendMicroJpy: 0, ...budget }
    : { state: "positive", spendMicroJpy, ...budget };
}
