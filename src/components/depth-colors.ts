import type { DepthRank } from "../domain/depth.ts";

/** One palette for the map, legend, and result. Depth is always written out next to the colour. */
export const DEPTH_COLORS: Record<DepthRank, string> = {
  1: "#f7f5a9",
  2: "#ffd8c0",
  3: "#ffb7b7",
  4: "#ff9191",
  5: "#f285c9",
  6: "#dc7adc",
};
