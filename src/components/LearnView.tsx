import { useState } from "react";
import { hazardSchema } from "../domain/schema.ts";
import type { Hazard } from "../domain/schema.ts";
import type { Messages } from "../i18n/messages.ts";
import { LEARN_SOURCE_URLS } from "../links.ts";
import { ICON_PATHS, Icon } from "./LayerSwitch.tsx";
import { LearnScene } from "./LearnScene.tsx";

const STEPS = [1, 2, 3] as const;

/** Fixed explanations of how each hazard works. Uses no hazard data, location, or request. */
export function LearnView({ t }: { t: Messages }) {
  const [hazard, setHazard] = useState<Hazard>("flood");
  return (
    <section className="learn" aria-labelledby="learn-title" data-testid="learn">
      <h2 id="learn-title" className="visually-hidden">
        {t.learnTitle}
      </h2>
      <div className="hazard-choice" role="group" aria-label={t.learnChoose}>
        {hazardSchema.options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === hazard}
            onClick={() => setHazard(option)}
          >
            <Icon path={ICON_PATHS[option]} />
            {t[`learnName_${option}`]}
          </button>
        ))}
      </div>
      <div className="learn-body">
        <figure className="scene">
          <p id="learn-badge" className="scene-badge">
            {t.learnBadge}
          </p>
          {/* The key restarts the short animation for each hazard. */}
          <LearnScene
            key={hazard}
            hazard={hazard}
            labelledBy="learn-badge learn-headline"
            describedBy="learn-steps"
          />
          <figcaption>{t.learnLimit}</figcaption>
        </figure>
        <div className="learn-text" aria-live="polite">
          <h3 id="learn-headline">{t[`learnHeadline_${hazard}`]}</h3>
          <ol id="learn-steps">
            {STEPS.map((step) => (
              <li key={step}>
                <span aria-hidden="true">{step}</span>
                <p>{t[`learnStep_${hazard}_${step}`]}</p>
              </li>
            ))}
          </ol>
          <p className="fine-print">
            {t.learnSourceNote}{" "}
            <a href={LEARN_SOURCE_URLS[hazard]}>{t[`learnSource_${hazard}`]}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
