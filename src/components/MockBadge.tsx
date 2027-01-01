import type { Messages } from "../i18n/messages.ts";

/** Shown beside everything that stands in for Gemini. */
export function MockBadge({ t }: { t: Messages }) {
  return <p className="mock-badge">{t.mockBadge}</p>;
}

/** Repeats the origin fields of the reply itself, so a result never appears without them. */
export function ReplyOrigin({ reply }: { reply: { source: "mock"; servedModel: null } }) {
  return (
    <p className="fine-print" lang="en" data-testid="reply-origin">
      source: {reply.source} / servedModel: {String(reply.servedModel)}
    </p>
  );
}
