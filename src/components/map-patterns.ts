/** Repeating images for the map, calculated here so that no image file is needed. */
export type Pattern = { width: number; height: number; data: Uint8ClampedArray };

/** Pattern pixels per CSS pixel. */
export const PATTERN_RATIO = 2;

/** Short, sparse ripples. Decoration only: they say nothing about waves or water level. */
export function wavePattern(): Pattern {
  const ripples = [
    [36, 20],
    [108, 56],
  ] as const;
  return paint(144, 72, [255, 255, 255], (x, y) =>
    Math.max(
      ...ripples.map(([centerX, centerY]) => {
        const across = (x - centerX) / 24;
        if (Math.abs(across) >= 1) return 0;
        const curve = centerY + 3 * Math.sin(across * 2 * Math.PI);
        return line(Math.abs(y - curve), 1.5) * (1 - across ** 4) * 0.9;
      }),
    ),
  );
}

/** Diagonal grey lines over places that cannot be verified. The data below stays visible. */
export function hatchPattern(): Pattern {
  const size = 20;
  return paint(size, size, [84, 90, 94], (x, y) => {
    const offset = Math.abs(((x + y) % size) - size / 2);
    return line(offset / Math.SQRT2, 0.8) * 0.6;
  });
}

/** Opacity of a line at a distance from its centre, with a soft edge one pixel wide. */
function line(distance: number, halfWidth: number): number {
  return Math.min(1, Math.max(0, halfWidth + 0.5 - distance));
}

function paint(
  width: number,
  height: number,
  [red, green, blue]: readonly [number, number, number],
  opacityAt: (x: number, y: number) => number,
): Pattern {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      data.set([red, green, blue, 255 * opacityAt(x, y)], (y * width + x) * 4);
    }
  }
  return { width, height, data };
}
