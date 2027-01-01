import type { ExtraHazard } from "./domain/map-hazard.ts";
import type { Hazard } from "./domain/schema.ts";

export const YOKOHAMA_PORTAL_URL = "https://bousai.city.yokohama.lg.jp/";
export const HAZARD_PORTAL_URL = "https://disaportal.gsi.go.jp/";

/**
 * Where to check a hazard that this app only displays. The storm surge link is the prefecture's own
 * map of the same dataset. The national portal shows the other two in its own official layers.
 */
export const OFFICIAL_MAP_URLS: Record<ExtraHazard, string> = {
  "storm-surge": "https://www.pref.kanagawa.jp/documents/48289/shinsuishin2024_8.pdf",
  tsunami: HAZARD_PORTAL_URL,
  landslide: HAZARD_PORTAL_URL,
};

/** Official background reading for the Learn view. */
export const LEARN_SOURCE_URLS: Record<Hazard, string> = {
  flood: "https://www.pref.kanagawa.jp/docs/f4i/cnt/f3747/p1039490.html",
  tsunami: "https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html",
  landslide: "https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000078.html",
};
