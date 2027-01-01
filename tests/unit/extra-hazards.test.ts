/** Small made-up files only. The real files are checked in tests/data/extra-hazards.test.ts. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { loadExtraHazard, parseExtraHazard } from "../../src/client/extra-hazard-data.ts";
import { extraColor } from "../../src/components/depth-colors.ts";
import { hazardText } from "../../src/components/hazard-text.ts";
import { EXTRA_DATASETS } from "../../src/domain/extra-hazards.ts";
import type { ExtraDataset } from "../../src/domain/extra-hazards.ts";
import { EXTRA_HAZARDS, MAP_HAZARDS } from "../../src/domain/map-hazard.ts";
import { LOCALES, MESSAGES, depthText } from "../../src/i18n/messages.ts";
import { OFFICIAL_MAP_URLS } from "../../src/links.ts";
import { projectExtraHazard } from "../../src/miniature/overlay.ts";
import { toImage } from "../../src/miniature/scene.ts";

type Ring = number[][];

const square = (lon: number, lat: number, half: number): Ring => [
  [lon - half, lat - half],
  [lon + half, lat - half],
  [lon + half, lat + half],
  [lon - half, lat + half],
  [lon - half, lat - half],
];
const polygon = (...rings: Ring[]) => ({ type: "Polygon", coordinates: rings });
const feature = (id: string, properties: object, geometry: object) => ({
  type: "Feature",
  id,
  properties,
  geometry,
});

const base = EXTRA_DATASETS.tsunami;

const goodFile = () => ({
  type: "FeatureCollection",
  dataRelease: base.dataRelease,
  datasetId: base.datasetId,
  hazard: "tsunami",
  displayOnly: true,
  quarantine: {
    type: "FeatureCollection",
    features: [
      // Reaches past the work bounds in the west, as some real boxes do.
      feature("q", { status: "quarantined", sourceRank: 3 }, polygon(square(139.6, 35.45, 0.002))),
    ],
  },
  features: [
    feature("a", { rank: 1 }, polygon(square(139.625, 35.46, 0.002), square(139.625, 35.46, 0.001))),
    feature("b", { rank: 2 }, polygon(square(139.635, 35.455, 0.001))),
  ],
});

const encode = (value: unknown) => Buffer.from(JSON.stringify(value));

/** Describes the good file, but with the size and hash of whatever is actually sent. */
const describe = (content: Buffer): ExtraDataset => ({
  ...base,
  legend: base.legend.slice(0, 2),
  output: {
    path: base.output.path,
    bytes: content.byteLength,
    sha256: createHash("sha256").update(content).digest("hex"),
    featureCount: 2,
    quarantineCount: 1,
    vertexCount: 15,
  },
});

const reply = (content: Buffer, status = 200) => () =>
  Promise.resolve(new Response(new Uint8Array(content), { status }));
const signal = new AbortController().signal;

test("a file that matches the manifest gives its areas, and the grey boxes separately", async () => {
  const content = encode(goodFile());
  const { areas, quarantine } = await loadExtraHazard(describe(content), signal, reply(content));
  assert.deepEqual(areas.map(({ code }) => code), [1, 2]);
  assert.equal(quarantine.length, 1);
  [139.598, 35.448, 139.602, 35.452].forEach((expected, index) => {
    assert.ok(Math.abs(quarantine[0]![index]! - expected) < 1e-9);
  });
});

test("other bytes, another size, an error status, and a cancelled request are all refused", async () => {
  const content = encode(goodFile());
  const dataset = describe(content);
  const sameSize = Buffer.from(content.toString().replace('"rank":1', '"rank":2'));
  assert.equal(sameSize.byteLength, content.byteLength);
  await assert.rejects(loadExtraHazard(dataset, signal, reply(sameSize)), /SHA-256/);
  await assert.rejects(
    loadExtraHazard(dataset, signal, reply(Buffer.concat([content, Buffer.from(" ")]))),
    /size/,
  );
  await assert.rejects(loadExtraHazard(dataset, signal, reply(Buffer.alloc(0))), /size/);
  await assert.rejects(loadExtraHazard(dataset, signal, reply(content, 404)), /404/);

  const abort = new AbortController();
  const late = loadExtraHazard(dataset, abort.signal, () => {
    abort.abort();
    return reply(content)();
  });
  await assert.rejects(late, { name: "AbortError" });
});

type File = ReturnType<typeof goodFile>;
const alterations: Record<string, (file: File) => unknown> = {
  "another release": (file) => ({ ...file, dataRelease: "extra-000000000000" }),
  "another dataset": (file) => ({ ...file, datasetId: "mlit-a33-25-14" }),
  "another hazard": (file) => ({ ...file, hazard: "storm-surge" }),
  "not marked as display only": (file) => ({ ...file, displayOnly: false }),
  "no features": (file) => ({ ...file, features: [] }),
  "no quarantine member": (file) => ({ ...file, quarantine: undefined }),
  "a missing feature": (file) => ({ ...file, features: file.features.slice(1) }),
  "a missing grey box": (file) => ({
    ...file,
    quarantine: { ...file.quarantine, features: [] },
  }),
  "a repeated ID": (file) => ({
    ...file,
    features: [file.features[0], { ...file.features[1], id: "a" }],
  }),
  ...Object.fromEntries(
    [0, 3, 1.5, "2", null].map((rank) => [
      `unsupported rank ${JSON.stringify(rank)}`,
      (file: File) => ({
        ...file,
        features: [file.features[0], { ...file.features[1], properties: { rank } }],
      }),
    ]),
  ),
  "a quarantined shape among the areas": (file) => ({
    ...file,
    features: [file.features[0], { ...file.features[1], properties: { sourceRank: 2 } }],
  }),
  "a grey box that is not marked": (file) => ({
    ...file,
    quarantine: {
      ...file.quarantine,
      features: [{ ...file.quarantine.features[0], properties: { rank: 1 } }],
    },
  }),
  "a position that is not a number": (file) => withSecondGeometry(file, [[null, 35.455]]),
  "an area outside the work bounds": (file) => withSecondGeometry(file, square(139.7, 35.455, 0.001)),
  "an open ring": (file) => withSecondGeometry(file, square(139.635, 35.455, 0.001).slice(0, 4)),
};

function withSecondGeometry(file: File, ring: unknown[]) {
  const geometry = { type: "Polygon", coordinates: [ring] };
  return { ...file, features: [file.features[0], { ...file.features[1], geometry }] };
}

for (const [name, alter] of Object.entries(alterations)) {
  test(`even with a matching hash, the whole file is refused: ${name}`, async () => {
    const content = encode(alter(goodFile()));
    await assert.rejects(loadExtraHazard(describe(content), signal, reply(content)));
  });
}

const parsePath = (d: string) =>
  d
    .split("M")
    .slice(1)
    .map((ring) => ring.replace("Z", "").split("L").map((pair) => pair.split(" ").map(Number)));

/** How often the rings go around a place. The non-zero fill rule paints it unless this is 0. */
function windingAt(d: string, lon: number, lat: number): number {
  const { x, y } = toImage(lon, lat);
  let winding = 0;
  for (const ring of parsePath(d)) {
    ring.slice(1).forEach(([x1, y1], index) => {
      const [x0, y0] = ring[index]!;
      if (y0! <= y === y1! <= y) return;
      const crossing = x0! + ((y - y0!) / (y1! - y0!)) * (x1! - x0!);
      if (crossing > x) winding += y1! > y0! ? 1 : -1;
    });
  }
  return winding;
}

test("areas that overlap in one path never cancel out, whichever way their rings turn", () => {
  const big = square(139.625, 35.46, 0.002);
  const hole = square(139.625, 35.46, 0.0005);
  const beside = square(139.627, 35.46, 0.001);
  for (const outer of [big, big.toReversed()]) {
    for (const inner of [hole, hole.toReversed()]) {
      for (const other of [beside, beside.toReversed()]) {
        const { classes } = projectExtraHazard({
          areas: [
            { code: 1, geometry: { type: "Polygon", coordinates: [outer, inner] } },
            { code: 1, geometry: { type: "MultiPolygon", coordinates: [[other]] } },
          ],
          quarantine: [],
        });
        assert.equal(classes.length, 1);
        const [{ path, areaCount }] = classes as [(typeof classes)[number]];
        assert.equal(areaCount, 2);
        assert.equal(parsePath(path).length, 3);
        assert.equal(windingAt(path, 139.625, 35.46), 0, "the hole stays open");
        assert.notEqual(windingAt(path, 139.6238, 35.46), 0, "only in the first area");
        assert.notEqual(windingAt(path, 139.6265, 35.46), 0, "in both areas");
        assert.notEqual(windingAt(path, 139.6278, 35.46), 0, "only in the second area");
        assert.equal(windingAt(path, 139.64, 35.46), 0, "outside");
      }
    }
  }
});

test("an outline with very many points is projected whole", () => {
  const count = 200_000;
  const ring: Ring = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * 2 * Math.PI;
    return [139.625 + 0.002 * Math.cos(angle), 35.46 + 0.002 * Math.sin(angle)];
  });
  ring.push(ring[0]!);
  const { classes } = projectExtraHazard({
    areas: [{ code: 1, geometry: { type: "Polygon", coordinates: [ring] } }],
    quarantine: [],
  });
  assert.equal(parsePath(classes[0]!.path)[0]!.length, count + 1);
});

test("higher classes are painted later, grey boxes stay apart, and an empty picture is refused", () => {
  const { areas, quarantine } = parseExtraHazard(goodFile(), describe(encode(goodFile())));
  const layer = projectExtraHazard({ areas: areas.toReversed(), quarantine });
  assert.deepEqual(layer.classes.map(({ code }) => code), [1, 2]);
  assert.notEqual(layer.quarantine.areas, "");
  assert.ok(layer.classes.every(({ path }) => !path.includes(layer.quarantine.areas)));
  assert.equal(projectExtraHazard({ areas, quarantine: [] }).quarantine.areas, "");
  assert.throws(() => projectExtraHazard({ areas: [], quarantine }), /no area/);
});

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
}

test("every class has a colour of its own, clearly darker than the class before it", () => {
  const all = EXTRA_HAZARDS.flatMap((hazard) => {
    const colors = EXTRA_DATASETS[hazard].legend.map(({ code }) => extraColor(hazard, code));
    colors.slice(1).forEach((color, index) => {
      const ratio = (luminance(colors[index]!) + 0.05) / (luminance(color) + 0.05);
      assert.ok(ratio > 1.2, `${hazard} ${index + 2}: ${ratio}`);
    });
    return colors;
  });
  // The same number means another depth in another hazard, so no colour is shared.
  assert.equal(new Set(all).size, all.length);
  assert.throws(() => extraColor("landslide", 3), /no colour/);
});

test("depth classes carry the numbers of the manifest in every language", () => {
  const numbers = (text: string) =>
    (text.replace(/(\d),(\d)/g, "$1.$2").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const hazard of ["storm-surge", "tsunami"] as const) {
    for (const locale of LOCALES) {
      const texts = EXTRA_DATASETS[hazard].legend.map(({ depth }) => {
        const text = depthText(locale, depth!);
        assert.deepEqual(numbers(text), [depth!.minM, depth!.maxM], `${locale} ${text}`);
        return text;
      });
      assert.equal(new Set(texts).size, texts.length);
    }
  }
  assert.equal(depthText("ja", { minM: 0.01, maxM: 0.3 }), "0.01m以上0.3m未満");
  assert.equal(depthText("vi", { minM: 0.3, maxM: 0.5 }), "Từ 0,3 m đến dưới 0,5 m");
  assert.equal(depthText("es", { minM: 0.3, maxM: 0.5 }), "De 0,3 m a menos de 0,5 m");
  assert.equal(depthText("id", { minM: 0.3, maxM: 0.5 }), "Dari 0,3 m sampai kurang dari 0,5 m");
  assert.equal(depthText("fil", { minM: 0.3, maxM: 0.5 }), "Mula 0.3 m hanggang wala pang 0.5 m");
  for (const locale of LOCALES) assert.deepEqual(numbers(depthText(locale, { minM: 10, maxM: null })), [10]);
  // Landslide zones are not depths, in the data and in the words.
  assert.ok(EXTRA_DATASETS.landslide.legend.every(({ depth }) => depth === null));
});

test("no two hazards share a name, a switch, a tag, or a safety note", () => {
  for (const locale of LOCALES) {
    const texts = MAP_HAZARDS.map((hazard) => hazardText(hazard, MESSAGES[locale]));
    for (const key of Object.keys(texts[0]!) as (keyof (typeof texts)[0])[]) {
      assert.equal(new Set(texts.map((text) => text[key])).size, MAP_HAZARDS.length, `${locale} ${key}`);
    }
  }
});

test("the official links are HTTPS, and the storm surge map is the one named in the manifest", () => {
  assert.ok(EXTRA_DATASETS["storm-surge"].relatedUrls.includes(OFFICIAL_MAP_URLS["storm-surge"]));
  for (const url of Object.values(OFFICIAL_MAP_URLS)) assert.match(url, /^https:\/\/\S+$/);
});
