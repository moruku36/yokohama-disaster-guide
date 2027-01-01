import type { Messages } from "../i18n/messages.ts";

/** Shown beside everything that stands in for Gemini. */
export function MockBadge({ t }: { t: Messages }) {
  return <p className="mock-badge">{t.mockBadge}</p>;
}

type ReplyOriginProps = { reply: { source: "mock"; servedModel: null }; t: Messages };

/** The origin fields of the reply itself. Folded, because the badge already says it in words. */
export function ReplyOrigin({ reply, t }: ReplyOriginProps) {
  return (
    <details className="more">
      <summary>{t.originDetails}</summary>
      <p className="fine-print" lang="en" data-testid="reply-origin">
        source: {reply.source} / servedModel: {String(reply.servedModel)}
      </p>
    </details>
  );
}
