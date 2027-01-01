import assert from "node:assert/strict";
import { test } from "node:test";
import { localeSchema } from "../../src/domain/schema.ts";
import {
  HTML_LANG,
  LOCALES,
  LOCALE_NAMES,
  MESSAGES,
  format,
  wardLabel,
} from "../../src/i18n/messages.ts";
import type { Locale, MessageKey } from "../../src/i18n/messages.ts";

const keys = Object.keys(MESSAGES.ja) as MessageKey[];
const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(String).sort();

test("the app offers exactly six languages, each with a name and an HTML language", () => {
  assert.deepEqual([...LOCALES], ["ja", "ja-easy", "en", "zh-Hans", "ko", "vi"]);
  assert.deepEqual(localeSchema.options, [...LOCALES]);
  assert.deepEqual(HTML_LANG, {
    ja: "ja",
    "ja-easy": "ja",
    en: "en",
    "zh-Hans": "zh-Hans",
    ko: "ko",
    vi: "vi",
  });
  assert.equal(new Set(Object.values(LOCALE_NAMES)).size, LOCALES.length);
  for (const other of ["zh", "zh-Hant", "fr", ""]) {
    assert.equal(localeSchema.safeParse(other).success, false, other);
  }
});

test("every language has every message with the same placeholders", () => {
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(MESSAGES[locale]).sort(), [...keys].sort());
    for (const key of keys) {
      assert.notEqual(MESSAGES[locale][key].trim(), "", `${locale}.${key}`);
      assert.deepEqual(
        placeholders(MESSAGES[locale][key]),
        placeholders(MESSAGES.ja[key]),
        `${locale}.${key}`,
      );
    }
  }
});

test("no message in a new language is left in English or Japanese", () => {
  const kana = /[\u3041-\u3096\u30a1-\u30fa]/;
  const han = /\p{Script=Han}/u;
  /** What every message of the language must contain, and what none may. */
  const scripts = {
    "zh-Hans": { own: han, foreign: kana },
    ko: { own: /\p{Script=Hangul}/u, foreign: /[\u3041-\u3096\u30a1-\u30fa]|\p{Script=Han}/u },
    // Every Vietnamese message here happens to need at least one accented letter.
    vi: { own: /[\u00c0-\u024f\u1ea0-\u1ef9]/, foreign: /[\u3041-\u3096\u30a1-\u30fa]|\p{Script=Han}/u },
  } as const;
  for (const locale of ["zh-Hans", "ko", "vi"] as const) {
    for (const key of keys) {
      const message = MESSAGES[locale][key];
      assert.notEqual(message, MESSAGES.en[key], `${locale}.${key}`);
      assert.match(message, scripts[locale].own, `${locale}.${key}`);
      assert.doesNotMatch(message, scripts[locale].foreign, `${locale}.${key}`);
    }
  }
});

test("depths and limits carry the same numbers in every language", () => {
  // Vietnamese writes 0,5 for 0.5.
  const numbers = (text: string) =>
    text.normalize("NFKC").replace(/(\d),(\d)/g, "$1.$2").match(/\d+(?:\.\d+)?/g);
  const numeric = keys.filter(
    (key) => key.startsWith("depthRank") || key === "uncertaintyLabel" || key === "marginNote",
  );
  assert.equal(numeric.length, 8);
  for (const locale of LOCALES) {
    for (const key of numeric) {
      assert.deepEqual(numbers(MESSAGES[locale][key]), numbers(MESSAGES.ja[key]), `${locale}.${key}`);
    }
  }
});

test("no message claims safety, gives an evacuation order, or reports a live status", () => {
  const forbidden: Record<Locale, RegExp> = {
    ja: /安全です|安全な場所|危険はありません|避難不要|避難してください|逃げてください|開設中|開設しています/,
    "ja-easy": /安全です|安全な|危険は ありません|逃げて ください|避難して ください/,
    en: /\bsafe\b|no risk|evacuate (now|to)|currently open|is open now\./i,
    "zh-Hans": /安全的|很安全|(?<!表示)没有(危险|灾害风险)|无需避难|请(立即|马上|尽快)?(避难|撤离|疏散)|正在开放|已开放/,
    ko: /안전합니다|안전한|위험이 없습니다|위험은 없습니다|대피하세요|대피하십시오|대피할 필요|개방 중/,
    vi: /an toàn|(?<!nghĩa là )không có (nguy hiểm|nguy cơ)|hãy sơ tán|không cần sơ tán|đang mở cửa/i,
  };
  for (const locale of LOCALES) {
    for (const key of keys) {
      for (const pattern of new Set([forbidden[locale], forbidden.en])) {
        assert.doesNotMatch(MESSAGES[locale][key], pattern, `${locale}.${key}`);
      }
    }
  }
});

test("a point without a polygon is never described as dry", () => {
  const disclaimers: Record<Locale, RegExp> = {
    ja: /浸水しないという意味ではありません/,
    "ja-easy": /ない という 意味(（いみ）)?では ありません/,
    en: /does not mean .* will stay dry/,
    "zh-Hans": /并不表示不会被淹/,
    ko: /침수되지 않는다는 뜻은 아닙니다/,
    vi: /không có nghĩa là nơi đó sẽ không bị ngập/,
  };
  for (const locale of LOCALES) {
    assert.match(MESSAGES[locale].detail_coverage_unknown, disclaimers[locale]);
    assert.match(MESSAGES[locale].legendNoColor, disclaimers[locale]);
    assert.match(MESSAGES[locale].topologyWarning, disclaimers[locale]);
    assert.match(MESSAGES[locale].detail_quarantined, disclaimers[locale]);
    // The short card text stands alone until the details are opened.
    assert.match(MESSAGES[locale].brief_coverage_unknown, disclaimers[locale]);
    assert.match(MESSAGES[locale].brief_quarantined, disclaimers[locale]);
  }
});

test("the one visible safety note keeps every limit of the map", () => {
  /** River, tsunami, storm surge, live warning, forecast, and what missing colour means. */
  const limits: Record<Locale, RegExp[]> = {
    ja: [/帷子川の洪水だけ/, /津波/, /高潮/, /警報/, /予報ではありません/, /色がなくても安全とは限りません/],
    "ja-easy": [
      /帷子川.*洪水（こうずい）だけ/,
      /津波/,
      /高潮/,
      /警報/,
      /予報（よほう）では ありません/,
      /色（いろ）が なくても、安全（あんぜん）とは かぎりません/,
    ],
    en: [
      /Katabira River flood scenario only/,
      /Not tsunami/,
      /storm surge/,
      /live warning/,
      /forecast/,
      /without colour can still be dangerous/,
    ],
    "zh-Hans": [/仅为帷子川的洪水/, /不含海啸/, /风暴潮/, /不是当前的警报/, /预报/, /没有颜色的地方也可能有危险/],
    ko: [/가타비라강 홍수만/, /쓰나미/, /폭풍 해일/, /경보/, /예보가 아닙니다/, /색이 없는 곳도 위험할 수 있습니다/],
    vi: [
      /Chỉ là kịch bản lũ của sông Katabira/,
      /Không phải sóng thần/,
      /nước dâng do bão/,
      /cảnh báo/,
      /dự báo hiện tại/,
      /không có màu vẫn có thể nguy hiểm/,
    ],
  };
  const hidden: Record<Locale, RegExp> = {
    ja: /安全という意味ではありません/,
    "ja-easy": /安全（あんぜん）という 意味（いみ）では ありません/,
    en: /does not mean there is no hazard/,
    "zh-Hans": /并不表示没有危险/,
    ko: /위험이 없다는 뜻은 아닙니다/,
    vi: /không có nghĩa là không có nguy hiểm/,
  };
  for (const locale of LOCALES) {
    for (const limit of limits[locale]) {
      assert.match(MESSAGES[locale].safetyNote, limit, locale);
    }
    assert.match(MESSAGES[locale].floodHidden, hidden[locale]);
  }
});

test("the note of every displayed hazard keeps its own limits", () => {
  /** No live warning, no forecast, missing colour, and what "hidden" does not mean. */
  const common: Record<Locale, { note: RegExp[]; hidden: RegExp }> = {
    ja: {
      note: [/警報・予報ではありません/, /色がなくても安全とは限りません/],
      hidden: /安全という意味ではありません/,
    },
    "ja-easy": {
      note: [
        /警報（けいほう）・予報（よほう）では ありません/,
        /色（いろ）が なくても、安全（あんぜん）とは かぎりません/,
      ],
      hidden: /安全（あんぜん）という 意味（いみ）では ありません/,
    },
    en: {
      note: [/Not a live warning or forecast/, /without colour can still be dangerous/],
      hidden: /does not mean there is no hazard/,
    },
    "zh-Hans": {
      note: [/不是当前的警报或预报/, /没有颜色的地方也可能有危险/],
      hidden: /并不表示没有危险/,
    },
    ko: {
      note: [/경보·예보가 아/, /색이 없는 곳도 위험할 수 있습니다/],
      hidden: /위험이 없다는 뜻은 아닙니다/,
    },
    vi: {
      note: [/Không phải cảnh báo hay dự báo hiện tại/, /không có màu vẫn có thể nguy hiểm/],
      hidden: /không có nghĩa là không có nguy hiểm/,
    },
  };
  /** Approximate position, a larger real tsunami, and no use as legal evidence. */
  const own: Record<Locale, { surge: RegExp; tsunami: RegExp; landslide: RegExp }> = {
    ja: { surge: /概略/, tsunami: /大きい場合/, landslide: /根拠には使えません/ },
    "ja-easy": { surge: /だいたい/, tsunami: /もっと 大きい/, landslide: /使（つか）えません/ },
    en: { surge: /approximate/, tsunami: /can be larger/, landslide: /not valid for .* legal/ },
    "zh-Hans": { surge: /大致/, tsunami: /可能比这更大/, landslide: /不能作为/ },
    ko: { surge: /대략적/, tsunami: /클 수 있습니다/, landslide: /근거로 쓸 수 없습니다/ },
    vi: { surge: /gần đúng/, tsunami: /lớn hơn/, landslide: /không dùng làm căn cứ/ },
  };
  for (const locale of LOCALES) {
    const t = MESSAGES[locale];
    for (const hazard of ["storm-surge", "tsunami", "landslide"] as const) {
      for (const limit of common[locale].note) {
        assert.match(t[`safetyNote_${hazard}`], limit, `${locale} ${hazard}`);
      }
      assert.match(t[`hidden_${hazard}`], common[locale].hidden, `${locale} ${hazard}`);
    }
    assert.match(t["safetyNote_storm-surge"], own[locale].surge, locale);
    assert.match(t.safetyNote_tsunami, own[locale].tsunami, locale);
    assert.match(t.safetyNote_landslide, own[locale].landslide, locale);
    assert.match(t["limits_storm-surge"], /JGD2000/, locale);
    assert.match(t.limits_tsunami, /2020.*\{count\}/, locale);
    assert.match(t.limits_landslide, /2025/, locale);
  }
});

test("every language says MOCK, names the unconnected API, and admits the missing review", () => {
  const unreviewed: Record<Locale, RegExp> = {
    ja: /確認はまだ/,
    "ja-easy": /まだ たしかめて いません/,
    en: /not been reviewed/,
    "zh-Hans": /尚未经过/,
    ko: /아직 받지 않았습니다/,
    vi: /chưa được/,
  };
  for (const locale of LOCALES) {
    assert.match(MESSAGES[locale].mockBadge, /MOCK.*Gemini API/);
    assert.match(MESSAGES[locale].translationNote, unreviewed[locale]);
  }
});

test("format fills known placeholders and ward names follow the language", () => {
  assert.equal(format("{margin}m / {other}", { margin: 30 }), "30m / {other}");
  const expected: Record<Locale, string> = {
    ja: "西区",
    "ja-easy": "にしく",
    en: "Nishi Ward",
    "zh-Hans": "Nishi-ku",
    ko: "Nishi-ku",
    vi: "Nishi-ku",
  };
  for (const locale of LOCALES) {
    assert.equal(wardLabel(locale, "14103", "西区"), expected[locale]);
    assert.equal(wardLabel(locale, "99999", "架空区"), "架空区");
  }
});
