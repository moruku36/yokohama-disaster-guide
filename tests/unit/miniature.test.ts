/**
 * Checks where the official flood areas land on the Small Yokohama picture. The expected positions
 * of the control points are the picture's own published values, so this shows that the projection
 * was reused correctly. It does not show that the picture itself matches the real city.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from "geojson";
import { ringsOf } from "../../src/domain/geometry.ts";
import { MINIATURE_CREDITS } from "../../src/miniature/credits.ts";
import { projectFlood, projectQuarantine } from "../../src/miniature/overlay.ts";
import { CAMERA, IMAGE, LEVEL, MINIATURE, TILES, toImage } from "../../src/miniature/scene.ts";
import type { ImagePoint, ImageRect } from "../../src/miniature/scene.ts";
import {
  HOME_AREA,
  homeView,
  moveView,
  viewRect,
  wheelZoomFactor,
  wholeView,
  zoomView,
} from "../../src/miniature/view.ts";
import type { Size, View } from "../../src/miniature/view.ts";

const PUBLIC = path.resolve(import.meta.dirname, "../../public");
const read = (file: string) => readFileSync(path.join(PUBLIC, file));
const readJson = (file: string): unknown => JSON.parse(read(file).toString("utf8"));
const flood = readJson("data/flood-render.geojson") as FeatureCollection<Polygon | MultiPolygon>;

/** Coordinates: landmarks.json. Expected pixels: qa-report.json. Both from release full-yokohama-v1. */
const CONTROL_POINTS = [
  ["gcp-cw-north", 139.6403684, 35.45407410000001, 6.9, 6587.97, 3995.12],
  ["gcp-cw-south", 139.6406691, 35.4535742, 6.9, 6415.98, 3953.47],
  ["gcp-rb2-nw", 139.64206521955268, 35.45244739617407, 20, 5892.43, 3928.04],
  ["gcp-rb2-se", 139.64339241971544, 35.45271200492668, 20, 5702.32, 4148.12],
  ["gcp-rb1-center", 139.64341009962027, 35.45214085068141, 20, 5567.46, 4057.12],
  ["gcp-world-porters", 139.6390264386201, 35.4537654173864, 24.8, 6770.72, 3728.65],
  ["gcp-cupnoodles", 139.63876545001605, 35.4554714003226, 21, 7212.92, 3980.65],
  ["gcp-jica", 139.64055477333324, 35.454530453616734, 13, 6657.8, 4081.86],
] as const;

test("the eight published control points land where the picture's own report expects them", () => {
  for (const [id, lon, lat, elevationM, x, y] of CONTROL_POINTS) {
    const point = toImage(lon, lat, elevationM);
    const distance = Math.hypot(point.x - x, point.y - y);
    assert.ok(distance < 0.01, `${id} is ${distance} px away`);
  }
});

test("the camera, edition, and credits are those of the copied release", () => {
  const camera = readJson("data/miniature/camera.json") as Record<string, unknown>;
  const { basis, ...rest } = CAMERA;
  for (const [key, value] of Object.entries(rest)) assert.deepEqual(camera[key], value, key);
  const { right, up } = camera.basis as { right: unknown; up: unknown };
  assert.deepEqual({ right, up }, basis);

  const release = readJson("data/miniature/release.json") as {
    releaseId: string;
    credits: { id: string; attributionText: string }[];
  };
  assert.equal(release.releaseId, MINIATURE.releaseId);
  for (const { id, attributionText } of release.credits) {
    const credit = MINIATURE_CREDITS.find((entry) => entry.id === id);
    // The bus data belongs to a feature of the original app that is not used here.
    if (id === "odpt-yokohama-bus") assert.equal(credit, undefined);
    else assert.ok(credit?.attribution.includes(attributionText), id);
  }
  assert.match(read("data/miniature/LICENSE").toString(), /MIT License\s+Copyright \(c\) 2026 moruku36/);
});

test("every copied file still has its recorded SHA-256", () => {
  const lines = read("data/miniature/SHA256SUMS").toString().trim().split("\n");
  const names = lines.map((line) => {
    const [hash, name] = line.split(/\s+/);
    const actual = createHash("sha256").update(read(`data/miniature/${name}`)).digest("hex");
    assert.equal(actual, hash, name);
    return name;
  });
  for (const { href } of TILES) assert.ok(names.includes(href.replace("/data/miniature/", "")), href);
});

/** Width and height from the JPEG's start-of-frame segment. */
function jpegSize(bytes: Buffer): { width: number; height: number } {
  let offset = 2;
  while (offset < bytes.length) {
    const marker = bytes.readUInt16BE(offset);
    if (marker >= 0xffc0 && marker <= 0xffc2) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }
    offset += 2 + bytes.readUInt16BE(offset + 2);
  }
  throw new Error("no start-of-frame segment");
}

test("each tile is placed at its real size, and the clips cover the picture to its edges", () => {
  assert.equal(TILES.length, 24);
  for (const { href, image } of TILES) {
    const { width, height } = jpegSize(read(href));
    assert.deepEqual(
      { width: image.width, height: image.height },
      { width: width * LEVEL.downscale, height: height * LEVEL.downscale },
      href,
    );
  }

  const at = (column: number, row: number) => TILES[row * LEVEL.columns + column]!;
  const overlap = LEVEL.overlap * LEVEL.downscale;
  for (let row = 0; row < LEVEL.rows; row += 1) {
    for (let column = 0; column < LEVEL.columns; column += 1) {
      const { image, clip, href } = at(column, row);
      assert.ok(href.endsWith(`/${column}_${row}.jpg`));
      // Only the pixels shared with the previous tile are cut off.
      assert.equal(clip.x - image.x, column === 0 ? 0 : overlap, href);
      assert.equal(clip.y - image.y, row === 0 ? 0 : overlap, href);
      assert.equal(clip.x + clip.width, image.x + image.width, href);
      assert.equal(clip.y + clip.height, image.y + image.height, href);
      // The next tile starts inside this one, so no gap can show.
      const right = column + 1 < LEVEL.columns ? at(column + 1, row).clip.x + overlap : IMAGE.width;
      const bottom = row + 1 < LEVEL.rows ? at(column, row + 1).clip.y + overlap : IMAGE.height;
      assert.equal(clip.x + clip.width, right, href);
      assert.equal(clip.y + clip.height, bottom, href);
    }
  }
  assert.deepEqual({ x: at(0, 0).clip.x, y: at(0, 0).clip.y }, { x: 0, y: 0 });
});

const isInside = ({ x, y }: ImagePoint, area: ImageRect) =>
  x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;

const projected = flood.features.map(({ id, properties, geometry }) => ({
  id: String(id),
  rank: Number(properties?.rank),
  points: ringsOf(geometry)
    .flat()
    .map(([lon, lat]) => toImage(lon!, lat!)),
}));

test("the official areas reach the picture in the numbers counted beforehand", (t) => {
  const reaching = projected.filter(({ points }) => points.some((point) => isInside(point, IMAGE)));
  const contained = projected.filter(({ points }) => points.every((point) => isInside(point, IMAGE)));
  const byRank = [1, 2, 3, 4].map((rank) => reaching.filter((area) => area.rank === rank).length);
  assert.equal(reaching.length, 681);
  assert.equal(contained.length, 676);
  assert.deepEqual(byRank, [432, 212, 32, 5]);

  const drawn = new Set(projectFlood(flood).map(({ id }) => id));
  for (const { id } of reaching) assert.ok(drawn.has(id), id);
  const vertices = reaching.flatMap(({ points }) => points);
  t.diagnostic(
    `drawn: ${drawn.size}, vertices: ${vertices.length}, ` +
      `inside: ${vertices.filter((point) => isInside(point, IMAGE)).length}`,
  );
});

const parsePath = (d: string) =>
  d
    .split("M")
    .slice(1)
    .map((ring) => ring.replace("Z", "").split("L").map((pair) => pair.split(" ").map(Number)));

test("every drawn area keeps its depth, its rings, and every vertex in place", () => {
  const source = new Map(flood.features.map((feature) => [String(feature.id), feature]));
  for (const { id, rank, path: d } of projectFlood(flood)) {
    const { properties, geometry } = source.get(id)!;
    assert.equal(rank, properties?.rank);
    const rings = ringsOf(geometry);
    const drawn = parsePath(d);
    assert.deepEqual(drawn.map((ring) => ring.length), rings.map((ring) => ring.length), id);
    drawn.flat().forEach(([x, y], index) => {
      const [lon, lat] = rings.flat()[index]!;
      const expected = toImage(lon!, lat!);
      assert.ok(Math.abs(x! - expected.x) < 0.0051 && Math.abs(y! - expected.y) < 0.0051, id);
    });
  }
});

/** A closed square ring around [lon, lat]. */
const square = (lon: number, lat: number, half: number) => [
  [lon - half, lat - half],
  [lon + half, lat - half],
  [lon + half, lat + half],
  [lon - half, lat + half],
  [lon - half, lat - half],
];
const collect = (geometry: Geometry, rank: unknown = 2): FeatureCollection => ({
  type: "FeatureCollection",
  features: [{ type: "Feature", id: "a", properties: { rank }, geometry } satisfies Feature],
});

test("holes and the parts of a MultiPolygon stay in one even-odd path", () => {
  const [area] = projectFlood(
    collect({
      type: "MultiPolygon",
      coordinates: [
        [square(139.625, 35.46, 0.002), square(139.625, 35.46, 0.001)],
        [square(139.635, 35.455, 0.001)],
      ],
    }),
  );
  const rings = parsePath(area!.path);
  assert.equal(rings.length, 3);

  const crossings = ({ x, y }: ImagePoint) =>
    rings.flatMap((ring) =>
      ring.slice(1).filter(([x1, y1], index) => {
        const [x0, y0] = ring[index]!;
        return y0! > y !== y1! > y && x < x0! + ((y - y0!) / (y1! - y0!)) * (x1! - x0!);
      }),
    ).length;
  const isFilled = (lon: number, lat: number) => crossings(toImage(lon, lat)) % 2 === 1;
  assert.equal(isFilled(139.625, 35.46), false, "the hole");
  assert.equal(isFilled(139.6265, 35.46), true, "around the hole");
  assert.equal(isFilled(139.635, 35.455), true, "the second part");
  assert.equal(isFilled(139.63, 35.455), false, "between the parts");
});

test("bad or missing flood data throws instead of drawing a partial layer", () => {
  const inside: Geometry = { type: "Polygon", coordinates: [square(139.625, 35.46, 0.001)] };
  assert.equal(projectFlood(collect(inside)).length, 1);
  assert.throws(() => projectFlood(collect(inside, 9)), /unknown depth rank/);
  assert.throws(() => projectFlood(collect({ type: "Point", coordinates: [139.625, 35.46] })));
  const outside: Geometry = { type: "Polygon", coordinates: [square(139.5, 35.6, 0.001)] };
  assert.throws(() => projectFlood(collect(outside)), /no flood area/);
});

test("the unverifiable boxes are projected whole, and overlapping ones are joined", () => {
  const [west, south, east, north] = [139.62, 35.455, 139.625, 35.46];
  const { areas, outline } = projectQuarantine([
    [west, south, east, north],
    [west, south, east, north],
  ]);
  const [corners, ...others] = parsePath(areas);
  assert.equal(others.length, 0);
  const expected = [
    [west, south],
    [east, south],
    [east, north],
    [west, north],
  ].map(([lon, lat]) => toImage(lon!, lat!));
  corners!.forEach(([x, y], index) => {
    assert.ok(Math.hypot(x! - expected[index]!.x, y! - expected[index]!.y) < 0.01);
  });
  assert.equal(parsePath(outline).length, 4);
});

const FRAMES = {
  desktop: { width: 880, height: 550 },
  "360 px": { width: 316, height: 362 },
  "320 px": { width: 276, height: 362 },
};

for (const [name, size] of Object.entries(FRAMES)) {
  test(`the first view shows the station side of the city and real flood areas: ${name}`, (t) => {
    const view = viewRect(homeView(size), size);
    assert.ok(isInside({ x: view.x, y: view.y }, IMAGE));
    assert.ok(isInside({ x: view.x + view.width, y: view.y + view.height }, IMAGE));
    assert.ok(Math.abs(view.width / view.height - size.width / size.height) < 1e-9);
    assert.ok(view.width >= HOME_AREA.width - 1e-6 && view.height >= HOME_AREA.height - 1e-6);
    // Yokohama Station, and Shin-Takashima Station in Minato Mirai (landmarks.json).
    assert.ok(isInside(toImage(139.622266, 35.465807), view));
    assert.ok(isInside(toImage(139.626641, 35.461939), view));

    const shown = projected.filter(({ points }) => points.every((point) => isInside(point, view)));
    t.diagnostic(`${shown.length} whole areas in the first view`);
    assert.ok(shown.length >= 100, `${shown.length} areas`);
    assert.ok(shown.filter(({ rank }) => rank >= 3).length >= 20);
  });

  test(`moving never leaves the picture or changes its proportions: ${name}`, () => {
    const whole = viewRect(wholeView(size), size);
    assert.ok(whole.x <= 0 && whole.x + whole.width >= IMAGE.width - 1e-6);
    assert.ok(whole.y <= 0 && whole.y + whole.height >= IMAGE.height - 1e-6);

    const home = homeView(size);
    assert.equal(zoomView(home, size, 2).scale, home.scale / 2);
    assert.equal(zoomView(home, size, 1e6).scale, 1);
    assert.equal(zoomView(home, size, 1e-6).scale, wholeView(size).scale);

    const centre = { x: size.width / 2, y: size.height / 2, spread: 1 };
    const pushed = moveView(home, size, centre, { ...centre, x: 1e6, y: 1e6 });
    const corner = viewRect(pushed, size);
    assert.ok(Math.abs(corner.x) < 1e-6 && Math.abs(corner.y) < 1e-6);
  });
}

/** The picture point under a point of the frame. */
const placeAt = ({ x, y, scale }: View, size: Size, at: ImagePoint): ImagePoint => ({
  x: x + (at.x - size.width / 2) * scale,
  y: y + (at.y - size.height / 2) * scale,
});
const distance = (a: ImagePoint, b: ImagePoint) => Math.hypot(a.x - b.x, a.y - b.y);

test("a pinch keeps the place under the fingers", () => {
  const size = FRAMES["360 px"];
  const view = homeView(size);
  const from = { x: 100, y: 120, spread: 50 };
  const to = { x: 140, y: 150, spread: 100 };
  const after = moveView(view, size, from, to);
  assert.ok(Math.abs(after.scale - view.scale / 2) < 1e-9);
  assert.ok(distance(placeAt(view, size, from), placeAt(after, size, to)) < 1e-6);
});

test("zooming at the cursor keeps the place under it, in and out again", () => {
  const size = FRAMES.desktop;
  const home = homeView(size);
  for (const at of [
    { x: 440, y: 275 },
    { x: 120, y: 90 },
    { x: 800, y: 500 },
  ]) {
    const near = zoomView(home, size, wheelZoomFactor(-100, 0, false), at);
    assert.ok(near.scale < home.scale);
    assert.ok(distance(placeAt(home, size, at), placeAt(near, size, at)) < 1e-6);
    const back = zoomView(near, size, wheelZoomFactor(100, 0, false), at);
    assert.ok(Math.abs(back.scale - home.scale) < 1e-9);
    assert.ok(distance(back, home) < 1e-6);
  }
});

test("zooming at the cursor stops at both limits without drifting", () => {
  const size = FRAMES.desktop;
  const at = { x: 120, y: 90 };
  let view = homeView(size);
  for (let turn = 0; turn < 50; turn += 1) {
    view = zoomView(view, size, wheelZoomFactor(-1e9, 0, false), at);
  }
  assert.equal(view.scale, 1);
  assert.ok(distance(placeAt(homeView(size), size, at), placeAt(view, size, at)) < 1e-6);

  for (let turn = 0; turn < 50; turn += 1) {
    view = zoomView(view, size, wheelZoomFactor(1e9, 0, false), at);
  }
  // At the widest the edges decide, so the whole picture is shown wherever the cursor is.
  const whole = wholeView(size);
  assert.equal(view.scale, whole.scale);
  assert.ok(distance(view, whole) < 1e-6);
});

test("the wheel zooms by direction and distance, and odd values do nothing or stay bounded", () => {
  // The values of WheelEvent.deltaMode.
  const PIXEL = 0;
  const LINE = 1;
  const PAGE = 2;
  assert.ok(wheelZoomFactor(-100, PIXEL, false) > 1, "up is closer");
  assert.ok(wheelZoomFactor(100, PIXEL, false) < 1, "down is wider");
  const thrice = wheelZoomFactor(-20, PIXEL, false) ** 3;
  assert.ok(Math.abs(thrice - wheelZoomFactor(-60, PIXEL, false)) < 1e-9, "small steps add up");

  // Three lines, a usual notch of the wheel, count like 120 pixels.
  assert.equal(wheelZoomFactor(-3, LINE, false), wheelZoomFactor(-120, PIXEL, false));
  assert.equal(wheelZoomFactor(-1, PAGE, false), 2);
  // A trackpad pinch arrives in small steps.
  assert.ok(wheelZoomFactor(-5, PIXEL, true) > wheelZoomFactor(-5, PIXEL, false));

  for (const nothing of [0, -0, NaN, Infinity, -Infinity]) {
    assert.equal(wheelZoomFactor(nothing, PIXEL, false), 1, String(nothing));
  }
  for (const mode of [PIXEL, LINE, PAGE, 9]) {
    assert.equal(wheelZoomFactor(-Number.MAX_VALUE, mode, true), 2);
    assert.equal(wheelZoomFactor(Number.MAX_VALUE, mode, true), 0.5);
  }
});
