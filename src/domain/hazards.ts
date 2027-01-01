import { depthLabelKey } from "./depth.ts";
import { boundaryMarginM, evaluateFlood } from "./flood.ts";
import type { FloodFinding } from "./flood.ts";
import { datasetInfos } from "./release.ts";
import type { Release } from "./release.ts";
import { notIncludedSchema } from "./schema.ts";
import type { HazardQuery, HazardResponse, RiskFact } from "./schema.ts";

type FactBody = Omit<RiskFact, "factId">;

/** `release` is null when the data failed its integrity check; no lookup is attempted then. */
export function buildHazardResponse(
  release: Release | null,
  query: HazardQuery,
): HazardResponse {
  const flood: FactBody[] = release
    ? evaluateFlood(release.flood, query).map((finding) =>
        floodFact(finding, release.flood.datasetId),
      )
    : [emptyFact("flood", "data_unavailable")];

  const facts = [
    ...flood,
    emptyFact("tsunami", "not_loaded"),
    emptyFact("landslide", "not_loaded"),
  ];

  return {
    dataRelease: release?.manifest.dataRelease ?? null,
    boundaryMarginM: boundaryMarginM(query.uncertaintyM),
    facts: facts.map((fact, index) => ({ factId: `F${index + 1}`, ...fact })),
    datasets: release ? datasetInfos(release.manifest) : [],
    notIncluded: [...notIncludedSchema.options],
  };
}

function floodFact(finding: FloodFinding, datasetId: string): FactBody {
  return {
    hazard: "flood",
    status: finding.status,
    category:
      finding.status === "inside"
        ? { code: String(finding.rank), labelKey: depthLabelKey(finding.rank) }
        : null,
    scenario: "maximum_assumed",
    sourceFeatureIds: finding.status === "coverage_unknown" ? [] : finding.featureIds,
    datasetId,
  };
}

function emptyFact(
  hazard: RiskFact["hazard"],
  status: "data_unavailable" | "not_loaded",
): FactBody {
  return {
    hazard,
    status,
    category: null,
    scenario: null,
    sourceFeatureIds: [],
    datasetId: null,
  };
}
