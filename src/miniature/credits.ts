import type { ExtraHazard } from "../domain/map-hazard.ts";
import type { DatasetInfo } from "../domain/schema.ts";
import { MINIATURE } from "./scene.ts";

/** Names the source and says that it was processed. The full attribution is in the sources. */
export const DATASET_SHORT_CREDIT: Record<DatasetInfo["role"], string> = {
  flood: "国土交通省 洪水浸水想定区域データを加工",
  admin: "国土交通省 行政区域データを加工",
};

export const EXTRA_SHORT_CREDIT: Record<ExtraHazard, string> = {
  "storm-surge": "神奈川県 高潮浸水想定区域図を加工",
  tsunami: "国土交通省 津波浸水想定データを加工",
  landslide: "国土交通省 土砂災害警戒区域データを加工",
};

/**
 * Credits for the picture, from public/data/miniature/release.json. That file also credits the bus
 * data (ODPT) of the original app. It is left out here because this app has no buses.
 *
 * `short` is always visible beside the picture. `attribution` is the full credit in the sources.
 */
export const MINIATURE_CREDITS = [
  {
    id: "small-yokohama-code",
    short: "Small Yokohama",
    attribution: "Small Yokohama (MIT) © 2026 moruku36",
    url: MINIATURE.sourceUrl,
  },
  {
    id: "osm-contributors",
    short: "© OpenStreetMap",
    attribution: "© OpenStreetMap contributors (ODbL)",
    url: "https://www.openstreetmap.org/copyright",
  },
  {
    id: "gsi-japan-seamlessphoto",
    short: "国土地理院シームレス写真",
    attribution: "国土地理院（シームレス写真）",
    url: "https://maps.gsi.go.jp/development/ichiran.html",
  },
] as const;
