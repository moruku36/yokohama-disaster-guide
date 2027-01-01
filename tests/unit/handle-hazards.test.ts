import assert from "node:assert/strict";
import { readFile, rm } from "node:fs/promises";
import { after, before, test } from "node:test";
import type { AreaGeometry } from "../../src/domain/geometry.ts";
import type { Release } from "../../src/domain/release.ts";
import { hazardResponseSchema } from "../../src/domain/schema.ts";
import { handleHazardsRequest } from "../../src/server/handle-hazards.ts";
import { loadRelease } from "../../src/server/load-release.ts";
import { writeRelease } from "../support/release-fixture.ts";

let root: string;
let release: Release;

before(async () => {
  root = await writeRelease();
  release = await loadRelease(root);
});
after(() => rm(root, { recursive: true }));

function post(body: string, contentType = "application/json"): Request {
  return new Request("http://localhost/api/hazards", {
    method: "POST",
    headers: { "Content-Type": contentType },
    body,
  });
}

function ask(query: unknown, current: Release | null = release): Promise<Response> {
  return handleHazardsRequest(post(JSON.stringify(query)), async () => current);
}

test("returns a flood fact and marks tsunami and landslide as not loaded", async () => {
  const response = await ask({ lon: 140.0235, lat: 30.0235, uncertaintyM: 0 });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const body = hazardResponseSchema.parse(await response.json());
  assert.deepEqual(
    body.facts.map(({ factId, hazard, status }) => [factId, hazard, status]),
    [
      ["F1", "flood", "inside"],
      ["F2", "tsunami", "not_loaded"],
      ["F3", "landslide", "not_loaded"],
    ],
  );
  assert.deepEqual(body.facts[0]?.category, { code: "2", labelKey: "depthRank2" });
  assert.equal(body.facts[0]?.scenario, "maximum_assumed");
});

test("keeps overlapping areas as separate facts", async () => {
  const response = await ask({ lon: 140.03, lat: 30.07, uncertaintyM: 0 });
  const body = hazardResponseSchema.parse(await response.json());
  const flood = body.facts.filter((fact) => fact.hazard === "flood");
  assert.deepEqual(
    flood.map((fact) => fact.category?.code),
    ["1", "4"],
  );
});

test("gives no depth near a boundary or without a polygon", async () => {
  for (const point of [
    { lon: 140.02, lat: 30.02 },
    { lon: 140.07, lat: 30.07 },
    { lon: 0, lat: 0 },
  ]) {
    const response = await ask({ ...point, uncertaintyM: 0 });
    const body = hazardResponseSchema.parse(await response.json());
    assert.equal(response.status, 200);
    assert.equal(body.facts[0]?.category, null);
  }
});

test("answers 503 with data_unavailable when the release is not trusted", async () => {
  const response = await ask({ lon: 140.0235, lat: 30.0235, uncertaintyM: 0 }, null);
  assert.equal(response.status, 503);
  const body = hazardResponseSchema.parse(await response.json());
  assert.equal(body.dataRelease, null);
  assert.equal(body.facts[0]?.status, "data_unavailable");
  assert.equal(body.facts[0]?.category, null);
  assert.deepEqual(body.datasets, []);
});

test("answers 200 with data_unavailable and no depth inside a quarantined box", async () => {
  const quarantined: Release = {
    ...release,
    flood: {
      ...release.flood,
      features: release.flood.features.map((feature) =>
        feature.id === "with-hole"
          ? { ...feature, topologyIssue: "Ring Self-intersection" }
          : feature,
      ),
    },
  };
  const response = await ask({ lon: 140.0235, lat: 30.0235, uncertaintyM: 0 }, quarantined);
  assert.equal(response.status, 200);
  const body = hazardResponseSchema.parse(await response.json());
  const flood = body.facts.filter((fact) => fact.hazard === "flood");
  assert.equal(flood.length, 1);
  assert.equal(flood[0]?.status, "data_unavailable");
  assert.equal(flood[0]?.category, null);
  assert.deepEqual(flood[0]?.sourceFeatureIds, ["with-hole"]);
  // The interface uses the dataset id to tell a quarantined place from a damaged release.
  assert.equal(flood[0]?.datasetId, "synthetic-flood");
});

test("answers 503 when stored geometry breaks the lookup", async () => {
  const geometry = { type: "Polygon", coordinates: null } as unknown as AreaGeometry;
  const broken: Release = {
    ...release,
    flood: {
      ...release.flood,
      features: release.flood.features.map((feature) => ({ ...feature, geometry })),
    },
  };
  const response = await ask({ lon: 140.0235, lat: 30.0235, uncertaintyM: 0 }, broken);
  assert.equal(response.status, 503);
});

const valid = { lon: 140, lat: 30, uncertaintyM: 0 };
const invalidBodies: [string, string][] = [
  ["empty", ""],
  ["not JSON", "{"],
  ["missing field", JSON.stringify({ lon: 140, lat: 30 })],
  ["text number", JSON.stringify({ ...valid, lon: "140" })],
  ["null number", JSON.stringify({ ...valid, lat: null })],
  ["longitude out of range", JSON.stringify({ ...valid, lon: 181 })],
  ["latitude out of range", JSON.stringify({ ...valid, lat: -91 })],
  ["negative error", JSON.stringify({ ...valid, uncertaintyM: -1 })],
  ["error above 100 m", JSON.stringify({ ...valid, uncertaintyM: 100.1 })],
  ["extra field", JSON.stringify({ ...valid, name: "x" })],
  ["oversized", JSON.stringify(valid) + " ".repeat(2000)],
];

for (const [name, body] of invalidBodies) {
  test(`rejects an invalid request: ${name}`, async () => {
    const response = await handleHazardsRequest(post(body), async () => {
      throw new Error("data must not be read for an invalid request");
    });
    assert.equal(response.status, 400);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const { error } = (await response.json()) as { error: { code: string } };
    assert.equal(error.code, "INVALID_INPUT");
  });
}

test("rejects a body that is not declared as JSON", async () => {
  const response = await handleHazardsRequest(
    post(JSON.stringify(valid), "text/plain"),
    async () => release,
  );
  assert.equal(response.status, 400);
});

test("is not a shelter finder: facility names, floors, and status never appear", async () => {
  const fixture = new URL("../../fixtures/synthetic/facilities.json", import.meta.url);
  const { facilities } = JSON.parse(await readFile(fixture, "utf8")) as {
    facilities: { name: string; lon: number; lat: number; buildings: { name: string }[] }[];
  };
  assert.ok(facilities.length > 0);
  for (const { name, lon, lat, buildings } of facilities) {
    const response = await ask({ lon, lat, uncertaintyM: 0 });
    const text = await response.text();
    for (const hidden of [name, ...buildings.map((building) => building.name)]) {
      assert.ok(!text.includes(hidden));
    }
    assert.ok(hazardResponseSchema.parse(JSON.parse(text)).notIncluded.includes("facilities"));
  }
});
