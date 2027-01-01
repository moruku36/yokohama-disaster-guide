import { useState } from "react";
import type { FormEvent } from "react";
import { depthLabelKey, isDepthRank } from "../domain/depth.ts";
import type { DemoPoint } from "../domain/release.ts";
import { hazardQuerySchema } from "../domain/schema.ts";
import type { HazardQuery } from "../domain/schema.ts";
import type { Messages } from "../i18n/messages.ts";

type Props = {
  demoPoints: DemoPoint[];
  t: Messages;
  onSelect: (query: HazardQuery) => void;
};

/** Keyboard- and screen-reader-friendly alternative to the map, using the same lookup. */
export function PointPicker({ demoPoints, t, onSelect }: Props) {
  const [isInvalid, setIsInvalid] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = hazardQuerySchema.safeParse({
      lon: parseNumber(form.get("lon")),
      lat: parseNumber(form.get("lat")),
      uncertaintyM: parseNumber(form.get("uncertaintyM")),
    });
    setIsInvalid(!query.success);
    if (query.success) onSelect(query.data);
  }

  return (
    <details className="fold" data-testid="point-picker">
      <summary>
        <h2>{t.pickTitle}</h2>
      </summary>
      {demoPoints.length > 0 && (
        <>
          <h3>{t.demoTitle}</h3>
          <p className="fine-print">{t.demoHint}</p>
          <ul className="demo-points">
            {demoPoints.map(({ id, kind, lon, lat, expectedRank }) => (
              <li key={id}>
                <button
                  type="button"
                  data-testid={id}
                  onClick={() => onSelect({ lon, lat, uncertaintyM: 0 })}
                >
                  <span>
                    {t[`demo_${kind}`]}
                    {isDepthRank(expectedRank) && ` (${t[depthLabelKey(expectedRank)]})`}
                  </span>
                  <small>
                    {lon}, {lat}
                  </small>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>{t.coordinateTitle}</h3>
      <form onSubmit={submit} className="coordinate-form" noValidate>
        <label>
          {t.lonLabel}
          <input name="lon" inputMode="decimal" autoComplete="off" placeholder="139.6" />
        </label>
        <label>
          {t.latLabel}
          <input name="lat" inputMode="decimal" autoComplete="off" placeholder="35.4" />
        </label>
        <label>
          {t.uncertaintyLabel}
          <input name="uncertaintyM" inputMode="decimal" autoComplete="off" defaultValue="10" />
        </label>
        <button type="submit" className="is-primary">
          {t.submitPoint}
        </button>
        {isInvalid && (
          <p role="alert" className="form-error">
            {t.formError}
          </p>
        )}
      </form>
    </details>
  );
}

/** Number("") is 0, which would silently become a valid coordinate. */
function parseNumber(value: FormDataEntryValue | null): number {
  return typeof value === "string" && value.trim() !== "" ? Number(value) : Number.NaN;
}
