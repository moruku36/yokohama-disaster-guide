import { wgs84ToEpsg6677 } from "./epsg6677.ts";

/**
 * The existing Small Yokohama illustration, release full-yokohama-v1. This file only says where its
 * camera stood and where each tile belongs. Positions are pixels of the full-size picture.
 */
export const MINIATURE = {
  releaseId: "full-yokohama-v1",
  assetVersion: "ce3bed0d3d2dfe9d",
  sourceCommit: "6e9a9a65b315308448135c542dc5e978ba5ceb38",
  baseUrl: "/data/miniature",
  sourceUrl: "https://github.com/moruku36/small-yokohama",
} as const;

/** Values used from public/data/miniature/camera.json. A unit test compares them with that file. */
export const CAMERA = {
  originEpsg6677: { easting: -17368, northing: -60769 },
  cameraOriginLocalM: [500, 500.0000000000001, 707.1067811865474],
  basis: {
    right: [-0.7071067811865477, 0.7071067811865475, 0],
    up: [-0.4999999999999998, -0.5, 0.7071067811865476],
  },
  metersPerPixel: 0.34,
  imageWidthPx: 15488,
  imageHeightPx: 5888,
  imageOriginPx: { x: 5824, y: 3904 },
} as const;

export type ImagePoint = { x: number; y: number };
export type ImageRect = ImagePoint & { width: number; height: number };
type Vec3 = readonly [number, number, number];

export const IMAGE: ImageRect = {
  x: 0,
  y: 0,
  width: CAMERA.imageWidthPx,
  height: CAMERA.imageHeightPx,
};

/**
 * `wgs84ToImage` from Small Yokohama's camera.ts (MIT, see epsg6677.ts), without the depth value.
 * At elevation 0 the result is a place on a flat ground plane, not on real terrain or a building.
 */
export function toImage(lon: number, lat: number, elevationM = 0): ImagePoint {
  const { easting, northing } = wgs84ToEpsg6677(lon, lat);
  const [cameraX, cameraY, cameraZ] = CAMERA.cameraOriginLocalM;
  const offset: Vec3 = [
    easting - CAMERA.originEpsg6677.easting - cameraX,
    northing - CAMERA.originEpsg6677.northing - cameraY,
    elevationM - cameraZ,
  ];
  return {
    x: CAMERA.imageOriginPx.x + dot3(offset, CAMERA.basis.right) / CAMERA.metersPerPixel,
    y: CAMERA.imageOriginPx.y - dot3(offset, CAMERA.basis.up) / CAMERA.metersPerPixel,
  };
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** Deep Zoom level 12: a quarter of the full size, in 512 px tiles that overlap by 1 px. */
export const LEVEL = { downscale: 4, tileSize: 512, overlap: 1, columns: 8, rows: 3 } as const;

export type Tile = {
  href: string;
  /** Where the whole file goes, including the overlapping pixels. */
  image: ImageRect;
  /** The part to show. The pixels shared with the previous tile are cut off. */
  clip: ImageRect;
};

export const TILES: readonly Tile[] = Array.from({ length: LEVEL.rows }, (_, row) =>
  Array.from({ length: LEVEL.columns }, (_, column): Tile => {
    const x = tileSpan(column, IMAGE.width);
    const y = tileSpan(row, IMAGE.height);
    return {
      href: `${MINIATURE.baseUrl}/tiles/${column}_${row}.jpg`,
      image: { x: x.start, y: y.start, width: x.end - x.start, height: y.end - y.start },
      clip: { x: x.own, y: y.own, width: x.end - x.own, height: y.end - y.own },
    };
  }),
).flat();

/** One axis of a tile. The first and last tiles have no neighbour to overlap with on one side. */
function tileSpan(index: number, imageLength: number) {
  const { downscale, tileSize, overlap } = LEVEL;
  const own = index * tileSize;
  return {
    own: own * downscale,
    start: Math.max(0, own - overlap) * downscale,
    end: Math.min(imageLength, (own + tileSize + overlap) * downscale),
  };
}
