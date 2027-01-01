import assert from "node:assert/strict";
import { rm } from "node:fs/promises";
import { after, before, test } from "node:test";
import { MockGeminiProvider } from "../../src/ai/mock-provider.ts";
import type { ExplanationInput, GeminiProvider } from "../../src/ai/provider.ts";
import { verifyExplanation } from "../../src/ai/verify.ts";
import { explanationResponseSchema } from "../../src/domain/explanation.ts";
import type { ExplanationFact } from "../../src/domain/explanation.ts";
import type { AreaGeometry } from "../../src/domain/geometry.ts";
import type { Release } from "../../src/domain/release.ts";
import { LOCALES } from "../../src/i18n/messages.ts";
import { handleExplanationMockRequest } from "../../src/server/handle-explanation-mock.ts";
import { loadRelease } from "../../src/server/load-release.ts";
import { jsonPost, mockText, providerReplying, unusedProvider } from "../support/provider.ts";
import { writeRelease } from "../support/release-fixture.ts";

const mock = new MockGeminiProvider();
const inside = { lon: 140.0235, lat: 30.0235, uncertaintyM: 0 };
let root: string;
let release: Release;

before(async () => {
  root = await writeRelease();
  release = await loadRelease(root);
});
after(() => rm(root, { recursive: true }));

function ask(
  query: object,
  provider: GeminiProvider = mock,
  current: Release | null = release,
): Promise<Response> {
  return handleExplanationMockRequest(
    jsonPost(JSON.stringify({ locale: "ja", ...query })),
    async () => current,
    provider,
  );
}

const NOT_LOADED = {
  code: "HAZARD_NOT_LOADED",
  facts: [
    { factId: "F2", categoryCode: null },
    { factId: "F3", categoryCode: null },
  ],
};

test("explains the recomputed facts with codes only, marked as a mock", async () => {
  for (const locale of LOCALES) {
    const response = await ask({ ...inside, locale });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(explanationResponseSchema.parse(await response.json()), {
      source: "mock",
      servedModel: null,
      locale,
      dataRelease: "synthetic-release",
      sentences: [
        { code: "AREA_INSIDE", facts: [{ factId: "F1", categoryCode: "2" }] },
        NOT_LOADED,
      ],
    });
  }
});

test("lists overlapping areas separately under one sentence", async () => {
  const response = await ask({ lon: 140.03, lat: 30.07, uncertaintyM: 0 });
  const { sentences } = explanationResponseSchema.parse(await response.json());
  assert.deepEqual(sentences[0], {
    code: "AREA_INSIDE",
    facts: [
      { factId: "F1", categoryCode: "1" },
      { factId: "F2", categoryCode: "4" },
    ],
  });
});

test("an uncertain point stays uncertain and gets no category", async () => {
  const quarantined: Release = {
    ...release,
    flood: {
      ...release.flood,
      features: release.flood.features.map((feature) => ({
        ...feature,
        topologyIssue: "Ring Self-intersection",
      })),
    },
  };
  const cases: [object, string, Release][] = [
    [{ lon: 140.02, lat: 30.02, uncertaintyM: 0 }, "BOUNDARY_UNCERTAIN", release],
    [{ lon: 140.07, lat: 30.07, uncertaintyM: 0 }, "COVERAGE_UNKNOWN", release],
    [{ lon: 0, lat: 0, uncertaintyM: 0 }, "COVERAGE_UNKNOWN", release],
    [inside, "DATA_UNAVAILABLE", quarantined],
  ];
  for (const [query, code, current] of cases) {
    const response = await ask(query, mock, current);
    const { sentences } = explanationResponseSchema.parse(await response.json());
    assert.deepEqual(sentences, [
      { code, facts: [{ factId: "F1", categoryCode: null }] },
      NOT_LOADED,
    ]);
  }
});

test("the provider receives no position, place, or dataset identity", async () => {
  const inputs: ExplanationInput[] = [];
  const recorder: GeminiProvider = {
    ...unusedProvider,
    explain: (input) => {
      inputs.push(input);
      return mock.explain(input);
    },
  };
  await ask(inside, recorder);
  assert.deepEqual(inputs, [
    {
      locale: "ja",
      facts: [
        {
          factId: "F1",
          hazard: "flood",
          status: "inside",
          categoryCode: "2",
          scenario: "maximum_assumed",
        },
        {
          factId: "F2",
          hazard: "tsunami",
          status: "not_loaded",
          categoryCode: null,
          scenario: null,
        },
        {
          factId: "F3",
          hazard: "landslide",
          status: "not_loaded",
          categoryCode: null,
          scenario: null,
        },
      ],
    },
  ]);
});

test("unverified data is not explained, and the provider is not called", async () => {
  const geometry = { type: "Polygon", coordinates: null } as unknown as AreaGeometry;
  const broken: Release = {
    ...release,
    flood: {
      ...release.flood,
      features: release.flood.features.map((feature) => ({ ...feature, geometry })),
    },
  };
  for (const current of [null, broken]) {
    const response = await ask(inside, unusedProvider, current);
    assert.equal(response.status, 503);
    const { error } = (await response.json()) as { error: { code: string } };
    assert.equal(error.code, "DATA_UNAVAILABLE");
  }
});

const invalidQueries: [string, object][] = [
  ["facts from the browser", { ...inside, facts: [] }],
  ["place name", { ...inside, name: "x" }],
  ["unknown language", { ...inside, locale: "fr" }],
  ["missing position", { lon: 140 }],
  ["error above 100 m", { ...inside, uncertaintyM: 101 }],
  ["oversized", { ...inside, padding: "x".repeat(2000) }],
];
for (const [name, query] of invalidQueries) {
  test(`rejects an explanation request: ${name}`, async () => {
    const response = await ask(query, unusedProvider);
    assert.equal(response.status, 400);
  });
}

const FACTS: ExplanationFact[] = [
  {
    factId: "F1",
    hazard: "flood",
    status: "coverage_unknown",
    categoryCode: null,
    scenario: "maximum_assumed",
  },
  { factId: "F2", hazard: "tsunami", status: "not_loaded", categoryCode: null, scenario: null },
];
const noCoverage = { code: "COVERAGE_UNKNOWN", facts: [{ factId: "F1", categoryCode: null }] };
const notLoaded = { code: "HAZARD_NOT_LOADED", facts: [{ factId: "F2", categoryCode: null }] };
const badExplanations: [string, unknown, string][] = [
  ["no sentence", { sentences: [] }, "schema_mismatch"],
  ["five sentences", { sentences: Array(5).fill(noCoverage) }, "schema_mismatch"],
  ["free text", { sentences: [{ ...noCoverage, text: "安全です" }, notLoaded] }, "schema_mismatch"],
  ["code for safety", { sentences: [{ ...noCoverage, code: "SAFE" }, notLoaded] }, "schema_mismatch"],
  ["sentence without a fact", { sentences: [{ ...noCoverage, facts: [] }] }, "schema_mismatch"],
  [
    "unknown fact",
    { sentences: [{ ...noCoverage, facts: [{ factId: "F9", categoryCode: null }] }, notLoaded] },
    "unknown_fact",
  ],
  [
    "unknown shown as inside",
    { sentences: [{ ...noCoverage, code: "AREA_INSIDE" }, notLoaded] },
    "code_mismatch",
  ],
  [
    "invented category",
    { sentences: [{ ...noCoverage, facts: [{ factId: "F1", categoryCode: "3" }] }, notLoaded] },
    "category_mismatch",
  ],
  ["repeated sentence", { sentences: [noCoverage, noCoverage] }, "duplicate_code"],
  [
    "repeated fact",
    { sentences: [{ ...noCoverage, facts: [...noCoverage.facts, ...noCoverage.facts] }, notLoaded] },
    "duplicate_fact",
  ],
  ["omitted fact", { sentences: [notLoaded] }, "missing_fact"],
];
for (const [name, explanation, reason] of badExplanations) {
  test(`a faulty explanation is discarded: ${name}`, () => {
    assert.deepEqual(verifyExplanation(mockText(JSON.stringify(explanation)), FACTS), {
      ok: false,
      reason,
    });
  });
}

test("a faulty explanation reaches the browser only as an error", async () => {
  for (const text of ["", "{", JSON.stringify({ sentences: [noCoverage, notLoaded] })]) {
    const response = await ask(inside, providerReplying(text));
    assert.equal(response.status, 502);
    assert.deepEqual(Object.keys((await response.json()) as object), ["error"]);
  }
});
