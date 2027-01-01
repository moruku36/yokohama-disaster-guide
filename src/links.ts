import type { Hazard } from "./domain/schema.ts";

export const YOKOHAMA_PORTAL_URL = "https://bousai.city.yokohama.lg.jp/";
export const HAZARD_PORTAL_URL = "https://disaportal.gsi.go.jp/";

/** Official background reading for the Learn view. */
export const LEARN_SOURCE_URLS: Record<Hazard, string> = {
  flood: "https://www.pref.kanagawa.jp/docs/f4i/cnt/f3747/p1039490.html",
  tsunami: "https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html",
  landslide: "https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000078.html",
};
