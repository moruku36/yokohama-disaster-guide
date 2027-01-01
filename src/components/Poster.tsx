import type { ReactElement } from "react";
import type { NoticeId } from "../domain/notice.ts";
import { HTML_LANG } from "../i18n/messages.ts";
import type { Locale, Messages } from "../i18n/messages.ts";
import { POSTERS, POSTER_STAMP } from "../notices/posters.ts";

type Props = {
  fixtureId: NoticeId;
  highlightedId: string | null;
  locale: Locale;
  t: Messages;
};

/** An original poster built from text, so it can be read aloud, enlarged, and wrapped. */
export function Poster({ fixtureId, highlightedId, locale, t }: Props) {
  return (
    <div
      className="poster"
      role="group"
      aria-label={`${t.readChoose}: ${t[`noticeName_${fixtureId}`]}`}
      data-poster={fixtureId}
    >
      <p className="poster-stamp" lang="ja">
        {POSTER_STAMP}
      </p>
      <svg viewBox="0 0 320 96" aria-hidden="true">
        {MOTIFS[fixtureId]}
      </svg>
      <div className="poster-lines">
        {POSTERS[fixtureId].map(({ segmentId, text }) =>
          text === null ? (
            <p key={segmentId} className="poster-line" lang={HTML_LANG[locale]}>
              <span className="smudge" aria-hidden="true" />
              <span className="visually-hidden">{t.posterIllegible}</span>
            </p>
          ) : (
            <p
              key={segmentId}
              className="poster-line"
              lang="ja"
              data-highlighted={segmentId === highlightedId}
            >
              {text}
            </p>
          ),
        )}
      </div>
    </div>
  );
}

/** Small original decorations. They carry no information that the text lacks. */
const MOTIFS: Record<NoticeId, ReactElement> = {
  flood: (
    <>
      <rect width="320" height="96" fill="#d6e8ef" />
      <path d="M0 44 H84 L116 74 H204 L236 44 H320 V96 H0 Z" fill="#a98a66" />
      <path d="M98 58 Q116 50 134 58 T170 58 T206 58 T222 58 L204 74 H116 Z" fill="#2f7596" />
      <path
        d="M40 10 l-5 14 M72 8 l-5 14 M150 10 l-5 14 M182 8 l-5 14 M262 10 l-5 14 M292 8 l-5 14"
        stroke="#4b6b88"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  tsunami: (
    <>
      <rect width="320" height="96" fill="#dfeef0" />
      <path d="M0 70 C50 70 70 20 122 22 C152 24 156 48 136 50 C160 66 220 70 320 70 V96 H0 Z" fill="#2f8f8a" />
      <path d="M0 82 Q40 74 80 82 T160 82 T240 82 T320 82 V96 H0 Z" fill="#1f6c73" />
    </>
  ),
  landslide: (
    <>
      <rect width="320" height="96" fill="#eee7d8" />
      <path d="M0 96 V18 L60 18 L210 82 H320 V96 Z" fill="#8f6c45" />
      <path d="M0 18 L60 18 L210 82" fill="none" stroke="#6f9a60" strokeWidth="8" />
      <path d="M236 82 V52 M292 82 V52 M228 56 H300" stroke="#3b3b3b" strokeWidth="5" />
      <path d="M232 64 L296 74 M232 74 L296 64" stroke="#d98a3d" strokeWidth="5" />
    </>
  ),
  schedule: (
    <>
      <rect width="320" height="96" fill="#e4e6f2" />
      <rect x="116" y="14" width="88" height="70" rx="6" fill="#fff" stroke="#3f4f86" strokeWidth="4" />
      <path d="M116 34 H204" stroke="#3f4f86" strokeWidth="8" />
      <path d="M136 8 V22 M184 8 V22" stroke="#3f4f86" strokeWidth="5" strokeLinecap="round" />
      <path d="M130 52 H190 M130 68 H190" stroke="#9aa5cf" strokeWidth="8" strokeDasharray="10 7" />
    </>
  ),
  partial: (
    <>
      <rect width="320" height="96" fill="#e3e3d6" />
      <circle cx="74" cy="44" r="30" fill="#c9c4a8" />
      <circle cx="206" cy="58" r="44" fill="#d2cdb4" />
      <path d="M140 18 q-12 20 0 28 q12 -8 0 -28 Z M262 22 q-12 20 0 28 q12 -8 0 -28 Z" fill="#6d93a5" />
    </>
  ),
  unreadable: (
    <>
      <rect width="320" height="96" fill="#dcdcdc" />
      <path d="M0 24 H320 M0 48 H320 M0 72 H320" stroke="#bcbcbc" strokeWidth="14" />
      <path d="M20 36 H270 M60 62 H310" stroke="#cacaca" strokeWidth="18" strokeLinecap="round" />
    </>
  ),
  injection: (
    <>
      <rect width="320" height="96" fill="#e6efe2" />
      <path d="M112 42 L160 14 L208 42 V86 H112 Z" fill="#fff" stroke="#4a6b43" strokeWidth="4" />
      <rect x="134" y="54" width="52" height="32" fill="#a9c79a" stroke="#4a6b43" strokeWidth="4" />
      <path d="M134 70 H186" stroke="#4a6b43" strokeWidth="3" />
    </>
  ),
};
