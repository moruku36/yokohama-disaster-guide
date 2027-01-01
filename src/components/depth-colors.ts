import type { DepthRank } from "../domain/depth.ts";
import type { ExtraHazard } from "../domain/map-hazard.ts";

/**
 * One palette for the map, legend, and result: light to dark blue, so the order also survives
 * without colour vision. Depth is always written out next to the colour.
 */
export const DEPTH_COLORS: Record<DepthRank, string> = {
  1: "#9fd3f6",
  2: "#58a9e6",
  3: "#2878c4",
  4: "#174c94",
  5: "#10306b",
  6: "#0b1a42",
};

/** A darker shade of the same rank, so a tiny pale area still stands out from the land. */
export const DEPTH_OUTLINES: Record<DepthRank, string> = {
  1: "#3f8cc4",
  2: "#2870b0",
  3: "#17518f",
  4: "#0d3268",
  5: "#081d47",
  6: "#040b20",
};

/**
 * The other hazards each have their own hue, because the same number means a different depth there.
 * Landslide zones are two kinds of area, not depths, so they are not shades of one colour.
 */
const EXTRA_COLORS: Record<ExtraHazard, Readonly<Record<number, string>>> = {
  "storm-surge": {
    1: "#a8ebdf",
    2: "#6fd3c4",
    3: "#35b3a4",
    4: "#128d82",
    5: "#086a64",
    6: "#054a49",
    7: "#032c2e",
  },
  tsunami: {
    1: "#e3d4fb",
    2: "#cdb2f6",
    3: "#b48cee",
    4: "#9a67e0",
    5: "#8046cc",
    6: "#6830b0",
    7: "#51218f",
    8: "#3b156b",
    9: "#260b48",
  },
  landslide: { 1: "#f5c518", 2: "#c62828" },
};

/** Throws rather than let the browser paint an unknown class black. */
export function extraColor(hazard: ExtraHazard, code: number): string {
  const color = EXTRA_COLORS[hazard][code];
  if (!color) throw new Error(`no colour for ${hazard} ${code}`);
  return color;
}

/** Around landslide zones, which can be tiny. Flooded cells get no outline: it would hide them. */
export const LANDSLIDE_OUTLINE = "#5c1a00";

/** Neither colour means a depth, so neither is blue. */
export const OUTSIDE_COLOR = "#d3e9e3";
export const UNKNOWN_COLOR = "#c6c8c8";
