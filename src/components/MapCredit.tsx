import { EXTRA_DATASETS } from "../domain/extra-hazards.ts";
import type { MapHazard } from "../domain/map-hazard.ts";
import type { ClientRelease } from "../domain/release.ts";
import type { Messages } from "../i18n/messages.ts";
import {
  DATASET_SHORT_CREDIT,
  EXTRA_SHORT_CREDIT,
  MINIATURE_CREDITS,
} from "../miniature/credits.ts";

type Props = { release: ClientRelease; hazard: MapHazard; isFlat: boolean; t: Messages };

/** One line directly below the map, always visible: only the sources of the map being shown. */
export function MapCredit({ release, hazard, isFlat, t }: Props) {
  const datasets =
    hazard === "flood"
      ? release.datasets
          .filter(({ role }) => isFlat || role === "flood")
          .map(({ sourceUrl, role }) => ({ url: sourceUrl, short: DATASET_SHORT_CREDIT[role] }))
      : [{ url: EXTRA_DATASETS[hazard].sourceUrl, short: EXTRA_SHORT_CREDIT[hazard] }];
  const credits = isFlat ? datasets : [...MINIATURE_CREDITS, ...datasets];
  return (
    <div className="map-credit" data-testid="map-credit">
      <span>{t.creditLabel}</span>
      <ul lang="ja">
        {credits.map(({ url, short }) => (
          <li key={url}>
            <a href={url}>{short}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
