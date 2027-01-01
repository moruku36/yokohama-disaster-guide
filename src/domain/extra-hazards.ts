import { z } from "zod";
// Part of the build, never fetched: the hashes in it decide which downloaded files may be drawn.
import manifestJson from "../../public/data/extra-hazards/manifest.json" with { type: "json" };
import type { Bounds } from "./geometry.ts";
import type { ExtraHazard } from "./map-hazard.ts";

const httpsUrl = z.string().startsWith("https://");
const sha256 = z.string().regex(/^[0-9a-f]{64}$/);
const count = z.number().int().nonnegative();

const datasetSchema = z.object({
  datasetId: z.string().min(1),
  title: z.string(),
  publisher: z.string(),
  version: z.string(),
  dataAsOf: z.string().nullable(),
  retrievedAt: z.string(),
  scenario: z.string().nullable(),
  sourceUrl: httpsUrl,
  relatedUrls: z.array(httpsUrl),
  sourceArchive: z.string(),
  sourceSha256: sha256,
  sourceCrs: z.string(),
  crsNote: z.string().nullable(),
  licenseName: z.string(),
  licenseUrl: httpsUrl.nullable(),
  termsUrl: httpsUrl,
  attribution: z.string(),
  processingNote: z.string(),
  caveats: z.array(z.string()).min(1),
  output: z.object({
    path: z.string().startsWith("public/data/extra-hazards/"),
    sha256,
    bytes: count,
    featureCount: count,
    quarantineCount: count,
    vertexCount: count,
  }),
});

const depthFields = {
  legendProperty: z.literal("rank"),
  legend: z.array(
    z.object({ rank: z.number().int(), minM: z.number(), maxM: z.number().nullable() }),
  ),
};

const manifestSchema = z.object({
  schemaVersion: z.literal(1),
  dataRelease: z.string().startsWith("extra-"),
  workBounds: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  displayOnly: z.literal(true),
  datasets: z.tuple([
    datasetSchema.extend({
      hazard: z.literal("storm-surge"),
      crsAlignment: z.literal("approximate"),
      ...depthFields,
      mergeCheck: z.object({ areas: z.array(z.object({ rank: z.number().int() })) }),
    }),
    datasetSchema.extend({
      hazard: z.literal("tsunami"),
      crsAlignment: z.literal("same_datum"),
      ...depthFields,
      counts: z.object({ outputByRank: z.record(z.string(), count) }),
    }),
    datasetSchema.extend({
      hazard: z.literal("landslide"),
      crsAlignment: z.literal("same_datum"),
      legendProperty: z.literal("category"),
      legend: z.array(z.object({ category: z.union([z.literal(1), z.literal(2)]) })),
      counts: z.object({ outputByCategory: z.record(z.string(), count) }),
    }),
  ]),
});

/** One colour. `depth` is null for a landslide zone, whose classes say nothing about depth. */
export type LegendEntry = {
  code: number;
  /** [minM, maxM) as written in the source. `maxM: null` means no upper limit. */
  depth: { minM: number; maxM: number | null } | null;
};

export type ExtraDataset = z.infer<typeof datasetSchema> & {
  hazard: ExtraHazard;
  dataRelease: string;
  workBounds: Bounds;
  url: string;
  /** The property of a feature that holds its code. Codes of different hazards are unrelated. */
  codeProperty: "rank" | "category";
  /** Only the classes that occur in the file, shallow to deep or general to special. */
  legend: LegendEntry[];
};

const manifest = manifestSchema.parse(manifestJson);
const [surge, tsunami, landslide] = manifest.datasets;

export const EXTRA_DATASETS: Readonly<Record<ExtraHazard, ExtraDataset>> = {
  "storm-surge": prepare(
    surge,
    surge.legend.map(toDepthEntry),
    surge.mergeCheck.areas.map(({ rank }) => rank),
  ),
  tsunami: prepare(
    tsunami,
    tsunami.legend.map(toDepthEntry),
    Object.keys(tsunami.counts.outputByRank).map(Number),
  ),
  landslide: prepare(
    landslide,
    landslide.legend.map(({ category }) => ({ code: category, depth: null })),
    Object.keys(landslide.counts.outputByCategory).map(Number),
  ),
};

function toDepthEntry(entry: { rank: number; minM: number; maxM: number | null }): LegendEntry {
  return { code: entry.rank, depth: { minM: entry.minM, maxM: entry.maxM } };
}

function prepare(
  dataset: (typeof manifest.datasets)[number],
  fullLegend: LegendEntry[],
  codesInFile: number[],
): ExtraDataset {
  const legend = fullLegend.filter(({ code }) => codesInFile.includes(code));
  if (legend.length !== codesInFile.length) {
    throw new Error(`${dataset.hazard}: a class has no legend entry`);
  }
  return {
    ...dataset,
    dataRelease: manifest.dataRelease,
    workBounds: manifest.workBounds,
    url: dataset.output.path.replace(/^public/, ""),
    codeProperty: dataset.legendProperty,
    legend,
  };
}
