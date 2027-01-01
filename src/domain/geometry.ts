import { booleanPointInPolygon } from "@turf/boolean-point-in-polygon";
import { pointToLineDistance } from "@turf/point-to-line-distance";
import type { MultiPolygon, Polygon } from "geojson";

export type LonLat = { lon: number; lat: number };
/** [west, south, east, north] */
export type Bounds = readonly [number, number, number, number];
export type AreaGeometry = Polygon | MultiPolygon;
type Ring = [number, number][];

const JAPAN_EXTENT: Bounds = [122, 20, 154, 46];
// Slightly below the true value, so the search box is never smaller than the requested radius.
const MIN_METRES_PER_DEGREE = 110_500;

export class GeometryError extends Error {}

/** Accepts only well-formed areas. Never repairs: a bad ring rejects the geometry. */
export function parseAreaGeometry(value: unknown): AreaGeometry {
  if (typeof value !== "object" || value === null) {
    throw new GeometryError("geometry is not an object");
  }
  const { type, coordinates } = value as { type?: unknown; coordinates?: unknown };
  if (type === "Polygon") {
    return { type: "Polygon", coordinates: parsePolygon(coordinates) };
  }
  if (type === "MultiPolygon" && Array.isArray(coordinates) && coordinates.length > 0) {
    return { type: "MultiPolygon", coordinates: coordinates.map(parsePolygon) };
  }
  throw new GeometryError("geometry is not a Polygon or a non-empty MultiPolygon");
}

function parsePolygon(value: unknown): Ring[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new GeometryError("polygon has no rings");
  }
  return value.map(parseRing);
}

function parseRing(value: unknown): Ring {
  if (!Array.isArray(value) || value.length < 4) {
    throw new GeometryError("ring has fewer than 4 positions");
  }
  const ring = value.map(parsePosition);
  const first = ring[0]!;
  const last = ring[ring.length - 1]!;
  if (first[0] !== last[0] || first[1] !== last[1]) {
    throw new GeometryError("ring is not closed");
  }
  if (new Set(ring.map((position) => position.join())).size < 3) {
    throw new GeometryError("ring has fewer than 3 distinct positions");
  }
  return ring;
}

function parsePosition(value: unknown): [number, number] {
  if (Array.isArray(value) && value.length === 2) {
    const [lon, lat] = value as unknown[];
    if (
      typeof lon === "number" &&
      typeof lat === "number" &&
      boundsContain(JAPAN_EXTENT, { lon, lat })
    ) {
      return [lon, lat];
    }
  }
  throw new GeometryError("position is not a [lon, lat] pair within Japan");
}

export function ringsOf(geometry: AreaGeometry): number[][][] {
  return geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
}

export function boundsOf(geometry: AreaGeometry): Bounds {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  for (const ring of ringsOf(geometry)) {
    for (const [lon, lat] of ring as Ring) {
      west = Math.min(west, lon);
      south = Math.min(south, lat);
      east = Math.max(east, lon);
      north = Math.max(north, lat);
    }
  }
  return [west, south, east, north];
}

/** False for NaN, because every comparison with NaN is false. */
export function boundsContain(bounds: Bounds, point: LonLat): boolean {
  return (
    point.lon >= bounds[0] &&
    point.lon <= bounds[2] &&
    point.lat >= bounds[1] &&
    point.lat <= bounds[3]
  );
}

export function boundsOverlap(a: Bounds, b: Bounds): boolean {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

/** A box that contains every point within `radiusM`. Only used to discard distant shapes. */
export function boundsAround(point: LonLat, radiusM: number): Bounds {
  const latDelta = radiusM / MIN_METRES_PER_DEGREE;
  const widestLat = Math.min(89, Math.abs(point.lat) + latDelta);
  const lonDelta = latDelta / Math.cos((widestLat * Math.PI) / 180);
  return [
    point.lon - lonDelta,
    point.lat - latDelta,
    point.lon + lonDelta,
    point.lat + latDelta,
  ];
}

export function areaContains(geometry: AreaGeometry, point: LonLat): boolean {
  return booleanPointInPolygon([point.lon, point.lat], geometry);
}

/** Whether any edge lies within `radiusM`, counting holes and every part of a MultiPolygon. */
export function hasEdgeWithin(geometry: AreaGeometry, point: LonLat, radiusM: number): boolean {
  const searchBounds = boundsAround(point, radiusM);
  for (const ring of ringsOf(geometry) as Ring[]) {
    for (let i = 1; i < ring.length; i += 1) {
      const start = ring[i - 1]!;
      const end = ring[i]!;
      // A repeated position adds no edge; its neighbours already cover it.
      if (start[0] === end[0] && start[1] === end[1]) continue;
      const edgeBounds: Bounds = [
        Math.min(start[0], end[0]),
        Math.min(start[1], end[1]),
        Math.max(start[0], end[0]),
        Math.max(start[1], end[1]),
      ];
      if (!boundsOverlap(edgeBounds, searchBounds)) continue;

      const distanceM = pointToLineDistance(
        [point.lon, point.lat],
        { type: "LineString", coordinates: [start, end] },
        { units: "meters", method: "geodesic" },
      );
      if (!Number.isFinite(distanceM)) throw new GeometryError("edge distance is not finite");
      if (distanceM <= radiusM) return true;
    }
  }
  return false;
}
