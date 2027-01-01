import type { RequestState } from "../client/latest-request.ts";
import { readExplanationReply } from "../client/mock-replies.ts";
import { useLatestRequest } from "../client/use-latest-request.ts";
import type { ExplanationRequest, ExplanationResponse } from "../domain/explanation.ts";
import type { HazardQuery, HazardResponse } from "../domain/schema.ts";
import type { Locale, Messages } from "../i18n/messages.ts";
import { MockBadge, ReplyOrigin } from "./MockBadge.tsx";
import { OfficialLinks } from "./OfficialLinks.tsx";

type Props = { query: HazardQuery; shown: HazardResponse; locale: Locale; t: Messages };

/** Give it a `key` of the point and the language, so a change discards the old explanation. */
export function ExplanationPanel({ query, shown, locale, t }: Props) {
  const [state, explain] = useLatestRequest(
    "/api/explanations/mock",
    readExplanationReply(shown),
  );
  return (
    <section
      className="explanation"
      aria-labelledby="explain-title"
      data-explanation={state.kind}
    >
      <h3 id="explain-title">{t.explainTitle}</h3>
      <MockBadge t={t} />
      <button
        type="button"
        className="is-primary"
        onClick={() => explain({ ...query, locale })}
      >
        {t.explainButton}
      </button>
      <p role="status">{statusText(state, t)}</p>
      {state.kind === "ready" && (
        <>
          <ol className="explanation-sentences">
            {state.response.sentences.map(({ code, facts }) => (
              <li key={code} data-code={code}>
                <p>{t[`explain_${code}`]}</p>
                <p className="fine-print">{t.explainEvidence}</p>
                <ul>
                  {facts.map(({ factId }) => (
                    <FactLink key={factId} factId={factId} shown={shown} t={t} />
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <p className="fine-print">{t.explainNote}</p>
          <ReplyOrigin reply={state.response} t={t} />
        </>
      )}
      {(state.kind === "ready" || state.kind === "error") && <OfficialLinks t={t} />}
    </section>
  );
}

/** Names the fact from the lookup result itself, not from the explanation. */
function FactLink({ factId, shown, t }: { factId: string; shown: HazardResponse; t: Messages }) {
  const fact = shown.facts.find((candidate) => candidate.factId === factId);
  if (!fact) return null;
  return (
    <li>
      <button type="button" onClick={() => document.getElementById(`fact-${factId}`)?.focus()}>
        {factId} {t[`hazard_${fact.hazard}`]}
        {fact.category && ` (${t[fact.category.labelKey]})`}
      </button>
    </li>
  );
}

function statusText(
  state: RequestState<ExplanationRequest, ExplanationResponse>,
  t: Messages,
): string {
  switch (state.kind) {
    case "idle":
      return "";
    case "loading":
      return t.explainLoading;
    case "error":
      return t[`mockError_${state.code}`];
    case "ready":
      return t.explainReady;
  }
}
