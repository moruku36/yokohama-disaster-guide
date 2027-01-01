import type { FeatureCollection } from "geojson";
import { unionOfBoxes } from "../domain/box-union.ts";
import { isDepthRank } from "../domain/depth.ts";
import type { DepthRank } from "../domain/depth.ts";
import { parseAreaGeometry, ringsOf } from "../domain/geometry.ts";
import type { Bounds } from "../domain/geometry.ts";
import { IMAGE, toImage } from "./scene.ts";
import type { ImagePoint } from "./scene.ts";

/** `path` holds every ring of one official area, for the even-odd fill rule, so holes stay open. */
export type FloodArea = { id: string; rank: DepthRank; path: string };

/**
 * Projects each official area onto the ground plane of the picture. Every vertex is kept; areas
 * that lie completely outside the picture are left out. Throws rather than draw a partial layer.
 */
export function projectFlood(flood: FeatureCollection): FloodArea[] {
  const areas = flood.features.flatMap(({ id, properties, geometry }): FloodArea[] => {
    const rank: unknown = properties?.rank;
    if (!isDepthRank(rank)) throw new Error(`unknown depth rank in ${id}`);
    const rings = ringsOf(parseAreaGeometry(geometry)).map(projectLine);
    if (!reachesImage(rings.flat())) return [];
    return [{ id: String(id), rank, path: rings.map((ring) => `${toPath(ring)}Z`).join("") }];
  });
  if (areas.length === 0) throw new Error("no flood area reaches the picture");
  return areas;
}

/** The places whose source shapes are invalid: the joined boxes and the outline around them. */
export function projectQuarantine(bounds: readonly Bounds[]): { areas: string; outline: string } {
  const { areas, outline } = unionOfBoxes(bounds);
  return {
    areas: areas
      .map(([west, south, east, north]) => {
        const corners = [
          [west, south],
          [east, south],
          [east, north],
          [west, north],
        ];
        return `${toPath(projectLine(corners))}Z`;
      })
      .join(""),
    outline: outline.map((segment) => toPath(projectLine(segment))).join(""),
  };
}

function projectLine(positions: readonly (readonly number[])[]): ImagePoint[] {
  return positions.map(([lon, lat]) => toImage(lon!, lat!));
}

function reachesImage(points: ImagePoint[]): boolean {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  return (
    Math.max(...xs) >= 0 &&
    Math.min(...xs) <= IMAGE.width &&
    Math.max(...ys) >= 0 &&
    Math.min(...ys) <= IMAGE.height
  );
}

/** Rounded to 0.01 px, which is about 3 mm on the ground. */
function toPath(points: ImagePoint[]): string {
  return `M${points.map(({ x, y }) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}`;
}
