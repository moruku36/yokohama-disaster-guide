/** How far a pointer may be from the intended spot, in CSS pixels. Product choice, not measured. */
const POINTER_TOLERANCE_PX = { mouse: 4, touch: 12 } as const;
export type PointerKind = keyof typeof POINTER_TOLERANCE_PX;

const EQUATOR_M = 40_075_016.686;
const WORLD_PX_AT_ZOOM_0 = 512;

function metresPerPixel(zoom: number, lat: number): number {
  return (EQUATOR_M * Math.cos((lat * Math.PI) / 180)) / (WORLD_PX_AT_ZOOM_0 * 2 ** zoom);
}

/** Position error of a tap at this zoom, rounded up to whole metres. */
export function tapUncertaintyM(zoom: number, lat: number, pointer: PointerKind): number {
  return Math.ceil(metresPerPixel(zoom, lat) * POINTER_TOLERANCE_PX[pointer]);
}

/** The lowest zoom at which a tap is at least as precise as `targetM`. */
export function zoomForUncertainty(targetM: number, lat: number, pointer: PointerKind): number {
  return Math.log2((metresPerPixel(0, lat) * POINTER_TOLERANCE_PX[pointer]) / targetM);
}
