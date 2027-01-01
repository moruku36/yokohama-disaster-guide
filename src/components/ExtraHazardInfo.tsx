import { EXTRA_DATASETS } from "../domain/extra-hazards.ts";
import type { LegendEntry } from "../domain/extra-hazards.ts";
import type { ExtraHazard } from "../domain/map-hazard.ts";
import { MESSAGES, depthText, format } from "../i18n/messages.ts";
import type { Locale, Messages } from "../i18n/messages.ts";
import { OFFICIAL_MAP_URLS } from "../links.ts";
import { UNKNOWN_COLOR, extraColor } from "./depth-colors.ts";
import { hazardText } from "./hazard-text.ts";
import { ICON_PATHS, Icon } from "./LayerSwitch.tsx";

/** Takes the place of the button to the flat map: this hazard has no answer for a point here. */
export function OfficialMapLink({ hazard, t }: { hazard: ExtraHazard; t: Messages }) {
  return (
    <div className="official-map">
      <a className="map-kind" href={OFFICIAL_MAP_URLS[hazard]} data-testid="official-map">
        <Icon path={ICON_PATHS.map} />
        {t.openOfficialMap}
      </a>
      <p className="map-hint">{t.displayOnly}</p>
    </div>
  );
}

/** The classes of this hazard only, with the limits written in its manifest. */
export function ExtraLegend({ hazard, locale }: { hazard: ExtraHazard; locale: Locale }) {
  const t = MESSAGES[locale];
  const { legend, output } = EXTRA_DATASETS[hazard];
  return (
    <section className="legend" aria-labelledby="legend-title" data-testid="extra-legend">
      <h3 id="legend-title">{hazard === "landslide" ? t.legendZones : t.legendTitle}</h3>
      <ul className="legend-classes">
        {legend.map((entry) => (
          <li key={entry.code} data-code={entry.code}>
            <span
              className="key-swatch"
              style={{ backgroundColor: extraColor(hazard, entry.code) }}
              aria-hidden="true"
            />
            {classText(entry, locale)}
          </li>
        ))}
        {output.quarantineCount > 0 && (
          <li>
            <span
              className="key-swatch is-unknown"
              style={{ backgroundColor: UNKNOWN_COLOR }}
              aria-hidden="true"
            />
            {t.keyUnknown}
          </li>
        )}
      </ul>
    </section>
  );
}

function classText({ code, depth }: LegendEntry, locale: Locale): string {
  if (depth) return depthText(locale, depth);
  return code === 2 ? MESSAGES[locale].zoneSpecial : MESSAGES[locale].zoneWarning;
}

/** How to read this hazard on the illustration, with its limits in full. */
export function ExtraMapGuide({ hazard, t }: { hazard: ExtraHazard; t: Messages }) {
  const { version, retrievedAt, output } = EXTRA_DATASETS[hazard];
  return (
    <details className="fold map-guide" data-testid="map-guide">
      <summary>
        <h2>{t.guideTitle}</h2>
      </summary>
      <h3>{hazardText(hazard, t).title}</h3>
      <ul className="badges">
        <li>{format(t.extraVersion, { version, retrieved: retrievedAt })}</li>
      </ul>
      <p>{t.miniatureNote}</p>
      <p className="data-warning" data-testid="extra-limits">
        {format(t[`limits_${hazard}`], { count: output.quarantineCount })}
      </p>
      <p>
        <strong>{t.extraNoColor}</strong> {t.extraGuide}
      </p>
      <p>{t.miniatureHint}</p>
    </details>
  );
}

/** Everything the manifest says about one source. Its own words stay in Japanese. */
export function ExtraSource({ hazard, t }: { hazard: ExtraHazard; t: Messages }) {
  const dataset = EXTRA_DATASETS[hazard];
  return (
    <section data-testid={`source-${hazard}`}>
      <h3>{t[`role_${hazard}`]}</h3>
      <p lang="ja">
        {dataset.title}（{dataset.publisher}）
      </p>
      <p className="fine-print" lang="ja">
        {dataset.attribution}
      </p>
      <dl>
        <dt>{t.versionLabel}</dt>
        <dd lang="ja">{dataset.version}</dd>
        {dataset.dataAsOf && (
          <>
            <dt>{t.asOfLabel}</dt>
            <dd>{dataset.dataAsOf}</dd>
          </>
        )}
        <dt>{t.retrievedLabel}</dt>
        <dd>{dataset.retrievedAt}</dd>
        {dataset.scenario && (
          <>
            <dt>{t.scenarioLabel}</dt>
            <dd lang="ja">{dataset.scenario}</dd>
          </>
        )}
        <dt>{t.datumLabel}</dt>
        <dd lang="ja">
          {dataset.sourceCrs}
          {dataset.crsNote && ` ${dataset.crsNote}`}
        </dd>
        <dt>{t.licenseLabel}</dt>
        <dd>
          {dataset.licenseUrl ? (
            <a href={dataset.licenseUrl} lang="ja">
              {dataset.licenseName}
            </a>
          ) : (
            dataset.licenseName
          )}
          {" / "}
          <a href={dataset.termsUrl}>{t.termsPage}</a>
        </dd>
        <dt>{t.processingLabel}</dt>
        <dd lang="ja">{dataset.processingNote}</dd>
        <dt>{t.limitsLabel}</dt>
        <dd>
          <ul className="caveats" lang="ja">
            {dataset.caveats.map((caveat) => (
              <li key={caveat}>{caveat}</li>
            ))}
          </ul>
        </dd>
        <dt>{t.hashLabel}</dt>
        <dd className="hash">{dataset.sourceSha256}</dd>
        <dt>{t.releaseLabel}</dt>
        <dd>{dataset.dataRelease}</dd>
      </dl>
      <a href={dataset.sourceUrl}>{t.sourceLink}</a>
    </section>
  );
}
