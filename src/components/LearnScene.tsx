import type { ReactElement, ReactNode } from "react";
import type { Hazard } from "../domain/schema.ts";

/**
 * Original drawings of an imaginary town, cut open like a model. Every number here is a drawing
 * size in grid units, not a measurement: nothing comes from hazard data or a real place.
 *
 * x runs down to the right, y runs down to the left, z runs up. The front face (y = DEPTH) is the
 * cross-section. Parts are listed back to front because SVG paints in order.
 */
type Point3 = readonly [x: number, y: number, z: number];
/** A corner of a cross-section: [x, z]. */
type Corner = readonly [x: number, z: number];
type Tones = { flat: string; up: string; down: string; cut: string; side: string };
type Size = readonly [width: number, depth: number, height: number];

const UNIT = 32;
const ORIGIN = { x: 235, y: 165 };
const DEPTH = 7;
const WIDTH = 16;
const FLOOR = -1.2;

export const LAND: Tones = {
  flat: "#a9c79a",
  up: "#b9d3ab",
  down: "#8fb282",
  cut: "#b08c66",
  side: "#96744f",
};
export const WATER: Tones = {
  flat: "#5ba6c4",
  up: "#8cc6da",
  down: "#4592b3",
  cut: "#2f7596",
  side: "#286683",
};
const SOIL: Tones = {
  flat: "#b98a5e",
  up: "#c4986d",
  down: "#a97a4f",
  cut: "#85592f",
  side: "#744d28",
};
const TEAL = "#2f8f8a";
const SLATE = "#4b6b88";
const ORANGE = "#d98a3d";

type Props = { hazard: Hazard; labelledBy: string; describedBy: string };

export function LearnScene({ hazard, labelledBy, describedBy }: Props) {
  const Scene = SCENES[hazard];
  return (
    <svg
      viewBox="0 0 720 590"
      role="img"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      data-scene={hazard}
    >
      <Scene />
    </svg>
  );
}

const SCENES: Record<Hazard, () => ReactElement> = {
  flood: FloodScene,
  tsunami: TsunamiScene,
  landslide: LandslideScene,
};

function FloodScene() {
  return (
    <>
      <Land
        profile={[
          [0, 2.4],
          [4.6, 2.4],
          [5.4, 0.5],
          [8, 0.5],
          [8.6, 2.2],
          [9.3, 2.2],
          [10.4, 1.2],
          [WIDTH, 1.2],
        ]}
      />
      {/* The river, then the water that has reached the low ground. */}
      <Extrusion
        tones={WATER}
        profile={[
          [4.75, 2.05],
          [8.55, 2.05],
        ]}
        floor={[
          [4.75, 2.05],
          [5.4, 0.5],
          [8, 0.5],
          [8.55, 2.05],
        ]}
      />
      <Extrusion
        tones={WATER}
        profile={[
          [10.07, 1.5],
          [WIDTH, 1.5],
        ]}
        floor={[
          [10.07, 1.5],
          [10.4, 1.2],
          [WIDTH, 1.2],
        ]}
      />
      <Extrusion
        tones={WATER}
        y={[2.6, 4.4]}
        profile={[
          [8.45, 2.05],
          [8.9, 2.34],
          [9.3, 2.3],
          [10.3, 1.5],
        ]}
        floor={[
          [8.45, 2.05],
          [8.6, 2.2],
          [9.3, 2.2],
          [10.3, 1.5],
        ]}
      />
      {[5.6, 6.6, 7.6].map((x) => (
        <Flow key={x} points={[[x, 0.3, 2.05], [x, 6.7, 2.05]]} />
      ))}
      {[3, 3.5, 4].map((y) => (
        <Flow key={y} points={[[8.9, y, 2.34], [9.3, y, 2.3], [10.3, y, 1.5], [11, y, 1.5]]} />
      ))}
      <Flow points={[[13.2, 0.4, 1.5], [13.2, 2.8, 1.5]]} />
      <Flow points={[[15.5, 1, 1.5], [15.5, 5, 1.5]]} />

      <Building at={[0.5, 0.5, 2.4]} size={[1.5, 1.6, 2.1]} roof={SLATE} />
      <Building at={[2.6, 0.6, 2.4]} size={[1.4, 1.4, 1.2]} roof={ORANGE} />
      <Building at={[0.5, 2.9, 2.4]} size={[1.6, 1.4, 1.3]} roof={TEAL} />
      <Tree at={[3.3, 3, 2.4]} />
      <Building at={[0.5, 5, 2.4]} size={[1.3, 1.3, 1.7]} roof={ORANGE} />
      <Building at={[2.5, 4.4, 2.4]} size={[1.5, 1.6, 1]} roof={SLATE} />
      <Tree at={[4.2, 6.5, 2.4]} />

      <Building at={[11.2, 0.5, 1.5]} size={[1.6, 1.3, 1.8]} roof={TEAL} />
      <Building at={[13.7, 0.7, 1.5]} size={[1.5, 1.5, 1]} roof={SLATE} />
      <Building at={[11.6, 5, 1.5]} size={[1.6, 1.5, 0.9]} roof={ORANGE} />
      <Building at={[14.1, 3.2, 1.5]} size={[1.4, 1.7, 1.5]} roof={TEAL} />
      <Tree at={[14.6, 6.3, 1.5]} />

      <RainCloud x={450} y={58} />
      <Callout at={[6.6, 1.4, 2.05]}>1</Callout>
      <Callout at={[9, 5.3, 2.2]}>2</Callout>
      <Callout at={[11.5, 2.9, 1.5]}>3</Callout>
    </>
  );
}

function TsunamiScene() {
  const [boatX, boatY] = toScreen([11.2, 2.6, 2.1]);
  return (
    <>
      <Land
        profile={[
          [0, 3.8],
          [2, 3.8],
          [3.2, 2.5],
          [7, 2.5],
          [8.4, 1.7],
          [11.4, 0.3],
          [12.6, 0.3],
          [13, 0.9],
          [WIDTH, 0.9],
        ]}
      />
      {/* The seabed has shifted: a crack, and an arrow on the side that moved up. */}
      <Line points={[[12.8, DEPTH, 0.6], [12.3, DEPTH, FLOOR]]} stroke="#4a3320" dashed />
      <Face
        fill="#fff"
        points={[
          [13.55, DEPTH, -0.8],
          [13.55, DEPTH, -0.05],
          [13.3, DEPTH, -0.05],
          [13.75, DEPTH, 0.55],
          [14.2, DEPTH, -0.05],
          [13.95, DEPTH, -0.05],
          [13.95, DEPTH, -0.8],
        ]}
      />
      <Extrusion
        tones={WATER}
        profile={[
          [6, 2.5],
          [7.6, 3.3],
          [8.2, 3.35],
          [10.2, 2.15],
          [12, 2.05],
          [13.4, 2.35],
          [14.8, 2],
          [WIDTH, 2],
        ]}
        floor={[
          [6, 2.5],
          [7, 2.5],
          [8.4, 1.7],
          [11.4, 0.3],
          [12.6, 0.3],
          [13, 0.9],
          [WIDTH, 0.9],
        ]}
      />
      <Line points={[[6, 0, 2.52], [6, DEPTH, 2.52]]} stroke="#fff" />
      <Flow points={[[7.6, 0, 3.33], [7.6, DEPTH, 3.33]]} />
      <Flow points={[[8.1, 0.4, 3.37], [8.1, 6.6, 3.37]]} />
      <Flow points={[[15.3, 0.6, 2], [15.3, 6.2, 2]]} />
      {/* The wave heads for the land. */}
      <Face
        fill="#fff"
        points={[
          [12.4, 5.5, 2.12],
          [11.1, 5.5, 2.12],
          [11.1, 5.2, 2.12],
          [10.3, 5.7, 2.12],
          [11.1, 6.2, 2.12],
          [11.1, 5.9, 2.12],
          [12.4, 5.9, 2.12],
        ]}
      />

      <Tree at={[0.7, 1, 3.8]} />
      <Building at={[0.4, 2.2, 3.8]} size={[1.2, 1.3, 0.8]} roof={ORANGE} />
      <Tree at={[0.8, 4.7, 3.8]} />
      <Tree at={[1.4, 6, 3.8]} />
      <Building at={[3.5, 0.4, 2.5]} size={[1.3, 1.5, 1.9]} roof={SLATE} />
      <Building at={[3.6, 2.6, 2.5]} size={[1.4, 1.3, 1.1]} roof={TEAL} />
      <Building at={[3.5, 4.9, 2.5]} size={[1.4, 1.5, 1.5]} roof={ORANGE} />
      <Tree at={[5.5, 1.9, 2.5]} />

      <g className="scene-bob">
        <path d={`M${boatX - 20} ${boatY - 6}h40l-8 14h-24z`} fill={ORANGE} />
        <path
          d={`M${boatX - 1} ${boatY - 9}v-36l20 32zM${boatX - 5} ${boatY - 12}v-26l-13 26z`}
          fill="#fff"
        />
      </g>

      <Callout at={[15.1, DEPTH, -0.2]}>1</Callout>
      <Callout at={[13.4, 2.5, 2.35]}>2</Callout>
      <Callout at={[6.3, 3.5, 2.6]}>3</Callout>
    </>
  );
}

function LandslideScene() {
  const onSlope = (x: number, y: number): Point3 => [x, y, 4.6 - ((x - 2.4) * 3.2) / 4.4];
  return (
    <>
      <Land
        profile={[
          [0, 4.6],
          [2.4, 4.6],
          [6.8, 1.4],
          [WIDTH, 1.4],
        ]}
      />
      {/* Shaking is the other trigger besides rain. */}
      <Line
        stroke="#fff"
        points={[0, 1, 2, 3, 4, 5, 6].map(
          (step): Point3 => [1.6 + step * 0.45, DEPTH, step % 2 === 0 ? 0.5 : 1.3],
        )}
      />
      <Face
        fill={SOIL.down}
        points={[
          onSlope(2.7, 2.6),
          onSlope(2.5, 3.4),
          onSlope(2.8, 4.3),
          onSlope(4.5, 4.7),
          onSlope(6.8, 5),
          onSlope(6.8, 1.9),
          onSlope(4.6, 2.3),
        ]}
      />
      <Extrusion
        tones={SOIL}
        y={[1.9, 5]}
        profile={[
          [5.6, 2.27],
          [6.8, 2.1],
          [8.4, 1.8],
          [9.6, 1.4],
        ]}
        floor={[
          [5.6, 2.27],
          [6.8, 1.4],
          [9.6, 1.4],
        ]}
      />

      <Tree at={[0.8, 0.8, 4.6]} />
      <Tree at={[1.5, 2.4, 4.6]} />
      <Tree at={[0.8, 4.4, 4.6]} />
      <Tree at={[1.6, 6, 4.6]} />
      <Tree at={onSlope(4.9, 0.9)} />
      <Tree at={onSlope(4, 5.9)} />
      <Tree at={onSlope(5.6, 6.2)} />

      <g className="scene-slide">
        <Rock at={onSlope(3.4, 2.9)} size={0.35} />
        <Rock at={onSlope(4.7, 2.6)} size={0.45} />
        <Rock at={onSlope(5.3, 4.1)} size={0.5} />
        <Rock at={[6.5, 2.7, 2.14]} size={0.4} />
        <Rock at={[7, 4.2, 2.06]} size={0.45} />
      </g>
      <Rock at={[9.9, 2.6, 1.4]} size={0.35} />
      <Rock at={[9.7, 4.5, 1.4]} size={0.3} />

      <Building at={[10.8, 0.5, 1.4]} size={[1.5, 1.5, 1.8]} roof={SLATE} />
      <Building at={[13.4, 0.6, 1.4]} size={[1.5, 1.5, 1]} roof={ORANGE} />
      <Building at={[11.5, 3, 1.4]} size={[1.5, 1.4, 1]} roof={TEAL} />
      <Building at={[14, 3.1, 1.4]} size={[1.4, 1.6, 1.6]} roof={SLATE} />
      <Building at={[10.4, 5.4, 1.4]} size={[1.5, 1.2, 1.1]} roof={ORANGE} />
      <Tree at={[13, 6.2, 1.4]} />
      <Tree at={[14.8, 6.2, 1.4]} />

      <RainCloud x={480} y={46} />
      <Callout at={onSlope(3.2, 1.2)}>1</Callout>
      <Callout at={onSlope(4.2, 3.5)}>2</Callout>
      <Callout at={[8.3, 3.4, 1.85]}>3</Callout>
    </>
  );
}

/** Ground across the whole model, with a darker layer along the bottom of the cut faces. */
function Land({ profile }: { profile: Corner[] }) {
  return (
    <>
      <Extrusion
        tones={LAND}
        profile={profile}
        floor={[
          [0, FLOOR],
          [WIDTH, FLOOR],
        ]}
      />
      <Face
        fill="#8c6a48"
        points={[
          [0, DEPTH, -0.5],
          [WIDTH, DEPTH, -0.5],
          [WIDTH, DEPTH, FLOOR],
          [0, DEPTH, FLOOR],
        ]}
      />
      <Face
        fill="#755638"
        points={[
          [WIDTH, 0, -0.5],
          [WIDTH, DEPTH, -0.5],
          [WIDTH, DEPTH, FLOOR],
          [WIDTH, 0, FLOOR],
        ]}
      />
    </>
  );
}

/** Stretches a cross-section along y: its top surfaces, the cut in front, and the right end. */
export function Extrusion({
  profile,
  floor,
  tones,
  y: [back, front] = [0, DEPTH],
}: {
  profile: Corner[];
  floor: Corner[];
  tones: Tones;
  y?: readonly [back: number, front: number];
}) {
  const inFront = ([x, z]: Corner): Point3 => [x, front, z];
  const [endX, endTop] = profile[profile.length - 1]!;
  const [, endFloor] = floor[floor.length - 1]!;
  return (
    <>
      {profile.slice(1).map(([x1, z1], index) => {
        const [x0, z0] = profile[index]!;
        const rise = z1 - z0;
        // Steeper than the viewing angle: this side faces away from the viewer.
        if (rise >= x1 - x0) return null;
        return (
          <Face
            key={x1}
            fill={rise === 0 ? tones.flat : rise > 0 ? tones.up : tones.down}
            points={[
              [x0, back, z0],
              [x1, back, z1],
              [x1, front, z1],
              [x0, front, z0],
            ]}
          />
        );
      })}
      <Face fill={tones.cut} points={[...profile, ...[...floor].reverse()].map(inFront)} />
      {endTop > endFloor && (
        <Face
          fill={tones.side}
          points={[
            [endX, back, endTop],
            [endX, front, endTop],
            [endX, front, endFloor],
            [endX, back, endFloor],
          ]}
        />
      )}
    </>
  );
}

function Box({
  at: [x, y, z],
  size: [width, depth, height],
  top,
  left,
  right,
}: {
  at: Point3;
  size: Size;
  top: string;
  left: string;
  right: string;
}) {
  const [farX, farY, roofZ] = [x + width, y + depth, z + height];
  return (
    <>
      <Face fill={left} points={[[x, farY, z], [farX, farY, z], [farX, farY, roofZ], [x, farY, roofZ]]} />
      <Face fill={right} points={[[farX, y, z], [farX, farY, z], [farX, farY, roofZ], [farX, y, roofZ]]} />
      <Face fill={top} points={[[x, y, roofZ], [farX, y, roofZ], [farX, farY, roofZ], [x, farY, roofZ]]} />
    </>
  );
}

export function Building({ at, size, roof }: { at: Point3; size: Size; roof: string }) {
  const [x, y, z] = at;
  const [width, depth, height] = size;
  const floors = Math.max(1, Math.round(height / 0.6));
  const windows = Array.from({ length: floors * 2 }, (_, index) => {
    const start = 0.16 + (index % 2) * 0.42;
    const bottom = z + ((Math.floor(index / 2) + 0.32) * height) / floors;
    return { index, start, end: start + 0.26, bottom, top: bottom + (0.42 * height) / floors };
  });
  return (
    <>
      <Box at={at} size={size} top={roof} left="#f7fafa" right="#cddadd" />
      {windows.map(({ index, start, end, bottom, top }) => {
        const onLeft = (share: number, level: number): Point3 => [x + width * share, y + depth, level];
        const onRight = (share: number, level: number): Point3 => [x + width, y + depth * share, level];
        return (
          <g key={index}>
            <Face
              fill="#7fa3b3"
              points={[onLeft(start, bottom), onLeft(end, bottom), onLeft(end, top), onLeft(start, top)]}
            />
            <Face
              fill="#64899a"
              points={[onRight(start, bottom), onRight(end, bottom), onRight(end, top), onRight(start, top)]}
            />
          </g>
        );
      })}
    </>
  );
}

function Rock({ at, size }: { at: Point3; size: number }) {
  return <Box at={at} size={[size, size, size]} top="#a39b91" left="#857c72" right="#6c645b" />;
}

export function Tree({ at }: { at: Point3 }) {
  const [x, y] = toScreen(at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0v-14" stroke="#6e4f33" strokeWidth="5" strokeLinecap="round" />
      <circle cy="-24" r="14" fill="#4f8a5b" />
      <circle cx="-4" cy="-28" r="7" fill="#6ba673" />
    </g>
  );
}

function RainCloud({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        className="scene-flow"
        d="M-52 30l-14 60M-22 34l-14 60M8 34l-14 60M38 34l-14 60M64 30l-14 60"
        stroke="#3f7f9f"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-60 30a26 26 0 0 1 2-52a40 40 0 0 1 74-12a32 32 0 0 1 48 24a21 21 0 0 1 0 40z"
        fill="#8fa3ad"
      />
    </g>
  );
}

function Callout({ at, children }: { at: Point3; children: ReactNode }) {
  const [x, y] = toScreen(at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="21" fill="#0b3d5c" stroke="#fff" strokeWidth="4" />
      <text textAnchor="middle" dy="9" fill="#fff" fontSize="26" fontWeight="700">
        {children}
      </text>
    </g>
  );
}

function Flow({ points }: { points: Point3[] }) {
  return (
    <polyline
      className="scene-flow"
      points={toPoints(points)}
      fill="none"
      stroke="#e8f5f9"
      strokeWidth="3"
      strokeLinecap="round"
    />
  );
}

export function Line({ points, stroke, dashed }: { points: Point3[]; stroke: string; dashed?: boolean }) {
  return (
    <polyline
      points={toPoints(points)}
      fill="none"
      stroke={stroke}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dashed ? "9 9" : undefined}
    />
  );
}

/** The hairline in the fill colour hides the gaps browsers leave between touching shapes. */
function Face({ points, fill }: { points: Point3[]; fill: string }) {
  return (
    <polygon
      points={toPoints(points)}
      fill={fill}
      stroke={fill}
      strokeWidth="0.6"
      strokeLinejoin="round"
    />
  );
}

export function toScreen([x, y, z]: Point3): [number, number] {
  const screenX = ORIGIN.x + (x - y) * UNIT * Math.cos(Math.PI / 6);
  const screenY = ORIGIN.y + ((x + y) / 2 - z) * UNIT;
  return [Math.round(screenX * 10) / 10, Math.round(screenY * 10) / 10];
}

function toPoints(points: Point3[]): string {
  return points.map((point) => toScreen(point).join(",")).join(" ");
}
