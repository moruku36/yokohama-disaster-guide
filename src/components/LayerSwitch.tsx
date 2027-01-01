import type { Messages } from "../i18n/messages.ts";

type Props = {
  /** False until a map is drawn, so neither button claims a layer that is not there. */
  isReady: boolean;
  showFlood: boolean;
  onChange: (showFlood: boolean) => void;
  t: Messages;
};

/** Shows or hides one official scenario. Nothing else on the page changes. */
export function LayerSwitch({ isReady, showFlood, onChange, t }: Props) {
  return (
    <div className="layer-switch" role="group" aria-label={t.layerLabel}>
      <button
        type="button"
        disabled={!isReady}
        aria-pressed={isReady && !showFlood}
        onClick={() => onChange(false)}
      >
        <Icon path="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />
        {t.layerOff}
      </button>
      <button
        type="button"
        disabled={!isReady}
        aria-pressed={isReady && showFlood}
        onClick={() => onChange(true)}
      >
        <Icon path="M5 10l7-6 7 6M2 15q2.5-3 5 0t5 0 5 0 5 0M2 20q2.5-3 5 0t5 0 5 0 5 0" />
        {t.layerOn}
      </button>
    </div>
  );
}

export const ICON_PATHS = {
  zoomIn: "M12 5v14M5 12h14",
  zoomOut: "M5 12h14",
  whole: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  home: "M4 11l8-7 8 7M6 10v10h12V10",
};

/** Line drawings on a 24-unit square. The button always has a text name as well. */
export function Icon({ path }: { path: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
