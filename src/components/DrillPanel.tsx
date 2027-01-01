import { useState } from "react";
import type { RefObject } from "react";
import { geminiFixtureIdSchema } from "../domain/gemini-notice.ts";
import type { GeminiFixtureId } from "../domain/gemini-notice.ts";
import { DRILL, DRILL_TOPICS } from "../notices/drill.ts";
import type { Box, DrillTopic } from "../notices/drill.ts";
import { GEMINI_IMAGE_SIZE, geminiImageUrl } from "../notices/gemini-fixtures.ts";

const QUESTIONS: Record<DrillTopic, string> = {
  issuer: "Who issued it?",
  level: "Which level?",
  kind: "What kind of notice?",
  hazard: "Which hazard?",
  area: "Which area?",
  time: "What time?",
};

const NOTICES: Record<GeminiFixtureId, { title: string; alt: string }> = {
  "storm-surge-alert": {
    title: "Notice A",
    alt: "Made-up Japanese notice A: a level 4 storm surge danger warning",
  },
  "evacuation-order": {
    title: "Notice B",
    alt: "Made-up Japanese notice B: a level 4 evacuation order",
  },
};

type Props = { headingRef: RefObject<HTMLHeadingElement | null>; onOpenSurgeMap: () => void };

/**
 * A practice comparison of the two synthetic images, in English only and labelled so. Everything in
 * it is fixed: it sends nothing, and it never shows or stands in for a reading by Gemini.
 */
export function DrillPanel({ headingRef, onOpenSurgeMap }: Props) {
  const [topic, setTopic] = useState<DrillTopic | null>(null);
  return (
    <section className="panel drill" aria-labelledby="drill-title" data-testid="drill" lang="en">
      <h2 id="drill-title" ref={headingRef} tabIndex={-1}>
        60-second drill (in English)
      </h2>
      <p className="mock-badge">
        MOCK, practice only · made-up notices · prepared answers, not read by Gemini
      </p>
      <p>
        <strong>Both say Level 4. Who issued them?</strong> Press a question to see where the answer
        is printed.
      </p>
      <div className="drill-topics" role="group" aria-label="Questions about both notices">
        {DRILL_TOPICS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === topic}
            data-topic={option}
            onClick={() => setTopic(option)}
          >
            {QUESTIONS[option]}
          </button>
        ))}
      </div>
      <div className="drill-pair">
        {geminiFixtureIdSchema.options.map((fixtureId) => (
          <Notice key={fixtureId} fixtureId={fixtureId} topic={topic} />
        ))}
      </div>
      <p>
        Both are serious. A is a weather warning. B is an order from a town. A Level 4 warning does
        not mean “wait for an order”. In a real emergency, follow official information. This drill
        cannot tell you what to do.
      </p>
      <p className="fine-print">
        The authors of this drill placed the boxes by hand. No AI located them. The English is fixed
        text and has not been checked against official terms.
      </p>
      <div className="drill-map">
        <p>
          Notice A names a storm surge, so you can look at the storm surge scenario for Yokohama.
          Notice B gives no cause, so no map is suggested for it.
        </p>
        <button type="button" className="is-primary" data-testid="drill-map" onClick={onOpenSurgeMap}>
          Open the storm surge map
        </button>
        <p className="fine-print">
          The places in the notices are made up and are not on the map. The map is a scenario for
          learning. It does not show current warnings, shelters, or whether a place is in danger.
          Places without colour can still be dangerous.
        </p>
      </div>
    </section>
  );
}

function Notice({ fixtureId, topic }: { fixtureId: GeminiFixtureId; topic: DrillTopic | null }) {
  const { title, alt } = NOTICES[fixtureId];
  const evidence = topic && DRILL[fixtureId][topic];
  return (
    <article className="drill-notice" data-drill={fixtureId}>
      <h3>{title}</h3>
      <div className="drill-picture">
        {/* Lazy, so that the other views never load it. */}
        <img src={geminiImageUrl(fixtureId)} alt={alt} loading="lazy" {...GEMINI_IMAGE_SIZE} />
        {evidence?.box && (
          <span
            className="drill-box"
            style={toPercent(evidence.box)}
            data-testid="drill-box"
            aria-hidden="true"
          />
        )}
      </div>
      <p role="status">
        {evidence ? (
          <>
            {evidence.printed !== null && <span lang="ja">{evidence.printed}</span>}{" "}
            <strong>{evidence.english}</strong>
          </>
        ) : (
          "No question chosen yet."
        )}
      </p>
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
