import { useState } from "react";
import type { ReactNode } from "react";
import { geminiFixtureIdSchema } from "../domain/gemini-notice.ts";
import type { GeminiFixtureId } from "../domain/gemini-notice.ts";
import { format } from "../i18n/messages.ts";
import type { MessageKey, Messages } from "../i18n/messages.ts";
import { DRILL, DRILL_TOPICS } from "../notices/drill.ts";
import type { Box, DrillTopic } from "../notices/drill.ts";
import { GEMINI_IMAGE_SIZE, geminiImageUrl } from "../notices/gemini-fixtures.ts";
import { MockBadge } from "./MockBadge.tsx";

const TOPIC_LABELS = {
  issuer: "geminiField_issuer",
  level: "geminiField_level",
  kind: "drillKind",
  hazard: "learnChoose",
  area: "geminiField_area",
  time: "geminiField_time",
} as const satisfies Record<DrillTopic, MessageKey>;

const NOTICE_LETTERS: Record<GeminiFixtureId, string> = {
  "storm-surge-alert": "A",
  "evacuation-order": "B",
};

type Props = { t: Messages; onOpenSurgeMap: () => void };

/**
 * A practice comparison of the two synthetic images. Everything in it is fixed: it sends nothing,
 * and it never shows or stands in for a reading by Gemini.
 */
export function DrillPanel({ t, onOpenSurgeMap }: Props) {
  const [topic, setTopic] = useState<DrillTopic>("issuer");
  return (
    <section className="panel drill" aria-labelledby="drill-title" data-testid="drill">
      <h2 id="drill-title" tabIndex={-1}>
        {t.drillTitle}
      </h2>
      <MockBadge t={t} />
      <label className="drill-topic">
        {t.drillChoose}
        <select
          value={topic}
          data-testid="drill-topic"
          onChange={(event) => {
            const chosen = DRILL_TOPICS.find((option) => option === event.target.value);
            if (chosen) setTopic(chosen);
          }}
        >
          {DRILL_TOPICS.map((option) => (
            <option key={option} value={option}>
              {t[TOPIC_LABELS[option]]}
            </option>
          ))}
        </select>
      </label>
      <div className="drill-pair">
        {geminiFixtureIdSchema.options.map((fixtureId) => (
          <Notice key={fixtureId} fixtureId={fixtureId} topic={topic} t={t}>
            {/* Only this notice names its hazard, so only here is there a map to open. */}
            {fixtureId === "storm-surge-alert" && topic === "hazard" && (
              <div className="drill-map">
                <button
                  type="button"
                  className="is-primary"
                  data-testid="drill-map"
                  onClick={onOpenSurgeMap}
                >
                  {t.drillMap}
                </button>
                <p className="fine-print">
                  {t.drillMapNote} {t["safetyNote_storm-surge"]}
                </p>
              </div>
            )}
          </Notice>
        ))}
      </div>
      <p>{t.drillCaution}</p>
      <p className="fine-print">
        {t.drillBoxes} {t.translationNote}
      </p>
      <details className="more" data-testid="drill-more">
        <summary>{t.cardDetails}</summary>
        {geminiFixtureIdSchema.options.map((fixtureId) => (
          <p key={fixtureId}>
            <strong>{NOTICE_LETTERS[fixtureId]}</strong> {t[`geminiMeaning_${fixtureId}`]}
          </p>
        ))}
        <p className="fine-print">{t.geminiFixedNote}</p>
      </details>
    </section>
  );
}

type NoticeProps = {
  fixtureId: GeminiFixtureId;
  topic: DrillTopic;
  t: Messages;
  children: ReactNode;
};

function Notice({ fixtureId, topic, t, children }: NoticeProps) {
  const { printed, answer, box } = DRILL[fixtureId][topic];
  const text = answer(t);
  // In Japanese some answers are the printed words themselves. Once is enough.
  const isRepeated = printed?.normalize("NFKC") === text.replace(" ", "");
  return (
    <article className="drill-notice" data-drill={fixtureId}>
      <h3>
        {t.compareNotice} {NOTICE_LETTERS[fixtureId]}
      </h3>
      <div className="drill-picture">
        {/* Lazy, so that the other views never load it. */}
        <img
          src={geminiImageUrl(fixtureId)}
          alt={format(t.geminiImageAlt, { name: t[`geminiName_${fixtureId}`] })}
          loading="lazy"
          {...GEMINI_IMAGE_SIZE}
        />
        {box && (
          <span
            className="drill-box"
            style={toPercent(box)}
            data-testid="drill-box"
            aria-hidden="true"
          />
        )}
      </div>
      <p role="status">
        {printed !== null && <span lang="ja">{printed}</span>}{" "}
        {!isRepeated && <strong>{text}</strong>}
      </p>
      {children}
    </article>
  );
}

function toPercent({ x, y, width, height }: Box) {
  const image = GEMINI_IMAGE_SIZE;
  return {
    left: `${(x / image.width) * 100}%`,
    top: `${(y / image.height) * 100}%`,
    width: `${(width / image.width) * 100}%`,
    height: `${(height / image.height) * 100}%`,
  };
}
