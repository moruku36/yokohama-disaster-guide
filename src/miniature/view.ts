import { IMAGE } from "./scene.ts";
import type { ImagePoint, ImageRect } from "./scene.ts";

/** The frame on screen, in CSS pixels. */
export type Size = { width: number; height: number };
/** The picture point at the centre of the frame, and picture pixels per CSS pixel. */
export type View = { x: number; y: number; scale: number };
/** One or two pointers: their centre in the frame, and the distance between them. */
export type Grip = { x: number; y: number; spread: number };

/**
 * From Yokohama Station to Shin-Takashima in Minato Mirai, where the picture shows the most flood
 * areas. Chosen by projecting the official data; no shape was moved or enlarged to fit.
 */
export const HOME_AREA: ImageRect = { x: 9900, y: 2000, width: 3600, height: 2600 };

/** The closest view: a tile pixel then covers four CSS pixels. */
const MIN_SCALE = 1;

export function homeView(size: Size): View {
  return fit(HOME_AREA, size);
}

export function wholeView(size: Size): View {
  return fit(IMAGE, size);
}

export function viewRect({ x, y, scale }: View, size: Size): ImageRect {
  const width = size.width * scale;
  const height = size.height * scale;
  return { x: x - width / 2, y: y - height / 2, width, height };
}

/** Keeps the picture point under `from` beneath `to`. Panning, pinching, and zooming all use it. */
export function moveView(view: View, size: Size, from: Grip, to: Grip): View {
  const held: ImagePoint = {
    x: view.x + (from.x - size.width / 2) * view.scale,
    y: view.y + (from.y - size.height / 2) * view.scale,
  };
  const scale = clamp((view.scale * from.spread) / to.spread, MIN_SCALE, wholeScale(size));
  return clampCentre(
    {
      scale,
      x: held.x - (to.x - size.width / 2) * scale,
      y: held.y - (to.y - size.height / 2) * scale,
    },
    size,
  );
}

/** Zooms around `at`, a point in the frame. The buttons and the keyboard use its centre. */
export function zoomView(
  view: View,
  size: Size,
  factor: number,
  at: ImagePoint = { x: size.width / 2, y: size.height / 2 },
): View {
  return moveView(view, size, { ...at, spread: 1 }, { ...at, spread: factor });
}

/** CSS pixels per unit of `WheelEvent.deltaMode`: pixels, lines, and pages. */
const WHEEL_UNIT_PX = [1, 40, 300];
/** Scrolling this far doubles the zoom. One event never counts for more, however large it is. */
const WHEEL_DOUBLE_PX = 300;
/** Browsers report a trackpad pinch as a wheel with Ctrl held, in much smaller steps. */
const WHEEL_PINCH_GAIN = 3;

/** The zoom factor of one wheel event: above 1 for scrolling up, and 1 when there is nothing to do. */
export function wheelZoomFactor(deltaY: number, deltaMode: number, isPinch: boolean): number {
  if (!Number.isFinite(deltaY)) return 1;
  const scrolled = deltaY * (WHEEL_UNIT_PX[deltaMode] ?? 1) * (isPinch ? WHEEL_PINCH_GAIN : 1);
  return 2 ** (-clamp(scrolled, -WHEEL_DOUBLE_PX, WHEEL_DOUBLE_PX) / WHEEL_DOUBLE_PX);
}

export function gripOf(points: readonly ImagePoint[]): Grip {
  const [first, second = first] = points;
  if (!first || !second) throw new Error("a grip needs at least one pointer");
  return {
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
    spread: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
  };
}

function fit(area: ImageRect, size: Size): View {
  const scale = Math.max(area.width / size.width, area.height / size.height);
  return clampCentre(
    {
      x: area.x + area.width / 2,
      y: area.y + area.height / 2,
      scale: clamp(scale, MIN_SCALE, wholeScale(size)),
    },
    size,
  );
}

function wholeScale(size: Size): number {
  return Math.max(MIN_SCALE, IMAGE.width / size.width, IMAGE.height / size.height);
}

/** Stops at the edge of the picture, and centres it when it is smaller than the frame. */
function clampCentre({ x, y, scale }: View, size: Size): View {
  return {
    scale,
    x: clampAxis(x, (size.width * scale) / 2, IMAGE.width),
    y: clampAxis(y, (size.height * scale) / 2, IMAGE.height),
  };
}

function clampAxis(centre: number, half: number, length: number): number {
  return half * 2 >= length ? length / 2 : clamp(centre, half, length - half);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
