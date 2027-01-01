import assert from "node:assert/strict";
import { test } from "node:test";
import type { FeatureCollection } from "geojson";
import {
  DEPTH_COLORS,
  DEPTH_OUTLINES,
  OUTSIDE_COLOR,
  UNKNOWN_COLOR,
} from "../../src/components/depth-colors.ts";
import { MAP_PATTERNS, buildStyle } from "../../src/components/map-style.ts";
import { unionOfBoxes } from "../../src/domain/box-union.ts";
import { DEPTH_RANKS, isDepthRank } from "../../src/domain/depth.ts";
import type { Bounds } from "../../src/domain/geometry.ts";

const contains = ([west, south, east, north]: Bounds, x: number, y: number) =>
  x > west && x < east && y > south && y < north;

const arrangements: Record<string, Bounds[]> = {
  none: [],
  one: [[0, 0, 2, 2]],
  repeated: [
    [0, 0, 2, 2],
    [0, 0, 2, 2],
  ],
  nested: [
    [0, 0, 6, 6],
    [2, 2, 4, 4],
  ],
  crossing: [
    [0, 2, 6, 4],
    [2, 0, 4, 6],
  ],
  apart: [
    [0, 0, 1, 1],
    [4, 4, 6, 6],
  ],
  "touching corners": [
    [0, 0, 2, 2],
    [2, 2, 4, 4],
  ],
  "around a gap": [
    [0, 0, 6, 1],
    [0, 5, 6, 6],
    [0, 0, 1, 6],
    [5, 0, 6, 6],
  ],
};

for (const [name, boxes] of Object.entries(arrangements)) {
  test(`joined boxes cover the same places, once each: ${name}`, () => {
    const { areas, outline } = unionOfBoxes(boxes);
    for (let x = -0.75; x < 7; x += 0.5) {
      for (let y = -0.75; y < 7; y += 0.5) {
        const expected = boxes.some((box) => contains(box, x, y)) ? 1 : 0;
        assert.equal(areas.filter((area) => contains(area, x, y)).length, expected, `${x}, ${y}`);
      }
    }
    assert.equal(outline.length === 0, boxes.length === 0);
  });
}

test("the outline follows the outer edge and the edge of a gap, not the inner overlaps", () => {
  const length = (name: string) =>
    unionOfBoxes(arrangements[name]!).outline.reduce(
      (total, [[x0, y0], [x1, y1]]) => total + Math.abs(x1 - x0) + Math.abs(y1 - y0),
      0,
    );
  assert.equal(length("one"), 8);
  assert.equal(length("repeated"), 8);
  assert.equal(length("nested"), 24);
  assert.equal(length("crossing"), 24);
  assert.equal(length("around a gap"), 24 + 16);
});

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}

const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light! + 0.05) / (dark! + 0.05);
};

test("every depth has one colour, and deeper is always clearly darker", () => {
  const ranks = Object.keys(DEPTH_RANKS).map(Number).filter(isDepthRank);
  assert.equal(ranks.length, 6);
  for (const rank of ranks) {
    assert.ok(luminance(DEPTH_OUTLINES[rank]) < luminance(DEPTH_COLORS[rank]), `outline ${rank}`);
    for (const color of [OUTSIDE_COLOR, UNKNOWN_COLOR]) assert.notEqual(DEPTH_COLORS[rank], color);
    if (rank === 1) continue;
    const shallower = DEPTH_COLORS[(rank - 1) as typeof rank];
    assert.ok(luminance(DEPTH_COLORS[rank]) < luminance(shallower), `rank ${rank}`);
    assert.ok(contrast(DEPTH_COLORS[rank], shallower) > 1.3, `rank ${rank}`);
  }
});

test("the style draws the official shapes unmoved and uses no outside resource", () => {
  const empty: FeatureCollection = { type: "FeatureCollection", features: [] };
  const admin = { ...empty };
  const flood = { ...empty };
  const style = buildStyle({ admin, flood }, [[139.6, 35.43, 139.61, 35.44]]);

  const source = (id: string) => style.sources[id] as { data: unknown; tolerance: number };
  assert.equal(source("admin").data, admin);
  assert.equal(source("flood").data, flood);
  for (const id of Object.keys(style.sources)) assert.equal(source(id).tolerance, 0);
  assert.equal(style.glyphs, undefined);
  assert.equal(style.sprite, undefined);

  const ids = style.layers.map((layer) => layer.id);
  assert.equal(style.layers.filter((layer) => "source" in layer && layer.source === "flood").length, 1);
  assert.ok(ids.indexOf("quarantine-hatch") > ids.indexOf("flood"));
  for (const layer of style.layers) {
    const paint = JSON.stringify(layer.paint ?? {});
    // Only the decorative land shadow may be shifted on screen.
    assert.equal(paint.includes("translate"), layer.id.startsWith("land-"), layer.id);
    for (const [, name] of paint.matchAll(/-pattern":"(\w+)"/g)) assert.ok(name! in MAP_PATTERNS);
  }
});

test("the patterns are drawn here, and partly transparent so the map shows through", () => {
  for (const [name, draw] of Object.entries(MAP_PATTERNS)) {
    const { width, height, data } = draw();
    assert.equal(data.length, width * height * 4, name);
    const opacities = data.filter((_, index) => index % 4 === 3);
    assert.ok(opacities.some((value) => value > 0), name);
    const clear = opacities.filter((value) => value === 0).length;
    assert.ok(clear > opacities.length / 2, name);
  }
});
