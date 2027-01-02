"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createLookupController } from "../client/lookup-controller.ts";
import type { LookupController, LookupState } from "../client/lookup-controller.ts";
import { depthLabelKey } from "../domain/depth.ts";
import type { DepthRank } from "../domain/depth.ts";
import { EXTRA_HAZARDS } from "../domain/map-hazard.ts";
import type { MapHazard } from "../domain/map-hazard.ts";
import type { ClientRelease } from "../domain/release.ts";
import type { HazardQuery } from "../domain/schema.ts";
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
import { DrillPanel } from "./DrillPanel.tsx";
import { ExtraLegend, ExtraMapGuide, ExtraSource, OfficialMapLink } from "./ExtraHazardInfo.tsx";
import { GeminiPanel } from "./GeminiPanel.tsx";
import { hazardText } from "./hazard-text.ts";
import { HazardMap } from "./HazardMap.tsx";
import { HazardPicker } from "./HazardPicker.tsx";
import { ICON_PATHS, Icon } from "./LayerSwitch.tsx";
import { LearnView } from "./LearnView.tsx";
import { MapCredit } from "./MapCredit.tsx";
import { MiniatureMap } from "./MiniatureMap.tsx";
import { ModelTown } from "./ModelTown.tsx";
import { PointPicker } from "./PointPicker.tsx";
import { ReadView } from "./ReadView.tsx";
import { ResultPanel } from "./ResultPanel.tsx";

const VIEWS = [
  { id: "explore", label: "viewExplore", icon: ICON_PATHS.map },
  { id: "learn", label: "viewLearn", icon: ICON_PATHS.learn },
  { id: "read", label: "viewRead", icon: ICON_PATHS.read },
] as const;
type ViewId = (typeof VIEWS)[number]["id"];

/** The Read view shows exactly one of these. `focus` is where the reader arrives after a switch. */
const READ_MODES = [
  { id: "notice", label: "readTitle", focus: "#notice-choice" },
  { id: "drill", label: "drillTitle", focus: "#drill-title" },
  { id: "gemini", label: "geminiTitle", focus: "#gemini-title" },
] as const;
type ReadMode = (typeof READ_MODES)[number]["id"];

/** The illustration is for looking. The flat map is for checking a point. */
type MapKind = "miniature" | "flat";

type GuideProps = {
  /** Null when the server could not verify the data. */
  release: ClientRelease | null;
  /** False unless the server has been set up for the Gemini trial. The mock view stays either way. */
  hasGeminiTrial: boolean;
  /** Japanese unless the link asked for another language. */
  initialLocale: Locale;
};

export function GuideApp({ release, hasGeminiTrial, initialLocale }: GuideProps) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [view, setView] = useState<ViewId>("explore");
  const [readMode, setReadMode] = useState<ReadMode>("notice");
  const [hazard, setHazard] = useState<MapHazard>("flood");
  /** Of the flood map. Kept while another hazard is shown, so the way back leads to the same map. */
  const [mapKind, setMapKind] = useState<MapKind>("miniature");
  /** MapLibre starts on first use, and then stays so that its position and marker survive. */
  const [hasFlatMap, setHasFlatMap] = useState(false);
  const [showLayer, setShowLayer] = useState(true);
  const [lookup, setLookup] = useState<LookupState>({ kind: "idle" });
  const [isInteractive, setIsInteractive] = useState(false);
  const controllerRef = useRef<LookupController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLElement>(null);
  const readRef = useRef<HTMLDivElement>(null);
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
  const text = hazardText(hazard, t);
  // Only the flood has a flat map, a lookup, and a result. They are hidden, not lost, meanwhile.
  const isFlood = hazard === "flood";
  const isFlat = isFlood && mapKind === "flat";
  // The side column opens together with the flat map, so a tap there never resizes the map.
  const hasSideColumn = isFlood && (isFlat || lookup.kind !== "idle");
  /** Choosing a hazard always shows it, even if the last one had been switched off. */
  const chooseHazard = (chosen: MapHazard) => {
    setHazard(chosen);
    setShowLayer(true);
  };
  const switchMap = () => {
    setHasFlatMap(true);
    setMapKind(isFlat ? "miniature" : "flat");
  };
  /** Like the Explore button, so the language, the hazard, and every view keep their state. */
  const goHome = () => {
    setView("explore");
    window.scrollTo(0, 0);
  };
  // The pressed button disappears with its mode, so the focus moves to where the reader arrives.
  const openReadMode = ({ id, focus }: (typeof READ_MODES)[number]) => {
    flushSync(() => {
      setReadMode(id);
      setView("read");
    });
    window.scrollTo(0, 0);
    readRef.current?.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
  };
  /** Only ever called by a press. It takes over nothing else from a notice, least of all a place. */
  const openSurgeMap = () => {
    flushSync(() => {
      chooseHazard("storm-surge");
      setView("explore");
    });
    window.scrollTo(0, 0);
    mapRef.current
      ?.querySelector<HTMLElement>('[data-hazard-option="storm-surge"]')
      ?.focus({ preventScroll: true });
  };

  const modeLinks = (
    <div className="mode-links">
      {READ_MODES.filter(({ id }) => id !== readMode && (id !== "gemini" || hasGeminiTrial)).map(
        (mode) => (
          <button
            key={mode.id}
            type="button"
            data-read-mode={mode.id}
            onClick={() => openReadMode(mode)}
          >
            {t[mode.label]}
          </button>
        ),
      )}
    </div>
  );

  return (
    <div className="page" data-interactive={isInteractive}>
      <header className="masthead">
        {/* The heading stays the plain title. Only the button inside it also says where it leads. */}
        <h1 className="brand" aria-label={t.appTitle}>
          <button type="button" aria-label={`${t.appTitle}: ${t.viewExplore}`} onClick={goHome}>
            <ModelTown />
            <span>{t.appTitle}</span>
          </button>
        </h1>
        <div className="language">
          <Icon path={ICON_PATHS.language} />
          <select
            aria-label={t.languageLabel}
            value={locale}
            data-testid="language"
            onChange={(event) => {
              const chosen = LOCALES.find((option) => option === event.target.value);
              if (chosen) setLocale(chosen);
            }}
          >
            {LOCALES.map((option) => (
              <option key={option} value={option} lang={HTML_LANG[option]}>
                {LOCALE_NAMES[option]}
              </option>
            ))}
          </select>
        </div>
        <div className="views" role="group" aria-label={t.viewLabel}>
          {VIEWS.map(({ id, label, icon }) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
              <Icon path={icon} />
              {t[label]}
            </button>
          ))}
        </div>
      </header>

      <p className="notice" data-testid="safety-note">
        {view === "explore" ? text.safetyNote : t.noticeShort}{" "}
        <a href={YOKOHAMA_PORTAL_URL}>{t.officialPortal}</a>
      </p>

      {/* For the demo link only, in the language chosen now. Everyone else starts from Read. */}
      {initialLocale === "en" && view === "explore" && (
        <button
          type="button"
          className="drill-entry is-primary"
          data-testid="drill-entry"
          onClick={() => openReadMode(READ_MODES[1])}
        >
          {t.drillTitle}
        </button>
      )}

      <main>
        {/* Hidden rather than unmounted, so the map position and the result survive a switch. */}
        <div className="workspace" data-side={hasSideColumn} hidden={view !== "explore"}>
          <section ref={mapRef} className="map-section" aria-labelledby="map-title">
            <h2 id="map-title" className="visually-hidden">
              {text.heading}
            </h2>
            {release ? (
              <>
                <HazardPicker hazard={hazard} onChange={chooseHazard} t={t} />
                <div hidden={isFlat}>
                  <MiniatureMap
                    release={release}
                    hazard={hazard}
                    showLayer={showLayer}
                    onShowLayerChange={setShowLayer}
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
                      showFlood={showLayer}
                      onShowFloodChange={setShowLayer}
                    />
                  </div>
                )}
                <MapCredit release={release} hazard={hazard} isFlat={isFlat} t={t} />
                {hazard === "flood" ? (
                  <div className="map-foot">
                    <button
                      type="button"
                      className={isFlat ? "map-kind" : "map-kind is-primary"}
                      data-testid="map-kind"
                      data-map-kind={mapKind}
                      onClick={switchMap}
                    >
                      <Icon path={isFlat ? ICON_PATHS.picture : ICON_PATHS.pin} />
                      {isFlat ? t.openMiniature : t.openFlatMap}
                    </button>
                    <Legend ranks={release.ranksInMap} isFlat={isFlat} t={t} />
                  </div>
                ) : (
                  <div className="map-foot">
                    <OfficialMapLink hazard={hazard} t={t} />
                    <ExtraLegend hazard={hazard} locale={locale} />
                  </div>
                )}
              </>
            ) : (
              <p className="data-warning" role="alert">
                {t.dataUnavailableBanner} <a href={HAZARD_PORTAL_URL}>{t.hazardPortal}</a>
              </p>
            )}
          </section>

          {/* A flood result must never be read beside another hazard. */}
          <div className="side" hidden={!isFlood} data-testid="side">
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
          {release &&
            (hazard === "flood" ? (
              <MapGuide release={release} isFlat={isFlat} t={t} />
            ) : (
              <ExtraMapGuide hazard={hazard} t={t} />
            ))}
        </div>
        {view === "learn" && <LearnView t={t} />}
        {/*
          Hidden for the same reason as the map: the chosen poster and its reading survive. So does a
          Gemini request that has already been sent, which may cost money.
        */}
        <div ref={readRef} hidden={view !== "read"}>
          {/* Above as a way back, but below the first mode, where reading the notice comes first. */}
          {readMode !== "notice" && modeLinks}
          <div hidden={readMode !== "notice"}>
            <ReadView lookup={lookup} locale={locale} t={t} />
          </div>
          <div hidden={readMode !== "drill"}>
            <DrillPanel t={t} onOpenSurgeMap={openSurgeMap} />
          </div>
          {hasGeminiTrial && (
            <div hidden={readMode !== "gemini"}>
              <GeminiPanel locale={locale} t={t} onOpenSurgeMap={openSurgeMap} />
            </div>
          )}
          {readMode === "notice" && modeLinks}
        </div>
      </main>

      <About release={release} t={t} />
    </div>
  );
}

type MapGuideProps = { release: ClientRelease; isFlat: boolean; t: Messages };

/** How to read the map that is open, with its limits in full. */
function MapGuide({ release, isFlat, t }: MapGuideProps) {
  const flood = release.datasets.find((dataset) => dataset.role === "flood");
  return (
    <details className="fold map-guide" data-testid="map-guide">
      <summary>
        <h2>{t.guideTitle}</h2>
      </summary>
      <h3>{isFlat ? t.mapTitle : t.miniatureTitle}</h3>
      <ul className="badges">
        <li>{t.badgeScenario}</li>
        {flood && (
          <li>{format(t.badgeVersion, { version: flood.version, retrieved: flood.retrievedAt })}</li>
        )}
      </ul>
      {!isFlat && <p>{t.miniatureNote}</p>}
      <p className="data-warning" data-testid="topology-warning">
        {topologyWarning(release, t)}
      </p>
      <p>
        <strong>{t.legendNoColor}</strong> {isFlat ? t.legendBackground : t.miniatureGuide}
      </p>
      <p>{isFlat ? t.mapHint : t.miniatureHint}</p>
    </details>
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

/** In every view: who did not make this app, then the full limits, credits, and lookup rules. */
function About({ release, t }: { release: ClientRelease | null; t: Messages }) {
  const datasets = release?.datasets ?? [];
  return (
    <footer>
      <p className="fine-print">{t.unofficial}</p>
      <details className="fold sources" data-testid="sources">
        <summary>
          <h2>{t.sourcesTitle}</h2>
        </summary>
        <ul>
          <li>{t.tagline}</li>
          <li>{t.notice}</li>
          <li>{t.processedNote}</li>
          <li>{t.translationNote}</li>
        </ul>
        <div className="source-list">
          {datasets.map((dataset) => (
            <section key={dataset.datasetId}>
              <h3>{t[`role_${dataset.role}`]}</h3>
              <p lang="ja">
                {dataset.title}（{dataset.publisher}）
              </p>
              <p className="fine-print" lang="ja">
                {dataset.attribution}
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
          {EXTRA_HAZARDS.map((hazard) => (
            <ExtraSource key={hazard} hazard={hazard} t={t} />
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
