import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { isDepthRank } from "../domain/depth.ts";
import type { FloodFeature } from "../domain/flood.ts";
import { boundsOf, parseAreaGeometry } from "../domain/geometry.ts";
import {
  ADMIN_RENDER_PATH,
  FLOOD_RENDER_PATH,
  LOOKUP_PATH,
  MANIFEST_PATH,
  manifestSchema,
} from "../domain/release.ts";
import type { Manifest, Release } from "../domain/release.ts";

const lookupSchema = z.strictObject({
  type: z.literal("FeatureCollection"),
  dataRelease: z.string(),
  datasetId: z.string(),
  features: z.array(
    z.strictObject({
      type: z.literal("Feature"),
      id: z.string().min(1),
      properties: z.strictObject({
        rank: z.number(),
        topologyIssue: z.string().min(1).nullable(),
      }),
      geometry: z.unknown(),
    }),
  ),
});

/**
 * Reads and verifies one release. Throws on any missing file, hash mismatch, unknown rank, or
 * invalid geometry, so a damaged release can never produce a partial answer.
 */
export async function loadRelease(root: string): Promise<Release> {
  const manifest = manifestSchema.parse(parseJson(await readBytes(root, MANIFEST_PATH)));

  // The display files are checked too: a map that disagrees with the lookup would mislead.
  const [lookupBytes] = await Promise.all([
    readVerified(root, LOOKUP_PATH, manifest),
    readVerified(root, FLOOD_RENDER_PATH, manifest),
    readVerified(root, ADMIN_RENDER_PATH, manifest),
  ]);

  const floodInfo = manifest.datasets[0]!;
  const lookup = lookupSchema.parse(parseJson(lookupBytes));
  if (lookup.dataRelease !== manifest.dataRelease || lookup.datasetId !== floodInfo.datasetId) {
    throw new Error("lookup file belongs to a different release");
  }
  if (lookup.features.length !== outputEntry(LOOKUP_PATH, manifest).featureCount) {
    throw new Error("lookup feature count does not match the manifest");
  }

  const ids = new Set<string>();
  const features = lookup.features.map(({ id, properties, geometry }): FloodFeature => {
    const { rank, topologyIssue } = properties;
    if (ids.has(id)) throw new Error(`duplicate feature id ${id}`);
    ids.add(id);
    if (!isDepthRank(rank)) throw new Error(`unknown depth rank in ${id}`);
    const area = parseAreaGeometry(geometry);
    return { id, rank, bounds: boundsOf(area), geometry: area, topologyIssue };
  });
  const invalidCount = features.filter(({ topologyIssue }) => topologyIssue !== null).length;
  if (invalidCount !== manifest.topologyAudit.invalidFeatureCount) {
    throw new Error("marked invalid features do not match the topology audit");
  }

  return {
    manifest,
    flood: { datasetId: lookup.datasetId, workBounds: manifest.workBounds, features },
  };
}

function outputEntry(relativePath: string, manifest: Manifest) {
  const entry = manifest.outputs.find((output) => output.path === relativePath);
  if (!entry) throw new Error(`manifest does not list ${relativePath}`);
  return entry;
}

async function readVerified(
  root: string,
  relativePath: string,
  manifest: Manifest,
): Promise<Buffer> {
  const { sha256 } = outputEntry(relativePath, manifest);
  const bytes = await readBytes(root, relativePath);
  if (createHash("sha256").update(bytes).digest("hex") !== sha256) {
    throw new Error(`SHA-256 mismatch for ${relativePath}`);
  }
  return bytes;
}

function readBytes(root: string, relativePath: string): Promise<Buffer> {
  return readFile(path.join(/* turbopackIgnore: true */ root, relativePath));
}

function parseJson(bytes: Buffer): unknown {
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}
