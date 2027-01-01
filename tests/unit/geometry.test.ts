import assert from "node:assert/strict";
import { test } from "node:test";
import { DEPTH_RANKS, isDepthRank } from "../../src/domain/depth.ts";
import { GeometryError, parseAreaGeometry } from "../../src/domain/geometry.ts";
import { tapUncertaintyM, zoomForUncertainty } from "../../src/domain/tap.ts";

const validRing = [
  [140, 30],
  [140.01, 30],
  [140.01, 30.01],
  [140, 30],
];

test("accepts well-formed areas without changing coordinates", () => {
  const polygon = { type: "Polygon", coordinates: [validRing] };
  const multi = { type: "MultiPolygon", coordinates: [[validRing], [validRing]] };
  assert.deepEqual(parseAreaGeometry(polygon), polygon);
  assert.deepEqual(parseAreaGeometry(multi), multi);
});

const invalid: [string, unknown][] = [
  ["null", null],
  ["another type", { type: "LineString", coordinates: validRing }],
  ["no rings", { type: "Polygon", coordinates: [] }],
  ["no parts", { type: "MultiPolygon", coordinates: [] }],
  ["open ring", { type: "Polygon", coordinates: [[...validRing.slice(0, 3), [140.005, 30.02]]] }],
  ["too few positions", { type: "Polygon", coordinates: [[validRing[0], validRing[1], validRing[0]]] }],
  [
    "degenerate ring",
    { type: "Polygon", coordinates: [[validRing[0], validRing[1], validRing[1], validRing[0]]] },
  ],
  ["swapped latitude", { type: "Polygon", coordinates: [validRing.map(([a, b]) => [b, a])] }],
  ["NaN", { type: "Polygon", coordinates: [[...validRing.slice(0, 2), [NaN, 30], validRing[0]]] }],
  ["text", { type: "Polygon", coordinates: [[...validRing.slice(0, 2), ["140", 30], validRing[0]]] }],
  ["bad hole", { type: "Polygon", coordinates: [validRing, validRing.slice(0, 3)] }],
];

for (const [name, geometry] of invalid) {
  test(`rejects invalid geometry: ${name}`, () => {
    assert.throws(() => parseAreaGeometry(geometry), GeometryError);
  });
}

test("depth ranks match the official code list and leave no gaps", () => {
  assert.deepEqual(DEPTH_RANKS, {
    1: { minM: 0, maxM: 0.5 },
    2: { minM: 0.5, maxM: 3 },
    3: { minM: 3, maxM: 5 },
    4: { minM: 5, maxM: 10 },
    5: { minM: 10, maxM: 20 },
    6: { minM: 20, maxM: null },
  });
  for (const value of [0, 7, 1.5, "1", null, NaN]) {
    assert.equal(isDepthRank(value), false);
  }
});

test("tap error shrinks with zoom and is larger for touch", () => {
  const lat = 35.45;
  assert.ok(tapUncertaintyM(12, lat, "touch") > 100);
  assert.ok(tapUncertaintyM(15, lat, "touch") < 100);
  assert.ok(tapUncertaintyM(14, lat, "mouse") < tapUncertaintyM(14, lat, "touch"));
  const zoom = zoomForUncertainty(40, lat, "touch");
  assert.ok(tapUncertaintyM(zoom, lat, "touch") <= 41);
});
