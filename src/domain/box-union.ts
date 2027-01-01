import type { Bounds } from "./geometry.ts";

type Position = readonly [x: number, y: number];
export type Segment = readonly [start: Position, end: Position];

/**
 * Redraws overlapping boxes as rectangles that do not overlap, plus the outline around them.
 * It covers exactly the same places as the boxes: nothing is added, dropped, or simplified.
 */
export function unionOfBoxes(boxes: readonly Bounds[]): { areas: Bounds[]; outline: Segment[] } {
  const xs = sortedUnique(boxes.flatMap(([west, , east]) => [west, east]));
  const ys = sortedUnique(boxes.flatMap(([, south, , north]) => [south, north]));
  const columns = Math.max(0, xs.length - 1);
  const rows = Math.max(0, ys.length - 1);

  // Every box edge is a grid line, so each cell is either fully covered or not covered at all.
  const grid = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) =>
      boxes.some(
        ([west, south, east, north]) =>
          west <= xs[column]! && east >= xs[column + 1]! && south <= ys[row]! && north >= ys[row + 1]!,
      ),
    ),
  );
  const isCovered = (column: number, row: number) => grid[row]?.[column] ?? false;

  const areas: Bounds[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (const [start, end] of runs(columns, (column) => isCovered(column, row))) {
      areas.push([xs[start]!, ys[row]!, xs[end]!, ys[row + 1]!]);
    }
  }

  const outline: Segment[] = [];
  for (let line = 0; line <= rows; line += 1) {
    const isEdge = (column: number) => isCovered(column, line - 1) !== isCovered(column, line);
    for (const [start, end] of runs(columns, isEdge)) {
      outline.push([
        [xs[start]!, ys[line]!],
        [xs[end]!, ys[line]!],
      ]);
    }
  }
  for (let line = 0; line <= columns; line += 1) {
    const isEdge = (row: number) => isCovered(line - 1, row) !== isCovered(line, row);
    for (const [start, end] of runs(rows, isEdge)) {
      outline.push([
        [xs[line]!, ys[start]!],
        [xs[line]!, ys[end]!],
      ]);
    }
  }
  return { areas, outline };
}

function sortedUnique(values: number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

/** Maximal [start, end) ranges of indexes that pass the test. */
function runs(length: number, test: (index: number) => boolean): [start: number, end: number][] {
  const found: [number, number][] = [];
  for (let index = 0; index < length; index += 1) {
    if (!test(index)) continue;
    const last = found[found.length - 1];
    if (last && last[1] === index) last[1] = index + 1;
    else found.push([index, index + 1]);
  }
  return found;
}
