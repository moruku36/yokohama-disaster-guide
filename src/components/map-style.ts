import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";
import { unionOfBoxes } from "../domain/box-union.ts";
import type { DepthRank } from "../domain/depth.ts";
import type { Bounds } from "../domain/geometry.ts";
import { DEPTH_COLORS, DEPTH_OUTLINES, OUTSIDE_COLOR, UNKNOWN_COLOR } from "./depth-colors.ts";
import { hatchPattern, wavePattern } from "./map-patterns.ts";

/** The only layer that the flood switch changes. */
export const FLOOD_LAYER = "flood";

/** Added to the map once its style has loaded. */
export const MAP_PATTERNS = { waves: wavePattern, hatch: hatchPattern };

/**
 * Official outlines at their exact coordinates, drawn to look like a paper model. Only the layers
 * named "land-" are shifted, by a few screen pixels, to suggest a shadow and the paper's edge.
 * Local data only: no tiles, sprites, or glyphs, so the map makes no external request.
 */
export function buildStyle(
  { admin, flood }: { admin: FeatureCollection; flood: FeatureCollection },
  quarantineBounds: readonly Bounds[],
): StyleSpecification {
  const quarantine = unionOfBoxes(quarantineBounds);
  return {
    version: 8,
    sources: {
      // tolerance 0 turns off MapLibre's own line simplification.
      admin: { type: "geojson", data: admin, tolerance: 0 },
      flood: { type: "geojson", data: flood, tolerance: 0 },
      quarantine: { type: "geojson", data: collect(quarantine.areas.map(toPolygon)), tolerance: 0 },
      "quarantine-outline": {
        type: "geojson",
        data: collect(
          quarantine.outline.map(([start, end]) => ({
            type: "LineString",
            coordinates: [[...start], [...end]],
          })),
        ),
        tolerance: 0,
      },
    },
    layers: [
      { id: "outside", type: "background", paint: { "background-color": OUTSIDE_COLOR } },
      { id: "outside-waves", type: "background", paint: { "background-pattern": "waves" } },
      {
        id: "land-shadow",
        type: "fill",
        source: "admin",
        paint: {
          "fill-color": "#6f9c93",
          "fill-opacity": 0.45,
          "fill-translate": [4, 6],
          "fill-antialias": false,
        },
      },
      {
        id: "land-edge",
        type: "fill",
        source: "admin",
        paint: { "fill-color": "#c4ab7d", "fill-translate": [0, 3], "fill-antialias": false },
      },
      { id: "ward", type: "fill", source: "admin", paint: { "fill-color": WARD_TINTS } },
      // Grey, and below the flood colours so that those still match the legend exactly.
      {
        id: "quarantine",
        type: "fill",
        source: "quarantine",
        paint: { "fill-color": UNKNOWN_COLOR, "fill-opacity": 0.75, "fill-antialias": false },
      },
      {
        id: FLOOD_LAYER,
        type: "fill",
        source: "flood",
        layout: { visibility: "visible" },
        paint: {
          "fill-color": byRank(DEPTH_COLORS),
          "fill-outline-color": byRank(DEPTH_OUTLINES),
        },
      },
      // The hatching stays above the flood colours: "cannot be verified", never a depth.
      {
        id: "quarantine-hatch",
        type: "fill",
        source: "quarantine",
        paint: { "fill-pattern": "hatch", "fill-antialias": false },
      },
      {
        id: "ward-line",
        type: "line",
        source: "admin",
        paint: { "line-color": "#86744f", "line-width": 1.3 },
      },
      {
        id: "quarantine-line",
        type: "line",
        source: "quarantine-outline",
        paint: { "line-color": "#3f4447", "line-width": 1.4, "line-dasharray": [3, 2] },
      },
    ],
  };
}

/** Paper colours that only tell the wards apart. They carry no height or risk. */
const WARD_TINTS: ExpressionSpecification = [
  "match",
  ["get", "wardCode"],
  "14101",
  "#f6e6e4",
  "14102",
  "#eaf1d8",
  "14103",
  "#fdf3d7",
  "14104",
  "#fae6d3",
  "14105",
  "#f1ead9",
  "14106",
  "#f3f0dc",
  "#f7efdd",
];

function byRank(colors: Record<DepthRank, string>): ExpressionSpecification {
  return [
    "match",
    ["get", "rank"],
    1,
    colors[1],
    2,
    colors[2],
    3,
    colors[3],
    4,
    colors[4],
    5,
    colors[5],
    colors[6],
  ];
}

function collect(geometries: Geometry[]): FeatureCollection {
  return {
    type: "FeatureCollection",
    features: geometries.map(
      (geometry): Feature => ({ type: "Feature", properties: {}, geometry }),
    ),
  };
}

function toPolygon([west, south, east, north]: Bounds): Geometry {
  return {
    type: "Polygon",
    coordinates: [
      [
        [west, south],
        [east, south],
        [east, north],
        [west, north],
        [west, south],
      ],
    ],
  };
}
