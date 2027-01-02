"use client";

import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { loadRenderData } from "../client/render-data.ts";
import type { RenderData } from "../client/render-data.ts";
import { boundsContain } from "../domain/geometry.ts";
import type { Bounds, LonLat } from "../domain/geometry.ts";
import type { ClientRelease } from "../domain/release.ts";
import { MAX_UNCERTAINTY_M } from "../domain/schema.ts";
import type { HazardQuery } from "../domain/schema.ts";
import { tapUncertaintyM, zoomForUncertainty } from "../domain/tap.ts";
import type { PointerKind } from "../domain/tap.ts";
import { MESSAGES, wardLabel } from "../i18n/messages.ts";
import type { Locale, MessageKey } from "../i18n/messages.ts";
import { ICON_PATHS, Icon, LayerSwitch } from "./LayerSwitch.tsx";
import { PATTERN_RATIO } from "./map-patterns.ts";
import { FLOOD_LAYER, MAP_PATTERNS, buildStyle } from "./map-style.ts";

type MapLibre = typeof import("maplibre-gl");
type LoadedMap = { lib: MapLibre; map: MapLibreMap; wardLabels: RenderData["wardLabels"] };
/** Read back from MapLibre after it has finished drawing, not copied from the switch. */
type DrawnFlood = { layer: "visible" | "hidden"; areas: number };
type MapStatus = "loading" | "ready" | "no-webgl" | "failed" | "data-failed";

const STATUS_MESSAGE: Record<Exclude<MapStatus, "ready">, MessageKey> = {
  loading: "mapLoading",
  "no-webgl": "mapNoWebgl",
  failed: "mapFailed",
  "data-failed": "mapDataFailed",
};

const WORKER_URL = process.env.NEXT_PUBLIC_MAPLIBRE_WORKER_URL;
const LOAD_TIMEOUT_MS = 20_000;
const MAX_ZOOM = 17;
/** After an imprecise tap, zoom in until a second tap is this precise. */
const RETAP_UNCERTAINTY_M = 40;

type Props = {
  release: ClientRelease;
  locale: Locale;
  selected: LonLat | null;
  onSelect: (query: HazardQuery) => void;
  showFlood: boolean;
  onShowFloodChange: (showFlood: boolean) => void;
};

/** The flat map: official outlines at their exact coordinates, and the only map that checks a point. */
export function HazardMap({
  release,
  locale,
  selected,
  onSelect,
  showFlood,
  onShowFloodChange,
}: Props) {
  const t = MESSAGES[locale];
  const containerRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<MapStatus>("loading");
  const [loaded, setLoaded] = useState<LoadedMap | null>(null);
  const [tapTooCoarse, setTapTooCoarse] = useState(false);
  const [drawnFlood, setDrawnFlood] = useState<DrawnFlood | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Effects that use the map come before the map effect so they clean up before map.remove().
  useEffect(() => {
    if (!loaded) return;
    const { map } = loaded;
    const report = () => {
      const isHidden = map.getLayoutProperty(FLOOD_LAYER, "visibility") === "none";
      const layer = isHidden ? "hidden" : "visible";
      const areas = map.queryRenderedFeatures({ layers: [FLOOD_LAYER] }).length;
      setDrawnFlood((current) =>
        current?.layer === layer && current.areas === areas ? current : { layer, areas },
      );
    };
    map.on("idle", report);
    // The first idle event may already have passed.
    map.triggerRepaint();
    return () => {
      map.off("idle", report);
      setDrawnFlood(null);
    };
  }, [loaded]);

  // An immediate switch: a fade could look like water rising over time.
  useEffect(() => {
    loaded?.map.setLayoutProperty(FLOOD_LAYER, "visibility", showFlood ? "visible" : "none");
  }, [loaded, showFlood]);

  useEffect(() => {
    if (!loaded || !selected || !boundsContain(release.workBounds, selected)) return;
    const { lib, map } = loaded;
    const position: [number, number] = [selected.lon, selected.lat];
    const marker = new lib.Marker({ color: "#c2410c" }).setLngLat(position).addTo(map);
    if (!map.getBounds().contains(position)) map.easeTo({ center: position });
    return () => {
      marker.remove();
    };
  }, [loaded, selected, release]);

  useEffect(() => {
    if (!loaded) return;
    const { lib, map, wardLabels } = loaded;
    map.getCanvas().setAttribute("aria-label", MESSAGES[locale].mapLabel);
    const markers = wardLabels.map(({ wardCode, wardName, lon, lat }) => {
      const element = document.createElement("span");
      element.className = "ward-label";
      element.textContent = wardLabel(locale, wardCode, wardName);
      return new lib.Marker({ element }).setLngLat([lon, lat]).addTo(map);
    });
    return () => markers.forEach((marker) => marker.remove());
  }, [loaded, locale]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const abort = new AbortController();
    let map: MapLibreMap | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const fail = (reason: "no-webgl" | "failed" | "data-failed") => {
      if (abort.signal.aborted) return;
      clearTimeout(timer);
      map?.remove();
      map = null;
      setLoaded(null);
      setStatus(reason);
    };

    const start = async () => {
      setStatus("loading");
      if (!supportsWebgl2()) return fail("no-webgl");

      let data: RenderData;
      try {
        data = await loadRenderData(release.dataRelease, abort.signal);
      } catch {
        return fail("data-failed");
      }

      try {
        const lib = await import("maplibre-gl");
        if (abort.signal.aborted) return;
        if (WORKER_URL) lib.setWorkerUrl(WORKER_URL);

        const created = new lib.Map({
          container,
          style: buildStyle(data, release.topology.quarantineBounds),
          bounds: toLngLatBounds(release.workBounds),
          maxBounds: toLngLatBounds(release.workBounds),
          maxZoom: MAX_ZOOM,
          maxPitch: 0,
          dragRotate: false,
          // MapCredit names the sources directly below the map, where they are always visible.
          attributionControl: false,
        });
        map = created;
        created.touchZoomRotate.disableRotation();
        created.keyboard.disableRotation();
        created.addControl(new lib.ScaleControl({ unit: "metric" }), "bottom-left");

        created.on("style.load", () => {
          for (const [id, draw] of Object.entries(MAP_PATTERNS)) {
            created.addImage(id, draw(), { pixelRatio: PATTERN_RATIO });
          }
        });

        let isReady = false;
        created.on("load", () => {
          if (abort.signal.aborted) return;
          isReady = true;
          clearTimeout(timer);
          setLoaded({ lib, map: created, wardLabels: data.wardLabels });
          setStatus("ready");
        });
        created.on("error", () => {
          if (!isReady) fail("failed");
        });
        created.on("click", (event) => {
          const source: MouseEvent = event.originalEvent;
          const isTouch = "pointerType" in source && source.pointerType === "touch";
          pick(created, event.lngLat.lng, event.lngLat.lat, isTouch ? "touch" : "mouse");
        });
        timer = setTimeout(() => fail("failed"), LOAD_TIMEOUT_MS);
      } catch {
        fail("failed");
      }
    };

    void start();
    return () => {
      abort.abort();
      clearTimeout(timer);
      map?.remove();
      setLoaded(null);
    };
  }, [release]);

  function pick(map: MapLibreMap, lon: number, lat: number, pointer: PointerKind) {
    const uncertaintyM = tapUncertaintyM(map.getZoom(), lat, pointer);
    const isTooCoarse = uncertaintyM > MAX_UNCERTAINTY_M;
    setTapTooCoarse(isTooCoarse);
    if (isTooCoarse) {
      map.easeTo({
        center: [lon, lat],
        zoom: Math.min(MAX_ZOOM, zoomForUncertainty(RETAP_UNCERTAINTY_M, lat, pointer)),
      });
      return;
    }
    onSelectRef.current({ lon: round6(lon), lat: round6(lat), uncertaintyM });
  }

  function checkCenter() {
    if (!loaded) return;
    const { lng, lat } = loaded.map.getCenter();
    pick(loaded.map, lng, lat, "mouse");
  }

  return (
    <div className="hazard-map">
      <LayerSwitch
        hazard="flood"
        isReady={loaded !== null}
        showLayer={showFlood}
        onChange={onShowFloodChange}
        t={t}
      />
      <div
        className="map-frame"
        data-map-status={status}
        data-flood-layer={drawnFlood?.layer}
        data-flood-areas={drawnFlood?.areas}
      >
        <div ref={containerRef} className="map-canvas" data-testid="map" />
        {status !== "ready" && (
          <p className="map-message" role="status">
            {t[STATUS_MESSAGE[status]]}
          </p>
        )}
        {loaded && (
          <>
            <p className={showFlood ? "map-tag" : "map-tag is-hidden-layer"} role="status">
              {showFlood ? t.floodShown : t.floodHidden}
            </p>
            <div className="map-controls">
              <button
                type="button"
                aria-label={t.zoomIn}
                title={t.zoomIn}
                onClick={() => loaded.map.zoomIn()}
              >
                <Icon path={ICON_PATHS.zoomIn} />
              </button>
              <button
                type="button"
                aria-label={t.zoomOut}
                title={t.zoomOut}
                onClick={() => loaded.map.zoomOut()}
              >
                <Icon path={ICON_PATHS.zoomOut} />
              </button>
              <button
                type="button"
                aria-label={t.resetView}
                title={t.resetView}
                onClick={() => loaded.map.fitBounds(toLngLatBounds(release.workBounds))}
              >
                <Icon path={ICON_PATHS.whole} />
              </button>
            </div>
          </>
        )}
      </div>
      {loaded && <p className="map-hint">{t.mapGestures}</p>}
      <div className="map-actions">
        {loaded && (
          <button type="button" onClick={checkCenter}>
            <Icon path="M12 2v6M12 16v6M2 12h6M16 12h6M12 11.9v.2" />
            {t.checkCenter}
          </button>
        )}
        <p className={tapTooCoarse ? "map-hint is-active" : "map-hint"} role="status">
          {tapTooCoarse ? t.tapTooCoarse : t.mapHintShort}
        </p>
      </div>
    </div>
  );
}

function supportsWebgl2(): boolean {
  try {
    return document.createElement("canvas").getContext("webgl2") !== null;
  } catch {
    return false;
  }
}

function toLngLatBounds(bounds: Bounds): [[number, number], [number, number]] {
  return [
    [bounds[0], bounds[1]],
    [bounds[2], bounds[3]],
  ];
}

function round6(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}
