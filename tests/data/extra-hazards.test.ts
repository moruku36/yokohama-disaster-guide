/**
 * Checks the three display-only files with the same code the browser runs. The numbers are those of
 * an independent audit of the source archives, not values read back from the manifest.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { loadExtraHazard } from "../../src/client/extra-hazard-data.ts";
import { EXTRA_DATASETS } from "../../src/domain/extra-hazards.ts";
import { EXTRA_HAZARDS } from "../../src/domain/map-hazard.ts";
import type { ExtraHazard } from "../../src/domain/map-hazard.ts";
import { projectExtraHazard } from "../../src/miniature/overlay.ts";
import { homeView, viewRect } from "../../src/miniature/view.ts";

const ROOT = path.resolve(import.meta.dirname, "../..");
const PHONE = { width: 316, height: 362 };

const AUDITED: Record<
  ExtraHazard,
  { codes: Record<number, number>; quarantined: number; vertices: number }
> = {
  "storm-surge": {
    codes: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 },
    quarantined: 0,
    vertices: 110276,
  },
  tsunami: {
    codes: { 1: 1897, 2: 1513, 3: 1242, 4: 1189, 5: 321, 6: 109, 7: 69 },
    quarantined: 170,
    vertices: 59776,
  },
  landslide: { codes: { 1: 877, 2: 696 }, quarantined: 0, vertices: 30210 },
};

test("the built-in manifest is the audited release with the official class limits", () => {
  const limits = (hazard: ExtraHazard) =>
    EXTRA_DATASETS[hazard].legend.map(({ depth }) => [depth?.minM, depth?.maxM]);
  for (const hazard of EXTRA_HAZARDS) {
    assert.equal(EXTRA_DATASETS[hazard].dataRelease, "extra-42a1a8149bde");
    assert.equal(EXTRA_DATASETS[hazard].hazard, hazard);
  }
  assert.deepEqual(limits("storm-surge"), [
    [0.01, 0.3],
    [0.3, 0.5],
    [0.5, 1],
    [1, 3],
    [3, 5],
    [5, 10],
  ]);
  assert.deepEqual(limits("tsunami"), [
    [0.01, 0.3],
    [0.3, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 10],
  ]);
});

for (const hazard of EXTRA_HAZARDS) {
  test(`${hazard}: the file passes every browser check and reaches the picture`, async (t) => {
    const dataset = EXTRA_DATASETS[hazard];
    const content = await readFile(path.join(ROOT, "public", dataset.url));
    assert.equal(createHash("sha256").update(content).digest("hex"), dataset.output.sha256);

    const data = await loadExtraHazard(dataset, new AbortController().signal, (url) => {
      assert.equal(url, `/data/extra-hazards/${hazard}.geojson`);
      return Promise.resolve(new Response(new Uint8Array(content)));
    });
    const counts: Record<number, number> = {};
    for (const { code } of data.areas) counts[code] = (counts[code] ?? 0) + 1;
    assert.deepEqual(counts, AUDITED[hazard].codes);
    assert.equal(data.quarantine.length, AUDITED[hazard].quarantined);
    assert.equal(dataset.output.vertexCount, AUDITED[hazard].vertices);

    const { classes, quarantine } = projectExtraHazard(data);
    const view = viewRect(homeView(PHONE), PHONE);
    let inFirstView = 0;
    for (const { code, areaCount, path: d } of classes) {
      assert.match(d, /^[-\d. MLZ]+$/);
      const starts = [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)/g)];
      assert.ok(starts.length >= areaCount);
      inFirstView += starts.filter(([, x, y]) => {
        const [left, top] = [Number(x) - view.x, Number(y) - view.y];
        return left >= 0 && left <= view.width && top >= 0 && top <= view.height;
      }).length;
      t.diagnostic(`class ${code}: ${areaCount} polygons drawn, ${d.length} characters`);
    }
    // A first view without a single area could be read as "no hazard here".
    t.diagnostic(`${inFirstView} rings start in the first view on a phone`);
    assert.ok(inFirstView > 0);
    assert.equal(quarantine.areas !== "", AUDITED[hazard].quarantined > 0);
  });
}
