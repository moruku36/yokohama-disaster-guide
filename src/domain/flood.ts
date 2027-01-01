import type { DepthRank } from "./depth.ts";
import {
  areaContains,
  boundsAround,
  boundsContain,
  boundsOverlap,
  hasEdgeWithin,
} from "./geometry.ts";
import type { AreaGeometry, Bounds } from "./geometry.ts";
import type { HazardQuery } from "./schema.ts";

/**
 * Provisional margin. It absorbs display error and the unmeasured offset between the source
 * datum (JGD2011) and map coordinates treated as WGS84. It is not a published accuracy figure.
 */
export const BASE_MARGIN_M = 30;

export type FloodFeature = {
  id: string;
  rank: DepthRank;
  bounds: Bounds;
  geometry: AreaGeometry;
  /** Why the topology audit found the source polygon invalid; null when it is valid. */
  topologyIssue: string | null;
};

export type FloodDataset = {
  datasetId: string;
  workBounds: Bounds;
  features: readonly FloodFeature[];
};

export type FloodFinding =
  | { status: "inside"; rank: DepthRank; featureIds: [string] }
  | { status: "boundary_uncertain"; featureIds: string[] }
  | { status: "data_unavailable"; featureIds: string[] }
  | { status: "coverage_unknown" };

export function boundaryMarginM(uncertaintyM: number): number {
  return BASE_MARGIN_M + uncertaintyM;
}

/**
 * The dataset gives no evidence of where its survey coverage ends, so a point without a polygon
 * is always `coverage_unknown`, never "no zone here". Overlapping polygons are all returned.
 *
 * An invalid polygon has no trustworthy edge or interior, so its whole bounding box is
 * quarantined. This hides some places that valid polygons describe; that is intended.
 */
export function evaluateFlood(dataset: FloodDataset, query: HazardQuery): FloodFinding[] {
  if (!boundsContain(dataset.workBounds, query)) {
    return [{ status: "coverage_unknown" }];
  }

  const marginM = boundaryMarginM(query.uncertaintyM);
  const searchBounds = boundsAround(query, marginM);
  const candidates = dataset.features.filter((feature) =>
    boundsOverlap(feature.bounds, searchBounds),
  );

  const quarantined = candidates.filter(({ topologyIssue }) => topologyIssue !== null);
  if (quarantined.length > 0) {
    return [{ status: "data_unavailable", featureIds: quarantined.map(({ id }) => id) }];
  }

  const nearEdge = candidates.filter((feature) =>
    hasEdgeWithin(feature.geometry, query, marginM),
  );
  if (nearEdge.length > 0) {
    return [{ status: "boundary_uncertain", featureIds: nearEdge.map(({ id }) => id) }];
  }

  const containing = candidates.filter((feature) => areaContains(feature.geometry, query));
  if (containing.length === 0) {
    return [{ status: "coverage_unknown" }];
  }
  return containing.map(({ id, rank }) => ({ status: "inside", rank, featureIds: [id] }));
}
