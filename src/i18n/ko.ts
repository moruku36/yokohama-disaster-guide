import type { Messages } from "./messages.ts";

/** Korean. Prepared in advance; not yet reviewed by native readers. */
export const ko: Messages = {
  appTitle: "요코하마 방재 가이드",
  tagline: "요코하마의 재해 예상도를 평소에 지도로 확인하는 시험판",
  languageLabel: "언어 / Language",
  notice:
    "평상시 학습용입니다. 경보나 대피 정보를 대신하지 않습니다. 긴급할 때는 지방자치단체의 정보를 확인하세요.",
  officialPortal: "요코하마시 방재 정보 포털",
  hazardPortal: "해저드맵 포털 사이트(일본 정부)",
  dataUnavailableBanner:
    "데이터 확인에 실패하여 침수 예상 표시와 조회를 중지했습니다. 공식 사이트를 확인하세요.",
  topologyWarning:
    "원본 데이터의 구역 {total}개 중 {invalid}개는 윤곽선이 스스로 교차하는 등 형태에 문제가 있어 범위를 확인할 수 없습니다. 이 지도에 걸치는 {excluded}개는 색을 칠하지 않고 회색 빗금과 점선 테두리로 표시합니다(겹치는 테두리는 하나로 이어서 그립니다). 테두리 안과 그 주변은 판정하지 않습니다. 색이 없어도 침수되지 않는다는 뜻은 아닙니다.",

  noticeShort: "평상시 학습용입니다. 경보가 아닙니다.",
  safetyNote:
    "가타비라강 홍수만 다룬 예상도입니다. 쓰나미·폭풍 해일이나 현재의 경보·예보가 아닙니다. 색이 없는 곳도 위험할 수 있습니다.",
  unofficial: "학습용 시험판이며, 정부나 시의 공식 앱이 아닙니다.",
  translationNote: "문장과 번역은 미리 준비한 것으로, 각 언어 사용자의 검토를 아직 받지 않았습니다.",
  creditLabel: "출처",
  mapHeading: "요코하마 홍수 예상 지도",
  layerLabel: "지도 표시",
  layerOff: "일반 지도",
  layerOn: "홍수 예상",
  floodShown: "홍수 예상(예상 최대 규모)",
  floodHidden: "홍수 레이어를 숨겼습니다. 위험이 없다는 뜻은 아닙니다",
  mapHintShort: "지도를 누르면 그 지점을 조회합니다.",
  cardDetails: "자세히",
  moreTitle: "조회한 위치와 포함되지 않은 정보",
  brief_inside: "예상 최대 규모의 홍수가 났을 때의 깊이입니다.",
  brief_boundary_uncertain: "구역이나 깊이의 경계에서 {margin}m 이내입니다.",
  brief_coverage_unknown: "침수되지 않는다는 뜻은 아닙니다.",
  brief_data_unavailable: "확인에 실패하여 판정하지 않았습니다.",
  brief_quarantined:
    "원본 데이터의 형태에 문제가 있는 범위(회색)이거나 바로 그 근처입니다. 침수되지 않는다는 뜻은 아닙니다.",
  brief_not_loaded: "이 시험판에서는 판정하지 않습니다.",

  openFlatMap: "상세 지도에서 지점 조회",
  openMiniature: "일러스트 지도로 돌아가기",
  homeView: "처음 범위로 돌아가기",
  miniatureShown: "최대 규모 홍수 예상(대략적 위치)",
  miniatureNote:
    "기존 Small Yokohama 일러스트 지도에 겹쳐 그린 개략도입니다. 공식 지도가 아니며 위치에 오차가 있습니다.",
  miniatureLabel:
    "요코하마역에서 미나토미라이, 야마테까지를 비스듬히 위에서 그린 일러스트 지도. 가타비라강의 홍수 예상을 겹쳐 표시",
  mapGestures: "끌어서 이동하고, 마우스 휠이나 두 손가락으로 확대·축소합니다.",
  miniatureHint:
    "그림을 끌면 움직이고, 마우스 휠, 두 손가락, 더블클릭, 버튼으로 확대할 수 있습니다. 화살표 키, +, −, 0(처음 범위)도 사용할 수 있습니다. 이 그림에서는 지점을 조회할 수 없습니다.",
  miniatureTitle: "일러스트 지도와 홍수 예상 개략도",
  miniatureGuide:
    "공식 구역을 지면 높이가 모두 0m라고 가정하고 비스듬히 본 그림에 겹쳤습니다. 땅의 높낮이는 반영하지 않았습니다. 높은 건물은 그림에서 위로 뻗어 있으므로, 벽이나 지붕에 색이 겹쳐도 그 건물이 침수되는 깊이나 층을 나타내지 않습니다. 거리가 보이도록 색을 반투명하게 했기 때문에 범례와 조금 다르게 보입니다. 그림 밖에도 예상 구역이 있습니다.",
  miniatureImageFailed:
    "일러스트 지도를 불러올 수 없어 표시하지 않았습니다. 아래 버튼으로 상세 지도를 열거나 공식 사이트를 이용하세요.",
  role_miniature: "일러스트 지도(기존 소재)",
  miniatureSource:
    "이 앱의 소유자가 이전에 공개한 Small Yokohama의 그림을 그대로 사용했습니다. 이 앱에서 만든 것은 그 위에 겹친 재해 예상과 안내입니다.",
  miniatureLicense: "MIT 라이선스 전문",

  mapHazardLabel: "지도에 표시할 재해",
  mapHazard_flood: "홍수",
  "mapHazard_storm-surge": "폭풍 해일",
  mapHazard_tsunami: "쓰나미",
  mapHazard_landslide: "토사 재해",
  extraTitle: "일러스트 지도와 공식 데이터 개략도: {hazard}",
  extraLabel:
    "요코하마역에서 미나토미라이, 야마테까지를 비스듬히 위에서 그린 일러스트 지도. 공식 데이터의 구역을 겹쳐 표시: {hazard}",
  "safetyNote_storm-surge":
    "폭풍 해일만 다룬 예상도입니다. 현재의 경보·예보가 아닙니다. 측지계 차이를 보정하지 않아 위치는 대략적입니다. 색이 없는 곳도 위험할 수 있습니다.",
  safetyNote_tsunami:
    "쓰나미만 다룬 예상도입니다. 현재의 경보·예보가 아닙니다. 실제 쓰나미는 이보다 클 수 있습니다. 색이 없는 곳도 위험할 수 있습니다.",
  safetyNote_landslide:
    "산사태 등 토사 재해 구역의 참고도(2025년 6월)입니다. 현재의 경보·예보가 아니며, 부동산 거래 설명이나 신청의 근거로 쓸 수 없습니다. 색이 없는 곳도 위험할 수 있습니다.",
  "layerOn_storm-surge": "해일 예상",
  layerOn_tsunami: "쓰나미 예상",
  layerOn_landslide: "재해 경계구역",
  "shown_storm-surge": "최대 규모 폭풍 해일 예상(대략적 위치)",
  shown_tsunami: "쓰나미 침수 예상(대략적 위치)",
  shown_landslide: "토사 재해 경계구역(대략적 위치)",
  "hidden_storm-surge": "폭풍 해일 레이어를 숨겼습니다. 위험이 없다는 뜻은 아닙니다",
  hidden_tsunami: "쓰나미 레이어를 숨겼습니다. 위험이 없다는 뜻은 아닙니다",
  hidden_landslide: "토사 재해 레이어를 숨겼습니다. 위험이 없다는 뜻은 아닙니다",
  "limits_storm-surge":
    "장소마다 가장 깊은 침수 깊이를 모은 예상도(2024년 2월)이며, 한 번의 폭풍 해일 모습이 아닙니다. 원본 데이터는 이전 측지계인 JGD2000을 사용합니다. 변환하지 않고 겹쳤기 때문에 위치는 대략적이며, 어긋난 정도는 측정하지 않았습니다. 0.01m 미만인 곳과 데이터가 없는 곳은 그리지 않았습니다.",
  limits_tsunami:
    "2020년도판 예상도입니다. 원본 데이터에서 형태에 문제가 있는 {count}개 구역은 깊이 색을 칠하지 않고, 그 범위를 회색 빗금과 점선 테두리로 표시합니다. 테두리 안은 확인할 수 없습니다. 실제 쓰나미는 이 예상보다 클 수 있습니다.",
  limits_landslide:
    "2025년 6월 기준 구역의 대략적인 위치를 보여 주는 참고도입니다. 정확한 경계를 나타내지 않으며 법적 문서도 아닙니다. 부동산 거래의 중요 사항 설명이나 신청 등 근거가 필요한 자료에는 쓸 수 없습니다. 현재의 지정 상황과 다를 수 있으니 가나가와현의 자료에서 확인하세요.",
  openOfficialMap: "공식 지도에서 확인",
  displayOnly: "이 재해는 표시만 합니다. 지점별 조회는 할 수 없습니다.",
  legendZones: "구역의 종류(깊이가 아닙니다)",
  zoneWarning: "토사 재해 경계구역(지정 완료)",
  zoneSpecial: "토사 재해 특별경계구역(지정 완료)",
  depthRange: "{min}m 이상 {max}m 미만",
  depthFrom: "{min}m 이상",
  extraVersion: "데이터 {version}, 취득일 {retrieved}",
  extraNoColor: "색이 없는 곳은 ‘정보 없음’입니다. 위험이 없다는 뜻은 아닙니다.",
  extraGuide:
    "공식 구역을 지면 높이가 모두 0m라고 가정하고 비스듬히 본 그림에 겹쳤습니다. 땅의 높낮이는 반영하지 않았습니다. 벽이나 지붕에 색이 겹쳐도 그 건물이 받는 영향을 나타내지 않습니다. 거리가 보이도록 색을 반투명하게 했기 때문에 범례와 조금 다르게 보입니다. 그림 밖의 구역은 그리지 않았습니다.",
  extraFailed:
    "지도의 그림이나 데이터를 확인할 수 없어 표시하지 않았습니다. 공식 사이트를 확인하세요.",
  "role_storm-surge": "폭풍 해일 침수 예상 구역",
  role_tsunami: "쓰나미 침수 예상",
  role_landslide: "토사 재해 경계구역",
  asOfLabel: "데이터 기준 시점",
  scenarioLabel: "예상 조건",
  datumLabel: "측지계",
  termsPage: "이용 조건 페이지",
  processingLabel: "가공 내용",
  limitsLabel: "데이터 주의 사항",
  hashLabel: "원본 파일 SHA-256",
  releaseLabel: "가공판 번호",

  mapTitle: "구 경계와 홍수 예상도(도로·대피 경로 없음)",
  badgeScenario: "예상 최대 규모의 예상도이며, 현재 상황이나 예보가 아닙니다",
  badgeVersion: "홍수 데이터 {version}, 취득일 {retrieved}",
  mapLabel: "요코하마시 일부의 구 경계와 가타비라강 홍수 침수 예상 구역 지도",
  mapHint:
    "지도를 누르면 그 지점을 조회합니다. 화살표 키로 지도를 움직인 뒤 ‘중심 조회’로 선택할 수도 있습니다.",
  mapLoading: "지도를 불러오는 중…",
  mapNoWebgl:
    "이 브라우저에서는 지도를 표시할 수 없습니다. 데모 좌표나 좌표 입력으로 같은 조회를 할 수 있습니다.",
  mapFailed: "지도를 그리지 못했습니다. 데모 좌표나 좌표 입력으로 같은 조회를 할 수 있습니다.",
  mapDataFailed:
    "지도 데이터를 확인할 수 없어 표시하지 않았습니다. 데모 좌표나 좌표 입력을 이용하세요.",
  zoomIn: "확대",
  zoomOut: "축소",
  resetView: "전체 보기",
  checkCenter: "중심 조회",
  tapTooCoarse:
    "아직 조회하지 않았습니다. 손가락으로 고르기에는 지도가 작아서 확대했습니다. 지점을 다시 눌러 주세요.",

  legendTitle: "예상 침수 깊이",
  legendNoColor: "색이 없는 곳은 ‘정보 없음’입니다. 침수되지 않는다는 뜻은 아닙니다.",
  legendBackground:
    "배경은 행정구역뿐이며 선은 구 경계입니다. 물결무늬는 행정구역 데이터의 바깥쪽(바다 등)을 나타내며, 물결은 장식입니다. 땅의 색은 구를 구분하기 위한 것으로 높이나 위험도를 나타내지 않습니다. 가장자리의 그림자는 종이 모형처럼 보이게 하는 장식입니다. 강과 도로는 그리지 않았습니다.",
  keyUnknown: "회색 빗금: 확인할 수 없는 범위",
  keyOutside: "물결무늬: 구 데이터의 바깥(바다 등)",
  guideTitle: "지도 보는 법",
  depthRank1: "0.5m 미만",
  depthRank2: "0.5m 이상 3m 미만",
  depthRank3: "3m 이상 5m 미만",
  depthRank4: "5m 이상 10m 미만",
  depthRank5: "10m 이상 20m 미만",
  depthRank6: "20m 이상",

  resultTitle: "선택한 지점의 예상",
  resultIdle:
    "상세 지도나 데모 좌표에서 지점을 선택하면 공식 데이터와 겹치는 상태를 여기에 표시합니다.",
  resultLoading: "조회 중…",
  resultPoint: "경도 {lon}, 위도 {lat}(위치 오차 ±{uncertainty}m)",
  error_network: "통신에 실패했습니다. 결과를 표시하지 않았습니다.",
  error_timeout: "시간 안에 응답이 없었습니다. 결과를 표시하지 않았습니다.",
  error_server: "응답을 확인할 수 없었습니다. 결과를 표시하지 않았습니다.",
  error_invalid_input: "좌표 값을 확인하세요. 결과를 표시하지 않았습니다.",
  retry: "다시 조회",

  hazard_flood: "홍수(가타비라강)",
  hazard_tsunami: "쓰나미",
  hazard_landslide: "산사태·토사 재해",
  status_inside: "예상 구역 안",
  status_boundary_uncertain: "경계 부근이라 판정할 수 없음",
  status_coverage_unknown: "이 지점의 정보 없음",
  status_data_unavailable: "데이터를 확인할 수 없음",
  status_not_loaded: "지점 조회 없음",
  detail_inside:
    "이 예상에서는 다음 깊이의 침수가 예상되는 구역에 들어 있습니다. 실제 깊이를 예측하는 것은 아닙니다.",
  detail_boundary_uncertain:
    "구역이나 깊이의 경계에서 {margin}m 이내이므로 깊이를 표시하지 않습니다. 위치 오차가 클 때는 지도를 확대해 다시 선택하세요.",
  detail_coverage_unknown:
    "이 데이터에 해당하는 구역이 없거나 대상 범위 밖입니다. 침수되지 않는다는 뜻은 아닙니다.",
  detail_data_unavailable: "데이터 확인에 실패하여 판정하지 않았습니다. 공식 사이트를 확인하세요.",
  detail_quarantined:
    "원본 데이터의 형태에 문제가 있는 범위(회색 테두리) 안이거나 그곳에서 약 {margin}m 이내이므로, 판정하지 않고 깊이도 표시하지 않습니다. 침수되지 않는다는 뜻은 아닙니다. 공식 사이트를 확인하세요.",
  detail_not_loaded: "이 시험판에서는 판정하지 않습니다. 공식 사이트에서 확인하세요.",
  multipleFacts: "겹치는 구역이 {count}개 있습니다. 합치지 않고 모두 표시합니다.",
  scenario_maximum_assumed: "예상 최대 규모의 강우에 따른 예상",
  evidence: "근거 데이터 번호",
  notIncludedTitle: "이 결과에 포함되지 않은 정보",
  notIncluded_other_rivers: "가타비라강 이외 하천의 홍수",
  notIncluded_inland_flood: "내수 침수(하수도나 수로가 넘쳐 생기는 침수)",
  notIncluded_storm_surge: "폭풍 해일",
  notIncluded_earthquake: "지진·화재",
  notIncluded_facilities: "대피 장소의 위치와 현재 개방 여부",

  pickTitle: "지도를 쓰지 않고 선택",
  demoTitle: "데모 좌표",
  demoHint:
    "기능을 시험하기 위해 데이터의 형태에서 고른 좌표입니다. 특정 시설이나 지명을 나타내지 않습니다.",
  demo_inside: "구역 안의 예",
  demo_quarantined: "원본 데이터 문제로 판정할 수 없는 예",
  demo_boundary: "경계 부근의 예",
  demo_no_polygon: "색이 없는 곳의 예",
  demo_outside_bounds: "대상 범위 밖의 예",
  coordinateTitle: "좌표 입력",
  lonLabel: "경도",
  latLabel: "위도",
  uncertaintyLabel: "위치 오차(0~100m)",
  submitPoint: "이 좌표 조회",
  formError: "경도, 위도, 0~100의 오차를 숫자로 입력하세요.",

  sourcesTitle: "이 앱과 데이터 안내",
  role_flood: "홍수 침수 예상 구역",
  role_admin: "배경의 구 경계",
  versionLabel: "데이터 버전",
  retrievedLabel: "취득일",
  licenseLabel: "이용 조건",
  termsLink: "국토수치정보 이용 약관",
  sourceLink: "출처 페이지",
  processedNote:
    "공개 데이터를 가공한 시험용 앱이며, 일본 정부·가나가와현·요코하마시가 만들거나 승인한 것이 아닙니다.",
  topologyNote:
    "형태 검사에는 {validator}를 사용했습니다. 문제가 있는 구역은 고치거나 삭제하지 않고 표시를 붙여 판정용 데이터에 남겨 두었습니다. 테두리는 넉넉한 사각형이므로 본래 결과를 표시할 수 있는 곳도 포함합니다.",
  adminOriginNote:
    "출처 페이지에 따르면 행정구역 데이터의 원자료는 일본 국토지리원과 총무성의 자료입니다.",
  marginNote:
    "경계에서 30m와 위치 오차를 더한 범위에서는 판정하지 않습니다. 30m는 시험판의 잠정값이며 데이터의 공표 정확도가 아닙니다.",
  datumNote:
    "홍수와 행정구역 원본 데이터의 좌표는 JGD2011입니다. 지도에서는 WGS84로 간주해 겹쳤으며, 차이는 보정하거나 측정하지 않았습니다.",

  viewLabel: "화면 전환",
  viewExplore: "지도 조회",
  viewLearn: "알아보기",
  learnTitle: "재해가 일어나는 원리",
  learnChoose: "재해 종류",
  learnBadge: "모식도(가상의 마을)",
  learnLimit: "실제 장소, 물의 깊이, 피해 범위, 현재 상황이나 예보를 나타내지 않습니다.",
  learnSourceNote: "위 설명은 이 앱이 요약한 것입니다.",
  learnName_flood: "홍수",
  learnName_tsunami: "쓰나미",
  learnName_landslide: "산사태·토사 재해",
  learnHeadline_flood: "강물이 넘쳐 낮은 땅으로 퍼진다",
  learnHeadline_tsunami: "해저가 움직여 바닷물이 육지로 향한다",
  learnHeadline_landslide: "비탈면이 약해져 흙과 돌이 움직인다",
  learnStep_flood_1: "큰비가 강으로 모여 수위가 올라갑니다.",
  learnStep_flood_2: "물이 제방을 넘거나 제방이 무너져 밖으로 넘칩니다.",
  learnStep_flood_3: "넘친 물이 낮은 땅으로 퍼집니다.",
  learnStep_tsunami_1: "해저 아래에서 큰 지진이 일어나면 해저가 위아래로 움직입니다.",
  learnStep_tsunami_2: "그 위의 바닷물도 움직여 파도가 되어 주변으로 퍼집니다.",
  learnStep_tsunami_3: "파도가 해안에 닿아 육지로 밀려들 수 있습니다.",
  learnStep_landslide_1: "큰비나 지진으로 비탈면이 약해집니다.",
  learnStep_landslide_2: "비탈면이 무너져 흙과 돌이 움직이기 시작합니다.",
  learnStep_landslide_3: "흙과 돌이 비탈면 아래쪽으로 이동합니다.",
  learnSource_flood: "공식 설명: 홍수 침수 예상(가나가와현, 일본어)",
  learnSource_tsunami: "공식 설명: 쓰나미가 일어나는 원리(일본 기상청, 일본어)",
  learnSource_landslide: "공식 설명: 토사 재해(국토교통성 간토지방정비국, 일본어)",

  mockBadge: "MOCK(모의 데모) · Gemini API 미연결",
  originDetails: "응답의 종류",
  mockError_network: "통신에 실패했습니다. 모의 결과를 표시하지 않았습니다.",
  mockError_timeout: "시간 안에 응답이 없었습니다. 모의 결과를 표시하지 않았습니다.",
  mockError_server:
    "응답을 확인할 수 없어 모의 결과를 표시하지 않았습니다. 공식 사이트를 확인하세요.",
  mockError_invalid_input: "받아들일 수 없는 내용입니다. 모의 결과를 표시하지 않았습니다.",

  explainTitle: "설명 체험",
  explainNote:
    "공식 데이터로 판정한 위의 결과를 앱의 고정 문장으로 바꿔 말합니다. AI가 쓴 문장이 아니며 새로운 판단도 더하지 않습니다.",
  explainButton: "설명 체험(모의)",
  explainLoading: "고정 설명을 고르는 중…",
  explainReady: "고정 문장의 설명을 표시했습니다.",
  explainEvidence: "근거",
  explain_AREA_INSIDE:
    "선택한 지점은 공개 데이터의 예상 구역 안입니다. 예상에 따른 구분이며 실제 깊이를 예측하는 것은 아닙니다.",
  explain_BOUNDARY_UNCERTAIN:
    "구역이나 깊이의 경계에 가까워 이 지점의 구분을 판정할 수 없습니다. 재해 위험이 없다는 뜻은 아닙니다.",
  explain_COVERAGE_UNKNOWN:
    "데이터에 이 지점의 정보가 없어 알 수 없습니다. 재해 위험이 없다는 뜻은 아닙니다.",
  explain_DATA_UNAVAILABLE:
    "원본 데이터를 확인할 수 없어 이 지점에 대해서는 알 수 없습니다. 재해 위험이 없다는 뜻은 아닙니다.",
  explain_HAZARD_NOT_LOADED:
    "이 재해는 지점별로 판정하지 않으므로 알 수 없습니다. 공식 사이트에서 확인하세요.",

  viewRead: "안내문 읽기",
  readTitle: "안내문 읽기 체험",
  readLimit:
    "가상의 안내문 견본입니다. 이미지를 인식하지 않고, 미리 준비한 원문과 번역을 표시합니다.",
  readChoose: "합성 안내문",
  noticeName_flood: "홍수 대비",
  noticeName_tsunami: "쓰나미 전시",
  noticeName_landslide: "비탈면 점검",
  noticeName_schedule: "날짜와 시간이 있는 안내",
  noticeName_partial: "일부를 읽을 수 없음",
  noticeName_unreadable: "전부 읽을 수 없음",
  noticeName_injection: "AI에 대한 명령 포함",
  posterIllegible: "읽을 수 없는 줄",
  readButton: "읽기",
  readIdle: "이 안내문은 아직 읽지 않았습니다.",
  readLoading: "준비된 결과를 꺼내는 중…",
  readability_readable: "모든 줄에 미리 준비한 원문이 있습니다.",
  readability_partial: "읽을 수 없는 줄이 있습니다. 그 내용은 추측하지 않았습니다.",
  readability_unreadable: "읽을 수 있는 줄이 없습니다. 내용은 추측하지 않았습니다.",
  originalTitle: "원문과 번역",
  originalLabel: "원문",
  translationLabel: "번역",
  originalOnly: "원문을 그대로 표시합니다.",
  segmentIllegible: "읽을 수 없습니다. 추측도 하지 않았습니다.",
  machineLine:
    "AI에게 내리는 명령 같은 문장입니다. 안내문의 내용으로 표시할 뿐이며 따르지 않습니다.",
  actionsTitle: "안내문에 적힌 내용",
  actionsNote: "안내문의 내용을 알릴 뿐이며 이 앱의 지시가 아닙니다.",
  actionsNone: "근거가 되는 줄이 없어 표시할 카드가 없습니다.",
  action_CHECK_OFFICIAL_INFO:
    "공식 정보 확인에 대해 적혀 있습니다. 최신 정보는 지방자치단체에서 확인하세요.",
  action_NOTE_DATE_OR_PLACE: "날짜, 시간 또는 장소가 적혀 있습니다. 원문 그대로 적어 두세요.",
  action_ASK_STAFF_OR_CITY: "문의할 곳이 적혀 있습니다.",
  action_PREPARE_IN_ADVANCE: "평소의 대비에 대해 적혀 있습니다.",
  action_NOTICE_HAS_RESTRICTION:
    "금지나 제한 사항이 적혀 있습니다. 범위는 원문과 현장 표지에서 확인하세요.",
  action_NOTICE_HAS_EVACUATION_INFO:
    "대피에 관한 내용이 있습니다. 최신 정보는 지방자치단체에서 확인하세요.",
  actionShow: "원문 {segment} 보기",
  compareTitle: "안내문의 내용과 선택한 지점의 공식 데이터",
  compareNote:
    "서로 다른 정보를 나란히 놓았을 뿐입니다. 이 안내문은 가상이며 선택한 지점과 관계가 없습니다. 둘을 합쳐 판단하지 않습니다.",
  compareNone: "읽을 수 있는 줄에 홍수·쓰나미·토사 재해에 관한 내용이 없습니다.",
  compareNotice: "안내문",
  compareMentioned: "‘{hazard}’에 관한 내용 있음({segments})",
  comparePoint: "선택한 지점",
  compareNoPoint: "결과가 없습니다. ‘지도 조회’에서 지점을 선택하면 여기에 표시됩니다.",

  drillTitle: "60초 비교 연습",
  drillChoose: "둘 다 ‘레벨 4’입니다. 비교할 항목을 고르세요.",
  drillKind: "안내문의 종류",
  "drillArea_storm-surge-alert": "가상 도시의 북부",
  "drillArea_evacuation-order": "가상 마을의 히바리 지구",
  drillUnknown: "알 수 없음",
  drillNoCause: "재해의 종류가 적혀 있지 않습니다. 추측하지 않았습니다.",
  drillCaution:
    "둘 다 중대한 정보입니다. 레벨 4 경보는 피난 지시가 나올 때까지 기다려도 된다는 뜻이 아닙니다. 실제 재해 때는 공식 정보를 확인하세요. 이 연습은 어떤 행동을 해야 하는지 알려 주지 않습니다.",
  drillBoxes: "근거를 표시한 틀은 교재에 정해 둔 고정 좌표입니다. AI가 읽은 결과가 아닙니다.",
  drillMap: "폭풍 해일 지도 열기",
  drillMapNote: "안내문의 지역은 가상이며 이 지도에 없습니다.",

  geminiTitle: "Gemini 읽기 시험(합성 이미지만)",
  geminiButton: "Gemini로 읽기(합성 이미지·시험)",
  geminiChoose: "시험용 합성 이미지",
  "geminiName_storm-surge-alert": "폭풍 해일 경보(가상)",
  "geminiName_evacuation-order": "피난 지시(가상)",
  geminiImageAlt: "학습용 가상 이미지: {name}",
  geminiCodeLabel: "액세스 코드(저장하지 않음)",
  geminiCost:
    "누를 때마다 한 번만 전송하며 요금이 발생할 수 있습니다. 자동으로 다시 시도하지 않습니다.",
  geminiLimit:
    "이 앱을 위해 만든 가상 이미지 두 장만 읽습니다. 사진이나 글은 보낼 수 없습니다. 실제 경보인지, 대피가 필요한지는 판단하지 않습니다.",
  geminiUnconfirmed: "미확인 / 미연결",
  geminiConfirmed: "이 이미지 한 장의 읽기 결과를 확인함",
  geminiIdle: "아직 전송하지 않았습니다.",
  geminiLoading: "Gemini의 응답을 기다리는 중…",
  geminiReady:
    "준비한 정답과 일치합니다. 다른 이미지도 올바르게 읽는다는 증거는 아닙니다.",
  geminiError_network:
    "통신에 실패하여 결과를 확인하지 못했습니다. 이미 전송된 경우 요금이 발생할 수 있습니다.",
  geminiError_timeout:
    "시간 안에 응답이 없어 결과를 확인하지 못했습니다. 이미 전송된 경우 요금이 발생할 수 있습니다.",
  geminiError_server:
    "응답한 곳이나 읽은 내용을 확인할 수 없어 결과를 표시하지 않았습니다. 이미 전송된 경우 요금이 발생할 수 있습니다.",
  geminiError_invalid_input:
    "요청이 받아들여지지 않았으며 Gemini에는 아무것도 보내지 않았습니다. 액세스 코드를 확인하세요.",
  geminiError_budget:
    "예산이 충분히 남아 있는지 확인할 수 없어 Gemini에는 아무것도 보내지 않았습니다.",
  geminiExpected: "준비한 정답",
  geminiRead: "Gemini가 읽은 내용",
  geminiField_headline: "제목",
  geminiField_issuer: "발표 기관",
  geminiField_level: "레벨",
  geminiField_area: "대상 지역",
  geminiField_time: "시각",
  geminiIssuer_meteorological_agency: "기상 기관",
  geminiIssuer_municipality: "시정촌(기초 지자체)",
  geminiCropped: "이미지 가장자리에서 잘렸습니다. 추측하지 않았습니다.",
  "geminiMeaning_storm-surge-alert":
    "기상 기관이 폭풍 해일에 대해 발표하는 레벨 4 경보의 예입니다. 시정촌이 내리는 피난 지시와는 다른 정보입니다.",
  "geminiMeaning_evacuation-order":
    "시정촌이 내리는 경계 레벨 4 피난 지시의 예입니다. 기상 경보와는 다른 정보입니다.",
  geminiFixedNote:
    "이 설명은 Gemini가 쓴 글이 아니라 미리 준비한 고정 문장입니다. 공식 다국어 용어와는 아직 대조하지 않았습니다.",
  geminiAlertNames: "공식 설명: 새로운 방재 기상 정보(요코하마시, 일본어)",
  geminiOfficialTerms: "공식 용어: 다국어 자료(일본 기상청)",
};
