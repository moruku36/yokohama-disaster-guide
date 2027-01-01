import type { FeatureCollection } from "geojson";
import { z } from "zod";

const collectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  dataRelease: z.string(),
  features: z.array(z.unknown()).min(1),
});

const wardLabelsSchema = z.array(
  z.object({ wardCode: z.string(), wardName: z.string(), lon: z.number(), lat: z.number() }),
);
export type WardLabel = z.infer<typeof wardLabelsSchema>[number];

export type RenderData = {
  flood: FeatureCollection;
  admin: FeatureCollection;
  wardLabels: WardLabel[];
};

/**
 * Loads the display shapes from this origin. The server has already checked their hashes; the
 * release id is compared again so a cached older file is never drawn beside a newer lookup.
 */
export async function loadRenderData(
  dataRelease: string,
  signal: AbortSignal,
): Promise<RenderData> {
  const [flood, admin] = await Promise.all([
    fetchCollection("/data/flood-render.geojson", dataRelease, signal),
    fetchCollection("/data/admin-render.geojson", dataRelease, signal),
  ]);
  const { labels } = z.object({ labels: wardLabelsSchema }).parse(admin);
  return { flood, admin, wardLabels: labels };
}

async function fetchCollection(
  url: string,
  dataRelease: string,
  signal: AbortSignal,
): Promise<FeatureCollection> {
  const response = await fetch(url, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  const data: unknown = await response.json();
  if (collectionSchema.parse(data).dataRelease !== dataRelease) {
    throw new Error(`${url} belongs to a different release`);
  }
  // Feature contents were validated by the pipeline and covered by the verified hash.
  return data as FeatureCollection;
}
