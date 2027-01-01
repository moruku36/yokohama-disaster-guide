import type { MapHazard } from "../domain/map-hazard.ts";
import { format } from "../i18n/messages.ts";
import type { Messages } from "../i18n/messages.ts";

/** Every piece of copy on the map that names a hazard, so that none is left from the last choice. */
export function hazardText(hazard: MapHazard, t: Messages) {
  const name = t[`mapHazard_${hazard}`];
  if (hazard === "flood") {
    return {
      name,
      safetyNote: t.safetyNote,
      heading: t.mapHeading,
      title: t.miniatureTitle,
      label: t.miniatureLabel,
      layerOn: t.layerOn,
      shown: t.miniatureShown,
      hidden: t.floodHidden,
    };
  }
  const title = format(t.extraTitle, { hazard: name });
  return {
    name,
    safetyNote: t[`safetyNote_${hazard}`],
    heading: title,
    title,
    label: format(t.extraLabel, { hazard: name }),
    layerOn: t[`layerOn_${hazard}`],
    shown: t[`shown_${hazard}`],
    hidden: t[`hidden_${hazard}`],
  };
}
