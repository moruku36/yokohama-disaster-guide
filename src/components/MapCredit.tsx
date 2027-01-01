import type { ClientRelease } from "../domain/release.ts";
import type { Messages } from "../i18n/messages.ts";
import { DATASET_SHORT_CREDIT, MINIATURE_CREDITS } from "../miniature/credits.ts";

type Props = { release: ClientRelease; isFlat: boolean; t: Messages };

/** One line directly below the map, always visible: only the sources of the map being shown. */
export function MapCredit({ release, isFlat, t }: Props) {
  const datasets = release.datasets.filter(({ role }) => isFlat || role === "flood");
  return (
    <div className="map-credit" data-testid="map-credit">
      <span>{t.creditLabel}</span>
      <ul lang="ja">
        {!isFlat &&
          MINIATURE_CREDITS.map(({ id, short, url }) => (
            <li key={id}>
              <a href={url}>{short}</a>
            </li>
          ))}
        {datasets.map(({ datasetId, role, sourceUrl }) => (
          <li key={datasetId}>
            <a href={sourceUrl}>{DATASET_SHORT_CREDIT[role]}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
