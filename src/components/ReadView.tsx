import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { LookupState } from "../client/lookup-controller.ts";
import type { RequestState } from "../client/latest-request.ts";
import { readNoticeReply } from "../client/mock-replies.ts";
import { useLatestRequest } from "../client/use-latest-request.ts";
import { noticeIdSchema } from "../domain/notice.ts";
import type {
  NoticeAction,
  NoticeId,
  NoticeRequest,
  NoticeResponse,
  NoticeSegment,
} from "../domain/notice.ts";
import { hazardSchema } from "../domain/schema.ts";
import { HTML_LANG, format } from "../i18n/messages.ts";
import type { Locale, Messages } from "../i18n/messages.ts";
import { POSTERS } from "../notices/posters.ts";
import { MockBadge, ReplyOrigin } from "./MockBadge.tsx";
import { OfficialLinks } from "./OfficialLinks.tsx";
import { Poster } from "./Poster.tsx";

type Props = { lookup: LookupState; locale: Locale; t: Messages };

/** Synthetic posters only. There is deliberately no way to choose, take, or send a photo. */
export function ReadView({ lookup, locale, t }: Props) {
  const [fixtureId, setFixtureId] = useState<NoticeId>("flood");
  return (
    <section className="panel" aria-labelledby="read-title" data-testid="read">
      <h2 id="read-title" className="visually-hidden">
        {t.readTitle}
      </h2>
      <MockBadge t={t} />
      <div className="notice-reader">
        {/* Outside the keyed reader, so that choosing a notice does not lose the focus. */}
        <select
          id="notice-choice"
          aria-label={t.readChoose}
          value={fixtureId}
          data-testid="notice-choice"
          onChange={(event) => {
            const chosen = noticeIdSchema.options.find((option) => option === event.target.value);
            if (chosen) setFixtureId(chosen);
          }}
        >
          {noticeIdSchema.options.map((option) => (
            <option key={option} value={option}>
              {t[`noticeName_${option}`]}
            </option>
          ))}
        </select>
        <PosterReader
          key={`${fixtureId} ${locale}`}
          fixtureId={fixtureId}
          lookup={lookup}
          locale={locale}
          t={t}
        />
      </div>
    </section>
  );
}

/** The button, the poster, and the result: cells of the same grid as the list of notices. */
function PosterReader({ fixtureId, lookup, locale, t }: Props & { fixtureId: NoticeId }) {
  const [state, read] = useLatestRequest("/api/notices/mock", readNoticeReply);
  const [evidence, setEvidence] = useState<NoticeAction | null>(null);
  // In Japanese the lines only repeat the poster, so they stay folded until a card needs them. A
  // translation, an unreadable line, or an order to an AI must be seen without opening anything.
  const [showLines, setShowLines] = useState(
    locale !== "ja" ||
      POSTERS[fixtureId].some(({ text, addressedToMachines }) => text === null || addressedToMachines),
  );
  const resultRef = useRef<HTMLDivElement>(null);

  // On a phone the result is below the poster, out of sight of the button that asked for it.
  useEffect(() => {
    if (state.kind !== "ready" && state.kind !== "error") return;
    const result = resultRef.current;
    if (result && result.getBoundingClientRect().top > window.innerHeight / 2) {
      result.scrollIntoView();
    }
  }, [state.kind]);

  const showEvidence = (action: NoticeAction) => {
    // The line can take the focus only once it is unfolded.
    flushSync(() => {
      setEvidence(action);
      setShowLines(true);
    });
    resultRef.current
      ?.querySelector<HTMLElement>(`[data-segment="${action.segmentId}"]`)
      ?.focus();
  };

  return (
    <>
      <button
        type="button"
        className="is-primary"
        // The tab above has the same short name in some languages.
        aria-label={`${t.readButton}: ${t[`noticeName_${fixtureId}`]}`}
        data-testid="read-button"
        onClick={() => {
          setEvidence(null);
          read({ fixtureId, locale });
        }}
      >
        {t.readButton}
      </button>
      <div className="read-poster">
        <Poster
          fixtureId={fixtureId}
          highlightedId={evidence?.segmentId ?? null}
          locale={locale}
          t={t}
        />
        <p className="fine-print">{t.readLimit}</p>
      </div>
      <div className="read-result" ref={resultRef} data-reading={state.kind}>
        <p role="status">{statusText(state, t)}</p>
        {state.kind === "error" && <OfficialLinks t={t} />}
        {state.kind === "ready" && (
          <>
            <MockBadge t={t} />
            <Segments
              reading={state.response}
              evidence={evidence}
              isOpen={showLines}
              onToggle={setShowLines}
              t={t}
            />
            <Actions
              actions={state.response.actions}
              evidence={evidence}
              t={t}
              onShow={showEvidence}
            />
            <Comparison reading={state.response} lookup={lookup} t={t} />
            <ReplyOrigin reply={state.response} t={t} />
          </>
        )}
      </div>
    </>
  );
}

function statusText(state: RequestState<NoticeRequest, NoticeResponse>, t: Messages): string {
  switch (state.kind) {
    case "idle":
      return t.readIdle;
    case "loading":
      return t.readLoading;
    case "error":
      return t[`mockError_${state.code}`];
    case "ready":
      return t[`readability_${state.response.readability}`];
  }
}

type SegmentsProps = {
  reading: NoticeResponse;
  evidence: NoticeAction | null;
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
  t: Messages;
};

function Segments({ reading, evidence, isOpen, onToggle, t }: SegmentsProps) {
  const { fixtureId, locale, segments } = reading;
  const forMachines = new Set(
    POSTERS[fixtureId]
      .filter(({ addressedToMachines }) => addressedToMachines)
      .map(({ segmentId }) => segmentId),
  );
  return (
    <details
      className="more"
      data-testid="segments"
      open={isOpen}
      onToggle={(event) => onToggle(event.currentTarget.open)}
    >
      <summary>
        <h3>{t.originalTitle}</h3>
      </summary>
      <p className="fine-print">{locale === "ja" ? t.originalOnly : t.translationNote}</p>
      <ol className="segments">
        {segments.map((segment) => (
          <li
            key={segment.segmentId}
            data-segment={segment.segmentId}
            data-highlighted={segment.segmentId === evidence?.segmentId}
            tabIndex={-1}
          >
            <span className="segment-id">{segment.segmentId}</span>
            {segment.legible ? (
              <dl>
                <dt>{t.originalLabel}</dt>
                <dd lang="ja">
                  <Original segment={segment} evidence={evidence} />
                </dd>
                {locale !== "ja" && (
                  <>
                    <dt>{t.translationLabel}</dt>
                    <dd lang={HTML_LANG[locale]}>{segment.translation}</dd>
                  </>
                )}
              </dl>
            ) : (
              <p>{t.segmentIllegible}</p>
            )}
            {forMachines.has(segment.segmentId) && (
              <p className="machine-line">{t.machineLine}</p>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Marks the quoted words of the selected card inside the original line. */
function Original({
  segment: { segmentId, original },
  evidence,
}: {
  segment: NoticeSegment;
  evidence: NoticeAction | null;
}) {
  if (evidence?.segmentId !== segmentId) return original;
  const start = original.indexOf(evidence.quote);
  return (
    <>
      {original.slice(0, start)}
      <mark>{evidence.quote}</mark>
      {original.slice(start + evidence.quote.length)}
    </>
  );
}

type ActionsProps = {
  actions: NoticeAction[];
  evidence: NoticeAction | null;
  t: Messages;
  onShow: (action: NoticeAction) => void;
};

function Actions({ actions, evidence, t, onShow }: ActionsProps) {
  return (
    <section aria-labelledby="actions-title">
      <h3 id="actions-title">{t.actionsTitle}</h3>
      {actions.length === 0 ? (
        <p>{t.actionsNone}</p>
      ) : (
        <>
          <p className="fine-print">{t.actionsNote}</p>
          <ul className="action-cards">
            {actions.map((action) => (
              <li key={`${action.code} ${action.segmentId}`} data-action={action.code}>
                <p>{t[`action_${action.code}`]}</p>
                <blockquote lang="ja">{action.quote}</blockquote>
                <button
                  type="button"
                  aria-pressed={action === evidence}
                  onClick={() => onShow(action)}
                >
                  {format(t.actionShow, { segment: action.segmentId })}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

type ComparisonProps = { reading: NoticeResponse; lookup: LookupState; t: Messages };

/** Lists what the notice mentions next to the lookup result, and never combines the two. */
function Comparison({ reading, lookup, t }: ComparisonProps) {
  const mentioned = hazardSchema.options
    .map((hazard) => ({
      hazard,
      segmentIds: reading.hazardMentions
        .filter((mention) => mention.hazard === hazard)
        .map(({ segmentId }) => segmentId),
    }))
    .filter(({ segmentIds }) => segmentIds.length > 0);
  const facts = lookup.kind === "ready" ? lookup.response.facts : [];

  return (
    <details className="more" data-testid="comparison">
      <summary>
        <h3>{t.compareTitle}</h3>
      </summary>
      {mentioned.length === 0 ? (
        <p>{t.compareNone}</p>
      ) : (
        <>
          <p className="fine-print">{t.compareNote}</p>
          {mentioned.map(({ hazard, segmentIds }) => (
            <dl key={hazard} className="comparison">
              <dt>{t.compareNotice}</dt>
              <dd>
                {format(t.compareMentioned, {
                  hazard: t[`learnName_${hazard}`],
                  segments: segmentIds.join(", "),
                })}
              </dd>
              <dt>{t.comparePoint}</dt>
              {lookup.kind !== "ready" && <dd>{t.compareNoPoint}</dd>}
              {facts
                .filter((fact) => fact.hazard === hazard)
                .map((fact) => (
                  <dd key={fact.factId}>
                    {t[`hazard_${hazard}`]}: {t[`status_${fact.status}`]}
                    {fact.category && ` (${t[fact.category.labelKey]})`}
                  </dd>
                ))}
            </dl>
          ))}
        </>
      )}
    </details>
  );
}
