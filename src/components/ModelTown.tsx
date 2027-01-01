import { Building, Extrusion, LAND, Line, Tree, WATER, toScreen } from "./LearnScene.tsx";

const ROOF = { slate: "#4b6b88", orange: "#d98a3d", teal: "#2f8f8a" };
const CRANE = "#cf5f3c";

/**
 * An imaginary harbour block, drawn for this app from the same parts as the Learn scenes. It is a
 * small logo beside the title, hidden from screen readers. Never place it on or beside a real map.
 */
export function ModelTown() {
  const [boatX, boatY] = toScreen([6.5, 3.4, 0.45]);
  return (
    <svg className="model-town" viewBox="88 50 378 352" aria-hidden="true">
      <Extrusion
        tones={LAND}
        y={[0, 5]}
        profile={[
          [0, 1],
          [4.6, 1],
        ]}
        floor={[
          [0, -0.6],
          [4.6, -0.6],
        ]}
      />
      <Extrusion
        tones={WATER}
        y={[0, 5]}
        profile={[
          [4.6, 0.45],
          [8, 0.45],
        ]}
        floor={[
          [4.6, -0.6],
          [8, -0.6],
        ]}
      />
      <Line points={[[5.4, 0.8, 0.45], [6.6, 0.8, 0.45]]} stroke="#cfe8f1" />
      <Line points={[[6.2, 1.5, 0.45], [7.4, 1.5, 0.45]]} stroke="#cfe8f1" />
      <Line points={[[5.1, 4.5, 0.45], [6, 4.5, 0.45]]} stroke="#cfe8f1" />

      <Building at={[0.4, 0.4, 1]} size={[1.2, 1.2, 2.4]} roof={ROOF.slate} />
      <Building at={[2.3, 0.4, 1]} size={[1.4, 1.2, 1.3]} roof={ROOF.orange} />
      <Tree at={[4.1, 1, 1]} />
      <Building at={[0.4, 2.2, 1]} size={[1.3, 1.2, 1.2]} roof={ROOF.teal} />
      <Tree at={[2.4, 2.6, 1]} />
      <Line points={[[4.2, 2.6, 1], [4.2, 2.6, 3.7]]} stroke={CRANE} />
      <Line points={[[3.6, 2.6, 3.7], [6.4, 2.6, 3.7]]} stroke={CRANE} />
      <Line points={[[6, 2.6, 3.7], [6, 2.6, 2.5]]} stroke={CRANE} />
      <Tree at={[0.9, 4.3, 1]} />
      <Building at={[2.2, 3.5, 1]} size={[1.5, 1.1, 1.6]} roof={ROOF.slate} />

      <path d={`M${boatX - 22} ${boatY - 6}h44l-9 15h-26z`} fill={ROOF.orange} />
      <path d={`M${boatX - 1} ${boatY - 9}v-38l21 34zM${boatX - 5} ${boatY - 12}v-28l-14 28z`} fill="#fff" />
    </svg>
  );
}
