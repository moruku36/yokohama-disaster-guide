"use client";

import type { FeatureCollection } from "geojson";
import type { Map as MapLibreMap, StyleSpecification } from "maplibre-gl";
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
import { DEPTH_COLORS } from "./depth-colors.ts";

type MapLibre = typeof import("maplibre-gl");
type LoadedMap = { lib: MapLibre; map: MapLibreMap; wardLabels: RenderData["wardLabels"] };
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
};

export function HazardMap({ release, locale, selected, onSelect }: Props) {
  const t = MESSAGES[locale];
  const containerRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<MapStatus>("loading");
  const [loaded, setLoaded] = useState<LoadedMap | null>(null);
  const [tapTooCoarse, setTapTooCoarse] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Marker and label effects come before the map effect so they clean up before map.remove().
  useEffect(() => {
    if (!loaded || !selected || !boundsContain(release.workBounds, selected)) return;
    const { lib, map } = loaded;
    const position: [number, number] = [selected.lon, selected.lat];
    const marker = new lib.Marker({ color: "#0b3d5c" }).setLngLat(position).addTo(map);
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
          // Sources are credited directly below the map, where the text is always visible.
          attributionControl: false,
        });
        map = created;
        created.touchZoomRotate.disableRotation();
        created.keyboard.disableRotation();
        created.addControl(new lib.ScaleControl({ unit: "metric" }), "bottom-left");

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
    <div>
      <div className="map-frame" data-map-status={status}>
        <div ref={containerRef} className="map-canvas" data-testid="map" />
        {status !== "ready" && (
          <p className="map-message" role="status">
            {t[STATUS_MESSAGE[status]]}
          </p>
        )}
      </div>
      {loaded && (
        <div className="map-controls">
          <button type="button" onClick={() => loaded.map.zoomIn()}>
            {t.zoomIn}
          </button>
          <button type="button" onClick={() => loaded.map.zoomOut()}>
            {t.zoomOut}
          </button>
          <button
            type="button"
            onClick={() => loaded.map.fitBounds(toLngLatBounds(release.workBounds))}
          >
            {t.resetView}
          </button>
          <button type="button" className="is-primary" onClick={checkCenter}>
            {t.checkCenter}
          </button>
        </div>
      )}
      <p className={tapTooCoarse ? "map-hint is-active" : "map-hint"} role="status">
        {tapTooCoarse ? t.tapTooCoarse : t.mapHint}
      </p>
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

function toBoxes(boxes: readonly Bounds[]): FeatureCollection {
  return {
    type: "FeatureCollection",
    features: boxes.map(([west, south, east, north]) => ({
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [west, south],
            [east, south],
            [east, north],
            [west, north],
            [west, south],
          ],
        ],
      },
    })),
  };
}

/** Local data only: no tiles, sprites, or glyphs, so the map makes no external request. */
function buildStyle(
  { admin, flood }: { admin: FeatureCollection; flood: FeatureCollection },
  quarantineBounds: readonly Bounds[],
) {
  const style: StyleSpecification = {
    version: 8,
    sources: {
      // tolerance 0 turns off MapLibre's own line simplification.
      admin: { type: "geojson", data: admin, tolerance: 0 },
      flood: { type: "geojson", data: flood, tolerance: 0 },
      quarantine: { type: "geojson", data: toBoxes(quarantineBounds), tolerance: 0 },
    },
    layers: [
      { id: "outside", type: "background", paint: { "background-color": "#b9cdd6" } },
      { id: "ward", type: "fill", source: "admin", paint: { "fill-color": "#eef1f0" } },
      {
        id: "flood",
        type: "fill",
        source: "flood",
        paint: {
          "fill-color": [
            "match",
            ["get", "rank"],
            1,
            DEPTH_COLORS[1],
            2,
            DEPTH_COLORS[2],
            3,
            DEPTH_COLORS[3],
            4,
            DEPTH_COLORS[4],
            5,
            DEPTH_COLORS[5],
            DEPTH_COLORS[6],
          ],
          "fill-outline-color": "#a8796a",
        },
      },
      {
        id: "ward-line",
        type: "line",
        source: "admin",
        paint: { "line-color": "#4d6570", "line-width": 1.4 },
      },
      // Neutral grey: these boxes mean "cannot be verified", never a depth.
      {
        id: "quarantine",
        type: "fill",
        source: "quarantine",
        paint: { "fill-color": "#6b6b6b", "fill-opacity": 0.3 },
      },
      {
        id: "quarantine-line",
        type: "line",
        source: "quarantine",
        paint: { "line-color": "#3d3d3d", "line-width": 1.2, "line-dasharray": [3, 2] },
      },
    ],
  };
  return style;
}
