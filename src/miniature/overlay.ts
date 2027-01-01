import type { FeatureCollection } from "geojson";
import type { ExtraHazardData } from "../client/extra-hazard-data.ts";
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
    if (!reachesImage(rings)) return [];
    return [{ id: String(id), rank, path: rings.map((ring) => `${toPath(ring)}Z`).join("") }];
  });
  if (areas.length === 0) throw new Error("no flood area reaches the picture");
  return areas;
}

/** Every area of one class in one path, for the non-zero fill rule. */
export type ClassLayer = { code: number; areaCount: number; path: string };
export type ExtraLayer = { classes: ClassLayer[]; quarantine: QuarantinePaths };

/**
 * Projects another hazard onto the same ground plane. Thousands of areas become one path per class,
 * which keeps the page light. Outer rings all turn one way and holes the other, so areas that
 * overlap add up instead of cancelling out, and holes stay open. Higher codes are painted last.
 */
export function projectExtraHazard({ areas, quarantine }: ExtraHazardData): ExtraLayer {
  const byCode = new Map<number, string[]>();
  for (const { code, geometry } of areas) {
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    for (const polygon of polygons) {
      const rings = polygon.map((ring, index) => turned(projectLine(ring), index === 0));
      if (!reachesImage(rings)) continue;
      const paths = byCode.get(code) ?? [];
      paths.push(rings.map((ring) => `${toPath(ring)}Z`).join(""));
      byCode.set(code, paths);
    }
  }
  if (byCode.size === 0) throw new Error("no area reaches the picture");
  const classes = [...byCode]
    .sort(([a], [b]) => a - b)
    .map(([code, paths]) => ({ code, areaCount: paths.length, path: paths.join("") }));
  return { classes, quarantine: projectQuarantine(quarantine) };
}

export type QuarantinePaths = { areas: string; outline: string };

/** The places whose source shapes are invalid: the joined boxes and the outline around them. */
export function projectQuarantine(bounds: readonly Bounds[]): QuarantinePaths {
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

/** Loops instead of Math.max(...points): a storm surge outline has too many points for that. */
function reachesImage(rings: readonly ImagePoint[][]): boolean {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const ring of rings) {
    for (const { x, y } of ring) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  return right >= 0 && left <= IMAGE.width && bottom >= 0 && top <= IMAGE.height;
}

/** Same points, in the direction asked for. Measured from the first point to keep precision. */
function turned(ring: ImagePoint[], isPositive: boolean): ImagePoint[] {
  const origin = ring[0]!;
  let area = 0;
  for (let index = 1; index < ring.length; index += 1) {
    const from = ring[index - 1]!;
    const to = ring[index]!;
    area += (from.x - origin.x) * (to.y - origin.y) - (to.x - origin.x) * (from.y - origin.y);
  }
  const isAlreadyPositive = area > 0;
  return isAlreadyPositive === isPositive ? ring : ring.toReversed();
}

/** Rounded to 0.01 px, which is about 3 mm on the ground. */
function toPath(points: ImagePoint[]): string {
  return `M${points.map(({ x, y }) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}`;
}
