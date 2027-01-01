import { z } from "zod";
import type { ExtraDataset } from "../domain/extra-hazards.ts";
import { boundsOf, boundsOverlap, parseAreaGeometry, ringsOf } from "../domain/geometry.ts";
import type { AreaGeometry, Bounds } from "../domain/geometry.ts";

/** `code` is a depth rank or a zone category, depending on the hazard. */
export type HazardArea = { code: number; geometry: AreaGeometry };
export type ExtraHazardData = {
  areas: HazardArea[];
  /** Boxes around source shapes that are invalid. They carry no depth and never join `areas`. */
  quarantine: Bounds[];
};

const collectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  dataRelease: z.string(),
  datasetId: z.string(),
  hazard: z.string(),
  displayOnly: z.literal(true),
  features: z.array(z.unknown()).min(1),
  quarantine: z.object({
    type: z.literal("FeatureCollection"),
    features: z.array(z.unknown()),
  }),
});

const featureSchema = z.object({
  type: z.literal("Feature"),
  id: z.string().min(1),
  properties: z.record(z.string(), z.unknown()),
  geometry: z.unknown(),
});

/** The pipeline allows the same rounding error where it cuts a shape at the work bounds. */
const EDGE_TOLERANCE_DEG = 1e-9;

/**
 * Downloads one file from this origin and accepts only the exact bytes named in the manifest that
 * was built into the app. `crypto.subtle` exists on HTTPS and localhost; elsewhere this rejects.
 */
export async function loadExtraHazard(
  dataset: ExtraDataset,
  signal: AbortSignal,
  fetchImpl: (url: string, init: RequestInit) => Promise<Response> = (url, init) =>
    fetch(url, init),
): Promise<ExtraHazardData> {
  const { url, output } = dataset;
  const response = await fetchImpl(url, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  const content = await response.arrayBuffer();
  if (content.byteLength !== output.bytes) throw new Error(`${url} has an unexpected size`);
  if ((await sha256Hex(content)) !== output.sha256) throw new Error(`${url} has another SHA-256`);
  signal.throwIfAborted();
  return parseExtraHazard(JSON.parse(new TextDecoder().decode(content)), dataset);
}

async function sha256Hex(content: ArrayBuffer): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", content));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Throws unless the whole file is what the manifest describes. Nothing is skipped or repaired. */
export function parseExtraHazard(value: unknown, dataset: ExtraDataset): ExtraHazardData {
  const { hazard, output } = dataset;
  const collection = collectionSchema.parse(value);
  for (const key of ["dataRelease", "datasetId", "hazard"] as const) {
    if (collection[key] !== dataset[key]) throw new Error(`${hazard}: unexpected ${key}`);
  }

  const knownCodes = new Set<unknown>(dataset.legend.map(({ code }) => code));
  const seenCodes = new Set<number>();
  const ids = new Set<string>();
  let vertexCount = 0;
  const areas = collection.features.map((feature): HazardArea => {
    const { id, properties, geometry: source } = featureSchema.parse(feature);
    const code = properties[dataset.codeProperty];
    if (typeof code !== "number" || !knownCodes.has(code)) {
      throw new Error(`${id}: unsupported ${dataset.codeProperty}`);
    }
    const geometry = parseAreaGeometry(source);
    if (!isWithin(boundsOf(geometry), dataset.workBounds)) {
      throw new Error(`${id}: outside the work bounds`);
    }
    for (const ring of ringsOf(geometry)) vertexCount += ring.length;
    ids.add(id);
    seenCodes.add(code);
    return { code, geometry };
  });

  const quarantine = collection.quarantine.features.map((feature) => {
    const { id, properties, geometry } = featureSchema.parse(feature);
    if (properties.status !== "quarantined") throw new Error(`${id}: not marked as quarantined`);
    ids.add(id);
    return parseBox(geometry, dataset.workBounds, id);
  });

  const isComplete =
    areas.length === output.featureCount &&
    quarantine.length === output.quarantineCount &&
    vertexCount === output.vertexCount &&
    ids.size === areas.length + quarantine.length &&
    seenCodes.size === knownCodes.size;
  if (!isComplete) throw new Error(`${hazard}: the contents do not match the manifest`);
  return { areas, quarantine };
}

/** An upright box. It may reach past the work bounds, because the source shape did. */
function parseBox(value: unknown, workBounds: Bounds, id: string): Bounds {
  const geometry = parseAreaGeometry(value);
  const [ring, ...others] = ringsOf(geometry);
  const box = boundsOf(geometry);
  const [west, south, east, north] = box;
  const isBox =
    others.length === 0 &&
    ring!.length === 5 &&
    ring!.every(
      ([lon, lat]) => (lon === west || lon === east) && (lat === south || lat === north),
    );
  if (!isBox || !boundsOverlap(box, workBounds)) throw new Error(`${id}: not a box on the map`);
  return box;
}

function isWithin(inner: Bounds, outer: Bounds): boolean {
  return (
    inner[0] >= outer[0] - EDGE_TOLERANCE_DEG &&
    inner[1] >= outer[1] - EDGE_TOLERANCE_DEG &&
    inner[2] <= outer[2] + EDGE_TOLERANCE_DEG &&
    inner[3] <= outer[3] + EDGE_TOLERANCE_DEG
  );
}
