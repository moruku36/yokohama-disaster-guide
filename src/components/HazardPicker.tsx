import { MAP_HAZARDS } from "../domain/map-hazard.ts";
import type { MapHazard } from "../domain/map-hazard.ts";
import type { Messages } from "../i18n/messages.ts";
import { ICON_PATHS, Icon } from "./LayerSwitch.tsx";

type Props = { hazard: MapHazard; onChange: (hazard: MapHazard) => void; t: Messages };

/** One hazard at a time. The Learn view has its own choice, and neither changes the other. */
export function HazardPicker({ hazard, onChange, t }: Props) {
  return (
    <div
      className="map-hazards"
      role="group"
      aria-label={t.mapHazardLabel}
      data-testid="map-hazards"
    >
      {MAP_HAZARDS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === hazard}
          data-hazard-option={option}
          onClick={() => onChange(option)}
        >
          <Icon path={ICON_PATHS[option]} />
          {t[`mapHazard_${option}`]}
        </button>
      ))}
    </div>
  );
}
