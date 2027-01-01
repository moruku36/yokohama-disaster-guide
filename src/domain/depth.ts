/** MLIT water_depth_code: each rank covers [minM, maxM). `maxM: null` means no upper limit. */
export const DEPTH_RANKS = {
  1: { minM: 0, maxM: 0.5 },
  2: { minM: 0.5, maxM: 3 },
  3: { minM: 3, maxM: 5 },
  4: { minM: 5, maxM: 10 },
  5: { minM: 10, maxM: 20 },
  6: { minM: 20, maxM: null },
} as const;

export type DepthRank = keyof typeof DEPTH_RANKS;
export type DepthLabelKey = `depthRank${DepthRank}`;

export function isDepthRank(value: unknown): value is DepthRank {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 6;
}

export function depthLabelKey(rank: DepthRank): DepthLabelKey {
  return `depthRank${rank}`;
}
