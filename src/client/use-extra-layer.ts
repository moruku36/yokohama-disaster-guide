import { useEffect, useState } from "react";
import { EXTRA_DATASETS } from "../domain/extra-hazards.ts";
import type { MapHazard } from "../domain/map-hazard.ts";
import { projectExtraHazard } from "../miniature/overlay.ts";
import type { ExtraLayer } from "../miniature/overlay.ts";
import { loadExtraHazard } from "./extra-hazard-data.ts";

/** `layer` is null when the file could not be verified. */
type Settled = { hazard: MapHazard; layer: ExtraLayer | null };

/**
 * Null while the chosen hazard is loading, and always for the flood, which has its own data. The
 * result is compared with the choice on every render, so one hazard never appears under another.
 * Choosing a hazard again starts over, which is also how a failed download is retried.
 */
export function useExtraLayer(hazard: MapHazard): Settled | null {
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    if (hazard === "flood") return;
    const abort = new AbortController();
    loadExtraHazard(EXTRA_DATASETS[hazard], abort.signal)
      .then((data) => {
        if (!abort.signal.aborted) setSettled({ hazard, layer: projectExtraHazard(data) });
      })
      .catch(() => {
        if (!abort.signal.aborted) setSettled({ hazard, layer: null });
      });
    return () => {
      abort.abort();
      setSettled(null);
    };
  }, [hazard]);

  return settled?.hazard === hazard ? settled : null;
}
