import { MINIATURE } from "./scene.ts";

/**
 * Credits for the picture, from public/data/miniature/release.json. That file also credits the bus
 * data (ODPT) of the original app. It is left out here because this app has no buses.
 */
export const MINIATURE_CREDITS = [
  {
    id: "small-yokohama-code",
    attribution: "Small Yokohama (MIT) © 2026 moruku36",
    url: MINIATURE.sourceUrl,
  },
  {
    id: "osm-contributors",
    attribution: "© OpenStreetMap contributors (ODbL)",
    url: "https://www.openstreetmap.org/copyright",
  },
  {
    id: "gsi-japan-seamlessphoto",
    attribution: "国土地理院（シームレス写真）",
    url: "https://maps.gsi.go.jp/development/ichiran.html",
  },
] as const;
