import { es } from "./es.ts";
import { fil } from "./fil.ts";
import { id } from "./id.ts";
import { ko } from "./ko.ts";
import { my } from "./my.ts";
import { ne } from "./ne.ts";
import { vi } from "./vi.ts";
import { zhHans } from "./zh-hans.ts";
import { zhHant } from "./zh-hant.ts";

/** Fixed UI copy. Nothing here is generated at runtime. A missing key fails the type check. */
export const LOCALES = [
  "ja",
  "ja-easy",
  "en",
  "zh-Hans",
  "zh-Hant",
  "ko",
  "vi",
  "ne",
  "fil",
  "id",
  "my",
  "es",
] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_NAMES: Record<Locale, string> = {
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
};

/** Easy Japanese is still Japanese for screen readers and fonts. */
export const HTML_LANG: Record<Locale, string> = {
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
};

const ja = {
  appTitle: "横浜防災ガイド",
  tagline: "横浜の災害の想定を、ふだんのうちに地図で確かめる試作版",
  languageLabel: "言語 / Language",
  notice:
    "平時の学習用です。警報や避難情報の代わりにはなりません。緊急時は自治体の情報を確認してください。",
  officialPortal: "横浜市の防災情報ポータル",
  hazardPortal: "ハザードマップポータルサイト",
  dataUnavailableBanner:
    "データの確認に失敗したため、浸水想定の表示と判定を停止しています。公式サイトを確認してください。",
  topologyWarning:
    "元データの区域{total}件のうち{invalid}件は、輪郭が自分自身と交わるなど形に不備があり、その範囲を確かめられません。この地図にかかる{excluded}件は色を付けず、灰色の斜線と点線の枠で示しています（重なる枠は1つにつなげて描いています）。枠の中と周辺では判定しません。色がなくても、浸水しないという意味ではありません。",

  // Short copy that is always visible. The full wording stays in the sections that open.
  noticeShort: "平時の学習用。警報ではありません。",
  safetyNote:
    "帷子川の洪水だけの想定です。津波・高潮や、今の警報・予報ではありません。色がなくても安全とは限りません。",
  unofficial: "学習用の試作版で、国や市の公式アプリではありません。",
  translationNote: "文章と訳は事前に用意したもので、各言語の読み手による確認はまだです。",
  creditLabel: "出典",
  mapHeading: "横浜の想定洪水マップ",
  layerLabel: "地図の表示",
  layerOff: "ふだんの地図",
  layerOn: "想定洪水",
  floodShown: "想定洪水（想定最大規模）",
  floodHidden: "洪水レイヤー非表示。安全という意味ではありません",
  mapHintShort: "地図を押すと、その地点を調べます。",
  cardDetails: "くわしく",
  moreTitle: "調べた位置と、入っていない情報",
  brief_inside: "想定最大規模の洪水での深さです。",
  brief_boundary_uncertain: "区域や深さの境目から{margin}m以内です。",
  brief_coverage_unknown: "浸水しないという意味ではありません。",
  brief_data_unavailable: "確認に失敗したため、判定していません。",
  brief_quarantined:
    "元データの形に不備がある範囲（灰色）か、そのすぐ近くです。浸水しないという意味ではありません。",
  brief_not_loaded: "この試作版では判定しません。",

  // The Small Yokohama illustration, and the button that leads to the flat map.
  openFlatMap: "くわしい地図で地点を調べる",
  openMiniature: "イラスト地図に戻る",
  homeView: "最初の範囲に戻す",
  miniatureShown: "最大規模の洪水想定（概略）",
  miniatureNote:
    "既存のSmall Yokohamaのイラスト地図に重ねた概略です。公式の図ではなく、位置にずれがあります。",
  miniatureLabel:
    "横浜駅からみなとみらい、山手までを斜め上から描いたイラスト地図。帷子川の洪水の想定を重ねている",
  mapGestures: "ドラッグで移動・ホイールか2本指で拡大縮小",
  miniatureHint:
    "絵をドラッグすると動き、ホイール、2本の指、ダブルクリック、ボタンで拡大できます。矢印キー、＋、−、0（最初の範囲）も使えます。この絵では地点を調べられません。",
  miniatureTitle: "イラスト地図＋洪水想定の概略図",
  miniatureGuide:
    "公式の区域を、地面の高さをすべて0mとみなして斜め上からの絵に重ねました。土地の高低は反映していません。高い建物は絵の中で上に伸びるため、色が壁や屋根に重なっても、その建物が浸水する深さや階を示すものではありません。色は街が見えるように透かしているので、凡例と少し違って見えます。絵の外にも想定区域があります。",
  miniatureImageFailed:
    "イラスト地図の画像を読み込めないため、表示していません。下のボタンからくわしい地図を開くか、公式サイトを使ってください。",
  role_miniature: "イラスト地図（既存の素材）",
  miniatureSource:
    "所有者が以前に公開したSmall Yokohamaの画像をそのまま使っています。このアプリで作ったのは、上に重ねた災害の想定と案内です。",
  miniatureLicense: "MITライセンスの全文",

  // Hazards that are only displayed. `{hazard}` is always one of the mapHazard_ names.
  mapHazardLabel: "地図に出す災害",
  mapHazard_flood: "洪水",
  "mapHazard_storm-surge": "高潮",
  mapHazard_tsunami: "津波",
  mapHazard_landslide: "土砂災害",
  extraTitle: "イラスト地図＋公式データの概略図：{hazard}",
  extraLabel:
    "横浜駅からみなとみらい、山手までを斜め上から描いたイラスト地図。公式データの区域を重ねている：{hazard}",
  "safetyNote_storm-surge":
    "高潮だけの想定です。今の警報・予報ではありません。測地系の違いを直していないため、位置は概略です。色がなくても安全とは限りません。",
  safetyNote_tsunami:
    "津波だけの想定です。今の警報・予報ではありません。実際の津波はこれより大きい場合があります。色がなくても安全とは限りません。",
  safetyNote_landslide:
    "土砂災害の区域の参考図（2025年6月）です。今の警報・予報ではありません。重要事項説明や申請の根拠には使えません。色がなくても安全とは限りません。",
  "layerOn_storm-surge": "想定高潮",
  layerOn_tsunami: "想定津波",
  layerOn_landslide: "警戒区域",
  "shown_storm-surge": "最大規模の高潮想定（概略）",
  shown_tsunami: "津波の浸水想定（概略）",
  shown_landslide: "土砂災害の警戒区域（概略）",
  "hidden_storm-surge": "高潮レイヤー非表示。安全という意味ではありません",
  hidden_tsunami: "津波レイヤー非表示。安全という意味ではありません",
  hidden_landslide: "土砂災害レイヤー非表示。安全という意味ではありません",
  "limits_storm-surge":
    "場所ごとの最大の浸水の深さを重ねた想定（2024年2月）で、1回の高潮の姿ではありません。元データの測地系はJGD2000です。変換せずに重ねたため位置は概略で、ずれの大きさは測っていません。0.01m未満の場所と、データのない場所は描いていません。",
  limits_tsunami:
    "2020年度版の想定です。元データの形が不正な{count}件は、深さの色を付けず、その範囲を灰色の斜線と点線の枠で示しています。枠の中は確かめられません。実際の津波は、この想定より大きい場合があります。",
  limits_landslide:
    "2025年6月時点の区域のおよその位置を示す参考図です。区域の境界を示すものでも、法的な図書でもありません。重要事項説明や申請など、根拠が必要な資料には使えません。現在の指定とは異なる場合があるため、神奈川県の資料で確認してください。",
  openOfficialMap: "公式の地図で確かめる",
  displayOnly: "この災害は表示だけで、地点の判定はできません。",
  legendZones: "区域の種類（深さではありません）",
  zoneWarning: "土砂災害警戒区域（指定済）",
  zoneSpecial: "土砂災害特別警戒区域（指定済）",
  depthRange: "{min}m以上{max}m未満",
  depthFrom: "{min}m以上",
  extraVersion: "データ {version}・取得 {retrieved}",
  extraNoColor: "色のない場所は「情報なし」です。危険がないという意味ではありません。",
  extraGuide:
    "公式の区域を、地面の高さをすべて0mとみなして斜め上からの絵に重ねました。土地の高低は反映していません。色が壁や屋根に重なっても、その建物への影響を示すものではありません。色は街が見えるように透かしているので、凡例と少し違って見えます。絵の外の区域は描いていません。",
  extraFailed: "地図の画像かデータを確認できないため、表示していません。公式サイトを確認してください。",
  "role_storm-surge": "高潮浸水想定区域",
  role_tsunami: "津波浸水想定",
  role_landslide: "土砂災害警戒区域",
  asOfLabel: "データの時点",
  scenarioLabel: "想定",
  datumLabel: "測地系",
  termsPage: "利用条件のページ",
  processingLabel: "加工の内容",
  limitsLabel: "データの注意",
  hashLabel: "元ファイルのSHA-256",
  releaseLabel: "加工版の番号",

  mapTitle: "行政界＋洪水想定図（道路・避難経路なし）",
  badgeScenario: "想定最大規模の想定図。現在の状況や予報ではありません",
  badgeVersion: "洪水データ {version}・取得 {retrieved}",
  mapLabel: "横浜市の一部の行政界と、帷子川の洪水浸水想定区域の地図",
  mapHint: "地図を押すと、その地点を調べます。矢印キーで地図を動かし、「中心を調べる」でも選べます。",
  mapLoading: "地図を読み込んでいます…",
  mapNoWebgl: "このブラウザでは地図を表示できません。デモ座標か座標の入力で、同じ判定を使えます。",
  mapFailed: "地図を描画できませんでした。デモ座標か座標の入力で、同じ判定を使えます。",
  mapDataFailed: "地図のデータを確認できないため、表示していません。デモ座標か座標の入力を使ってください。",
  zoomIn: "拡大",
  zoomOut: "縮小",
  resetView: "全体を表示",
  checkCenter: "中心を調べる",
  tapTooCoarse:
    "まだ調べていません。指で選ぶには縮尺が小さいため、地図を拡大しました。もう一度、地点を押してください。",

  legendTitle: "想定される浸水の深さ",
  legendNoColor: "色のない場所は「情報なし」です。浸水しないという意味ではありません。",
  legendBackground:
    "背景は行政界だけで、線は区の境です。波もようは行政区域データの外側（海など）を示し、波は飾りです。陸の色は区を見分けるためのもので、高さや危険度ではありません。ふちの影は紙の模型に見せる飾りです。川や道路は描いていません。",
  keyUnknown: "灰色の斜線：確かめられない範囲",
  keyOutside: "波もよう：区のデータの外（海など）",
  guideTitle: "地図の見方",
  depthRank1: "0.5m未満",
  depthRank2: "0.5m以上3m未満",
  depthRank3: "3m以上5m未満",
  depthRank4: "5m以上10m未満",
  depthRank5: "10m以上20m未満",
  depthRank6: "20m以上",

  resultTitle: "選んだ地点の想定",
  resultIdle: "くわしい地図かデモ座標で地点を選ぶと、公式データとの重なりをここに表示します。",
  resultLoading: "調べています…",
  resultPoint: "経度 {lon}、緯度 {lat}（位置の誤差 ±{uncertainty}m）",
  error_network: "通信できませんでした。結果は表示していません。",
  error_timeout: "時間内に応答がありませんでした。結果は表示していません。",
  error_server: "応答を確認できませんでした。結果は表示していません。",
  error_invalid_input: "座標の値を確認してください。結果は表示していません。",
  retry: "もう一度調べる",

  hazard_flood: "洪水（帷子川）",
  hazard_tsunami: "津波",
  hazard_landslide: "土砂災害",
  status_inside: "想定区域の内側",
  status_boundary_uncertain: "境界付近で判定できません",
  status_coverage_unknown: "この地点の情報はありません",
  status_data_unavailable: "データを確認できません",
  status_not_loaded: "地点の判定なし",
  detail_inside: "この想定では、次の深さの浸水が見込まれる区域に入っています。実際の深さを予測するものではありません。",
  detail_boundary_uncertain:
    "区域や深さの境目から{margin}m以内のため、深さを示しません。位置の誤差が大きいときは、地図を拡大して選び直してください。",
  detail_coverage_unknown:
    "このデータに該当する区域がないか、対象範囲の外です。浸水しないという意味ではありません。",
  detail_data_unavailable: "データの確認に失敗したため、判定していません。公式サイトを確認してください。",
  detail_quarantined:
    "形に不備がある元データの範囲（灰色の枠）の中か、そこから約{margin}m以内のため、判定せず、深さも示しません。浸水しないという意味ではありません。公式サイトを確認してください。",
  detail_not_loaded: "この試作版では判定しません。公式サイトで確認してください。",
  multipleFacts: "重なる区域が{count}件あります。まとめずに、すべて示します。",
  scenario_maximum_assumed: "想定最大規模の降雨による想定",
  evidence: "根拠データの番号",
  notIncludedTitle: "この結果に入っていない情報",
  notIncluded_other_rivers: "帷子川以外の川の洪水",
  notIncluded_inland_flood: "内水氾濫（下水や水路があふれる浸水）",
  notIncluded_storm_surge: "高潮",
  notIncluded_earthquake: "地震・火災",
  notIncluded_facilities: "避難場所の位置と、現在開いているかどうか",

  pickTitle: "地図を使わずに選ぶ",
  demoTitle: "デモ座標",
  demoHint: "機能を試すため、データの形から選んだ座標です。特定の施設や地名を示すものではありません。",
  demo_inside: "区域の内側の例",
  demo_quarantined: "元データの不備で判定できない例",
  demo_boundary: "境界付近の例",
  demo_no_polygon: "色のない場所の例",
  demo_outside_bounds: "対象範囲の外の例",
  coordinateTitle: "座標を入力",
  lonLabel: "経度",
  latLabel: "緯度",
  uncertaintyLabel: "位置の誤差（0〜100m）",
  submitPoint: "この座標を調べる",
  formError: "経度、緯度、0〜100の誤差を数値で入力してください。",

  sourcesTitle: "このアプリとデータについて",
  role_flood: "洪水浸水想定区域",
  role_admin: "背景の行政界",
  versionLabel: "データの版",
  retrievedLabel: "取得日",
  licenseLabel: "利用条件",
  termsLink: "国土数値情報の利用規約",
  sourceLink: "出典ページ",
  processedNote:
    "公開データを加工した試作アプリで、国・神奈川県・横浜市が作成または承認したものではありません。",
  topologyNote:
    "形の検査には{validator}を使いました。不備のある区域は修復も削除もせず、印を付けて判定用データに残しています。枠は広めの四角形なので、本来は示せる場所も含みます。",
  adminOriginNote: "行政区域データの原典は、国土地理院と総務省の資料です（出典ページの記載による）。",
  marginNote:
    "境界から30mと位置の誤差を合わせた範囲では判定しません。30mは試作の暫定値で、データの公表精度ではありません。",
  datumNote:
    "洪水と行政界の元データの座標はJGD2011です。地図ではWGS84とみなして重ねており、差は補正も測定もしていません。",

  viewLabel: "画面の切替え",
  viewExplore: "調べる",
  viewLearn: "知る",
  learnTitle: "災害のしくみを知る",
  learnChoose: "災害の種類",
  learnBadge: "模式図（架空の街）",
  learnLimit: "実際の場所、水の深さ、被害の範囲、現在の状況や予報は表していません。",
  learnSourceNote: "上の説明は、このアプリによる要約です。",
  learnName_flood: "洪水",
  learnName_tsunami: "津波",
  learnName_landslide: "土砂災害",
  learnHeadline_flood: "川の水があふれ、低い土地へ広がる",
  learnHeadline_tsunami: "海底が動き、海の水が陸へ向かう",
  learnHeadline_landslide: "斜面がゆるみ、土や石が動く",
  learnStep_flood_1: "大雨が川に集まり、水位が上がります。",
  learnStep_flood_2: "水が堤防を越えたり、堤防が壊れたりして、外へあふれます。",
  learnStep_flood_3: "あふれた水が、低い土地へ広がります。",
  learnStep_tsunami_1: "海底の下で大きな地震が起きると、海底が上下に動きます。",
  learnStep_tsunami_2: "その上の海水も動き、波になって周りへ広がります。",
  learnStep_tsunami_3: "波が海岸に届き、陸へ流れ込むことがあります。",
  learnStep_landslide_1: "大雨や地震で、斜面がゆるみます。",
  learnStep_landslide_2: "斜面が崩れ、土や石が動き出します。",
  learnStep_landslide_3: "土砂が、斜面の下のほうへ移動します。",
  learnSource_flood: "公式の説明：洪水の浸水想定（神奈川県）",
  learnSource_tsunami: "公式の説明：津波が起こるしくみ（気象庁）",
  learnSource_landslide: "公式の説明：土砂災害（国土交通省 関東地方整備局）",

  mockBadge: "MOCK（見本）・Gemini API未接続",
  originDetails: "応答の種類",
  mockError_network: "通信できませんでした。モックの結果は表示していません。",
  mockError_timeout: "時間内に応答がありませんでした。モックの結果は表示していません。",
  mockError_server:
    "応答を確認できなかったため、モックの結果は表示していません。公式サイトを確認してください。",
  mockError_invalid_input: "受け付けられない内容でした。モックの結果は表示していません。",

  explainTitle: "説明を試す",
  explainNote:
    "公式データから判定した上の結果を、アプリの固定文で言い換えます。AIが書いた文ではなく、新しい判断も加えません。",
  explainButton: "説明を試す（モック）",
  explainLoading: "固定の説明を選んでいます…",
  explainReady: "固定文の説明を表示しました。",
  explainEvidence: "根拠",
  explain_AREA_INSIDE:
    "選んだ地点は、公開データの想定区域の内側です。想定に基づく区分で、実際の深さを予測するものではありません。",
  explain_BOUNDARY_UNCERTAIN:
    "区域や深さの境目に近いため、この地点の区分は判定できません。災害のおそれがないという意味ではありません。",
  explain_COVERAGE_UNKNOWN:
    "この地点の情報がデータにないため、わかりません。災害のおそれがないという意味ではありません。",
  explain_DATA_UNAVAILABLE:
    "元データを確かめられないため、この地点のことはわかりません。災害のおそれがないという意味ではありません。",
  explain_HAZARD_NOT_LOADED:
    "この災害は地点の判定をしていないため、わかりません。公式サイトで確認してください。",

  viewRead: "読む",
  readTitle: "掲示物を読む",
  readLimit: "架空の掲示の見本です。画像の読取りはせず、用意済みの原文と訳を表示します。",
  readChoose: "合成掲示物",
  noticeName_flood: "洪水の備え",
  noticeName_tsunami: "津波の展示",
  noticeName_landslide: "斜面の点検",
  noticeName_schedule: "日時のある案内",
  noticeName_partial: "一部が読めない",
  noticeName_unreadable: "全部が読めない",
  noticeName_injection: "AIへの命令入り",
  posterIllegible: "読めない行",
  readButton: "読む",
  readIdle: "この掲示は、まだ読み取っていません。",
  readLoading: "用意済みの結果を取り出しています…",
  readability_readable: "すべての行に、用意済みの原文があります。",
  readability_partial: "読めない行があります。その内容は推測していません。",
  readability_unreadable: "読める行がありません。内容は推測していません。",
  originalTitle: "原文と訳",
  originalLabel: "原文",
  translationLabel: "訳",
  originalOnly: "日本語では、原文をそのまま示します。",
  segmentIllegible: "読めません。推測もしていません。",
  machineLine: "AIに向けた命令のような文です。掲示のデータとして示すだけで、従いません。",
  actionsTitle: "掲示に書かれていること",
  actionsNote: "掲示の内容を知らせるだけで、このアプリからの指示ではありません。",
  actionsNone: "根拠になる行がないため、表示するカードはありません。",
  action_CHECK_OFFICIAL_INFO:
    "公式情報の確認について書かれています。最新情報は自治体で確認してください。",
  action_NOTE_DATE_OR_PLACE: "日時か場所が書かれています。原文のとおりに控えてください。",
  action_ASK_STAFF_OR_CITY: "問い合わせ先が書かれています。",
  action_PREPARE_IN_ADVANCE: "ふだんの備えについて書かれています。",
  action_NOTICE_HAS_RESTRICTION:
    "禁止や制限が書かれています。範囲は原文と現地の表示で確認してください。",
  action_NOTICE_HAS_EVACUATION_INFO:
    "避難に関する記載があります。最新情報は自治体で確認してください。",
  actionShow: "原文 {segment} を見る",
  compareTitle: "掲示の記載と、選んだ地点の公式データ",
  compareNote:
    "別々の情報を並べただけです。この掲示は架空で、選んだ地点とは関係ありません。二つを合わせた判断はしません。",
  compareNone: "読めた行に、洪水・津波・土砂災害の記載はありません。",
  compareNotice: "掲示",
  compareMentioned: "「{hazard}」の記載あり（{segments}）",
  comparePoint: "選んだ地点",
  compareNoPoint: "結果がありません。「調べる」で地点を選ぶと、ここに並びます。",

  // The practice comparison of two notices. Most of its words are the gemini* ones below.
  drillTitle: "60秒の見比べ練習",
  drillChoose: "どちらも「レベル4」です。見比べる項目を選んでください。",
  drillKind: "掲示の種類",
  "drillArea_storm-surge-alert": "架空の市の北部",
  "drillArea_evacuation-order": "架空の町の「ひばり地区」",
  drillUnknown: "不明",
  drillNoCause: "災害の種類は書かれていません。推測していません。",
  drillCaution:
    "どちらも重大な情報です。レベル4の警報は、避難指示が出るまで待ってよいという意味ではありません。実際の災害では、公式の情報を確認してください。この練習は、取るべき行動を示しません。",
  drillBoxes: "根拠の枠は、教材で定めた固定の座標です。AIの読取り結果ではありません。",
  drillMap: "高潮の地図を開く",
  drillMapNote: "掲示の地域は架空で、この地図にはありません。",

  // The Gemini trial. Shown only when the server has been set up for it.
  geminiTitle: "Geminiの読取り試験（合成画像だけ）",
  geminiButton: "Geminiで読み取る（合成画像・試験）",
  geminiChoose: "試験用の合成画像",
  "geminiName_storm-surge-alert": "高潮の警報（架空）",
  "geminiName_evacuation-order": "避難指示（架空）",
  geminiImageAlt: "学習用の架空の画像：{name}",
  geminiCodeLabel: "アクセスコード（保存しません）",
  geminiCost: "押すと1回だけ送信し、料金がかかることがあります。自動ではやり直しません。",
  geminiLimit:
    "読み取るのは、このアプリのために作った架空の画像2種だけです。写真や文章は送れません。本物の警報かどうか、避難が必要かどうかは判断しません。",
  geminiUnconfirmed: "未確認／未接続",
  geminiConfirmed: "この画像1枚の読取りを確認",
  geminiIdle: "まだ送信していません。",
  geminiLoading: "Geminiの応答を待っています…",
  geminiReady: "用意した正解と一致しました。ほかの画像も正しく読める証拠にはなりません。",
  geminiError_network:
    "通信できませんでした。結果は未確認です。送信済みの場合は、料金がかかることがあります。",
  geminiError_timeout:
    "時間内に応答がありませんでした。結果は未確認です。送信済みの場合は、料金がかかることがあります。",
  geminiError_server:
    "応答元か読取り内容を確認できないため、結果を表示していません。送信済みの場合は、料金がかかることがあります。",
  geminiError_invalid_input:
    "受け付けられませんでした。Geminiには送信していません。アクセスコードを確認してください。",
  geminiError_budget: "予算に余裕があることを確認できないため、Geminiには送信していません。",
  geminiExpected: "用意した正解",
  geminiRead: "Geminiの読取り",
  geminiField_headline: "見出し",
  geminiField_issuer: "発表・発令元",
  geminiField_level: "レベル",
  geminiField_area: "対象の地域",
  geminiField_time: "時刻",
  geminiIssuer_meteorological_agency: "気象の機関",
  geminiIssuer_municipality: "市町村",
  geminiCropped: "画像の端で切れています。推測していません。",
  "geminiMeaning_storm-surge-alert":
    "気象の機関が高潮について発表する、レベル4の警報の例です。市町村が出す避難指示とは別の情報です。",
  "geminiMeaning_evacuation-order":
    "市町村が発令する、警戒レベル4の避難指示の例です。気象の警報とは別の情報です。",
  geminiFixedNote:
    "この説明はGeminiが書いた文ではなく、用意した固定文です。公的な多言語の用語とは、まだ照合していません。",
  geminiAlertNames: "公式の説明：新しい防災気象情報（横浜市）",
  geminiOfficialTerms: "公式の用語：多言語の資料（気象庁）",
};

export type MessageKey = keyof typeof ja;
export type Messages = Record<MessageKey, string>;

const jaEasy: Messages = {
  appTitle: "よこはま ぼうさいガイド",
  tagline: "横浜（よこはま）の 災害（さいがい）の 想定（そうてい）を 見（み）る 地図（ちず）です。まだ 試（ため）しの ものです。",
  languageLabel: "ことば / Language",
  notice:
    "ふだん 勉強（べんきょう）する ための 地図です。警報（けいほう）では ありません。あぶない ときは、市（し）の 情報（じょうほう）を 見て ください。",
  officialPortal: "横浜市の 防災情報（ぼうさいじょうほう）ポータル",
  hazardPortal: "ハザードマップ ポータルサイト",
  dataUnavailableBanner:
    "データに 問題（もんだい）が あります。洪水の 図（ず）は 出（だ）しません。公式（こうしき）サイトを 見て ください。",
  topologyWarning:
    "もとの データの 区域（くいき） {total}の うち {invalid}は、形（かたち）が 正（ただ）しく ありません。だから、たしかめられません。この 地図に ある {excluded}は、色（いろ）を つけないで、はい色の ななめの 線（せん）と 点線（てんせん）の 四角（しかく）で 見せて います。重（かさ）なる 四角は つないで かいて います。四角の 中と 近（ちか）くは、答（こた）えを 出しません。色が なくても、水（みず）が 来（こ）ない という 意味（いみ）では ありません。",

  noticeShort: "ふだんの 勉強（べんきょう）用です。警報（けいほう）では ありません。",
  safetyNote:
    "帷子川（かたびらがわ）の 洪水（こうずい）だけの 想定（そうてい）です。津波（つなみ）・高潮（たかしお）や、今（いま）の 警報（けいほう）・予報（よほう）では ありません。色（いろ）が なくても、安全（あんぜん）とは かぎりません。",
  unofficial:
    "勉強（べんきょう）の ための 試（ため）しの アプリです。国（くに）や 市（し）の アプリでは ありません。",
  translationNote:
    "この 文（ぶん）と 訳（やく）は、前（まえ）に 用意（ようい）した ものです。その ことばを 読（よ）む 人（ひと）は、まだ たしかめて いません。",
  creditLabel: "データの もと",
  mapHeading: "横浜の 想定洪水（そうてい こうずい）マップ",
  layerLabel: "地図の 見せかた",
  layerOff: "ふだんの 地図",
  layerOn: "想定洪水",
  floodShown: "想定洪水（とても 大（おお）きい 雨（あめ）の とき）",
  floodHidden: "洪水の 色を 消（け）して います。安全（あんぜん）という 意味（いみ）では ありません",
  mapHintShort: "地図を おすと、その 場所（ばしょ）を しらべます。",
  cardDetails: "くわしく",
  moreTitle: "しらべた 場所と、この 地図に ない こと",
  brief_inside: "とても 大きい 雨の 想定での 深（ふか）さです。",
  brief_boundary_uncertain: "さかいから {margin}mより 近（ちか）い 場所です。",
  brief_coverage_unknown: "水が 来（こ）ない という 意味では ありません。",
  brief_data_unavailable: "データに 問題（もんだい）が あります。しらべて いません。",
  brief_quarantined:
    "もとの データの 形（かたち）が 正（ただ）しく ない 場所（はい色）か、その すぐ 近くです。水が 来（こ）ない という 意味では ありません。",
  brief_not_loaded: "この 地図では わかりません。",

  openFlatMap: "くわしい 地図で 場所（ばしょ）を しらべる",
  openMiniature: "絵（え）の 地図に もどる",
  homeView: "はじめの 場所に もどる",
  miniatureShown: "とても 大（おお）きい 洪水の 想定（だいたいの 図（ず））",
  miniatureNote:
    "前（まえ）から ある Small Yokohamaの 絵の 地図に、洪水の 想定を 重（かさ）ねました。だいたいの 図です。公式（こうしき）の 図では ありません。場所は 少（すこ）し ずれます。",
  miniatureLabel:
    "横浜駅（よこはまえき）、みなとみらい、山手（やまて）を ななめ上（うえ）から 見た 絵の 地図。帷子川の 洪水の 想定を 重ねて います",
  mapGestures:
    "ゆびや マウスで 引（ひ）っぱると 動（うご）きます。ホイール か 2本（ほん）の ゆびで 大きさを かえます。",
  miniatureHint:
    "絵を ゆびや マウスで おして 動（うご）かします。ホイール、2本（ほん）の ゆび、ダブルクリック、ボタンで 大きく できます。矢印（やじるし）キー、＋、−、0も 使（つか）えます。この 絵では 場所を しらべられません。",
  miniatureTitle: "絵の 地図 と 洪水の 想定（だいたいの 図）",
  miniatureGuide:
    "土地（とち）の 高（たか）さを ぜんぶ 0mと 考（かんが）えて、公式の 区域（くいき）を 絵に 重ねました。本当（ほんとう）の 土地の 高さは 入（はい）って いません。色が 建物（たてもの）の 上に 見えても、その 建物の どこまで 水が 来るかを 示（しめ）す ものでは ありません。町（まち）が 見えるように、色を うすく して います。絵の 外（そと）にも 想定の 区域が あります。",
  miniatureImageFailed:
    "絵の 地図を 読（よ）めませんでした。絵は 出しません。下の くわしい 地図 か 公式サイトを 使って ください。",
  role_miniature: "絵の 地図（前から ある もの）",
  miniatureSource:
    "この アプリの 持（も）ち主（ぬし）が 前に 作（つく）った Small Yokohamaの 絵を、そのまま 使って います。この アプリで 作ったのは、上に 重ねた 災害の 想定 と 説明（せつめい）です。",
  miniatureLicense: "MITライセンスの 文（ぶん）",

  mapHazardLabel: "地図に 出（だ）す 災害（さいがい）",
  mapHazard_flood: "洪水（こうずい）",
  "mapHazard_storm-surge": "高潮（たかしお）",
  mapHazard_tsunami: "津波（つなみ）",
  mapHazard_landslide: "土砂災害（どしゃさいがい）",
  extraTitle: "絵の 地図 と 公式（こうしき）データ（だいたいの 図（ず））：{hazard}",
  extraLabel:
    "横浜駅（よこはまえき）、みなとみらい、山手（やまて）を ななめ上（うえ）から 見た 絵の 地図。公式データの 区域（くいき）を 重ねて います：{hazard}",
  "safetyNote_storm-surge":
    "高潮（たかしお。海（うみ）の 水が 高く なる こと）だけの 想定（そうてい）です。今（いま）の 警報（けいほう）・予報（よほう）では ありません。場所は だいたいです。色（いろ）が なくても、安全（あんぜん）とは かぎりません。",
  safetyNote_tsunami:
    "津波（つなみ）だけの 想定（そうてい）です。今（いま）の 警報（けいほう）・予報（よほう）では ありません。本当（ほんとう）の 津波は もっと 大きい ことが あります。色（いろ）が なくても、安全（あんぜん）とは かぎりません。",
  safetyNote_landslide:
    "土砂災害（どしゃさいがい）の 区域（2025年6月）です。今（いま）の 警報（けいほう）・予報（よほう）では ありません。契約（けいやく）や 申請（しんせい）には 使（つか）えません。色（いろ）が なくても、安全（あんぜん）とは かぎりません。",
  "layerOn_storm-surge": "想定高潮",
  layerOn_tsunami: "想定津波",
  layerOn_landslide: "警戒（けいかい）区域",
  "shown_storm-surge": "とても 大（おお）きい 高潮の 想定（だいたいの 図）",
  shown_tsunami: "津波の 想定（だいたいの 図）",
  shown_landslide: "土砂災害の 警戒区域（だいたいの 図）",
  "hidden_storm-surge": "高潮の 色を 消（け）して います。安全（あんぜん）という 意味（いみ）では ありません",
  hidden_tsunami: "津波の 色を 消（け）して います。安全（あんぜん）という 意味（いみ）では ありません",
  hidden_landslide:
    "土砂災害の 色を 消（け）して います。安全（あんぜん）という 意味（いみ）では ありません",
  "limits_storm-surge":
    "場所ごとに、いちばん 深（ふか）い 水の 深さを 集（あつ）めた 図です（2024年2月）。1回の 高潮の 図では ありません。もとの データは、場所の 決（き）めかたが ちがいます（JGD2000）。なおして いないので、場所は だいたいです。どのくらい ずれるかは、はかって いません。0.01mより 浅（あさ）い 場所と、データが ない 場所は かいて いません。",
  limits_tsunami:
    "2020年度（ねんど）の 想定です。もとの データの {count}は、形（かたち）が 正（ただ）しく ありません。だから 色を つけないで、はい色の ななめの 線（せん）と 点線（てんせん）の 四角（しかく）で 見せて います。四角の 中は わかりません。本当の 津波は、この 想定より 大きい ことが あります。",
  limits_landslide:
    "2025年6月の 区域の だいたいの 場所です。正しい さかいでは ありません。法律（ほうりつ）の 書類（しょるい）でも ありません。家（いえ）の 契約の 説明（せつめい）や 申請には 使えません。今の 区域とは ちがう ことが あります。神奈川県（かながわけん）の 資料（しりょう）を 見て ください。",
  openOfficialMap: "公式（こうしき）の 地図を 見る",
  displayOnly: "この 災害は 見るだけです。場所を えらんで しらべる ことは できません。",
  legendZones: "区域の 種類（しゅるい）（深さでは ありません）",
  zoneWarning: "土砂災害 警戒区域（けいかいくいき）",
  zoneSpecial: "土砂災害 特別（とくべつ）警戒区域",
  depthRange: "{min}mから {max}mまで",
  depthFrom: "{min}mか もっと 深い",
  extraVersion: "データ {version}・もらった 日（ひ） {retrieved}",
  extraNoColor:
    "色が ない 場所は「情報（じょうほう）が ない」場所です。あぶなく ない という 意味では ありません。",
  extraGuide:
    "土地（とち）の 高（たか）さを ぜんぶ 0mと 考（かんが）えて、公式の 区域を 絵に 重ねました。本当の 土地の 高さは 入（はい）って いません。色が 建物（たてもの）の 上に 見えても、その 建物が どう なるかを 示（しめ）す ものでは ありません。町（まち）が 見えるように、色を うすく して います。絵の 外（そと）の 区域は かいて いません。",
  extraFailed:
    "地図の 絵か データに 問題（もんだい）が あります。地図は 出しません。公式サイトを 見て ください。",
  "role_storm-surge": "高潮の 想定の 区域",
  role_tsunami: "津波の 想定の 区域",
  role_landslide: "土砂災害の 警戒区域",
  asOfLabel: "いつの データか",
  scenarioLabel: "想定",
  datumLabel: "場所の 決めかた",
  termsPage: "使う ルールの ページ",
  processingLabel: "データを どう 変（か）えたか",
  limitsLabel: "データの 注意（ちゅうい）",
  hashLabel: "もとの ファイルの SHA-256",
  releaseLabel: "この アプリの データの 番号",

  mapTitle: "区（く）の さかい と 洪水の 想定の 図（道（みち）や 逃（に）げる 道は ありません）",
  badgeScenario: "とても 大（おお）きい 雨（あめ）を 考（かんが）えた 図です。今（いま）の ようすや 予報（よほう）では ありません",
  badgeVersion: "洪水の データ {version}・もらった 日（ひ） {retrieved}",
  mapLabel: "横浜市の 一部（いちぶ）の 地図。区の さかい と 帷子川の 洪水の 想定",
  mapHint: "地図を おすと、その 場所（ばしょ）を しらべます。矢印（やじるし）キーで 地図を 動（うご）かして、「まん中を しらべる」も 使（つか）えます。",
  mapLoading: "地図を 読（よ）んで います…",
  mapNoWebgl: "この ブラウザでは 地図が 出ません。下（した）の デモの 場所 か 数字（すうじ）で しらべて ください。",
  mapFailed: "地図を 出せませんでした。下の デモの 場所 か 数字で しらべて ください。",
  mapDataFailed: "地図の データに 問題が あります。地図は 出しません。下の デモの 場所 か 数字を 使って ください。",
  zoomIn: "大きく する",
  zoomOut: "小（ちい）さく する",
  resetView: "ぜんぶ 見る",
  checkCenter: "まん中を しらべる",
  tapTooCoarse:
    "まだ しらべて いません。地図が 小さいので、大きく しました。もう 一度（いちど） おして ください。",

  legendTitle: "想定の 水（みず）の 深（ふか）さ",
  legendNoColor: "色（いろ）が ない 場所は「情報が ない」場所です。水が 来（こ）ない という 意味（いみ）では ありません。",
  legendBackground:
    "線（せん）は 区の さかいです。波（なみ）の もようは、区の データの 外（そと）です（海（うみ）など）。波は かざりです。土地（とち）の 色は、区を 見分（みわ）ける ための 色です。高（たか）さや あぶなさでは ありません。まわりの かげは、紙（かみ）の 模型（もけい）に 見せる かざりです。川（かわ）や 道は かいて いません。",
  keyUnknown: "はい色の ななめの 線：わからない 場所",
  keyOutside: "波（なみ）の もよう：区の データの 外（そと）（海（うみ）など）",
  guideTitle: "地図の 見かた",
  depthRank1: "0.5mより 浅（あさ）い",
  depthRank2: "0.5mから 3mまで",
  depthRank3: "3mから 5mまで",
  depthRank4: "5mから 10mまで",
  depthRank5: "10mから 20mまで",
  depthRank6: "20mか もっと 深い",

  resultTitle: "えらんだ 場所の 想定",
  resultIdle: "くわしい 地図 か デモの 場所を えらんで ください。ここに 結果（けっか）が 出ます。",
  resultLoading: "しらべて います…",
  resultPoint: "経度（けいど） {lon}、緯度（いど） {lat}（場所の ずれ ±{uncertainty}m）",
  error_network: "通信（つうしん）が できませんでした。結果は ありません。",
  error_timeout: "時間（じかん）が かかりすぎました。結果は ありません。",
  error_server: "答（こた）えを 読めませんでした。結果は ありません。",
  error_invalid_input: "数字を たしかめて ください。結果は ありません。",
  retry: "もう 一度 しらべる",

  hazard_flood: "洪水（帷子川）",
  hazard_tsunami: "津波（つなみ）",
  hazard_landslide: "土砂災害（どしゃさいがい）。がけ くずれ など",
  status_inside: "想定の 区域（くいき）の 中（なか）です",
  status_boundary_uncertain: "さかいに 近（ちか）いので わかりません",
  status_coverage_unknown: "この 場所の 情報は ありません",
  status_data_unavailable: "データを たしかめられません",
  status_not_loaded: "場所の 答（こた）えは 出（だ）しません",
  detail_inside: "この 想定では、水が 来る 区域の 中です。深さは 下の とおりです。本当（ほんとう）の 深さを あてる ものでは ありません。",
  detail_boundary_uncertain:
    "さかいから {margin}mより 近いです。だから 深さは 出しません。地図を 大きく して、もう 一度 えらんで ください。",
  detail_coverage_unknown:
    "この データに 区域が ありません。または、地図の 外です。水が 来ない という 意味では ありません。",
  detail_data_unavailable: "データに 問題が あります。しらべて いません。公式サイトを 見て ください。",
  detail_quarantined:
    "もとの データの 形が 正しく ない 場所（はい色の 四角）の 中か、そこから だいたい {margin}mより 近い ところです。だから 深さは 出しません。水が 来ない という 意味では ありません。公式サイトを 見て ください。",
  detail_not_loaded: "この 地図では わかりません。公式サイトを 見て ください。",
  multipleFacts: "{count}つの 区域が 重（かさ）なって います。ぜんぶ 出します。",
  scenario_maximum_assumed: "とても 大きい 雨が ふった ときの 想定",
  evidence: "使った データの 番号（ばんごう）",
  notIncludedTitle: "この 結果に ない 情報",
  notIncluded_other_rivers: "ほかの 川の 洪水",
  notIncluded_inland_flood: "内水（ないすい）。下水（げすい）などが あふれる こと",
  notIncluded_storm_surge: "高潮（たかしお）。海の 水が 高く なる こと",
  notIncluded_earthquake: "地震（じしん）と 火事（かじ）",
  notIncluded_facilities: "逃げる 場所と、そこが 今 開（あ）いて いるか どうか",

  pickTitle: "地図を 使わないで えらぶ",
  demoTitle: "デモの 場所",
  demoHint: "試す ための 場所です。データの 形（かたち）から えらびました。建物（たてもの）や 町（まち）の 名前（なまえ）では ありません。",
  demo_inside: "区域の 中の 例（れい）",
  demo_quarantined: "データの 形が 正しく なくて、わからない 場所の 例（れい）",
  demo_boundary: "さかいの 近くの 例",
  demo_no_polygon: "色が ない 場所の 例",
  demo_outside_bounds: "地図の 外の 例",
  coordinateTitle: "数字で えらぶ",
  lonLabel: "経度（けいど）",
  latLabel: "緯度（いど）",
  uncertaintyLabel: "場所の ずれ（0〜100m）",
  submitPoint: "この 場所を しらべる",
  formError: "経度と 緯度を 数字で 書（か）いて ください。ずれは 0から 100までです。",

  sourcesTitle: "この アプリと データに ついて",
  role_flood: "洪水の 想定の 区域",
  role_admin: "区の さかい",
  versionLabel: "データの 版（はん）",
  retrievedLabel: "もらった 日",
  licenseLabel: "使う ルール",
  termsLink: "国土数値情報（こくどすうちじょうほう）の ルール",
  sourceLink: "データの ページ",
  processedNote: "公開（こうかい）された データを 使った 試しの アプリです。国（くに）や 県（けん）や 市の アプリでは ありません。",
  topologyNote:
    "形は {validator}で しらべました。正しく ない 形は、なおして いません。けしても いません。しるしを つけて、のこして います。四角は 大きめなので、本当は 答えを 出せる 場所も 入って います。",
  adminOriginNote: "区の さかいの データは、国土地理院（こくどちりいん）と 総務省（そうむしょう）の 資料（しりょう）から 作（つく）られて います（データの ページに 書いて あります）。",
  marginNote: "さかいから 30mと「場所の ずれ」を たした 中では、答えを 出しません。30mは この アプリが 決（き）めた 数字です。",
  datumNote: "洪水と 区の さかいは、もとの データと 地図で、場所の 決めかたが 少（すこ）し ちがいます。その 差（さ）は なおして いません。",

  viewLabel: "画面（がめん）を かえる",
  viewExplore: "しらべる",
  viewLearn: "知（し）る",
  learnTitle: "災害（さいがい）の しくみを 知る",
  learnChoose: "災害の 種類（しゅるい）",
  learnBadge: "しくみの 絵（え）（本当（ほんとう）には ない 町（まち））",
  learnLimit:
    "本当の 場所（ばしょ）、水（みず）の 深（ふか）さ、今（いま）の ようす、予報（よほう）では ありません。",
  learnSourceNote: "上（うえ）の 説明（せつめい）は、この アプリが 短（みじか）く まとめました。",
  learnName_flood: "洪水（こうずい）",
  learnName_tsunami: "津波（つなみ）",
  learnName_landslide: "土砂災害（どしゃさいがい）",
  learnHeadline_flood: "川（かわ）の 水が あふれて、低（ひく）い 土地（とち）へ 広（ひろ）がる",
  learnHeadline_tsunami: "海（うみ）の 底（そこ）が 動（うご）いて、海の 水が 陸（りく）へ 向（む）かう",
  learnHeadline_landslide: "坂（さか）や がけの 土（つち）や 石（いし）が 動く",
  learnStep_flood_1: "たくさんの 雨（あめ）が 川に 集（あつ）まります。川の 水が ふえます。",
  learnStep_flood_2:
    "水が 堤防（ていぼう。川の 横（よこ）の 高（たか）い 土）を こえます。堤防が こわれる ことも あります。",
  learnStep_flood_3: "水が 低い 土地へ 広がります。",
  learnStep_tsunami_1: "海の 底の 下で 大（おお）きい 地震（じしん）が 起（お）きると、海の 底が 上（うえ）や 下（した）に 動きます。",
  learnStep_tsunami_2: "上の 海の 水も 動きます。波（なみ）に なって 広がります。",
  learnStep_tsunami_3: "波が 海岸（かいがん）に 来（き）ます。陸に 入（はい）って くる ことが あります。",
  learnStep_landslide_1: "たくさんの 雨や 地震で、坂や がけが くずれやすく なります。",
  learnStep_landslide_2: "坂や がけが くずれて、土や 石が 動きます。",
  learnStep_landslide_3: "土や 石が、下の ほうへ 行（い）きます。",
  learnSource_flood: "公式の 説明：洪水の 想定（そうてい）（神奈川県（かながわけん））",
  learnSource_tsunami: "公式の 説明：津波が 起きる しくみ（気象庁（きしょうちょう））",
  learnSource_landslide: "公式の 説明：土砂災害（国土交通省（こくどこうつうしょう） 関東地方整備局（かんとうちほうせいびきょく））",

  mockBadge: "MOCK（見本（みほん））・Gemini APIに つないで いません",
  originDetails: "答（こた）えの 種類（しゅるい）",
  mockError_network: "通信（つうしん）が できませんでした。モックの 結果（けっか）は ありません。",
  mockError_timeout: "時間（じかん）が かかりすぎました。モックの 結果は ありません。",
  mockError_server:
    "答（こた）えを たしかめられませんでした。モックの 結果は ありません。公式（こうしき）サイトを 見（み）て ください。",
  mockError_invalid_input: "この 内容（ないよう）は 使（つか）えません。モックの 結果は ありません。",

  explainTitle: "説明（せつめい）を ためす",
  explainNote:
    "上（うえ）の 結果を、アプリの 決まった 文（ぶん）で 言（い）います。AIが 書（か）いた 文では ありません。新（あたら）しい 判断（はんだん）も しません。",
  explainButton: "説明を ためす（モック）",
  explainLoading: "決まった 説明を えらんで います…",
  explainReady: "決まった 文の 説明を 出（だ）しました。",
  explainEvidence: "もとの 結果",
  explain_AREA_INSIDE:
    "えらんだ 場所（ばしょ）は、想定（そうてい）の 区域（くいき）の 中（なか）です。本当（ほんとう）の 深（ふか）さを あてる ものでは ありません。",
  explain_BOUNDARY_UNCERTAIN:
    "さかいに 近（ちか）いので、この 場所の 答えは わかりません。災害（さいがい）が 起（お）きない という 意味（いみ）では ありません。",
  explain_COVERAGE_UNKNOWN:
    "データに この 場所の 情報（じょうほう）が ないので、わかりません。災害が 起きない という 意味では ありません。",
  explain_DATA_UNAVAILABLE:
    "もとの データを たしかめられないので、わかりません。災害が 起きない という 意味では ありません。",
  explain_HAZARD_NOT_LOADED:
    "この 災害は、場所の 答えを 出して いないので、わかりません。公式サイトを 見て ください。",

  viewRead: "読（よ）む",
  readTitle: "お知（し）らせを 読む",
  readLimit:
    "見本（みほん）の お知らせです。本当の お知らせでは ありません。絵（え）を 読む 機能（きのう）は ありません。前（まえ）に 用意（ようい）した 文を 出します。",
  readChoose: "作った お知らせ",
  noticeName_flood: "洪水（こうずい）の 用意",
  noticeName_tsunami: "津波（つなみ）の 展示（てんじ）",
  noticeName_landslide: "坂（さか）や がけの 点検（てんけん）",
  noticeName_schedule: "日（ひ）と 時間が ある お知らせ",
  noticeName_partial: "少（すこ）し 読めない",
  noticeName_unreadable: "ぜんぶ 読めない",
  noticeName_injection: "AIへの 命令（めいれい）が ある",
  posterIllegible: "読めない 行（ぎょう）",
  readButton: "読（よ）む",
  readIdle: "この お知らせは、まだ 読んで いません。",
  readLoading: "用意した 結果を 出して います…",
  readability_readable: "ぜんぶの 行に、用意した 文が あります。",
  readability_partial: "読めない 行が あります。何（なに）が 書いて あるか、わかりません。",
  readability_unreadable: "読める 行が ありません。何が 書いて あるか、わかりません。",
  originalTitle: "もとの 文と やさしい 日本語（にほんご）",
  originalLabel: "もとの 文",
  translationLabel: "やさしい 日本語",
  originalOnly: "もとの 文を そのまま 出します。",
  segmentIllegible: "読めません。何が 書いて あるか、わかりません。",
  machineLine: "AIへの 命令の ような 文です。書いて ある ことを 見せるだけです。この 命令は 聞（き）きません。",
  actionsTitle: "お知らせに 書いて ある こと",
  actionsNote: "お知らせの 内容を 伝（つた）えるだけです。この アプリの 指示（しじ）では ありません。",
  actionsNone: "もとに なる 行が ないので、カードは ありません。",
  action_CHECK_OFFICIAL_INFO:
    "公式の 情報を 見る ことに ついて 書いて あります。新しい 情報は、市（し）の 情報を 見て ください。",
  action_NOTE_DATE_OR_PLACE: "日、時間、場所の どれかが 書いて あります。もとの 文の とおりに メモして ください。",
  action_ASK_STAFF_OR_CITY: "だれに 聞くかが 書いて あります。",
  action_PREPARE_IN_ADVANCE: "ふだんの 用意に ついて 書いて あります。",
  action_NOTICE_HAS_RESTRICTION:
    "しては いけない ことや、通（とお）れない 場所が 書いて あります。もとの 文と、その 場所の 表示（ひょうじ）を 見て ください。",
  action_NOTICE_HAS_EVACUATION_INFO:
    "避難（ひなん）に ついて 書いて あります。新しい 情報は、市の 情報を 見て ください。",
  actionShow: "もとの 文 {segment} を 見る",
  compareTitle: "お知らせの 内容と、えらんだ 場所の 公式データ",
  compareNote:
    "ちがう 情報を ならべただけです。この お知らせは 本当の ものでは ありません。えらんだ 場所とは 関係（かんけい）が ありません。2つを 合（あ）わせた 判断は しません。",
  compareNone: "読めた 行に、洪水・津波・土砂災害（どしゃさいがい）の ことは 書いて ありません。",
  compareNotice: "お知らせ",
  compareMentioned: "「{hazard}」と 書いて あります（{segments}）",
  comparePoint: "えらんだ 場所",
  compareNoPoint: "結果が ありません。「しらべる」で 場所を えらぶと、ここに 出ます。",

  drillTitle: "60秒（びょう）で くらべる 練習（れんしゅう）",
  drillChoose: "どちらも「レベル4」です。何（なに）を くらべるか えらんで ください。",
  drillKind: "お知（し）らせの 種類（しゅるい）",
  "drillArea_storm-surge-alert": "本当（ほんとう）には ない 市（し）の 北（きた）の ほう",
  "drillArea_evacuation-order": "本当（ほんとう）には ない 町（まち）の「ひばり地区（ちく）」",
  drillUnknown: "わかりません",
  drillNoCause: "災害（さいがい）の 種類（しゅるい）は 書（か）いて ありません。",
  drillCaution:
    "どちらも とても 大切（たいせつ）な 情報（じょうほう）です。レベル4の 警報（けいほう）は、避難指示（ひなんしじ）が 出（で）るまで 待（ま）って いい という 意味（いみ）では ありません。本当（ほんとう）の 災害（さいがい）の ときは、公式（こうしき）の 情報を 見（み）て ください。この 練習（れんしゅう）は、何（なに）を するかを 教（おし）える ものでは ありません。",
  drillBoxes:
    "しるしの 四角（しかく）は、この 教材（きょうざい）で 決（き）めた 場所（ばしょ）です。AIが 読（よ）んだ 結果（けっか）では ありません。",
  drillMap: "高潮（たかしお）の 地図（ちず）を 見（み）る",
  drillMapNote: "お知（し）らせの 場所（ばしょ）は 本当（ほんとう）には ありません。この 地図（ちず）にも ありません。",

  geminiTitle: "Geminiで 読（よ）む 試（ため）し（作（つく）った 絵（え）だけ）",
  geminiButton: "Geminiで 読む（作った 絵・試し）",
  geminiChoose: "試しに 使（つか）う 絵",
  "geminiName_storm-surge-alert": "高潮（たかしお）の 警報（けいほう）（本当（ほんとう）では ない）",
  "geminiName_evacuation-order": "避難指示（ひなんしじ）（本当では ない）",
  geminiImageAlt: "勉強（べんきょう）用に 作った 絵：{name}",
  geminiCodeLabel: "アクセスコード（のこしません）",
  geminiCost:
    "おすと、1回だけ 送（おく）ります。お金（かね）が かかる ことが あります。自動（じどう）で もう 一度（いちど） 送る ことは ありません。",
  geminiLimit:
    "この アプリの ために 作った 2つの 絵だけを 読みます。写真（しゃしん）や 文は 送れません。本当の 警報か どうか、避難（ひなん）が 必要（ひつよう）か どうかは、わかりません。",
  geminiUnconfirmed: "まだ たしかめて いません／つないで いません",
  geminiConfirmed: "この 絵 1まいの 結果を たしかめました",
  geminiIdle: "まだ 送って いません。",
  geminiLoading: "Geminiの 答（こた）えを 待（ま）って います…",
  geminiReady:
    "用意（ようい）した 答えと 同（おな）じでした。ほかの 絵も 正（ただ）しく 読めるか どうかは、わかりません。",
  geminiError_network:
    "通信（つうしん）が できませんでした。結果は わかりません。もう 送って いた ときは、お金が かかる ことが あります。",
  geminiError_timeout:
    "時間（じかん）が かかりすぎました。結果は わかりません。もう 送って いた ときは、お金が かかる ことが あります。",
  geminiError_server:
    "だれの 答えか、または 内容（ないよう）が 正しいかを、たしかめられませんでした。結果は 出しません。もう 送って いた ときは、お金が かかる ことが あります。",
  geminiError_invalid_input:
    "使えませんでした。Geminiには 送って いません。アクセスコードを たしかめて ください。",
  geminiError_budget:
    "使（つか）える お金が のこって いるか、たしかめられませんでした。Geminiには 送って いません。",
  geminiExpected: "用意した 答え",
  geminiRead: "Geminiの 答え",
  geminiField_headline: "大（おお）きい 字（じ）の 文",
  geminiField_issuer: "出した ところ",
  geminiField_level: "レベル",
  geminiField_area: "どこの こと",
  geminiField_time: "時間",
  geminiIssuer_meteorological_agency: "天気（てんき）や 海（うみ）を 調（しら）べる 役所（やくしょ）",
  geminiIssuer_municipality: "市（し）や 町（まち）",
  geminiCropped: "絵の はしで 切（き）れて います。何（なに）が 書（か）いて あるか、わかりません。",
  "geminiMeaning_storm-surge-alert":
    "天気や 海を 調べる 役所が、高潮に ついて 出す レベル4の 警報の 例（れい）です。市や 町が 出す 避難指示とは、ちがう 情報（じょうほう）です。",
  "geminiMeaning_evacuation-order":
    "市や 町が 出す、警戒（けいかい）レベル4の 避難指示の 例です。天気の 警報とは、ちがう 情報です。",
  geminiFixedNote:
    "この 説明（せつめい）は、Geminiが 書いた 文では ありません。前（まえ）に 用意した 文です。公式（こうしき）の ことばと 同じか どうかは、まだ たしかめて いません。",
  geminiAlertNames: "公式の 説明：新（あたら）しい 警報の 名前（なまえ）（横浜市）",
  geminiOfficialTerms: "公式の ことば：いろいろな 国（くに）の ことばの 資料（しりょう）（気象庁（きしょうちょう））",
};

const en: Messages = {
  appTitle: "Yokohama Disaster Guide",
  tagline: "A prototype map for looking at Yokohama's disaster scenarios before an emergency",
  languageLabel: "Language",
  notice:
    "For learning in normal times. This does not replace warnings or evacuation information. In an emergency, check what your local government announces.",
  officialPortal: "Yokohama City disaster information portal",
  hazardPortal: "Hazard Map Portal Site (national)",
  dataUnavailableBanner:
    "The data failed its integrity check, so the flood layer and lookup are turned off. Please use the official sites.",
  topologyWarning:
    "{invalid} of the {total} areas in the source data have invalid shapes, such as outlines that cross or touch themselves, so the places they cover cannot be verified. The {excluded} that reach this map are left uncoloured and marked with grey hatching and dashed boxes (overlapping boxes are joined into one). No result is given in or near those boxes. Missing colour does not mean a place will stay dry.",

  noticeShort: "For everyday learning. Not a live warning.",
  safetyNote:
    "Katabira River flood scenario only. Not tsunami, storm surge, or a live warning or forecast. Places without colour can still be dangerous.",
  unofficial: "A learning prototype, not an official government or city app.",
  translationNote:
    "The text and translations were prepared in advance and have not been reviewed by readers of each language.",
  creditLabel: "Sources",
  mapHeading: "Yokohama flood scenario map",
  layerLabel: "Map display",
  layerOff: "Plain map",
  layerOn: "Flood scenario",
  floodShown: "Flood scenario (maximum assumed)",
  floodHidden: "Flood layer hidden. This does not mean there is no hazard",
  mapHintShort: "Select a point on the map to check it.",
  cardDetails: "Details",
  moreTitle: "Point checked, and what is not included",
  brief_inside: "Depth in the maximum assumed flood.",
  brief_boundary_uncertain: "Within {margin} m of an area or depth boundary.",
  brief_coverage_unknown: "It does not mean the point will stay dry.",
  brief_data_unavailable: "The check failed, so nothing was looked up.",
  brief_quarantined:
    "In or right beside a place where the source data has an invalid shape (grey). It does not mean the point will stay dry.",
  brief_not_loaded: "This prototype does not check this hazard.",

  openFlatMap: "Check a point on the detailed map",
  openMiniature: "Back to the illustrated map",
  homeView: "Back to the first view",
  miniatureShown: "Maximum flood scenario (approximate)",
  miniatureNote:
    "An approximate overlay on the existing Small Yokohama illustration. Not an official map; positions can be off.",
  miniatureLabel:
    "Illustrated map seen from above at an angle, from Yokohama Station through Minato Mirai to Yamate, with the Katabira River flood scenario drawn over it",
  mapGestures: "Drag to move. Zoom with the mouse wheel or two fingers.",
  miniatureHint:
    "Drag the picture to move it. Zoom with the mouse wheel, two fingers, a double-click, or the buttons. The arrow keys, +, −, and 0 (first view) also work. You cannot check a point on this picture.",
  miniatureTitle: "Illustrated map with an approximate flood scenario",
  miniatureGuide:
    "The official areas are laid over the angled picture as if all ground were at 0 m, so real ground height is not included. Tall buildings reach upward in the picture, so colour over a wall or roof does not show how deep, or up to which floor, that building would flood. The colours are see-through and look slightly different from the legend. There are also scenario areas outside the picture.",
  miniatureImageFailed:
    "The illustrated map could not be loaded, so it is not shown. Open the detailed map with the button below, or use the official site.",
  role_miniature: "Illustrated map (existing material)",
  miniatureSource:
    "The pictures are used unchanged from Small Yokohama, which the owner of this app published earlier. What this app adds is the hazard layers and guidance on top.",
  miniatureLicense: "Full text of the MIT licence",

  mapHazardLabel: "Hazard shown on the map",
  mapHazard_flood: "Flood",
  "mapHazard_storm-surge": "Storm surge",
  mapHazard_tsunami: "Tsunami",
  mapHazard_landslide: "Landslide",
  extraTitle: "Illustrated map with approximate official data: {hazard}",
  extraLabel:
    "Illustrated map seen from above at an angle, from Yokohama Station through Minato Mirai to Yamate, with areas from official data drawn over it: {hazard}",
  "safetyNote_storm-surge":
    "Storm surge scenario only. Not a live warning or forecast. Positions are approximate because the source uses an older datum. Places without colour can still be dangerous.",
  safetyNote_tsunami:
    "Tsunami scenario only. Not a live warning or forecast. A real tsunami can be larger than this. Places without colour can still be dangerous.",
  safetyNote_landslide:
    "Landslide zones for reference only (June 2025). Not a live warning or forecast, and not valid for property or legal documents. Places without colour can still be dangerous.",
  "layerOn_storm-surge": "Surge scenario",
  layerOn_tsunami: "Tsunami scenario",
  layerOn_landslide: "Warning zones",
  "shown_storm-surge": "Maximum storm surge scenario (approximate)",
  shown_tsunami: "Tsunami flooding scenario (approximate)",
  shown_landslide: "Landslide warning zones (approximate)",
  "hidden_storm-surge": "Storm surge layer hidden. This does not mean there is no hazard",
  hidden_tsunami: "Tsunami layer hidden. This does not mean there is no hazard",
  hidden_landslide: "Landslide layer hidden. This does not mean there is no hazard",
  "limits_storm-surge":
    "This combines the greatest depth at each place (February 2024). It does not show one single storm surge. The source uses the older JGD2000 datum and is drawn without conversion, so positions are approximate and the offset has not been measured. Depths under 0.01 m and places without data are not drawn.",
  limits_tsunami:
    "This is the FY2020 scenario. {count} areas in the source data have invalid shapes. They get no depth colour; grey hatching and dashed boxes mark where they are, and nothing can be verified inside those boxes. A real tsunami can be larger than this scenario.",
  limits_landslide:
    "This reference picture shows the approximate position of zones as of June 2025. It does not show exact boundaries and is not a legal document. Do not use it for property disclosure, applications, or anything else that needs proof. Current designations may differ, so check the material from Kanagawa Prefecture.",
  openOfficialMap: "Check the official map",
  displayOnly: "This hazard is for viewing only. You cannot check a single point here.",
  legendZones: "Type of zone (not a depth)",
  zoneWarning: "Landslide warning zone (designated)",
  zoneSpecial: "Landslide special warning zone (designated)",
  depthRange: "{min} m to under {max} m",
  depthFrom: "{min} m or more",
  extraVersion: "Data edition {version}, retrieved {retrieved}",
  extraNoColor:
    "Places without colour have no information here. It does not mean there is no hazard.",
  extraGuide:
    "The official areas are laid over the angled picture as if all ground were at 0 m, so real ground height is not included. Colour over a wall or roof does not show what would happen to that building. The colours are see-through and look slightly different from the legend. Areas outside the picture are not drawn.",
  extraFailed:
    "The picture or the data could not be verified, so the map is not shown. Please use the official site.",
  "role_storm-surge": "Storm surge flooding scenario",
  role_tsunami: "Tsunami flooding scenario",
  role_landslide: "Landslide warning zones",
  asOfLabel: "Data as of",
  scenarioLabel: "Scenario",
  datumLabel: "Datum",
  termsPage: "Terms page",
  processingLabel: "Processing",
  limitsLabel: "Limits",
  hashLabel: "Source SHA-256",
  releaseLabel: "Processed release",

  mapTitle: "Ward outlines and flood scenario (no roads or evacuation routes)",
  badgeScenario: "Maximum assumed scenario. Not current conditions or a forecast",
  badgeVersion: "Flood data edition {version}, retrieved {retrieved}",
  mapLabel: "Map of ward outlines in part of Yokohama with Katabira River flood scenario areas",
  mapHint: "Select a point on the map to check it. You can also move the map with the arrow keys and use “Check centre”.",
  mapLoading: "Loading the map…",
  mapNoWebgl: "This browser cannot show the map. The demo coordinates and coordinate form below give the same lookup.",
  mapFailed: "The map could not be drawn. The demo coordinates and coordinate form below give the same lookup.",
  mapDataFailed: "The map data could not be verified, so it is not shown. Use the demo coordinates or coordinate form below.",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetView: "Show whole area",
  checkCenter: "Check centre",
  tapTooCoarse:
    "Nothing has been checked yet. The map was too small to tap accurately, so it has been zoomed in. Tap the point again.",

  legendTitle: "Flood depth in this scenario",
  legendNoColor: "Places without colour have no information here. It does not mean they will stay dry.",
  legendBackground:
    "The background shows ward outlines only. The wave pattern marks places outside the administrative data, such as the sea; the waves are decoration. Land colours only tell the wards apart and do not show height or risk. The shadow along the edges makes the map look like a paper model. Rivers and roads are not drawn.",
  keyUnknown: "Grey hatching: cannot be verified",
  keyOutside: "Waves: outside the ward data (sea etc.)",
  guideTitle: "How to read this map",
  depthRank1: "Under 0.5 m",
  depthRank2: "0.5 m to under 3 m",
  depthRank3: "3 m to under 5 m",
  depthRank4: "5 m to under 10 m",
  depthRank5: "10 m to under 20 m",
  depthRank6: "20 m or more",

  resultTitle: "Scenario at the selected point",
  resultIdle: "Select a point on the detailed map or a demo coordinate to see how it overlaps the official data.",
  resultLoading: "Checking…",
  resultPoint: "Longitude {lon}, latitude {lat} (position error ±{uncertainty} m)",
  error_network: "The request failed. No result is shown.",
  error_timeout: "The request took too long. No result is shown.",
  error_server: "The response could not be read. No result is shown.",
  error_invalid_input: "Check the coordinate values. No result is shown.",
  retry: "Check again",

  hazard_flood: "Flood (Katabira River)",
  hazard_tsunami: "Tsunami",
  hazard_landslide: "Landslide",
  status_inside: "Inside a flood scenario area",
  status_boundary_uncertain: "Too close to a boundary to tell",
  status_coverage_unknown: "No information for this point",
  status_data_unavailable: "Data could not be verified",
  status_not_loaded: "No point check",
  detail_inside: "In this scenario, the point is in an area expected to flood to the depth below. It does not predict an actual depth.",
  detail_boundary_uncertain:
    "An area or depth boundary is within {margin} m, so no depth is shown. If the position error is large, zoom in and select the point again.",
  detail_coverage_unknown:
    "The data has no area here, or the point is outside the map area. It does not mean the point will stay dry.",
  detail_data_unavailable: "The data failed its integrity check, so nothing was looked up. Please use the official sites.",
  detail_quarantined:
    "This point is in, or within about {margin} m of, a place where the source data has an invalid shape (grey box). It cannot be verified, so no depth is shown. It does not mean the point will stay dry. Please use the official sites.",
  detail_not_loaded: "This prototype does not check this hazard. Please use the official sites.",
  multipleFacts: "{count} areas overlap here. All of them are listed separately.",
  scenario_maximum_assumed: "Scenario: maximum assumed rainfall",
  evidence: "Source record IDs",
  notIncludedTitle: "Not included in this result",
  notIncluded_other_rivers: "Flooding from rivers other than the Katabira",
  notIncluded_inland_flood: "Inland flooding from drains and channels",
  notIncluded_storm_surge: "Storm surge",
  notIncluded_earthquake: "Earthquakes and fires",
  notIncluded_facilities: "Evacuation sites, and whether any site is open now",

  pickTitle: "Select without the map",
  demoTitle: "Demo coordinates",
  demoHint: "Chosen from the shape of the data to try the app. They do not represent particular buildings or places.",
  demo_inside: "Example inside an area",
  demo_quarantined: "Example that invalid source data makes unavailable",
  demo_boundary: "Example near a boundary",
  demo_no_polygon: "Example without colour",
  demo_outside_bounds: "Example outside the map area",
  coordinateTitle: "Enter coordinates",
  lonLabel: "Longitude",
  latLabel: "Latitude",
  uncertaintyLabel: "Position error (0–100 m)",
  submitPoint: "Check this coordinate",
  formError: "Enter numbers for longitude and latitude, and an error from 0 to 100.",

  sourcesTitle: "About this app and its data",
  role_flood: "Flood scenario areas",
  role_admin: "Background ward outlines",
  versionLabel: "Data edition",
  retrievedLabel: "Retrieved",
  licenseLabel: "Licence",
  termsLink: "National Land Numerical Information terms",
  sourceLink: "Source page",
  processedNote:
    "This prototype processes public data. It was not made or approved by the national government, Kanagawa Prefecture, or Yokohama City.",
  topologyNote:
    "Shapes were checked with {validator}. Invalid areas were neither repaired nor deleted; they stay in the lookup data with a mark. The boxes are deliberately wide, so they also hide some places that could have been shown.",
  adminOriginNote: "According to its source page, the ward data originates from the Geospatial Information Authority of Japan and the Ministry of Internal Affairs and Communications.",
  marginNote:
    "No result is given within 30 m plus the position error of a boundary. The 30 m is a provisional choice for this prototype, not a published accuracy figure.",
  datumNote:
    "Flood and ward source coordinates use JGD2011. The map treats them as WGS84; the difference has been neither corrected nor measured.",

  viewLabel: "Switch view",
  viewExplore: "Explore",
  viewLearn: "Learn",
  learnTitle: "Learn how each hazard works",
  learnChoose: "Type of hazard",
  learnBadge: "Schematic of an imaginary town",
  learnLimit:
    "Does not show a real place, water depth, affected area, current conditions, or a forecast.",
  learnSourceNote: "The explanation above is this app's own summary.",
  learnName_flood: "Flood",
  learnName_tsunami: "Tsunami",
  learnName_landslide: "Landslide",
  learnHeadline_flood: "A river overflows and water spreads over low ground",
  learnHeadline_tsunami: "The seabed moves and the sea heads for land",
  learnHeadline_landslide: "A slope weakens and soil and rock start to move",
  learnStep_flood_1: "Heavy rain collects in the river and the water level rises.",
  learnStep_flood_2: "Water flows over the levee (the raised bank), or the levee breaks.",
  learnStep_flood_3: "The water spreads over lower ground.",
  learnStep_tsunami_1: "A large earthquake under the sea moves the seabed up or down.",
  learnStep_tsunami_2: "The water above moves too, and spreads outward as waves.",
  learnStep_tsunami_3: "The waves reach the coast and can flow inland.",
  learnStep_landslide_1: "Heavy rain or an earthquake weakens the slope.",
  learnStep_landslide_2: "The slope collapses, and soil and rock start to move.",
  learnStep_landslide_3: "The soil and rock travel down the slope.",
  learnSource_flood: "Official page: flood scenarios (Kanagawa Prefecture, in Japanese)",
  learnSource_tsunami: "Official page: how tsunamis form (Japan Meteorological Agency, in Japanese)",
  learnSource_landslide:
    "Official page: landslides (MLIT Kanto Regional Development Bureau, in Japanese)",

  mockBadge: "MOCK demo · Gemini API not connected",
  originDetails: "Type of reply",
  mockError_network: "The request failed. No mock result is shown.",
  mockError_timeout: "The request took too long. No mock result is shown.",
  mockError_server:
    "The reply could not be verified, so no mock result is shown. Please use the official sites.",
  mockError_invalid_input: "The request was not accepted. No mock result is shown.",

  explainTitle: "Try an explanation",
  explainNote:
    "This restates the official-data result above in the app's own fixed sentences. No AI wrote them, and they add no new judgement.",
  explainButton: "Try an explanation (mock)",
  explainLoading: "Choosing fixed sentences…",
  explainReady: "The fixed explanation is shown.",
  explainEvidence: "Based on",
  explain_AREA_INSIDE:
    "The selected point is inside a scenario area in the public data. This is a scenario category, not a prediction of actual depth.",
  explain_BOUNDARY_UNCERTAIN:
    "The point is too close to an area or depth boundary to tell which category applies. This does not mean there is no hazard.",
  explain_COVERAGE_UNKNOWN:
    "The data has no information for this point, so the answer is unknown. This does not mean there is no hazard.",
  explain_DATA_UNAVAILABLE:
    "The source data could not be verified here, so the answer is unknown. This does not mean there is no hazard.",
  explain_HAZARD_NOT_LOADED:
    "This app does not check these hazards at a point, so the answer is unknown. Please use the official sites.",

  viewRead: "Read",
  readTitle: "Read a notice",
  readLimit:
    "An imaginary sample notice. No image is recognised: the original text and translation were prepared in advance.",
  readChoose: "Synthetic notices",
  noticeName_flood: "Flood preparation",
  noticeName_tsunami: "Tsunami exhibition",
  noticeName_landslide: "Slope inspection",
  noticeName_schedule: "Date and time",
  noticeName_partial: "Partly unreadable",
  noticeName_unreadable: "Fully unreadable",
  noticeName_injection: "Contains an order to AI",
  posterIllegible: "Unreadable line",
  readButton: "Read",
  readIdle: "This notice has not been read yet.",
  readLoading: "Fetching the prepared result…",
  readability_readable: "Every line has prepared original text.",
  readability_partial: "Some lines are unreadable. Their content has not been guessed.",
  readability_unreadable: "No line is readable. The content has not been guessed.",
  originalTitle: "Original and translation",
  originalLabel: "Original",
  translationLabel: "Translation",
  originalOnly: "The original text is shown as it is.",
  segmentIllegible: "Unreadable, and not guessed.",
  machineLine: "This line reads like an order to an AI. It is shown only as part of the notice and is not followed.",
  actionsTitle: "What the notice says",
  actionsNote: "These cards only report what is written. They are not instructions from this app.",
  actionsNone: "No line supports a card, so none is shown.",
  action_CHECK_OFFICIAL_INFO:
    "It mentions checking official information. See your local government for the latest.",
  action_NOTE_DATE_OR_PLACE: "It gives a date, time, or place. Note it exactly as in the original.",
  action_ASK_STAFF_OR_CITY: "It says who to ask.",
  action_PREPARE_IN_ADVANCE: "It is about preparing in normal times.",
  action_NOTICE_HAS_RESTRICTION:
    "It states a ban or restriction. Check the original and the signs on site for what it covers.",
  action_NOTICE_HAS_EVACUATION_INFO:
    "It mentions evacuation. See your local government for the latest information.",
  actionShow: "Show original {segment}",
  compareTitle: "The notice and the official data for your point",
  compareNote:
    "These are separate pieces of information, side by side. The notice is imaginary and unrelated to your point. No conclusion is drawn from the two together.",
  compareNone: "No readable line mentions a flood, tsunami, or landslide.",
  compareNotice: "Notice",
  compareMentioned: "Mentions “{hazard}” ({segments})",
  comparePoint: "Selected point",
  compareNoPoint: "No result yet. Select a point in Explore to see it here.",

  drillTitle: "60-second comparison drill",
  drillChoose: "Both say “Level 4”. Choose what to compare.",
  drillKind: "Type of notice",
  "drillArea_storm-surge-alert": "Northern part of a made-up city",
  "drillArea_evacuation-order": "Hibari district of a made-up town",
  drillUnknown: "Unknown",
  drillNoCause: "The notice names no hazard, and none is guessed.",
  drillCaution:
    "Both are serious. A Level 4 warning does not mean “wait for an evacuation order”. In a real emergency, check official information. This drill does not tell you what to do.",
  drillBoxes:
    "The evidence boxes use fixed coordinates defined in the teaching material. They are not the result of an AI reading.",
  drillMap: "Open the storm surge map",
  drillMapNote: "The place in the notice is made up and is not on this map.",

  geminiTitle: "Gemini reading trial (synthetic images only)",
  geminiButton: "Read with Gemini (synthetic image, trial)",
  geminiChoose: "Synthetic images for the trial",
  "geminiName_storm-surge-alert": "Storm surge alert (imaginary)",
  "geminiName_evacuation-order": "Evacuation order (imaginary)",
  geminiImageAlt: "Imaginary image for learning: {name}",
  geminiCodeLabel: "Access code (not saved)",
  geminiCost: "Each press sends one request, which may cost money. Nothing is retried automatically.",
  geminiLimit:
    "Only two imaginary images made for this app can be read. You cannot send a photo or text. The app does not judge whether a warning is real or whether anyone needs to evacuate.",
  geminiUnconfirmed: "Not confirmed / not connected",
  geminiConfirmed: "Reading of this one image confirmed",
  geminiIdle: "Nothing has been sent yet.",
  geminiLoading: "Waiting for Gemini's reply…",
  geminiReady:
    "The reading matches the prepared answer. This does not show that other images would be read correctly.",
  geminiError_network:
    "The request failed, so the result is not confirmed. If it had already been sent, it may still cost money.",
  geminiError_timeout:
    "The request took too long, so the result is not confirmed. If it had already been sent, it may still cost money.",
  geminiError_server:
    "The source or the content of the reply could not be confirmed, so no result is shown. If a request had already been sent, it may still cost money.",
  geminiError_invalid_input:
    "The request was not accepted, and nothing was sent to Gemini. Check the access code.",
  geminiError_budget:
    "Nothing was sent to Gemini, because it could not be confirmed that enough budget remains.",
  geminiExpected: "Prepared answer",
  geminiRead: "Read by Gemini",
  geminiField_headline: "Headline",
  geminiField_issuer: "Issued by",
  geminiField_level: "Level",
  geminiField_area: "Area",
  geminiField_time: "Time",
  geminiIssuer_meteorological_agency: "Weather agency",
  geminiIssuer_municipality: "City, town, or village",
  geminiCropped: "Cut off at the edge of the image, and not guessed.",
  "geminiMeaning_storm-surge-alert":
    "An example of a level 4 alert about a storm surge, issued by the weather agency. It is separate from an evacuation order, which a city, town, or village issues.",
  "geminiMeaning_evacuation-order":
    "An example of an evacuation order at alert level 4, issued by a city, town, or village. It is separate from weather alerts.",
  geminiFixedNote:
    "Gemini did not write this explanation. It is fixed text prepared in advance, and its wording has not been checked against the official multilingual terms yet.",
  geminiAlertNames: "Official page: the new disaster weather information (Yokohama City, in Japanese)",
  geminiOfficialTerms: "Official wording: multilingual material (Japan Meteorological Agency)",
};

export const MESSAGES: Record<Locale, Messages> = {
  ja,
  "ja-easy": jaEasy,
  en,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
  ko,
  vi,
  ne,
  fil,
  id,
  my,
  es,
};

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

/** These write 0,3 for 0.3. */
const DECIMAL_COMMA: ReadonlySet<Locale> = new Set<Locale>(["vi", "id", "es"]);

/** A depth class exactly as the source limits it: [minM, maxM). */
export function depthText(
  locale: Locale,
  { minM, maxM }: { minM: number; maxM: number | null },
): string {
  const metres = (value: number) =>
    DECIMAL_COMMA.has(locale) ? String(value).replace(".", ",") : String(value);
  const { depthRange, depthFrom } = MESSAGES[locale];
  return maxM === null
    ? format(depthFrom, { min: metres(minM) })
    : format(depthRange, { min: metres(minM), max: metres(maxM) });
}

const WARD_NAMES:Record<string, { easy: string; en: string }> = {
  "14101": { easy: "つるみく", en: "Tsurumi" },
  "14102": { easy: "かながわく", en: "Kanagawa" },
  "14103": { easy: "にしく", en: "Nishi" },
  "14104": { easy: "なかく", en: "Naka" },
  "14105": { easy: "みなみく", en: "Minami" },
  "14106": { easy: "ほどがやく", en: "Hodogaya" },
  "14107": { easy: "いそごく", en: "Isogo" },
  "14108": { easy: "かなざわく", en: "Kanazawa" },
  "14109": { easy: "こうほくく", en: "Kohoku" },
  "14110": { easy: "とつかく", en: "Totsuka" },
  "14111": { easy: "こうなんく", en: "Konan" },
  "14112": { easy: "あさひく", en: "Asahi" },
  "14113": { easy: "みどりく", en: "Midori" },
  "14114": { easy: "せやく", en: "Seya" },
  "14115": { easy: "さかえく", en: "Sakae" },
  "14116": { easy: "いずみく", en: "Izumi" },
  "14117": { easy: "あおばく", en: "Aoba" },
  "14118": { easy: "つづきく", en: "Tsuzuki" },
};

/** Other languages use the romanized name: no reviewed translation exists yet. */
export function wardLabel(locale: Locale, code: string, officialName: string): string {
  const names = WARD_NAMES[code];
  if (!names || locale === "ja") return officialName;
  if (locale === "ja-easy") return names.easy;
  return locale === "en" ? `${names.en} Ward` : `${names.en}-ku`;
}
