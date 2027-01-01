"use client";

import { useEffect, useRef, useState } from "react";
import { createLookupController } from "../client/lookup-controller.ts";
import type { LookupController, LookupState } from "../client/lookup-controller.ts";
import { depthLabelKey } from "../domain/depth.ts";
import type { DepthRank } from "../domain/depth.ts";
import type { ClientRelease } from "../domain/release.ts";
import type { DatasetInfo, HazardQuery } from "../domain/schema.ts";
import { HTML_LANG, LOCALES, LOCALE_NAMES, MESSAGES, format } from "../i18n/messages.ts";
import type { Locale, Messages } from "../i18n/messages.ts";
import { HAZARD_PORTAL_URL, YOKOHAMA_PORTAL_URL } from "../links.ts";
import { MINIATURE_CREDITS } from "../miniature/credits.ts";
import { MINIATURE } from "../miniature/scene.ts";
import {
  DEPTH_COLORS,
  DEPTH_OUTLINES,
  OUTSIDE_COLOR,
  UNKNOWN_COLOR,
} from "./depth-colors.ts";
import { HazardMap } from "./HazardMap.tsx";
import { LearnView } from "./LearnView.tsx";
import { MiniatureMap } from "./MiniatureMap.tsx";
import { ModelTown } from "./ModelTown.tsx";
import { PointPicker } from "./PointPicker.tsx";
import { ReadView } from "./ReadView.tsx";
import { ResultPanel } from "./ResultPanel.tsx";

/** What the map must not be mistaken for. Always visible above it. */
const LIMITS = ["limitRiver", "limitSea", "limitNow", "limitBlank"] as const;

/** The illustration is for looking. The flat map is for checking a point. */
type MapKind = "miniature" | "flat";

/** `release` is null when the server could not verify the data. */
export function GuideApp({ release }: { release: ClientRelease | null }) {
  const [locale, setLocale] = useState<Locale>("ja");
  const [view, setView] = useState<"explore" | "learn" | "read">("explore");
  const [mapKind, setMapKind] = useState<MapKind>("miniature");
  /** MapLibre starts on first use, and then stays so that its position and marker survive. */
  const [hasFlatMap, setHasFlatMap] = useState(false);
  const [showFlood, setShowFlood] = useState(true);
  const [lookup, setLookup] = useState<LookupState>({ kind: "idle" });
  const [isInteractive, setIsInteractive] = useState(false);
  const controllerRef = useRef<LookupController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const t = MESSAGES[locale];

  useEffect(() => {
    const controller = createLookupController({
      fetchImpl: (url, init) => fetch(url, init),
      onChange: setLookup,
    });
    controllerRef.current = controller;
    setIsInteractive(true);
    return () => controller.dispose();
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
    document.title = MESSAGES[locale].appTitle;
  }, [locale]);

  // On a phone the card is below the map. Scroll only as far as needed, so the map stays in view.
  useEffect(() => {
    if (lookup.kind !== "ready") return;
    resultRef.current?.querySelector(".flood-card")?.scrollIntoView({ block: "nearest" });
  }, [lookup]);

  const select = (query: HazardQuery) => void controllerRef.current?.lookup(query);
  const selectFromPicker = (query: HazardQuery) => {
    select(query);
    // On a phone the result sits above the picker and may be scrolled out of sight.
    const result = resultRef.current;
    if (result && result.getBoundingClientRect().top < 0) result.scrollIntoView();
  };
  const selected = lookup.kind === "idle" ? null : lookup.query;
  const isFlat = mapKind === "flat";
  const switchMap = () => {
    setHasFlatMap(true);
    setMapKind(isFlat ? "miniature" : "flat");
  };

  return (
    <div className="page" data-interactive={isInteractive}>
      <header className="masthead">
        <div className="brand">
          <ModelTown />
          <div>
            <h1>{t.appTitle}</h1>
            <p className="scene-note">{t.sceneCaption}</p>
          </div>
        </div>
        <div className="views" role="group" aria-label={t.viewLabel}>
          <button
            type="button"
            aria-pressed={view === "explore"}
            onClick={() => setView("explore")}
          >
            {t.viewExplore}
          </button>
          <button type="button" aria-pressed={view === "learn"} onClick={() => setView("learn")}>
            {t.viewLearn}
          </button>
          <button type="button" aria-pressed={view === "read"} onClick={() => setView("read")}>
            {t.viewRead}
          </button>
        </div>
        <div className="languages" role="group" aria-label={t.languageLabel}>
          {LOCALES.map((option) => (
            <button
              key={option}
              type="button"
              lang={HTML_LANG[option]}
              aria-pressed={option === locale}
              onClick={() => setLocale(option)}
            >
              {LOCALE_NAMES[option]}
            </button>
          ))}
        </div>
      </header>

      <p className="notice">
        {t.noticeShort} <a href={YOKOHAMA_PORTAL_URL}>{t.officialPortal}</a>
      </p>

      <main>
        {/* Hidden rather than unmounted, so the map position and the result survive a switch. */}
        <div className="workspace" hidden={view !== "explore"}>
          <section className="map-section" aria-labelledby="map-title">
            <div className="map-heading">
              <h2 id="map-title">{t.mapHeading}</h2>
              {release && (
                <ul className="limits" aria-label={t.limitsLabel}>
                  {LIMITS.map((key) => (
                    <li key={key}>{t[key]}</li>
                  ))}
                </ul>
              )}
            </div>
            {release ? (
              <>
                <div hidden={isFlat}>
                  <MiniatureMap
                    release={release}
                    showFlood={showFlood}
                    onShowFloodChange={setShowFlood}
                    t={t}
                  />
                </div>
                {hasFlatMap && (
                  <div hidden={!isFlat}>
                    <HazardMap
                      release={release}
                      locale={locale}
                      selected={selected}
                      onSelect={select}
                      showFlood={showFlood}
                      onShowFloodChange={setShowFlood}
                    />
                  </div>
                )}
                <button
                  type="button"
                  className="map-kind"
                  data-testid="map-kind"
                  data-map-kind={mapKind}
                  onClick={switchMap}
                >
                  {isFlat ? t.openMiniature : t.openFlatMap}
                </button>
                <Legend ranks={release.ranksInMap} isFlat={isFlat} t={t} />
              </>
            ) : (
              <p className="data-warning" role="alert">
                {t.dataUnavailableBanner} <a href={HAZARD_PORTAL_URL}>{t.hazardPortal}</a>
              </p>
            )}
          </section>

          <div className="side">
            <div ref={resultRef}>
              <ResultPanel
                state={lookup}
                locale={locale}
                t={t}
                onRetry={() => {
                  if (selected) select(selected);
                }}
              />
            </div>
            <PointPicker demoPoints={release?.demoPoints ?? []} t={t} onSelect={selectFromPicker} />
          </div>
          {release && <MapNotes release={release} isFlat={isFlat} t={t} />}
        </div>
        {view === "learn" && <LearnView t={t} />}
        {/* Hidden for the same reason as the map: the chosen poster and its reading survive. */}
        <div hidden={view !== "read"}>
          <ReadView lookup={lookup} locale={locale} t={t} />
        </div>
      </main>

      {view === "explore" && <Sources release={release} t={t} />}
      <div className="about">
        <p>{t.tagline}</p>
        <p>{t.notice}</p>
        <p>{t.processedNote}</p>
      </div>
    </div>
  );
}

/** Attribution is always in view. The reading guide opens when it is wanted. */
function MapNotes({
  release,
  isFlat,
  t,
}: {
  release: ClientRelease;
  isFlat: boolean;
  t: Messages;
}) {
  const flood = release.datasets.find((dataset) => dataset.role === "flood");
  return (
    <div className="map-notes">
      <ul className="map-credit" lang="ja">
        {!isFlat && (
          <li data-testid="miniature-credit">
            {MINIATURE_CREDITS.map(({ attribution }) => attribution).join(" / ")}
          </li>
        )}
        {release.datasets.map((dataset) => (
          <li key={dataset.datasetId}>{dataset.attribution}</li>
        ))}
      </ul>
      <details className="fold" data-testid="map-guide">
        <summary>
          <h2>{t.guideTitle}</h2>
        </summary>
        <h3>{isFlat ? t.mapTitle : t.miniatureTitle}</h3>
        <ul className="badges">
          <li>{t.badgeScenario}</li>
          {flood && (
            <li>
              {format(t.badgeVersion, { version: flood.version, retrieved: flood.retrievedAt })}
            </li>
          )}
        </ul>
        <p className="data-warning" data-testid="topology-warning">
          {topologyWarning(release, t)}
        </p>
        <p>
          <strong>{t.legendNoColor}</strong> {isFlat ? t.legendBackground : t.miniatureGuide}
        </p>
        <p>{isFlat ? t.mapHint : t.miniatureHint}</p>
      </details>
    </div>
  );
}

function topologyWarning({ topology }: ClientRelease, t: Messages): string {
  return format(t.topologyWarning, {
    total: topology.featureCount,
    invalid: topology.invalidFeatureCount,
    excluded: topology.quarantineBounds.length,
  });
}

function Legend({ ranks, isFlat, t }: { ranks: DepthRank[]; isFlat: boolean; t: Messages }) {
  return (
    <section className="legend" aria-labelledby="legend-title">
      <h3 id="legend-title">{t.legendTitle}</h3>
      <ol>
        {ranks.map((rank) => (
          <li key={rank}>
            <span
              className="legend-bar"
              style={{ background: DEPTH_COLORS[rank], borderColor: DEPTH_OUTLINES[rank] }}
              aria-hidden="true"
            />
            {t[depthLabelKey(rank)]}
          </li>
        ))}
      </ol>
      <ul className="legend-keys">
        <li>
          <span
            className="key-swatch is-unknown"
            style={{ backgroundColor: UNKNOWN_COLOR }}
            aria-hidden="true"
          />
          {t.keyUnknown}
        </li>
        {isFlat && (
          <li>
            <span
              className="key-swatch"
              style={{ backgroundColor: OUTSIDE_COLOR }}
              aria-hidden="true"
            />
            {t.keyOutside}
          </li>
        )}
      </ul>
    </section>
  );
}

/** The picture existed before this project. Say so, and credit what it was made from. */
function MiniatureSource({ t }: { t: Messages }) {
  return (
    <section data-testid="miniature-source">
      <h3>{t.role_miniature}</h3>
      <p>{t.miniatureSource}</p>
      <dl>
        <dt>{t.versionLabel}</dt>
        <dd>
          {MINIATURE.releaseId} ({MINIATURE.assetVersion})
        </dd>
        <dt>{t.licenseLabel}</dt>
        <dd>
          <ul className="miniature-credits" lang="ja">
            {MINIATURE_CREDITS.map(({ attribution, url }) => (
              <li key={url}>
                <a href={url}>{attribution}</a>
              </li>
            ))}
          </ul>
        </dd>
      </dl>
      <a href={`${MINIATURE.baseUrl}/LICENSE`}>{t.miniatureLicense}</a>
    </section>
  );
}

function Sources({ release, t }: { release: ClientRelease | null; t: Messages }) {
  const datasets: DatasetInfo[] = release?.datasets ?? [];
  return (
    <footer>
      <details className="fold sources" data-testid="sources">
        <summary>
          <h2>{t.sourcesTitle}</h2>
        </summary>
        <div className="source-list">
          {datasets.map((dataset) => (
            <section key={dataset.datasetId}>
              <h3>{t[`role_${dataset.role}`]}</h3>
              <p lang="ja">
                {dataset.title}（{dataset.publisher}）
              </p>
              <dl>
                <dt>{t.versionLabel}</dt>
                <dd lang="ja">{dataset.version}</dd>
                <dt>{t.retrievedLabel}</dt>
                <dd>{dataset.retrievedAt}</dd>
                <dt>{t.licenseLabel}</dt>
                <dd>
                  <a href={dataset.licenseUrl}>{dataset.licenseName}</a>
                  {" / "}
                  <a href={dataset.termsUrl}>{t.termsLink}</a>
                </dd>
              </dl>
              <a href={dataset.sourceUrl}>{t.sourceLink}</a>
            </section>
          ))}
          <MiniatureSource t={t} />
        </div>
        <ul>
          {release && (
            <li data-testid="topology-note">
              {topologyWarning(release, t)}{" "}
              {format(t.topologyNote, { validator: release.topology.validator })}
            </li>
          )}
          <li>{t.marginNote}</li>
          <li>{t.datumNote}</li>
          <li>{t.adminOriginNote}</li>
        </ul>
      </details>
    </footer>
  );
}
