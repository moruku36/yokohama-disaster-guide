"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { loadRenderData } from "../client/render-data.ts";
import { useExtraLayer } from "../client/use-extra-layer.ts";
import type { ExtraHazard, MapHazard } from "../domain/map-hazard.ts";
import type { ClientRelease } from "../domain/release.ts";
import type { Messages } from "../i18n/messages.ts";
import { HAZARD_PORTAL_URL } from "../links.ts";
import { projectFlood, projectQuarantine } from "../miniature/overlay.ts";
import type { ClassLayer, FloodArea } from "../miniature/overlay.ts";
import { TILES } from "../miniature/scene.ts";
import type { ImagePoint, ImageRect } from "../miniature/scene.ts";
import {
  gripOf,
  homeView,
  moveView,
  viewRect,
  wheelZoomFactor,
  wholeView,
  zoomView,
} from "../miniature/view.ts";
import type { Size, View } from "../miniature/view.ts";
import {
  DEPTH_COLORS,
  DEPTH_OUTLINES,
  LANDSLIDE_OUTLINE,
  UNKNOWN_COLOR,
  extraColor,
} from "./depth-colors.ts";
import { hazardText } from "./hazard-text.ts";
import { ICON_PATHS, Icon, LayerSwitch } from "./LayerSwitch.tsx";

const KEY_STEP_PX = 80;
const ZOOM_STEP = 2;
const HATCH_ID = "miniature-hatch";

type Props = {
  release: ClientRelease;
  hazard: MapHazard;
  showLayer: boolean;
  onShowLayerChange: (showLayer: boolean) => void;
  t: Messages;
};

/**
 * The existing Small Yokohama illustration with the official areas of one hazard drawn over it. For
 * looking only: a tap never checks a point, because the picture is not accurate enough for that.
 */
export function MiniatureMap({ release, hazard, showLayer, onShowLayerChange, t }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pointersRef = useRef(new Map<number, ImagePoint>());
  const [size, setSize] = useState<Size | null>(null);
  /** Null until the reader moves the map, so the first view also fits after the frame resizes. */
  const [movedView, setMovedView] = useState<View | null>(null);
  const [floodAreas, setFloodAreas] = useState<FloodArea[] | null>(null);
  const [floodFailed, setFloodFailed] = useState(false);
  const [loadedTiles, setLoadedTiles] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const extra = useExtraLayer(hazard);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => {
      // A gesture does not continue in a frame that has been resized or hidden.
      pointersRef.current.clear();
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
        if (!abort.signal.aborted) setFloodAreas(projectFlood(flood));
      })
      .catch(() => {
        if (!abort.signal.aborted) setFloodFailed(true);
      });
    return () => abort.abort();
  }, [release.dataRelease]);

  const floodQuarantine = useMemo(
    () => projectQuarantine(release.topology.quarantineBounds),
    [release.topology.quarantineBounds],
  );

  // Everything below follows the chosen hazard alone: its data, its failure, and its grey boxes.
  const isFlood = hazard === "flood";
  const extraLayer = extra?.layer ?? null;
  const hasData = isFlood ? floodAreas !== null : extraLayer !== null;
  const dataFailed = isFlood ? floodFailed : extra !== null && extraLayer === null;
  const quarantine = isFlood ? floodQuarantine : extraLayer?.quarantine;
  const failure = imageFailed ? "image-failed" : dataFailed ? "data-failed" : null;

  // The picture stays covered until the hazard layer is there too, so it never looks hazard-free.
  const isComplete = hasData && loadedTiles >= TILES.length;
  const status = failure ?? (isComplete ? "ready" : "loading");
  const isReady = status === "ready";
  const text = hazardText(hazard, t);

  // React's own wheel listeners are passive, so they could not keep the page from scrolling as well.
  const isDrawn = size !== null && !failure;
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !size) return;
    const onWheel = (event: WheelEvent) => {
      // Chrome keeps sending a run of wheel events here after the cursor has left the map. Those
      // cannot be cancelled: the page is scrolling, and may already have moved the map below it.
      const { left, top, right, bottom } = svg.getBoundingClientRect();
      const { clientX: x, clientY: y } = event;
      if (x < left || x >= right || y < top || y >= bottom || !event.cancelable) return;
      // Also at the closest and the widest view, where the page would otherwise start to move.
      event.preventDefault();
      const factor = wheelZoomFactor(event.deltaY, event.deltaMode, event.ctrlKey);
      if (factor === 1) return;
      const at = positionInFrame(event, svg);
      setMovedView((current) => zoomView(current ?? homeView(size), size, factor, at));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [size, isDrawn]);

  function change(update: (view: View, size: Size) => View) {
    if (size) setMovedView((current) => update(current ?? homeView(size), size));
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    // The first pointer of a new gesture: any other is left over from one whose end was never seen.
    if (event.isPrimary) pointersRef.current.clear();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, positionInFrame(event, event.currentTarget));
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const pointers = pointersRef.current;
    if (!pointers.has(event.pointerId)) return;
    // Released, or the map hidden, without an event that said so. Going on would make a jump.
    const isPressed = (event.buttons & 1) === 1;
    if (!isPressed || !frameRef.current?.clientWidth) {
      pointers.clear();
      return;
    }
    const from = gripOf([...pointers.values()]);
    pointers.set(event.pointerId, positionInFrame(event, event.currentTarget));
    const to = gripOf([...pointers.values()]);
    change((view, frame) => moveView(view, frame, from, to));
  }

  /** Up, cancelled, or capture lost. The fingers that remain carry on from where they are. */
  function onPointerEnd(event: PointerEvent<SVGSVGElement>) {
    pointersRef.current.delete(event.pointerId);
  }

  function onDoubleClick(event: MouseEvent<SVGSVGElement>) {
    const at = positionInFrame(event, event.currentTarget);
    change((view, frame) => zoomView(view, frame, ZOOM_STEP, at));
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
      <LayerSwitch
        hazard={hazard}
        isReady={isReady}
        showLayer={showLayer}
        onChange={onShowLayerChange}
        t={t}
      />
      <div
        ref={frameRef}
        className="map-frame"
        data-miniature-status={status}
        data-miniature-hazard={hazard}
      >
        {size && view && !failure && (
          <svg
            ref={svgRef}
            className="miniature"
            viewBox={toViewBox(viewRect(view, size))}
            role="img"
            aria-label={text.label}
            tabIndex={0}
            data-testid="miniature"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onLostPointerCapture={onPointerEnd}
            onDoubleClick={onDoubleClick}
            onKeyDown={onKeyDown}
          >
            <Hatch scale={view.scale} />
            <Picture onTileLoad={setLoadedTiles} onTileError={setImageFailed} />
            {/* One coordinate system for the picture and every layer: no layer has a transform. */}
            {quarantine?.areas && (
              <path d={quarantine.areas} fill={UNKNOWN_COLOR} fillOpacity={0.3} />
            )}
            {hazard === "flood"
              ? floodAreas && <FloodLayer areas={floodAreas} isVisible={showLayer} />
              : extraLayer && (
                  <ExtraHazardLayer
                    hazard={hazard}
                    classes={extraLayer.classes}
                    isVisible={showLayer}
                  />
                )}
            {/* Above the hazard colours, as on the flat map: "cannot be verified", never a depth. */}
            {quarantine?.areas && (
              <>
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
              </>
            )}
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
              {/* The flood copy points to the flat map and the picker, which other hazards lack. */}
              {!isFlood
                ? t.extraFailed
                : failure === "image-failed"
                  ? t.miniatureImageFailed
                  : t.mapDataFailed}{" "}
              <a href={HAZARD_PORTAL_URL}>{t.hazardPortal}</a>
            </p>
          </div>
        )}
        {isReady && (
          <>
            <p className={showLayer ? "miniature-tag" : "miniature-tag is-hidden-layer"} role="status">
              {showLayer ? text.shown : text.hidden}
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
      {!failure && <p className="map-hint">{t.mapGestures}</p>}
    </div>
  );
}

type PictureProps = {
  onTileLoad: (update: (count: number) => number) => void;
  onTileError: (failed: true) => void;
};

/** Each tile sits in its own clipped box, so the pixels it shares with a neighbour appear once. */
const Picture = memo(function Picture({ onTileLoad, onTileError }: PictureProps) {
  // Unreadable hazard data removes the picture. When it returns, its tiles must arrive again.
  useEffect(() => () => onTileLoad(() => 0), [onTileLoad]);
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
        onError={() => onTileError(true)}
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

type ExtraHazardLayerProps = { hazard: ExtraHazard; classes: ClassLayer[]; isVisible: boolean };

/**
 * One path per class. The group is translucent, not each path, so a special warning zone inside a
 * warning zone keeps its own colour instead of a mixture.
 */
const ExtraHazardLayer = memo(function ExtraHazardLayer({
  hazard,
  classes,
  isVisible,
}: ExtraHazardLayerProps) {
  const outline = hazard === "landslide" ? LANDSLIDE_OUTLINE : undefined;
  return (
    <g
      data-testid="miniature-extra"
      data-hazard={hazard}
      opacity={0.72}
      style={{ display: isVisible ? undefined : "none" }}
    >
      {classes.map(({ code, areaCount, path }) => (
        <path
          key={code}
          d={path}
          data-code={code}
          data-areas={areaCount}
          fillRule="nonzero"
          fill={extraColor(hazard, code)}
          stroke={outline}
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

function positionInFrame(
  { clientX, clientY }: { clientX: number; clientY: number },
  svg: SVGSVGElement,
): ImagePoint {
  const { left, top } = svg.getBoundingClientRect();
  return { x: clientX - left, y: clientY - top };
}

function toViewBox({ x, y, width, height }: ImageRect): string {
  return `${x} ${y} ${width} ${height}`;
}
