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
import { DEPTH_COLORS } from "./depth-colors.ts";
import { HazardMap } from "./HazardMap.tsx";
import { LearnView } from "./LearnView.tsx";
import { PointPicker } from "./PointPicker.tsx";
import { ReadView } from "./ReadView.tsx";
import { ResultPanel } from "./ResultPanel.tsx";

/** `release` is null when the server could not verify the data. */
export function GuideApp({ release }: { release: ClientRelease | null }) {
  const [locale, setLocale] = useState<Locale>("ja");
  const [view, setView] = useState<"explore" | "learn" | "read">("explore");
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

  const select = (query: HazardQuery) => void controllerRef.current?.lookup(query);
  const selectFromPicker = (query: HazardQuery) => {
    select(query);
    // On a phone the result sits above the picker and may be scrolled out of sight.
    const result = resultRef.current;
    if (result && result.getBoundingClientRect().top < 0) result.scrollIntoView();
  };
  const selected = lookup.kind === "idle" ? null : lookup.query;
  const flood = release?.datasets.find((dataset) => dataset.role === "flood");

  return (
    <div className="page" data-interactive={isInteractive}>
      <header className="masthead">
        <div>
          <h1>{t.appTitle}</h1>
          <p>{t.tagline}</p>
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
        {t.notice} <a href={YOKOHAMA_PORTAL_URL}>{t.officialPortal}</a>
      </p>

      <div className="views" role="group" aria-label={t.viewLabel}>
        <button type="button" aria-pressed={view === "explore"} onClick={() => setView("explore")}>
          {t.viewExplore}
        </button>
        <button type="button" aria-pressed={view === "learn"} onClick={() => setView("learn")}>
          {t.viewLearn}
        </button>
        <button type="button" aria-pressed={view === "read"} onClick={() => setView("read")}>
          {t.viewRead}
        </button>
      </div>

      <main>
        {/* Hidden rather than unmounted, so the map position and the result survive a switch. */}
        <div className="workspace" hidden={view !== "explore"}>
          <section className="map-section" aria-labelledby="map-title">
            <h2 id="map-title">{t.mapTitle}</h2>
            {release && flood ? (
              <>
                <ul className="badges">
                  <li>{t.badgeScenario}</li>
                  <li>
                    {format(t.badgeVersion, {
                      version: flood.version,
                      retrieved: flood.retrievedAt,
                    })}
                  </li>
                </ul>
                <p className="data-warning" data-testid="topology-warning">
                  {topologyWarning(release, t)}
                </p>
                <HazardMap
                  release={release}
                  locale={locale}
                  selected={selected}
                  onSelect={select}
                />
                <Legend ranks={release.ranksInMap} t={t} />
                <ul className="map-credit" lang="ja">
                  {release.datasets.map((dataset) => (
                    <li key={dataset.datasetId}>{dataset.attribution}</li>
                  ))}
                </ul>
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
        </div>
        {view === "learn" && <LearnView t={t} />}
        {/* Hidden for the same reason as the map: the chosen poster and its reading survive. */}
        <div hidden={view !== "read"}>
          <ReadView lookup={lookup} locale={locale} t={t} />
        </div>
      </main>

      {view === "explore" && <Sources release={release} t={t} />}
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

function Legend({ ranks, t }: { ranks: DepthRank[]; t: Messages }) {
  return (
    <section className="legend" aria-labelledby="legend-title">
      <h3 id="legend-title">{t.legendTitle}</h3>
      <ol>
        {ranks.map((rank) => (
          <li key={rank}>
            <span
              className="legend-bar"
              style={{ background: DEPTH_COLORS[rank] }}
              aria-hidden="true"
            />
            {t[depthLabelKey(rank)]}
          </li>
        ))}
      </ol>
      <p>
        <strong>{t.legendNoColor}</strong> {t.legendBackground}
      </p>
    </section>
  );
}

function Sources({ release, t }: { release: ClientRelease | null; t: Messages }) {
  const datasets: DatasetInfo[] = release?.datasets ?? [];
  return (
    <footer className="sources">
      <h2>{t.sourcesTitle}</h2>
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
      </div>
      <ul>
        <li>{t.processedNote}</li>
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
    </footer>
  );
}
