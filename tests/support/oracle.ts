/**
 * A second implementation of the lookup geometry that shares no code with src/: winding-number
 * containment and planar point-to-segment distance, without Turf or bounding boxes.
 */
type Position = readonly number[];
type Rings = readonly (readonly Position[])[];

const METRES_PER_DEGREE = (6_371_008.8 * Math.PI) / 180;

export function oracleDistanceM(rings: Rings, lon: number, lat: number): number {
  const scaleX = METRES_PER_DEGREE * Math.cos((lat * Math.PI) / 180);
  let nearest = Infinity;
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i += 1) {
      const ax = (ring[i - 1]![0]! - lon) * scaleX;
      const ay = (ring[i - 1]![1]! - lat) * METRES_PER_DEGREE;
      const dx = (ring[i]![0]! - lon) * scaleX - ax;
      const dy = (ring[i]![1]! - lat) * METRES_PER_DEGREE - ay;
      const lengthSquared = dx * dx + dy * dy;
      const along =
        lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, -(ax * dx + ay * dy) / lengthSquared));
      nearest = Math.min(nearest, Math.hypot(ax + along * dx, ay + along * dy));
    }
  }
  return nearest;
}

/**
 * How far a square centred on the point must reach, in metres, to touch the box around the rings.
 * 0 inside the box. This is not the straight-line distance: the lookup compares two rectangles.
 */
export function oracleBoxReachM(rings: Rings, lon: number, lat: number): number {
  const lons = rings.flatMap((ring) => ring.map((position) => position[0]!));
  const lats = rings.flatMap((ring) => ring.map((position) => position[1]!));
  const eastWest = Math.max(0, Math.min(...lons) - lon, lon - Math.max(...lons));
  const northSouth = Math.max(0, Math.min(...lats) - lat, lat - Math.max(...lats));
  const scaleX = METRES_PER_DEGREE * Math.cos((lat * Math.PI) / 180);
  return Math.max(eastWest * scaleX, northSouth * METRES_PER_DEGREE);
}

/** `polygons` lists [outer ring, ...holes] for each part. */
export function oracleContains(polygons: readonly Rings[], lon: number, lat: number): boolean {
  return polygons.some(
    ([outer, ...holes]) =>
      windingNumber(outer!, lon, lat) !== 0 &&
      holes.every((hole) => windingNumber(hole, lon, lat) === 0),
  );
}

function windingNumber(ring: readonly Position[], lon: number, lat: number): number {
  let winding = 0;
  for (let i = 1; i < ring.length; i += 1) {
    const [ax, ay] = ring[i - 1] as [number, number];
    const [bx, by] = ring[i] as [number, number];
    const side = (bx - ax) * (lat - ay) - (lon - ax) * (by - ay);
    if (ay <= lat && by > lat && side > 0) winding += 1;
    else if (ay > lat && by <= lat && side < 0) winding -= 1;
  }
  return winding;
}
