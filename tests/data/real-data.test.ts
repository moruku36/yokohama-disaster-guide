/**
 * Checks the generated MLIT files. Needs `npm run data:build` first and fails without it.
 * It compares two implementations on the same file; it says nothing about hazard coverage or
 * about agreement with the official map.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { before, test } from "node:test";
import { DEPTH_RANKS } from "../../src/domain/depth.ts";
import { BASE_MARGIN_M, evaluateFlood } from "../../src/domain/flood.ts";
import { FLOOD_RENDER_PATH, toClientRelease } from "../../src/domain/release.ts";
import type { Release } from "../../src/domain/release.ts";
import { ringsOf } from "../../src/domain/geometry.ts";
import { loadRelease } from "../../src/server/load-release.ts";
import { oracleBoxReachM, oracleContains, oracleDistanceM } from "../support/oracle.ts";

const ROOT = path.resolve(import.meta.dirname, "../..");

const SAMPLE_COUNT = 1000;
/** Points this close to the margin may fall on either side because the distance models differ. */
const DISTANCE_TOLERANCE_M = 0.5;

let release: Release;

before(async () => {
  release = await loadRelease(ROOT);
});

test("the generated release passes every integrity check", () => {
  const counts = release.manifest.outputs.map((output) => output.featureCount);
  assert.deepEqual(counts.slice(0, 2), [3458, 878]);
  assert.deepEqual(release.manifest.depthRanks.countsInRender, { 1: 555, 2: 241, 3: 76, 4: 6 });
  for (const { rank, minM, maxM } of release.manifest.depthRanks.ranks) {
    assert.deepEqual(DEPTH_RANKS[rank as keyof typeof DEPTH_RANKS], { minM, maxM });
  }
});

test("the audited invalid polygons are marked in the lookup and absent from the map", async () => {
  const { topologyAudit } = release.manifest;
  const auditBytes = await readFile(path.join(ROOT, topologyAudit.path));
  assert.equal(createHash("sha256").update(auditBytes).digest("hex"), topologyAudit.sha256);
  const audit = JSON.parse(auditBytes.toString()) as { invalid: { id: string; reason: string }[] };
  const marked = release.flood.features
    .filter(({ topologyIssue }) => topologyIssue !== null)
    .map(({ id, topologyIssue }) => ({ id, reason: topologyIssue }));
  assert.equal(marked.length, 81);
  assert.deepEqual(marked, audit.invalid);

  const render = JSON.parse(await readFile(path.join(ROOT, FLOOD_RENDER_PATH), "utf8")) as {
    features: { id: string }[];
  };
  const invalidIds = new Set(marked.map(({ id }) => id));
  assert.equal(render.features.length, 878);
  assert.ok(render.features.every(({ id }) => !invalidIds.has(id)));
  assert.equal(topologyAudit.excludedFromRender, 40);
  assert.equal(toClientRelease(release).topology.quarantineBounds.length, 40);
});

test("demo coordinates give the result the pipeline derived independently", (t) => {
  const { demoPoints } = release.manifest;
  // Other kinds may be missing: the pipeline omits them when quarantine leaves no such place.
  for (const kind of ["quarantined", "outside_bounds"]) {
    assert.ok(demoPoints.some((point) => point.kind === kind), `no demo point of kind ${kind}`);
  }
  t.diagnostic(`demo kinds: ${demoPoints.map(({ kind }) => kind).join(", ")}`);
  const statusByKind = {
    inside: "inside",
    quarantined: "data_unavailable",
    boundary: "boundary_uncertain",
    no_polygon: "coverage_unknown",
    outside_bounds: "coverage_unknown",
  } as const;
  for (const { id, kind, lon, lat, expectedRank } of demoPoints) {
    const findings = evaluateFlood(release.flood, { lon, lat, uncertaintyM: 0 });
    assert.equal(findings.length, 1, id);
    const finding = findings[0]!;
    assert.equal(finding.status, statusByKind[kind], id);
    assert.equal(finding.status === "inside" ? finding.rank : null, expectedRank, id);
  }
});

test("the former 'inside' demo coordinate is now unavailable", () => {
  const findings = evaluateFlood(release.flood, {
    lon: 139.617665,
    lat: 35.460073,
    uncertaintyM: 0,
  });
  assert.deepEqual(findings.map(({ status }) => status), ["data_unavailable"]);
});

test(`lookup agrees with the oracle at ${SAMPLE_COUNT} fixed pseudo-random points`, (t) => {
  const [west, south, east, north] = release.flood.workBounds;
  const allAreas = release.flood.features.map(({ id, geometry, topologyIssue }) => ({
    id,
    isInvalid: topologyIssue !== null,
    rings: ringsOf(geometry),
    polygons: geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates,
  }));
  const invalidAreas = allAreas.filter(({ isInvalid }) => isInvalid);
  const areas = allAreas.filter(({ isInvalid }) => !isInvalid);
  const random = seededRandom(20270101);
  const tally = {
    inside: 0,
    boundary_uncertain: 0,
    coverage_unknown: 0,
    data_unavailable: 0,
    skipped: 0,
  };

  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const lon = west + random() * (east - west);
    const lat = south + random() * (north - south);

    // Quarantine comes first, and never looks at the rings of an invalid polygon.
    const reach = Math.min(...invalidAreas.map(({ rings }) => oracleBoxReachM(rings, lon, lat)));
    if (Math.abs(reach - BASE_MARGIN_M) < DISTANCE_TOLERANCE_M) {
      tally.skipped += 1;
      continue;
    }
    if (reach < BASE_MARGIN_M) {
      const findings = evaluateFlood(release.flood, { lon, lat, uncertaintyM: 0 });
      assert.deepEqual(
        findings.map(({ status }) => status),
        ["data_unavailable"],
        `expected data_unavailable at ${lon}, ${lat}`,
      );
      tally.data_unavailable += 1;
      continue;
    }

    const nearest = Math.min(...areas.map(({ rings }) => oracleDistanceM(rings, lon, lat)));
    if (Math.abs(nearest - BASE_MARGIN_M) < DISTANCE_TOLERANCE_M) {
      tally.skipped += 1;
      continue;
    }
    const containing = areas
      .filter(({ polygons }) => oracleContains(polygons, lon, lat))
      .map(({ id }) => id);
    const expected =
      nearest < BASE_MARGIN_M
        ? "boundary_uncertain"
        : containing.length > 0
          ? "inside"
          : "coverage_unknown";

    const findings = evaluateFlood(release.flood, { lon, lat, uncertaintyM: 0 });
    assert.ok(
      findings.every(({ status }) => status === expected),
      `expected ${expected} at ${lon}, ${lat}`,
    );
    if (expected === "inside") {
      assert.deepEqual(
        findings.flatMap((finding) => (finding.status === "inside" ? finding.featureIds : [])),
        containing,
      );
    }
    tally[expected] += 1;
  }

  t.diagnostic(JSON.stringify(tally));
  assert.ok(tally.data_unavailable > 0);
  assert.ok(tally.boundary_uncertain > 0 && tally.coverage_unknown > 0);
});

/** mulberry32: the same points on every run. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}
