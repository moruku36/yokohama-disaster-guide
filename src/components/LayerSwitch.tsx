import type { MapHazard } from "../domain/map-hazard.ts";
import type { Messages } from "../i18n/messages.ts";
import { hazardText } from "./hazard-text.ts";

type Props = {
  hazard: MapHazard;
  /** False until a map is drawn, so neither button claims a layer that is not there. */
  isReady: boolean;
  showLayer: boolean;
  onChange: (showLayer: boolean) => void;
  t: Messages;
};

/** Shows or hides the chosen official layer. Nothing else on the page changes. */
export function LayerSwitch({ hazard, isReady, showLayer, onChange, t }: Props) {
  return (
    <div className="layer-switch" role="group" aria-label={t.layerLabel}>
      <button
        type="button"
        disabled={!isReady}
        aria-pressed={isReady && !showLayer}
        onClick={() => onChange(false)}
      >
        <Icon path={ICON_PATHS.map} />
        {t.layerOff}
      </button>
      <button
        type="button"
        disabled={!isReady}
        aria-pressed={isReady && showLayer}
        onClick={() => onChange(true)}
      >
        <Icon path={ICON_PATHS[hazard]} />
        {hazardText(hazard, t).layerOn}
      </button>
    </div>
  );
}

export const ICON_PATHS = {
  zoomIn: "M12 5v14M5 12h14",
  zoomOut: "M5 12h14",
  whole: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  home: "M4 11l8-7 8 7M6 10v10h12V10",
  map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14",
  learn: "M9 18h6M10 21h4M9.5 15.500a6.500 6.500 0 1 1 5 0V18h-5z",
  read: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  language: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18",
  pin: "M12 21c5-5.500 7-8.500 7-11a7 7 0 0 0-14 0c0 2.500 2 5.500 7 11zM12 10v.1",
  picture: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 8.500v.1",
  flood: "M5 10l7-6 7 6M2 15q2.500-3 5 0t5 0 5 0 5 0M2 20q2.500-3 5 0t5 0 5 0 5 0",
  "storm-surge":
    "M3 7h10a2.500 2.500 0 1 0-2.500-2.500M3 11h14a2.500 2.500 0 1 1-2.500 2.500M2 20q2.500-3 5 0t5 0 5 0 5 0",
  tsunami: "M2 18c5 0 4-12 11-12c5 0 7 4 5 7c-1-2-4-3-5 0c-1 3 2 5 9 5M2 22h20",
  landslide: "M2 20h20M3 20V5h4l11 15M13 6h.1M16 10h.1M19 14h.1",
};

/** Line drawings on a 24-unit square. The button always has a text name as well. */
export function Icon({ path }: { path: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
