import type { LookupState } from "../client/lookup-controller.ts";
import { isDepthRank } from "../domain/depth.ts";
import type { HazardQuery, HazardResponse, RiskFact, RiskStatus } from "../domain/schema.ts";
import { format } from "../i18n/messages.ts";
import type { Locale, Messages } from "../i18n/messages.ts";
import { DEPTH_COLORS } from "./depth-colors.ts";
import { ExplanationPanel } from "./ExplanationPanel.tsx";
import { OfficialLinks } from "./OfficialLinks.tsx";

/** Shapes differ as well as colours, so the status never depends on colour alone. */
const STATUS_SYMBOL: Record<RiskStatus, string> = {
  inside: "■",
  boundary_uncertain: "◐",
  coverage_unknown: "？",
  data_unavailable: "×",
  not_loaded: "–",
};

type Props = { state: LookupState; locale: Locale; t: Messages; onRetry: () => void };

/**
 * Before the first lookup there is nothing to show, so only screen readers get the hint. The section
 * stays in the page either way, because a live region must exist before its text changes.
 */
export function ResultPanel({ state, locale, t, onRetry }: Props) {
  return (
    <section
      className={state.kind === "idle" ? "visually-hidden" : "panel"}
      aria-labelledby="result-title"
      data-lookup={state.kind}
    >
      <h2 id="result-title">{t.resultTitle}</h2>
      <p role="status" className={state.kind === "ready" ? "visually-hidden" : "result-status"}>
        {statusText(state, t)}
      </p>
      {state.kind === "error" && (
        <button type="button" className="is-primary" onClick={onRetry}>
          {t.retry}
        </button>
      )}
      {state.kind === "ready" && (
        <>
          <Facts response={state.response} t={t} />
          <OfficialLinks t={t} />
          <MoreDetails query={state.query} response={state.response} t={t} />
          <ExplanationPanel
            key={`${JSON.stringify(state.query)} ${locale}`}
            query={state.query}
            shown={state.response}
            locale={locale}
            t={t}
          />
        </>
      )}
    </section>
  );
}

/** One short sentence for screen readers; the cards below carry the detail. */
function statusText(state: LookupState, t: Messages): string {
  switch (state.kind) {
    case "idle":
      return t.resultIdle;
    case "loading":
      return t.resultLoading;
    case "error":
      return t[`error_${state.code}`];
    case "ready":
      return state.response.facts
        .filter((fact) => fact.hazard === "flood")
        .map((fact) =>
          [t.hazard_flood, t[`status_${fact.status}`], fact.category && t[fact.category.labelKey]]
            .filter(Boolean)
            .join(" "),
        )
        .join(" / ");
  }
}

function Facts({ response, t }: { response: HazardResponse; t: Messages }) {
  const flood = response.facts.filter((fact) => fact.hazard === "flood");
  const others = response.facts.filter((fact) => fact.hazard !== "flood");
  return (
    <>
      {flood.length > 1 && <p>{format(t.multipleFacts, { count: flood.length })}</p>}
      {flood.map((fact) => (
        <FloodCard key={fact.factId} fact={fact} marginM={response.boundaryMarginM} t={t} />
      ))}
      <ul className="other-hazards">
        {others.map((fact) => (
          <li
            key={fact.factId}
            id={`fact-${fact.factId}`}
            tabIndex={-1}
            data-hazard={fact.hazard}
            data-status={fact.status}
          >
            <strong>{t[`hazard_${fact.hazard}`]}</strong>
            <StatusChip status={fact.status} t={t} />
          </li>
        ))}
      </ul>
    </>
  );
}

type MoreDetailsProps = { query: HazardQuery; response: HazardResponse; t: Messages };

/** The exact point, and what the lookup leaves out. */
function MoreDetails({ query, response, t }: MoreDetailsProps) {
  return (
    <details className="more" data-testid="result-more">
      <summary>{t.moreTitle}</summary>
      <p className="result-point">
        {format(t.resultPoint, {
          lon: query.lon,
          lat: query.lat,
          uncertainty: query.uncertaintyM,
        })}
      </p>
      {response.facts
        .filter((fact) => fact.hazard !== "flood")
        .map((fact) => (
          <p key={fact.factId}>
            <strong>{t[`hazard_${fact.hazard}`]}</strong> {t[`detail_${fact.status}`]}
          </p>
        ))}
      <h3>{t.notIncludedTitle}</h3>
      <ul className="not-included">
        {response.notIncluded.map((item) => (
          <li key={item}>{t[`notIncluded_${item}`]}</li>
        ))}
      </ul>
    </details>
  );
}

/** Status, depth or the reason there is none, in one glance. The full wording is one click away. */
function FloodCard({ fact, marginM, t }: { fact: RiskFact; marginM: number; t: Messages }) {
  const rank = Number(fact.category?.code);
  // A dataset id means the release itself is intact and only this place is quarantined.
  const isQuarantined = fact.status === "data_unavailable" && fact.datasetId !== null;
  const reason = isQuarantined ? "quarantined" : fact.status;
  return (
    <article
      id={`fact-${fact.factId}`}
      tabIndex={-1}
      className="flood-card"
      data-hazard="flood"
      data-status={fact.status}
    >
      <h3>{t.hazard_flood}</h3>
      <StatusChip status={fact.status} t={t} />
      {fact.category && (
        <p className="depth">
          {isDepthRank(rank) && (
            <span className="swatch" style={{ background: DEPTH_COLORS[rank] }} aria-hidden="true" />
          )}
          {t[fact.category.labelKey]}
        </p>
      )}
      <p>{format(t[`brief_${reason}`], { margin: marginM })}</p>
      <details className="more" data-testid="flood-more">
        <summary>{t.cardDetails}</summary>
        <p>{format(t[`detail_${reason}`], { margin: marginM })}</p>
        {fact.scenario && <p className="fine-print">{t[`scenario_${fact.scenario}`]}</p>}
        {fact.sourceFeatureIds.length > 0 && (
          <>
            <h4>{t.evidence}</h4>
            <ul className="evidence">
              {fact.sourceFeatureIds.map((id) => (
                <li key={id}>{id}</li>
              ))}
            </ul>
          </>
        )}
      </details>
    </article>
  );
}

function StatusChip({ status, t }: { status: RiskStatus; t: Messages }) {
  return (
    <span className="status-chip" data-status={status}>
      <span aria-hidden="true">{STATUS_SYMBOL[status]}</span> {t[`status_${status}`]}
    </span>
  );
}
