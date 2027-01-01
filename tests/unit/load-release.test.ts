import assert from "node:assert/strict";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { SYNTHETIC_FEATURES } from "../../fixtures/synthetic/flood.ts";
import {
  ADMIN_RENDER_PATH,
  FLOOD_RENDER_PATH,
  LOOKUP_PATH,
  MANIFEST_PATH,
  toClientRelease,
} from "../../src/domain/release.ts";
import { loadRelease } from "../../src/server/load-release.ts";
import { writeInto, writeRelease } from "../support/release-fixture.ts";

test("loads a release whose hashes and schema are valid", async (t) => {
  const root = await writeRelease();
  t.after(() => rm(root, { recursive: true }));
  const release = await loadRelease(root);
  assert.equal(release.manifest.dataRelease, "synthetic-release");
  assert.deepEqual(
    release.flood.features.map(({ id, rank }) => [id, rank]),
    SYNTHETIC_FEATURES.map(({ id, rank }) => [id, rank]),
  );
});

for (const file of [LOOKUP_PATH, FLOOD_RENDER_PATH, ADMIN_RENDER_PATH]) {
  test(`rejects one changed byte in ${file}`, async (t) => {
    const root = await writeRelease();
    t.after(() => rm(root, { recursive: true }));
    await writeInto(root, file, `${await readFile(path.join(root, file), "utf8")} `);
    await assert.rejects(loadRelease(root), /SHA-256 mismatch/);
  });

  test(`rejects a missing ${file}`, async (t) => {
    const root = await writeRelease();
    t.after(() => rm(root, { recursive: true }));
    await rm(path.join(root, file));
    await assert.rejects(loadRelease(root), { code: "ENOENT" });
  });
}

test("rejects an unconfirmed licence", async (t) => {
  const root = await writeRelease();
  t.after(() => rm(root, { recursive: true }));
  const manifest = await readFile(path.join(root, MANIFEST_PATH), "utf8");
  await writeInto(root, MANIFEST_PATH, manifest.replace('"confirmed"', '"unconfirmed"'));
  await assert.rejects(loadRelease(root));
});

const [first, second] = SYNTHETIC_FEATURES;

test("keeps an invalid polygon with its mark, and reports its box to the map", async (t) => {
  const root = await writeRelease([
    { ...first!, topologyIssue: "Ring Self-intersection" },
    second!,
  ]);
  t.after(() => rm(root, { recursive: true }));
  const release = await loadRelease(root);
  assert.deepEqual(
    release.flood.features.map(({ topologyIssue }) => topologyIssue),
    ["Ring Self-intersection", null],
  );
  assert.deepEqual(toClientRelease(release).topology, {
    validator: "synthetic",
    featureCount: 2,
    invalidFeatureCount: 1,
    quarantineBounds: [[140.02, 30.02, 140.04, 30.04]],
  });
});

test("rejects a release whose marks do not match the audit count", async (t) => {
  const root = await writeRelease();
  t.after(() => rm(root, { recursive: true }));
  const manifest = await readFile(path.join(root, MANIFEST_PATH), "utf8");
  const changed = manifest.replace('"invalidFeatureCount":0', '"invalidFeatureCount":1');
  assert.notEqual(changed, manifest);
  await writeInto(root, MANIFEST_PATH, changed);
  await assert.rejects(loadRelease(root), /do not match the topology audit/);
});

const badFeatures = {
  "an unknown depth rank": [{ ...first!, rank: 7 }],
  "a missing geometry": [{ ...first!, geometry: null }],
  "an open ring": [
    {
      ...first!,
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [140, 30],
            [140.1, 30],
            [140.1, 30.1],
            [140, 30.1],
          ],
        ],
      },
    },
  ],
  "duplicate ids": [first!, { ...second!, id: first!.id }],
};

for (const [name, features] of Object.entries(badFeatures)) {
  test(`rejects the whole release for ${name}, even with matching hashes`, async (t) => {
    const root = await writeRelease(features);
    t.after(() => rm(root, { recursive: true }));
    await assert.rejects(loadRelease(root));
  });
}
