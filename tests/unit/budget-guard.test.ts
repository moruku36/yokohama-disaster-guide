import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { observeSettings } from "../../src/domain/budget-evidence.ts";
import { checkBudget, readBudgetSettings } from "../../src/server/budget-guard.ts";
import {
  BUDGET_ENV,
  NOW,
  SETTINGS_REPLY,
  at,
  budgetCheckWith,
  evidenceFor,
  signEvidence,
  strangerKey,
} from "../support/budget-evidence.ts";

const KEY = "unit-test-dummy-key-0000";
const check = (text: string) => budgetCheckWith(async () => text)(KEY);
const refusal = (reason: string) => ({ ok: false, reason });

test("a confirmed zero and a confirmed spend pass, and are told apart", async () => {
  assert.deepEqual(await check(signEvidence(evidenceFor(KEY))), { ok: true, spend: "zero" });
  // The request may cost 5 yen, so 45 of 50 yen is the most that may have been spent.
  for (const spendMicroJpy of [1, 45_000_000]) {
    const text = signEvidence(evidenceFor(KEY, { ...SETTINGS_REPLY, spendMicroJpy }));
    assert.deepEqual(await check(text), { ok: true, spend: "positive" });
  }
});

test("the observer never turns a missing or odd value into a zero", async () => {
  const incomplete = { state: "unconfirmed", reason: "incomplete_settings" };
  assert.deepEqual(observeSettings(undefined), { state: "unconfirmed", reason: "source_failed" });
  for (const reply of [null, {}, [], "0", { error: "x" }]) {
    assert.deepEqual(observeSettings(reply), incomplete);
  }
  const odd = [null, undefined, NaN, Infinity, -1, 0.5, "0", 2 ** 53];
  for (const field of ["spendMicroJpy", "maxBudgetMicroJpy", "rpmLimit", "tpmLimit"]) {
    for (const value of odd) {
      const observed = observeSettings({ ...SETTINGS_REPLY, [field]: value });
      assert.deepEqual(observed, incomplete, `${field} ${value}`);
    }
  }
  for (const change of [
    { budgetDuration: null },
    { budgetDuration: "1y" },
    { nextBudgetResetAt: null },
    { nextBudgetResetAt: "soon" },
  ]) {
    assert.deepEqual(observeSettings({ ...SETTINGS_REPLY, ...change }), incomplete);
  }
  // Such a statement can be signed and delivered, and is then refused.
  for (const reply of [undefined, null]) {
    const text = signEvidence({ ...evidenceFor(KEY), budget: observeSettings(reply) });
    assert.deepEqual(await check(text), refusal("unconfirmed"));
  }
});

test("the observer keeps the amounts and writes the reset in UTC", () => {
  const reply = { ...SETTINGS_REPLY, nextBudgetResetAt: "2027-02-01T09:00:00+09:00", other: "x" };
  assert.deepEqual(observeSettings(reply), {
    state: "zero",
    ...SETTINGS_REPLY,
    nextBudgetResetAt: "2027-02-01T00:00:00.000Z",
  });
});

const limits: [string, object, string][] = [
  ["one micro-yen too little left", { spendMicroJpy: 45_000_001 }, "too_little_left"],
  ["more spent than allowed", { spendMicroJpy: 60_000_000 }, "too_little_left"],
  ["a cap of zero", { maxBudgetMicroJpy: 0 }, "too_little_left"],
  ["a cap above 50 yen", { maxBudgetMicroJpy: 50_000_001 }, "cap_too_high"],
  ["no cap", { maxBudgetMicroJpy: null }, "unconfirmed"],
  ["unknown spend", { spendMicroJpy: null }, "unconfirmed"],
  ["another request limit", { rpmLimit: 2 }, "rate_limit"],
  ["another token limit", { tpmLimit: 10_001 }, "rate_limit"],
  ["a reset that has passed", { nextBudgetResetAt: at(0) }, "reset_unknown"],
  ["a reset later than the period", { budgetDuration: "1d" }, "reset_unknown"],
  ["no reset", { nextBudgetResetAt: null }, "unconfirmed"],
];
for (const [name, change, reason] of limits) {
  test(`signed evidence is refused: ${name}`, async () => {
    const text = signEvidence(evidenceFor(KEY, { ...SETTINGS_REPLY, ...change }));
    assert.deepEqual(await check(text), refusal(reason));
  });
}

const good = evidenceFor(KEY);
const withBudget = (change: object) => ({ ...good, budget: { ...good.budget, ...change } });
const statements: [string, unknown, string][] = [
  ["another project", { ...good, projectId: "default" }, "other_project"],
  ["another key", evidenceFor("unit-test-dummy-key-0001"), "other_key"],
  ["from the future", { ...good, observedAt: at(1) }, "from_future"],
  ["expired", { ...good, expiresAt: at(0) }, "stale"],
  ["old", { ...good, observedAt: at(-60_000), expiresAt: at(0) }, "stale"],
  ["valid for too long", { ...good, expiresAt: at(50_001) }, "stale"],
  ["no expiry", { ...good, expiresAt: undefined }, "malformed"],
  ["no observation time", { ...good, observedAt: null }, "malformed"],
  ["another version", { ...good, version: "ydg-budget-evidence/2" }, "malformed"],
  ["an extra field", { ...good, note: "x" }, "malformed"],
  ["zero without an amount", withBudget({ spendMicroJpy: null }), "malformed"],
  ["zero with an amount", withBudget({ spendMicroJpy: 1 }), "malformed"],
  ["a spend of zero", withBudget({ state: "positive" }), "malformed"],
  ["a negative spend", withBudget({ state: "positive", spendMicroJpy: -1 }), "malformed"],
  ["a fraction", withBudget({ state: "positive", spendMicroJpy: 0.5 }), "malformed"],
  ["no state", withBudget({ state: undefined }), "malformed"],
  ["not JSON", JSON.stringify(good).replace('"spendMicroJpy":0', '"spendMicroJpy":NaN'), "malformed"],
];
for (const [name, statement, reason] of statements) {
  test(`a signed statement is refused: ${name}`, async () => {
    assert.deepEqual(await check(signEvidence(statement)), refusal(reason));
  });
}

test("evidence that is not signed by the observer is refused", async () => {
  const spent = signEvidence(evidenceFor(KEY, { ...SETTINGS_REPLY, spendMicroJpy: 49_000_000 }));
  const { payload, signature } = JSON.parse(spent) as { payload: string; signature: string };
  for (const text of [
    "",
    "0",
    JSON.stringify(good),
    JSON.stringify({ payload }),
    JSON.stringify({ payload, signature: "" }),
    JSON.stringify({ payload: payload.replace("49000000", "1"), signature }),
    JSON.stringify({ payload: `${payload} `, signature }),
    signEvidence(good, strangerKey),
  ]) {
    assert.deepEqual(await check(text), refusal("not_signed"), text);
  }
});

test("a source that fails or hangs is refused", async () => {
  const failing = budgetCheckWith(() => Promise.reject(new Error("ENOENT")));
  assert.deepEqual(await failing(KEY), refusal("unreadable"));
  const hanging = budgetCheckWith(() => new Promise(() => {}));
  assert.deepEqual(await hanging(KEY), refusal("unreadable"));
});

test("without all four settings nothing is read", async () => {
  assert.ok(readBudgetSettings(BUDGET_ENV));
  const unusable: Record<string, string | undefined>[] = [
    { YDG_GEMINI_BUDGET_FILE: undefined },
    { YDG_GEMINI_BUDGET_FILE: "budget-evidence.json" },
    { YDG_GEMINI_BUDGET_FILE: "https://example.invalid/budget-evidence.json" },
    { YDG_GEMINI_BUDGET_PUBLIC_KEY: undefined },
    { YDG_GEMINI_BUDGET_PUBLIC_KEY: "short" },
    { YDG_GEMINI_BUDGET_PROJECT_ID: undefined },
    { YDG_GEMINI_BUDGET_PROJECT_ID: "two words" },
    ...[undefined, "", "0", "-1", "0.5", "1e6", "NaN", "999999999"].map((amount) => ({
      YDG_GEMINI_MAX_REQUEST_MICRO_JPY: amount,
    })),
  ];
  for (const change of unusable) {
    const unread = budgetCheckWith(() => assert.fail("nothing is read"), {
      ...BUDGET_ENV,
      ...change,
    });
    assert.deepEqual(await unread(KEY), refusal("not_set_up"), JSON.stringify(change));
  }
});

test("the evidence file must be a small regular file", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "ydg-budget-"));
  const file = path.join(root, "evidence.json");
  const checkFile = (target: string) =>
    checkBudget({
      settings: readBudgetSettings({ ...BUDGET_ENV, YDG_GEMINI_BUDGET_FILE: target }),
      apiKey: KEY,
      now: () => NOW,
    });
  try {
    assert.deepEqual(await checkFile(file), refusal("unreadable"));
    assert.deepEqual(await checkFile(root), refusal("unreadable"));
    await writeFile(file, signEvidence(good));
    assert.deepEqual(await checkFile(file), { ok: true, spend: "zero" });
    await writeFile(file, signEvidence(good) + " ".repeat(4_096));
    assert.deepEqual(await checkFile(file), refusal("unreadable"));
  } finally {
    await rm(root, { recursive: true });
  }
});
