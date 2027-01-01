import type { DepthRank } from "../domain/depth.ts";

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

/** Neither colour means a depth, so neither is blue. */
export const OUTSIDE_COLOR = "#d3e9e3";
export const UNKNOWN_COLOR = "#c6c8c8";
