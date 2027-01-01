/** Fixed UI copy. Nothing here is generated at runtime. A missing key fails the type check. */
export const LOCALES = ["ja", "ja-easy", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_NAMES: Record<Locale, string> = {
  ja: "日本語",
  "ja-easy": "やさしい日本語",
  en: "English",
};

/** Easy Japanese is still Japanese for screen readers and fonts. */
export const HTML_LANG: Record<Locale, "ja" | "en"> = { ja: "ja", "ja-easy": "ja", en: "en" };

const ja = {
  appTitle: "横浜防災ガイド",
  tagline: "帷子川の洪水浸水想定を、ふだんのうちに地図で確かめる試作版",
  languageLabel: "表示言語",
  notice:
    "平時の学習用です。警報や避難情報の代わりにはなりません。緊急時は自治体の情報を確認してください。",
  officialPortal: "横浜市の防災情報ポータル",
  hazardPortal: "ハザードマップポータルサイト",
  dataUnavailableBanner:
    "データの確認に失敗したため、浸水想定の表示と判定を停止しています。公式サイトを確認してください。",
  topologyWarning:
    "元データの区域{total}件のうち{invalid}件は、輪郭が自分自身と交わるなど形に不備があり、その範囲を確かめられません。この地図にかかる{excluded}件は色を付けず、灰色の点線の枠で示しています。枠の中と周辺では判定しません。色がなくても、浸水しないという意味ではありません。",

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
  legendBackground: "背景は行政界だけです。青灰色は行政区域データの外側（海など）、線は区の境です。川や道路は描いていません。",
  depthRank1: "0.5m未満",
  depthRank2: "0.5m以上3m未満",
  depthRank3: "3m以上5m未満",
  depthRank4: "5m以上10m未満",
  depthRank5: "10m以上20m未満",
  depthRank6: "20m以上",

  resultTitle: "選んだ地点の想定",
  resultIdle: "地図かデモ座標から地点を選ぶと、公式データとの重なりをここに表示します。",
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
  status_not_loaded: "未搭載",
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
  notIncludedTitle: "この地図に入っていない情報",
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

  sourcesTitle: "出典と判定の条件",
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
    "元データの座標はJGD2011です。地図ではWGS84とみなして重ねており、差は補正も測定もしていません。",

  viewLabel: "画面の切替え",
  viewExplore: "調べる",
  viewLearn: "知る",
  learnTitle: "災害のしくみを知る",
  learnChoose: "災害の種類",
  learnBadge: "模式図・実際の地図ではない",
  learnLimit:
    "架空の街の絵です。実際の場所、水の深さ、被害の範囲を表すものではなく、現在の状況や予報でもありません。",
  learnSourceNote: "説明は、このアプリが短くまとめたものです。くわしくは公式ページで確認してください。",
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
};

export type MessageKey = keyof typeof ja;
export type Messages = Record<MessageKey, string>;

const jaEasy: Messages = {
  appTitle: "横浜（よこはま） 防災（ぼうさい）ガイド",
  tagline: "帷子川（かたびらがわ）の 洪水（こうずい）の 想定（そうてい）を 見（み）る 地図（ちず）です。まだ 試（ため）しの ものです。",
  languageLabel: "ことば",
  notice:
    "ふだん 勉強（べんきょう）する ための 地図です。警報（けいほう）では ありません。あぶない ときは、市（し）の 情報（じょうほう）を 見て ください。",
  officialPortal: "横浜市の 防災情報（ぼうさいじょうほう）ポータル",
  hazardPortal: "ハザードマップ ポータルサイト",
  dataUnavailableBanner:
    "データに 問題（もんだい）が あります。洪水の 図（ず）は 出（だ）しません。公式（こうしき）サイトを 見て ください。",
  topologyWarning:
    "もとの データの 区域（くいき） {total}の うち {invalid}は、形（かたち）が 正（ただ）しく ありません。だから、たしかめられません。この 地図に ある {excluded}は、色（いろ）を つけないで、はい色の 点線（てんせん）の 四角（しかく）で 見せて います。四角の 中と 近（ちか）くは、答（こた）えを 出しません。色が なくても、水（みず）が 来（こ）ない という 意味（いみ）では ありません。",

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
  legendBackground: "線（せん）は 区の さかいです。青（あお）い はい色は、区の データの 外（そと）です（海（うみ）など）。川（かわ）や 道は かいて いません。",
  depthRank1: "0.5mより 浅（あさ）い",
  depthRank2: "0.5mから 3mまで",
  depthRank3: "3mから 5mまで",
  depthRank4: "5mから 10mまで",
  depthRank5: "10mから 20mまで",
  depthRank6: "20mか もっと 深い",

  resultTitle: "えらんだ 場所の 想定",
  resultIdle: "地図 か デモの 場所を えらんで ください。ここに 結果（けっか）が 出ます。",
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
  status_not_loaded: "まだ 入（はい）って いません",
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
  notIncludedTitle: "この 地図に ない 情報",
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

  sourcesTitle: "データの もと と しらべかた",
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
  datumNote: "もとの データと 地図では、場所の 決めかたが 少（すこ）し ちがいます。その 差（さ）は なおして いません。",

  viewLabel: "画面（がめん）を かえる",
  viewExplore: "しらべる",
  viewLearn: "知（し）る",
  learnTitle: "災害（さいがい）の しくみを 知る",
  learnChoose: "災害の 種類（しゅるい）",
  learnBadge: "しくみの 絵（え）・本当（ほんとう）の 地図（ちず）では ない",
  learnLimit:
    "本当には ない 町（まち）の 絵です。本当の 場所（ばしょ）や 水（みず）の 深（ふか）さでは ありません。今（いま）の ようすや 予報（よほう）でも ありません。",
  learnSourceNote:
    "この 説明（せつめい）は、アプリが 短（みじか）く まとめました。くわしい ことは、公式（こうしき）の ページを 見（み）て ください。",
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
};

const en: Messages = {
  appTitle: "Yokohama Disaster Guide",
  tagline: "A prototype map for checking Katabira River flood scenarios before an emergency",
  languageLabel: "Language",
  notice:
    "For learning in normal times. This does not replace warnings or evacuation information. In an emergency, check what your local government announces.",
  officialPortal: "Yokohama City disaster information portal",
  hazardPortal: "Hazard Map Portal Site (national)",
  dataUnavailableBanner:
    "The data failed its integrity check, so the flood layer and lookup are turned off. Please use the official sites.",
  topologyWarning:
    "{invalid} of the {total} areas in the source data have invalid shapes, such as outlines that cross or touch themselves, so the places they cover cannot be verified. The {excluded} that reach this map are left uncoloured and marked with grey dashed boxes. No result is given in or near those boxes. Missing colour does not mean a place will stay dry.",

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
  legendBackground: "The background shows ward outlines only. Blue-grey is outside the administrative data, such as the sea. Rivers and roads are not drawn.",
  depthRank1: "Under 0.5 m",
  depthRank2: "0.5 m to under 3 m",
  depthRank3: "3 m to under 5 m",
  depthRank4: "5 m to under 10 m",
  depthRank5: "10 m to under 20 m",
  depthRank6: "20 m or more",

  resultTitle: "Scenario at the selected point",
  resultIdle: "Select a point on the map or a demo coordinate to see how it overlaps the official data.",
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
  status_not_loaded: "Not included",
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
  notIncludedTitle: "Not included in this map",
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

  sourcesTitle: "Sources and lookup rules",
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
    "Source coordinates use JGD2011. The map treats them as WGS84; the difference has been neither corrected nor measured.",

  viewLabel: "Switch view",
  viewExplore: "Explore",
  viewLearn: "Learn",
  learnTitle: "Learn how each hazard works",
  learnChoose: "Type of hazard",
  learnBadge: "Schematic, not a real map",
  learnLimit:
    "This is an imaginary town. It does not show a real place, water depth, or affected area, and it is not current conditions or a forecast.",
  learnSourceNote: "This app wrote the short explanation. See the official page for the full details.",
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
};

export const MESSAGES: Record<Locale, Messages> = { ja, "ja-easy": jaEasy, en };

export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

const WARD_NAMES: Record<string, { easy: string; en: string }> = {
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

export function wardLabel(locale: Locale, code: string, officialName: string): string {
  const names = WARD_NAMES[code];
  if (!names || locale === "ja") return officialName;
  return locale === "en" ? `${names.en} Ward` : names.easy;
}
