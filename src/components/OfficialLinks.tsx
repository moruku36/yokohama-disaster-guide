import type { Messages } from "../i18n/messages.ts";
import { HAZARD_PORTAL_URL, YOKOHAMA_PORTAL_URL } from "../links.ts";

export function OfficialLinks({ t }: { t: Messages }) {
  return (
    <p className="official-links">
      <a href={YOKOHAMA_PORTAL_URL}>{t.officialPortal}</a>
      <a href={HAZARD_PORTAL_URL}>{t.hazardPortal}</a>
    </p>
  );
}
