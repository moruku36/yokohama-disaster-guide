import { createHash } from "node:crypto";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { SYNTHETIC_BOUNDS, SYNTHETIC_FEATURES } from "../../fixtures/synthetic/flood.ts";
import {
  ADMIN_RENDER_PATH,
  FLOOD_RENDER_PATH,
  LOOKUP_PATH,
  MANIFEST_PATH,
} from "../../src/domain/release.ts";

type SourceFeature = {
  id: string;
  rank: number;
  geometry: unknown;
  topologyIssue?: string;
};

/** Writes a complete synthetic release whose hashes match, and returns its root directory. */
export async function writeRelease(
  features: readonly SourceFeature[] = SYNTHETIC_FEATURES,
): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "guide-release-"));
  const dataRelease = "synthetic-release";
  const collection = JSON.stringify({
    type: "FeatureCollection",
    dataRelease,
    datasetId: "synthetic-flood",
    features: features.map(({ id, rank, geometry, topologyIssue = null }) => ({
      type: "Feature",
      id,
      properties: { rank, topologyIssue },
      geometry,
    })),
  });

  const outputs = [];
  for (const relativePath of [LOOKUP_PATH, FLOOD_RENDER_PATH, ADMIN_RENDER_PATH]) {
    await writeInto(root, relativePath, collection);
    outputs.push({
      path: relativePath,
      sha256: createHash("sha256").update(collection).digest("hex"),
      bytes: Buffer.byteLength(collection),
      featureCount: features.length,
    });
  }

  await writeInto(
    root,
    MANIFEST_PATH,
    JSON.stringify({
      schemaVersion: 1,
      dataRelease,
      workBounds: SYNTHETIC_BOUNDS,
      datasets: [dataset("synthetic-flood", "flood"), dataset("synthetic-admin", "admin")],
      depthRanks: {
        sourceUrl: "https://example.invalid/ranks",
        sourceSha256: "0".repeat(64),
        ranks: [],
        countsInRender: { "1": 1 },
      },
      topologyAudit: {
        path: "synthetic-audit.json",
        sha256: "0".repeat(64),
        validator: "synthetic",
        auditedOriginalLookupSha256: "0".repeat(64),
        featureCount: features.length,
        invalidFeatureCount: features.filter(({ topologyIssue }) => topologyIssue).length,
        excludedFromRender: 0,
      },
      demoPoints: [],
      outputs,
    }),
  );
  return root;
}

export async function writeInto(
  root: string,
  relativePath: string,
  content: string,
): Promise<void> {
  const target = path.join(root, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content);
}

function dataset(datasetId: string, role: "flood" | "admin") {
  const url = "https://example.invalid/synthetic";
  return {
    datasetId,
    role,
    title: "合成データ",
    publisher: "合成",
    version: "synthetic",
    dataAsOf: null,
    retrievedAt: "2027-01-01",
    sourceUrl: url,
    downloadUrl: url,
    sourceSha256: "0".repeat(64),
    sourceMember: "synthetic.geojson",
    sourceCrs: "EPSG:6668",
    scenario: role === "flood" ? "maximum_assumed" : null,
    coverageNote: "合成",
    attribution: "合成",
    processingNote: "合成",
    licenseStatus: "confirmed",
    licenseName: "synthetic",
    licenseUrl: url,
    termsUrl: url,
  };
}
