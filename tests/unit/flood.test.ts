import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SYNTHETIC_BOUNDS,
  SYNTHETIC_CASES,
  SYNTHETIC_FEATURES,
} from "../../fixtures/synthetic/flood.ts";
import { isDepthRank } from "../../src/domain/depth.ts";
import { BASE_MARGIN_M, evaluateFlood } from "../../src/domain/flood.ts";
import type { FloodDataset } from "../../src/domain/flood.ts";
import { boundsOf, hasEdgeWithin, parseAreaGeometry } from "../../src/domain/geometry.ts";
import { oracleDistanceM } from "../support/oracle.ts";

const dataset: FloodDataset = {
  datasetId: "synthetic",
  workBounds: SYNTHETIC_BOUNDS,
  features: SYNTHETIC_FEATURES.map(({ id, rank, geometry }) => {
    assert.ok(isDepthRank(rank));
    const area = parseAreaGeometry(geometry);
    return { id, rank, bounds: boundsOf(area), geometry: area, topologyIssue: null };
  }),
};

function withInvalid(invalidId: string): FloodDataset {
  return {
    ...dataset,
    features: dataset.features.map((feature) =>
      feature.id === invalidId
        ? { ...feature, topologyIssue: "Ring Self-intersection" }
        : feature,
    ),
  };
}

for (const expected of SYNTHETIC_CASES) {
  test(`flood lookup: ${expected.name}`, () => {
    const findings = evaluateFlood(dataset, expected);
    assert.ok(findings.length > 0);
    assert.ok(findings.every((finding) => finding.status === expected.status));
    assert.deepEqual(
      findings.flatMap((finding) => ("featureIds" in finding ? finding.featureIds : [])),
      expected.ids,
    );
    assert.deepEqual(
      findings.flatMap((finding) => (finding.status === "inside" ? [finding.rank] : [])),
      expected.ranks,
    );
  });
}

test("the margin switches the result at 30 m plus the position error", () => {
  const edgeLon = 140.02;
  const lat = 30.03;
  const metresPerDegree = ((6_371_008.8 * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180);
  const at = (distanceM: number, uncertaintyM: number) =>
    evaluateFlood(dataset, { lon: edgeLon - distanceM / metresPerDegree, lat, uncertaintyM })[0]
      ?.status;

  for (const uncertaintyM of [0, 10, 100]) {
    const margin = BASE_MARGIN_M + uncertaintyM;
    assert.equal(at(margin - 0.5, uncertaintyM), "boundary_uncertain");
    assert.equal(at(margin + 0.5, uncertaintyM), "coverage_unknown");
  }
});

test("an invalid polygon makes its whole bounding box unavailable, with no depth", () => {
  const quarantined = [{ status: "data_unavailable", featureIds: ["with-hole"] }];
  for (const [name, lon, lat] of [
    ["interior", 140.0235, 30.0235],
    ["hole", 140.03, 30.03],
    ["edge", 140.02, 30.025],
    ["about 20 m outside", 140.01979, 30.03],
  ] as const) {
    const findings = evaluateFlood(withInvalid("with-hole"), { lon, lat, uncertaintyM: 0 });
    assert.deepEqual(findings, quarantined, name);
  }
});

test("the quarantine reaches 30 m plus the position error beyond the box", () => {
  const lat = 30.03;
  const metresPerDegree = ((6_371_008.8 * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180);
  const at = (distanceM: number, uncertaintyM: number) =>
    evaluateFlood(withInvalid("with-hole"), {
      lon: 140.02 - distanceM / metresPerDegree,
      lat,
      uncertaintyM,
    })[0]?.status;

  for (const uncertaintyM of [0, 10, 100]) {
    const margin = BASE_MARGIN_M + uncertaintyM;
    assert.equal(at(margin - 0.5, uncertaintyM), "data_unavailable");
    // The query box is rounded outwards by less than 1%.
    assert.equal(at(margin * 1.01 + 0.5, uncertaintyM), "coverage_unknown");
  }
});

test("quarantine outranks valid polygons but leaves other places alone", () => {
  const partlyInvalid = withInvalid("overlap-inner");
  const ask = (lon: number, lat: number) =>
    evaluateFlood(partlyInvalid, { lon, lat, uncertaintyM: 0 });

  // Inside the valid outer polygon as well, but the invalid one covers the same place.
  assert.deepEqual(ask(140.03, 30.07), [
    { status: "data_unavailable", featureIds: ["overlap-inner"] },
  ]);
  assert.deepEqual(ask(140.015, 30.07), [
    { status: "inside", rank: 4, featureIds: ["overlap-outer"] },
  ]);
  assert.equal(ask(140.01, 30.07)[0]?.status, "boundary_uncertain");
  assert.equal(ask(140.2, 30.07)[0]?.status, "coverage_unknown");
});

test("edge distance agrees with the independent oracle, including holes", () => {
  const rings = SYNTHETIC_FEATURES[0]!.geometry.coordinates as number[][][];
  const area = dataset.features[0]!.geometry;
  for (const [lon, lat] of [
    [140.03, 30.03],
    [140.0235, 30.0235],
    [140.015, 30.03],
    [140.05, 30.05],
  ] as const) {
    const expectedM = oracleDistanceM(rings, lon, lat);
    assert.equal(hasEdgeWithin(area, { lon, lat }, expectedM + 0.5), true, `${lon}, ${lat}`);
    assert.equal(hasEdgeWithin(area, { lon, lat }, expectedM - 0.5), false, `${lon}, ${lat}`);
  }
});
