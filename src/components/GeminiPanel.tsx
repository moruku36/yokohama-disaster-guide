import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { readGeminiReply } from "../client/gemini-reply.ts";
import { createLatestRequest } from "../client/latest-request.ts";
import type { RequestState } from "../client/latest-request.ts";
import {
  ACCESS_CODE_HEADER,
  MAX_ACCESS_CODE_CHARS,
  geminiFixtureIdSchema,
} from "../domain/gemini-notice.ts";
import type {
  GeminiFixtureId,
  GeminiReading,
  GeminiRequest,
  GeminiResponse,
} from "../domain/gemini-notice.ts";
import { format } from "../i18n/messages.ts";
import type { Locale, Messages } from "../i18n/messages.ts";
import { ALERT_NAMES_URL, JMA_MULTILINGUAL_URL } from "../links.ts";
import { GEMINI_ANSWERS, GEMINI_IMAGE_SIZE, geminiImageUrl } from "../notices/gemini-fixtures.ts";
import { OfficialLinks } from "./OfficialLinks.tsx";

type State = RequestState<GeminiRequest, GeminiResponse>;

/** Longer than the server waits for the gateway, so a late error still arrives. */
const TIMEOUT_MS = 55_000;

type PanelProps = { locale: Locale; t: Messages; onOpenSurgeMap: () => void };

/**
 * Rendered only when the server has been set up for the trial. Each press of the button sends one
 * request, which may cost money, so nothing is sent on rendering or sent again after a failure.
 */
export function GeminiPanel({ locale, t, onOpenSurgeMap }: PanelProps) {
  const [fixtureId, setFixtureId] = useState<GeminiFixtureId>("storm-surge-alert");
  const [state, setState] = useState<State>({ kind: "idle" });
  const codeRef = useRef<HTMLInputElement>(null);
  const [request] = useState(() =>
    createLatestRequest<GeminiRequest, GeminiResponse>({
      url: "/api/notices/gemini",
      readReply: readGeminiReply,
      timeoutMs: TIMEOUT_MS,
      onChange: setState,
      fetchImpl: (url, init) => {
        const headers = new Headers(init.headers);
        headers.set(ACCESS_CODE_HEADER, codeRef.current?.value ?? "");
        return fetch(url, { ...init, headers });
      },
    }),
  );
  useEffect(() => () => request.dispose(), [request]);

  const isLoading = state.kind === "loading";
  // The answer is in Japanese and fixed, so a change of language does not call for a new request.
  const shown: State =
    state.kind === "idle" || state.query.fixtureId === fixtureId ? state : { kind: "idle" };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    // Reads the code before the form is cleared. The code is kept nowhere else.
    void request.run({ fixtureId, locale });
    event.currentTarget.reset();
  };

  return (
    <section
      className="panel gemini-trial"
      aria-labelledby="gemini-title"
      data-testid="gemini-trial"
      data-gemini={shown.kind}
    >
      <h2 id="gemini-title" tabIndex={-1}>
        {t.geminiTitle}
      </h2>
      <p
        className={shown.kind === "ready" ? "status-chip" : "mock-badge"}
        data-testid="gemini-state"
      >
        {shown.kind === "ready" ? t.geminiConfirmed : t.geminiUnconfirmed}
      </p>
      <div className="poster-choice" role="group" aria-label={t.geminiChoose}>
        {geminiFixtureIdSchema.options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === fixtureId}
            disabled={isLoading}
            onClick={() => setFixtureId(option)}
          >
            {t[`geminiName_${option}`]}
          </button>
        ))}
      </div>
      <div className="read-body">
        <div className="read-poster">
          <img
            className="gemini-image"
            src={geminiImageUrl(fixtureId)}
            alt={format(t.geminiImageAlt, { name: t[`geminiName_${fixtureId}`] })}
            {...GEMINI_IMAGE_SIZE}
          />
          <form className="coordinate-form" onSubmit={send}>
            <label>
              {t.geminiCodeLabel}
              <input
                ref={codeRef}
                type="password"
                required
                pattern="[!-~]+"
                maxLength={MAX_ACCESS_CODE_CHARS}
                autoComplete="off"
              />
            </label>
            <button type="submit" className="is-primary" disabled={isLoading}>
              {t.geminiButton}
            </button>
          </form>
          <p className="fine-print">{t.geminiCost}</p>
          <details className="more">
            <summary>{t.cardDetails}</summary>
            <p className="fine-print">{t.geminiLimit}</p>
          </details>
        </div>
        <div className="read-result">
          <p role="status">{statusText(shown, t)}</p>
          {shown.kind === "error" && <OfficialLinks t={t} />}
          {shown.kind === "ready" && (
            <Confirmed response={shown.response} t={t} onOpenSurgeMap={onOpenSurgeMap} />
          )}
        </div>
      </div>
    </section>
  );
}

function statusText(state: State, t: Messages): string {
  switch (state.kind) {
    case "idle":
      return t.geminiIdle;
    case "loading":
      return t.geminiLoading;
    case "error":
      return t[`geminiError_${state.code}`];
    case "ready":
      return t.geminiReady;
  }
}

type ConfirmedProps = { response: GeminiResponse; t: Messages; onOpenSurgeMap: () => void };

/** The prepared answer and the model's reading side by side, then the app's own fixed sentence. */
function Confirmed({ response, t, onOpenSurgeMap }: ConfirmedProps) {
  const { fixtureId, reading, requestedModel, servedModel, servedProvider, fallbackCount } =
    response;
  const answer = GEMINI_ANSWERS[fixtureId];
  return (
    <>
      <table className="gemini-fields">
        <thead>
          <tr>
            <td />
            <th scope="col">{t.geminiExpected}</th>
            <th scope="col">{t.geminiRead}</th>
          </tr>
        </thead>
        <tbody>
          {FIELDS.map((field) => (
            <tr key={field} data-field={field}>
              <th scope="row">{t[`geminiField_${field}`]}</th>
              <td>
                <FieldValue field={field} reading={answer} t={t} />
              </td>
              <td>
                <FieldValue field={field} reading={reading} t={t} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fine-print" lang="en" data-testid="gemini-origin">
        requested: {requestedModel} / served: {servedModel} / provider: {servedProvider} / fallback:{" "}
        {fallbackCount}
      </p>
      <section data-testid="gemini-meaning">
        <p>{t[`geminiMeaning_${fixtureId}`]}</p>
        <p className="fine-print">{t.geminiFixedNote}</p>
        {/* Only a notice that names its hazard leads to a map. An evacuation order gives no cause. */}
        {reading.noticeCode === "storm_surge_danger_warning" && (
          <>
            <button type="button" data-testid="gemini-map" onClick={onOpenSurgeMap}>
              {t.viewExplore}: {t["mapHazard_storm-surge"]}
            </button>
            <p className="fine-print">{t["safetyNote_storm-surge"]}</p>
          </>
        )}
        <p className="official-links">
          <a href={ALERT_NAMES_URL}>{t.geminiAlertNames}</a>
          <a href={JMA_MULTILINGUAL_URL}>{t.geminiOfficialTerms}</a>
        </p>
        <OfficialLinks t={t} />
      </section>
    </>
  );
}

const FIELDS = ["headline", "issuer", "level", "area", "time"] as const;
type FieldProps = { field: (typeof FIELDS)[number]; reading: GeminiReading; t: Messages };

function FieldValue({ field, reading, t }: FieldProps) {
  switch (field) {
    case "headline":
      return <span lang="ja">{reading.headline}</span>;
    case "issuer":
      return (
        <>
          <span lang="ja">{reading.issuerName}</span>
          {reading.issuerType !== "unknown" && (
            <small>{t[`geminiIssuer_${reading.issuerType}`]}</small>
          )}
        </>
      );
    case "level":
      return reading.level;
    case "area":
      return <span lang="ja">{reading.areaText}</span>;
    case "time":
      if (reading.time !== null) return <span lang="ja">{reading.time}</span>;
      return reading.timeState === "cropped" ? t.geminiCropped : t.segmentIllegible;
  }
}
