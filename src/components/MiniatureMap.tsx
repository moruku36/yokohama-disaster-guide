"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { loadRenderData } from "../client/render-data.ts";
import type { ClientRelease } from "../domain/release.ts";
import type { Messages } from "../i18n/messages.ts";
import { HAZARD_PORTAL_URL } from "../links.ts";
import { MINIATURE_CREDITS } from "../miniature/credits.ts";
import { projectFlood, projectQuarantine } from "../miniature/overlay.ts";
import type { FloodArea } from "../miniature/overlay.ts";
import { TILES } from "../miniature/scene.ts";
import type { ImagePoint, ImageRect } from "../miniature/scene.ts";
import { gripOf, homeView, moveView, viewRect, wholeView, zoomView } from "../miniature/view.ts";
import type { Size, View } from "../miniature/view.ts";
import { DEPTH_COLORS, DEPTH_OUTLINES, UNKNOWN_COLOR } from "./depth-colors.ts";
import { ICON_PATHS, Icon, LayerSwitch } from "./LayerSwitch.tsx";

const KEY_STEP_PX = 80;
const ZOOM_STEP = 2;
const HATCH_ID = "miniature-hatch";

type Props = {
  release: ClientRelease;
  showFlood: boolean;
  onShowFloodChange: (showFlood: boolean) => void;
  t: Messages;
};

/**
 * The existing Small Yokohama illustration with the official flood areas drawn over it. For looking
 * only: a tap never checks a point, because the picture is not accurate enough for that.
 */
export function MiniatureMap({ release, showFlood, onShowFloodChange, t }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef(new Map<number, ImagePoint>());
  const [size, setSize] = useState<Size | null>(null);
  /** Null until the reader moves the map, so the first view also fits after the frame resizes. */
  const [movedView, setMovedView] = useState<View | null>(null);
  const [areas, setAreas] = useState<FloodArea[] | null>(null);
  const [loadedTiles, setLoadedTiles] = useState(0);
  const [failure, setFailure] = useState<"image-failed" | "data-failed" | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = frame;
      // The frame has no size while another view is open.
      if (width > 0 && height > 0) setSize({ width, height });
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const abort = new AbortController();
    loadRenderData(release.dataRelease, abort.signal)
      .then(({ flood }) => {
        if (!abort.signal.aborted) setAreas(projectFlood(flood));
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailure("data-failed");
      });
    return () => abort.abort();
  }, [release.dataRelease]);

  const quarantine = useMemo(
    () => projectQuarantine(release.topology.quarantineBounds),
    [release.topology.quarantineBounds],
  );

  // The picture stays covered until the flood layer is there too, so it never looks hazard-free.
  const isComplete = areas !== null && loadedTiles >= TILES.length;
  const status = failure ?? (isComplete ? "ready" : "loading");
  const isReady = status === "ready";

  function change(update: (view: View, size: Size) => View) {
    if (size) setMovedView((current) => update(current ?? homeView(size), size));
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, positionInFrame(event));
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const pointers = pointersRef.current;
    if (!pointers.has(event.pointerId)) return;
    const from = gripOf([...pointers.values()]);
    pointers.set(event.pointerId, positionInFrame(event));
    const to = gripOf([...pointers.values()]);
    change((view, frame) => moveView(view, frame, from, to));
  }

  function onPointerEnd(event: PointerEvent<SVGSVGElement>) {
    pointersRef.current.delete(event.pointerId);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const pan = (x: number, y: number) =>
      change((view, frame) =>
        moveView(view, frame, { x, y, spread: 1 }, { x: 0, y: 0, spread: 1 }),
      );
    const actions: Record<string, () => void> = {
      ArrowLeft: () => pan(-KEY_STEP_PX, 0),
      ArrowRight: () => pan(KEY_STEP_PX, 0),
      ArrowUp: () => pan(0, -KEY_STEP_PX),
      ArrowDown: () => pan(0, KEY_STEP_PX),
      "+": () => zoom(ZOOM_STEP),
      "=": () => zoom(ZOOM_STEP),
      "-": () => zoom(1 / ZOOM_STEP),
      "0": () => setMovedView(null),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  const zoom = (factor: number) => change((view, frame) => zoomView(view, frame, factor));
  const controls = [
    { label: t.zoomIn, icon: ICON_PATHS.zoomIn, onClick: () => zoom(ZOOM_STEP) },
    { label: t.zoomOut, icon: ICON_PATHS.zoomOut, onClick: () => zoom(1 / ZOOM_STEP) },
    {
      label: t.resetView,
      icon: ICON_PATHS.whole,
      onClick: () => change((_, frame) => wholeView(frame)),
    },
    { label: t.homeView, icon: ICON_PATHS.home, onClick: () => setMovedView(null) },
  ];

  const view = size && (movedView ?? homeView(size));
  return (
    <div className="hazard-map">
      <LayerSwitch isReady={isReady} showFlood={showFlood} onChange={onShowFloodChange} t={t} />
      <div ref={frameRef} className="map-frame" data-miniature-status={status}>
        {size && view && !failure && (
          <svg
            className="miniature"
            viewBox={toViewBox(viewRect(view, size))}
            role="img"
            aria-label={t.miniatureLabel}
            tabIndex={0}
            data-testid="miniature"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onKeyDown={onKeyDown}
          >
            <Hatch scale={view.scale} />
            <Picture onTileLoad={setLoadedTiles} onTileError={setFailure} />
            {/* One coordinate system for the picture and every layer: no layer has a transform. */}
            <path d={quarantine.areas} fill={UNKNOWN_COLOR} fillOpacity={0.3} />
            {areas && <FloodLayer areas={areas} isVisible={showFlood} />}
            {/* Above the flood colours, as on the flat map: "cannot be verified", never a depth. */}
            <path
              d={quarantine.areas}
              fill={`url(#${HATCH_ID})`}
              data-testid="miniature-quarantine"
            />
            <path
              d={quarantine.outline}
              fill="none"
              stroke="#3f4447"
              strokeWidth={1.4}
              strokeDasharray="5 3"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        {status === "loading" && (
          <p className="map-message" role="status">
            {t.mapLoading}
          </p>
        )}
        {failure && (
          <div className="map-message" role="alert">
            <p>
              {failure === "image-failed" ? t.miniatureImageFailed : t.mapDataFailed}{" "}
              <a href={HAZARD_PORTAL_URL}>{t.hazardPortal}</a>
            </p>
          </div>
        )}
        {isReady && (
          <>
            <p className={showFlood ? "miniature-tag" : "miniature-tag is-hidden-layer"} role="status">
              {showFlood ? t.miniatureShown : t.floodHidden}
            </p>
            <div className="map-controls">
              {controls.map(({ label, icon, onClick }) => (
                <button key={label} type="button" aria-label={label} title={label} onClick={onClick}>
                  <Icon path={icon} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <ul className="map-credit" lang="ja" data-testid="miniature-credit">
        {MINIATURE_CREDITS.map(({ id, attribution, url }) => (
          <li key={id}>
            <a href={url}>{attribution}</a>
          </li>
        ))}
      </ul>
      <p className="miniature-note">{t.miniatureNote}</p>
    </div>
  );
}

type PictureProps = {
  onTileLoad: (update: (count: number) => number) => void;
  onTileError: (failure: "image-failed") => void;
};

/** Each tile sits in its own clipped box, so the pixels it shares with a neighbour appear once. */
const Picture = memo(function Picture({ onTileLoad, onTileError }: PictureProps) {
  return TILES.map(({ href, image, clip }) => (
    <svg
      key={href}
      x={clip.x}
      y={clip.y}
      width={clip.width}
      height={clip.height}
      viewBox={toViewBox(clip)}
    >
      <image
        {...image}
        href={href}
        preserveAspectRatio="none"
        onLoad={() => onTileLoad((count) => count + 1)}
        onError={() => onTileError("image-failed")}
      />
    </svg>
  ));
});

type FloodLayerProps = { areas: FloodArea[]; isVisible: boolean };

/** Translucent, so the streets stay readable. An immediate switch: a fade could look like rising water. */
const FloodLayer = memo(function FloodLayer({ areas, isVisible }: FloodLayerProps) {
  return (
    <g data-testid="miniature-flood" style={{ display: isVisible ? undefined : "none" }}>
      {areas.map(({ id, rank, path }) => (
        <path
          key={id}
          d={path}
          data-rank={rank}
          fillRule="evenodd"
          fill={DEPTH_COLORS[rank]}
          fillOpacity={0.72}
          stroke={DEPTH_OUTLINES[rank]}
          strokeWidth={0.8}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
});

/** Sized by the zoom, so the lines look the same on screen at every scale. */
function Hatch({ scale }: { scale: number }) {
  const gap = 9 * scale;
  return (
    <defs>
      <pattern
        id={HATCH_ID}
        patternUnits="userSpaceOnUse"
        width={gap}
        height={gap}
        patternTransform="rotate(45)"
      >
        <rect width={1.2 * scale} height={gap} fill="#3f4447" fillOpacity={0.6} />
      </pattern>
    </defs>
  );
}

function positionInFrame(event: PointerEvent<SVGSVGElement>): ImagePoint {
  const { left, top } = event.currentTarget.getBoundingClientRect();
  return { x: event.clientX - left, y: event.clientY - top };
}

function toViewBox({ x, y, width, height }: ImageRect): string {
  return `${x} ${y} ${width} ${height}`;
}
