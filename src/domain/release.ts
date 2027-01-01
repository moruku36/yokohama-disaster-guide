import { z } from "zod";
import { isDepthRank } from "./depth.ts";
import type { DepthRank } from "./depth.ts";
import type { FloodDataset } from "./flood.ts";
import { boundsOverlap } from "./geometry.ts";
import type { Bounds } from "./geometry.ts";
import { datasetInfoSchema, scenarioSchema } from "./schema.ts";
import type { DatasetInfo } from "./schema.ts";

export const MANIFEST_PATH = "data/manifest/release.json";
export const LOOKUP_PATH = "data/lookup/flood-lookup.json";
export const FLOOD_RENDER_PATH = "public/data/flood-render.geojson";
export const ADMIN_RENDER_PATH = "public/data/admin-render.geojson";

const sha256 = z.string().regex(/^[0-9a-f]{64}$/);

const datasetSchema = datasetInfoSchema.extend({
  downloadUrl: z.string().startsWith("https://"),
  sourceSha256: sha256,
  sourceMember: z.string(),
  sourceCrs: z.literal("EPSG:6668"),
  scenario: scenarioSchema.nullable(),
  processingNote: z.string(),
  licenseStatus: z.literal("confirmed"),
});

const demoPointSchema = z.strictObject({
  id: z.string(),
  kind: z.enum(["inside", "quarantined", "boundary", "no_polygon", "outside_bounds"]),
  lon: z.number(),
  lat: z.number(),
  expectedRank: z.number().int().nullable(),
  clearanceM: z.number().nullable(),
});
export type DemoPoint = z.infer<typeof demoPointSchema>;

export const manifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  dataRelease: z.string().min(1),
  workBounds: z
    .tuple([z.number(), z.number(), z.number(), z.number()])
    .refine(([west, south, east, north]) => west < east && south < north),
  datasets: z
    .array(datasetSchema)
    .refine(
      (datasets) =>
        datasets.length === 2 && datasets[0]?.role === "flood" && datasets[1]?.role === "admin",
    ),
  depthRanks: z.strictObject({
    sourceUrl: z.string().startsWith("https://"),
    sourceSha256: sha256,
    ranks: z.array(
      z.strictObject({ rank: z.number(), minM: z.number(), maxM: z.number().nullable() }),
    ),
    countsInRender: z.record(z.string(), z.number().int().positive()),
  }),
  topologyAudit: z.strictObject({
    path: z.string(),
    sha256,
    validator: z.string().min(1),
    auditedOriginalLookupSha256: sha256,
    featureCount: z.number().int().positive(),
    invalidFeatureCount: z.number().int().nonnegative(),
    excludedFromRender: z.number().int().nonnegative(),
  }),
  demoPoints: z.array(demoPointSchema),
  outputs: z.array(
    z.strictObject({
      path: z.string(),
      sha256,
      bytes: z.number().int().positive(),
      featureCount: z.number().int().positive(),
    }),
  ),
});
export type Manifest = z.infer<typeof manifestSchema>;

/** A release that passed every hash and schema check. */
export type Release = { manifest: Manifest; flood: FloodDataset };

/** The part of a release that the browser needs for the map and the source list. */
export type ClientRelease = {
  dataRelease: string;
  workBounds: Bounds;
  datasets: DatasetInfo[];
  ranksInMap: DepthRank[];
  demoPoints: DemoPoint[];
  topology: {
    validator: string;
    featureCount: number;
    invalidFeatureCount: number;
    /** Bounding boxes of the invalid polygons that reach the map, without the lookup margin. */
    quarantineBounds: Bounds[];
  };
};

export function datasetInfos(manifest: Manifest): DatasetInfo[] {
  return manifest.datasets.map((dataset) => ({
    datasetId: dataset.datasetId,
    role: dataset.role,
    title: dataset.title,
    publisher: dataset.publisher,
    version: dataset.version,
    dataAsOf: dataset.dataAsOf,
    retrievedAt: dataset.retrievedAt,
    coverageNote: dataset.coverageNote,
    attribution: dataset.attribution,
    licenseName: dataset.licenseName,
    licenseUrl: dataset.licenseUrl,
    termsUrl: dataset.termsUrl,
    sourceUrl: dataset.sourceUrl,
  }));
}

export function toClientRelease({ manifest, flood }: Release): ClientRelease {
  const { validator, featureCount, invalidFeatureCount } = manifest.topologyAudit;
  return {
    dataRelease: manifest.dataRelease,
    workBounds: manifest.workBounds,
    datasets: datasetInfos(manifest),
    ranksInMap: Object.keys(manifest.depthRanks.countsInRender).map(Number).filter(isDepthRank),
    demoPoints: manifest.demoPoints,
    topology: {
      validator,
      featureCount,
      invalidFeatureCount,
      quarantineBounds: flood.features
        .filter(
          ({ topologyIssue, bounds }) =>
            topologyIssue !== null && boundsOverlap(bounds, flood.workBounds),
        )
        .map(({ bounds }) => bounds),
    },
  };
}
