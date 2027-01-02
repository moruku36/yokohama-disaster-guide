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

test("the app offers exactly twelve languages, each with its own name and an HTML language", () => {
  assert.deepEqual(LOCALE_NAMES, {
    ja: "日本語",
    "ja-easy": "やさしい日本語",
    en: "English",
    "zh-Hans": "简体中文",
    "zh-Hant": "繁體中文",
    ko: "한국어",
    vi: "Tiếng Việt",
    ne: "नेपाली",
    fil: "Filipino",
    id: "Bahasa Indonesia",
    my: "မြန်မာဘာသာ",
    es: "Español",
  });
  assert.deepEqual([...LOCALES], Object.keys(LOCALE_NAMES));
  assert.deepEqual(localeSchema.options, [...LOCALES]);
  assert.deepEqual(HTML_LANG, {
    ja: "ja",
    "ja-easy": "ja",
    en: "en",
    "zh-Hans": "zh-Hans",
    "zh-Hant": "zh-Hant",
    ko: "ko",
    vi: "vi",
    ne: "ne",
    fil: "fil",
    id: "id",
    my: "my",
    es: "es",
  });
  assert.equal(new Set(Object.values(LOCALE_NAMES)).size, LOCALES.length);
  for (const other of ["zh", "zh-TW", "tl", "fr", ""]) {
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
    // Kana, characters that only simplified Chinese uses, and mainland terms for data and app.
    "zh-Hant": {
      own: han,
      foreign:
        /[\u3041-\u3096\u30a1-\u30fa滨灾图区数据这无认确网为码个级报备择选过时间会开关发显从没颜层标处东变动种类输]|數據|信息|應用(?!程式)/,
    },
    // Digits stay ASCII, so that depths and dates read the same everywhere.
    ne: {
      own: /\p{Script=Devanagari}/u,
      foreign: /[\u3041-\u3096\u30a1-\u30fa\u0966-\u096f]|\p{Script=Han}/u,
    },
    my: {
      own: /\p{Script=Myanmar}/u,
      foreign: /[\u3041-\u3096\u30a1-\u30fa\u1040-\u1049]|\p{Script=Han}/u,
    },
  } as const;
  for (const locale of ["zh-Hans", "ko", "vi", "zh-Hant", "ne", "my"] as const) {
    for (const key of keys) {
      const message = MESSAGES[locale][key];
      assert.notEqual(message, MESSAGES.en[key], `${locale}.${key}`);
      assert.match(message, scripts[locale].own, `${locale}.${key}`);
      assert.doesNotMatch(message, scripts[locale].foreign, `${locale}.${key}`);
    }
  }
});

test("no Filipino, Indonesian, or Spanish message is left in another language", () => {
  // These share the Latin script with English, so their common short words tell them apart.
  const own = {
    fil: /\b(ang|ng|mga|sa|na|hindi|ay|ito|kung|walang|may|para|lang|pa|at)\b/i,
    id: /\b(yang|dan|di|ini|itu|tidak|belum|dari|dalam|untuk|dengan|pada|ke|atau|akan|ada|bukan|karena|jika|hanya)\b/i,
    es: /\b(el|la|los|las|un|una|de|del|en|no|que|y|o|con|sin|para|por|se|su|al|a)\b/i,
  } as const;
  const english = /\b(the|of|and|is|not|this|with|for|are|was|from|has|have)\b/i;
  /** "Tsunami" alone is the right word in all of them. */
  const sameWord = new Set<MessageKey>([
    "mapHazard_tsunami",
    "hazard_tsunami",
    "learnName_tsunami",
  ]);
  for (const locale of ["fil", "id", "es"] as const) {
    for (const key of keys) {
      const message = MESSAGES[locale][key];
      const label = `${locale}.${key}`;
      if (sameWord.has(key)) assert.equal(message, "Tsunami", label);
      else assert.notEqual(message, MESSAGES.en[key], label);
      assert.doesNotMatch(message, /[\u3041-\u3096\u30a1-\u30fa]|\p{Script=Han}/u, label);
      assert.doesNotMatch(message, english, label);
      const words = message.replace(/\{\w+\}/g, "").match(/\p{L}{2,}/gu) ?? [];
      if (words.length >= 8) assert.match(message, own[locale], label);
    }
  }
});

test("depths and limits carry the same numbers in every language", () => {
  // Vietnamese, Indonesian, and Spanish write 0,5 for 0.5.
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
    "zh-Hant": /安全的|很安全|(?<!表示)沒有(危險|災害風險)|無需避難|請(立即|馬上|盡快)?(避難|撤離|疏散)|正在開放|已開放/,
    ne: /सुरक्षित|(खतरा|जोखिम) छैन(?! भन्ने होइन)|शरण लिनुहोस्|भाग्नुहोस्|खाली गर्नुहोस्|शरण लिनु (पर्दैन|आवश्यक छैन)|खुला छ(?! कि)/,
    fil: /\bligtas\b|(?<!nangangahulugang )walang (panganib|peligro)|lumikas (na|kayo|agad)|hindi kailangang lumikas|bukas ngayon/i,
    id: /\baman\b|(?<!berarti )tidak ada (bahaya|risiko)|segera mengungsi|(silakan|harap|harus) (mengungsi|evakuasi)|tidak perlu (mengungsi|evakuasi)|sedang dibuka/i,
    my: /ဘေးကင်း|လုံခြုံ|အန္တရာယ်\s?မရှိ(?!ဟု မဆိုလို)|ရွှေ့ပြောင်းပါ|ထွက်ပြေးပါ|ရွှေ့ပြောင်းရန် မလို|ယခု ဖွင့်ထား/,
    es: /\bsegur[oa]s?\b|(?<!que )no (hay|existe) (peligro|riesgo)|evacúe|no (es necesario|hace falta|necesita) evacuar|está abierto/i,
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
    "zh-Hant": /並不表示不會淹水/,
    ne: /यसको अर्थ त्यहाँ डुबान हुँदैन भन्ने होइन/,
    fil: /nangangahulugang hindi babahain ang lugar/,
    id: /tidak berarti tempat itu tidak akan tergenang/,
    my: /ရေမလွှမ်းနိုင်ဟု မဆိုလိုပါ/,
    es: /no significa que el lugar no se vaya a inundar/,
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
    "zh-Hant": [/僅為帷子川的洪水/, /不含海嘯/, /風暴潮/, /不是目前的警報/, /預報/, /沒有顏色的地方也可能有危險/],
    ne: [
      /काताबिरा नदीको बाढीको मात्र/,
      /सुनामी/,
      /तुफानी ज्वार समावेश छैन/,
      /अहिलेको चेतावनी/,
      /पूर्वानुमान होइन/,
      /रङ नभएको ठाउँमा पनि खतरा हुन सक्छ/,
    ],
    fil: [
      /Senaryo lang ito ng baha ng Ilog Katabira/,
      /Hindi kasama ang tsunami/,
      /daluyong ng bagyo/,
      /babala/,
      /pagtataya/,
      /Maaari ding mapanganib ang mga lugar na walang kulay/,
    ],
    id: [
      /Hanya skenario banjir Sungai Katabira/,
      /Tidak mencakup tsunami/,
      /gelombang badai/,
      /bukan peringatan/,
      /prakiraan saat ini/,
      /tanpa warna juga bisa berbahaya/,
    ],
    my: [
      /Katabira မြစ်ရေကြီးမှု ယူဆချက်သာ/,
      /ဆူနာမီ/,
      /မုန်တိုင်းဒီရေ မပါဝင်ပါ/,
      /လက်ရှိ သတိပေးချက်/,
      /မှန်းချက် မဟုတ်ပါ/,
      /အရောင်မရှိသောနေရာများလည်း အန္တရာယ်ရှိနိုင်ပါသည်/,
    ],
    es: [
      /Solo es el escenario de inundación del río Katabira/,
      /No incluye tsunamis/,
      /marejadas ciclónicas/,
      /alerta/,
      /pronóstico actual/,
      /sin color también pueden ser peligrosos/,
    ],
  };
  const hidden: Record<Locale, RegExp> = {
    ja: /安全という意味ではありません/,
    "ja-easy": /安全（あんぜん）という 意味（いみ）では ありません/,
    en: /does not mean there is no hazard/,
    "zh-Hans": /并不表示没有危险/,
    ko: /위험이 없다는 뜻은 아닙니다/,
    vi: /không có nghĩa là không có nguy hiểm/,
    "zh-Hant": /並不表示沒有危險/,
    ne: /यसको अर्थ खतरा छैन भन्ने होइन/,
    fil: /nangangahulugang walang panganib/,
    id: /tidak berarti tidak ada bahaya/,
    my: /အန္တရာယ်မရှိဟု မဆိုလိုပါ/,
    es: /no significa que no haya peligro/,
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
    "zh-Hant": {
      note: [/不是目前的警報或預報/, /沒有顏色的地方也可能有危險/],
      hidden: /並不表示沒有危險/,
    },
    ne: {
      note: [/अहिलेको चेतावनी वा पूर्वानुमान होइन/, /रङ नभएको ठाउँमा पनि खतरा हुन सक्छ/],
      hidden: /यसको अर्थ खतरा छैन भन्ने होइन/,
    },
    fil: {
      note: [
        /Hindi ito kasalukuyang babala o pagtataya/,
        /Maaari ding mapanganib ang mga lugar na walang kulay/,
      ],
      hidden: /nangangahulugang walang panganib/,
    },
    id: {
      note: [/Bukan peringatan atau prakiraan saat ini/, /tanpa warna juga bisa berbahaya/],
      hidden: /tidak berarti tidak ada bahaya/,
    },
    my: {
      note: [
        /လက်ရှိ သတိပေးချက်/,
        /မှန်းချက် မဟုတ်ပါ/,
        /အရောင်မရှိသောနေရာများလည်း အန္တရာယ်ရှိနိုင်ပါသည်/,
      ],
      hidden: /အန္တရာယ်မရှိဟု မဆိုလိုပါ/,
    },
    es: {
      note: [/No es una alerta ni un pronóstico actual/, /sin color también pueden ser peligrosos/],
      hidden: /no significa que no haya peligro/,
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
    "zh-Hant": { surge: /大致/, tsunami: /可能比這更大/, landslide: /不能作為/ },
    ne: { surge: /अन्दाजी/, tsunami: /यसभन्दा ठूलो हुन सक्छ/, landslide: /आधार बनाउन मिल्दैन/ },
    fil: {
      surge: /Tinataya lang ang posisyon/,
      tsunami: /mas malaki/,
      landslide: /hindi magagamit na batayan/,
    },
    id: { surge: /perkiraan/, tsunami: /lebih besar/, landslide: /tidak dapat dijadikan dasar/ },
    my: {
      surge: /အကြမ်းဖျင်း/,
      tsunami: /ဤထက် ပိုကြီးနိုင်ပါသည်/,
      landslide: /အထောက်အထားအဖြစ် မသုံးနိုင်ပါ/,
    },
    es: { surge: /aproximadas/, tsunami: /puede ser mayor/, landslide: /no sirve como prueba/ },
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
    "zh-Hant": /尚未經過/,
    ne: /अझै जाँचेका छैनन्/,
    fil: /hindi pa nasusuri/,
    id: /belum diperiksa/,
    my: /မစစ်ဆေးရသေးပါ/,
    es: /aún no han sido revisados/,
  };
  for (const locale of LOCALES) {
    assert.match(MESSAGES[locale].mockBadge, /MOCK.*Gemini API/);
    assert.match(MESSAGES[locale].translationNote, unreviewed[locale]);
  }
});

test("every language warns that a level 4 warning is no reason to wait for an order", () => {
  const noWaiting: Record<Locale, RegExp> = {
    ja: /待ってよいという意味ではありません/,
    "ja-easy": /待（ま）って いい という 意味（いみ）では ありません/,
    en: /does not mean “wait for an evacuation order”/,
    "zh-Hans": /并不表示可以等到/,
    ko: /기다려도 된다는 뜻이 아닙니다/,
    vi: /không có nghĩa là có thể chờ/,
    "zh-Hant": /並不表示可以等到/,
    ne: /पर्खिए हुन्छ भन्ने होइन/,
    fil: /hindi nangangahulugang puwedeng hintayin/,
    id: /tidak berarti boleh menunggu/,
    my: /စောင့်နိုင်သည်ဟု မဆိုလိုပါ/,
    es: /no significa que se pueda esperar/,
  };
  for (const locale of LOCALES) {
    assert.match(MESSAGES[locale].drillCaution, noWaiting[locale], locale);
    // The boxes are fixed, and no AI found them.
    assert.match(MESSAGES[locale].drillBoxes, /AI|IA/, locale);
    for (const key of keys) assert.doesNotMatch(MESSAGES[locale][key], /\bnull\b/i, `${locale}.${key}`);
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
    "zh-Hant": "Nishi-ku",
    ne: "Nishi-ku",
    fil: "Nishi-ku",
    id: "Nishi-ku",
    my: "Nishi-ku",
    es: "Nishi-ku",
  };
  for (const locale of LOCALES) {
    assert.equal(wardLabel(locale, "14103", "西区"), expected[locale]);
    assert.equal(wardLabel(locale, "99999", "架空区"), "架空区");
  }
});
