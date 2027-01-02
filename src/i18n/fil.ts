import type { Messages } from "./messages.ts";

/** Filipino. Prepared in advance; not yet reviewed by native readers. */
export const fil: Messages = {
  appTitle: "Gabay sa Sakuna ng Yokohama",
  tagline:
    "Mapang pansubok para makilala ang mga senaryo ng sakuna sa Yokohama bago pa magkaroon ng emergency",
  languageLabel: "Wika / Language",
  notice:
    "Para sa pag-aaral habang walang emergency. Hindi ito pamalit sa mga babala o impormasyon sa paglikas. Sa emergency, tingnan ang impormasyon ng lokal na pamahalaan.",
  officialPortal: "Portal ng impormasyon sa sakuna ng Lungsod ng Yokohama",
  hazardPortal: "Portal ng mga mapa ng panganib (pamahalaan ng Japan)",
  dataUnavailableBanner:
    "Hindi pumasa sa pagsusuri ang datos, kaya itinigil ang pagpapakita ng senaryo ng baha at ang pagtingin ng lugar. Tingnan ang mga opisyal na site.",
  topologyWarning:
    "Sa {total} sona ng orihinal na datos, {invalid} ang may maling hugis, gaya ng balangkas na tumatawid sa sarili nito, kaya hindi matiyak ang saklaw ng mga ito. Ang {excluded} na umaabot sa mapang ito ay walang kulay at minarkahan ng guhit-guhit na abo at mga kahong putol-putol ang linya (pinagdugtong ang magkakapatong na kahon). Walang ibinibigay na resulta sa loob o malapit sa mga kahon. Ang kawalan ng kulay ay hindi nangangahulugang hindi babahain ang lugar.",

  noticeShort: "Para sa pag-aaral habang walang emergency. Hindi ito babala.",
  safetyNote:
    "Senaryo lang ito ng baha ng Ilog Katabira. Hindi kasama ang tsunami at daluyong ng bagyo, at hindi ito kasalukuyang babala o pagtataya. Maaari ding mapanganib ang mga lugar na walang kulay.",
  unofficial: "Pansubok na bersiyon para sa pag-aaral, hindi opisyal na app ng pamahalaan o ng lungsod.",
  translationNote:
    "Inihanda nang maaga ang mga teksto at salin, at hindi pa nasusuri ng mga mambabasa ng bawat wika.",
  creditLabel: "Pinagmulan",
  mapHeading: "Mapa ng senaryo ng baha sa Yokohama",
  layerLabel: "Ipinapakita sa mapa",
  layerOff: "Karaniwang mapa",
  layerOn: "Senaryo ng baha",
  floodShown: "Senaryo ng baha (pinakamalaking ipinapalagay)",
  floodHidden: "Nakatago ang layer ng baha. Hindi ito nangangahulugang walang panganib",
  mapHintShort: "Pindutin ang mapa para tingnan ang lugar na iyon.",
  cardDetails: "Mga detalye",
  moreTitle: "Tiningnang lugar at impormasyong hindi kasama",
  brief_inside: "Lalim sa pinakamalaking ipinapalagay na baha.",
  brief_boundary_uncertain: "Wala pang {margin} m mula sa hangganan ng sona o ng lalim.",
  brief_coverage_unknown: "Hindi ito nangangahulugang hindi babahain ang lugar.",
  brief_data_unavailable: "Hindi pumasa sa pagsusuri, kaya walang tiningnan.",
  brief_quarantined:
    "Nasa loob o katabi mismo ng bahaging may maling hugis sa orihinal na datos (kulay-abo). Hindi ito nangangahulugang hindi babahain ang lugar.",
  brief_not_loaded: "Hindi tinitingnan ng bersiyong ito ang sakunang ito.",

  openFlatMap: "Tingnan ang isang lugar sa detalyadong mapa",
  openMiniature: "Bumalik sa nakaguhit na mapa",
  homeView: "Bumalik sa unang tanawin",
  miniatureShown: "Pinakamalaking senaryo ng baha (tinatayang posisyon)",
  miniatureNote:
    "Tinatayang larawang ipinatong sa dati nang nakaguhit na mapa ng Small Yokohama. Hindi ito opisyal na mapa at maaaring may paglihis ang posisyon.",
  miniatureLabel:
    "Nakaguhit na mapang tanaw nang pahilis mula sa itaas, mula Estasyon ng Yokohama, dumaraan sa Minato Mirai, hanggang Yamate, na pinatungan ng senaryo ng baha ng Ilog Katabira",
  mapGestures: "I-drag para igalaw. Mag-zoom gamit ang mouse wheel o dalawang daliri.",
  miniatureHint:
    "I-drag ang larawan para igalaw. Palakihin gamit ang mouse wheel, dalawang daliri, double-click, o ang mga button. Gumagana rin ang mga arrow key, +, −, at 0 (unang tanawin). Hindi matitingnan ang isang lugar sa larawang ito.",
  miniatureTitle: "Nakaguhit na mapa at tinatayang senaryo ng baha",
  miniatureGuide:
    "Ipinatong ang mga opisyal na sona sa larawang pahilis na parang 0 m ang taas ng lahat ng lupa, kaya hindi kasama ang tunay na taas ng lupa. Pataas ang matataas na gusali sa larawan, kaya ang kulay sa pader o bubong ay hindi nagpapakita kung gaano kalalim o hanggang aling palapag babahain ang gusali. Naaaninag ang mga kulay para makita ang lungsod, kaya medyo iba ang hitsura sa talaan ng kulay. Mayroon ding mga sona ng senaryo sa labas ng larawan.",
  miniatureImageFailed:
    "Hindi ma-load ang nakaguhit na mapa, kaya hindi ito ipinapakita. Buksan ang detalyadong mapa gamit ang button sa ibaba o tingnan ang opisyal na site.",
  role_miniature: "Nakaguhit na mapa (dati nang materyal)",
  miniatureSource:
    "Ginamit nang walang pagbabago ang mga larawan ng Small Yokohama na dating inilathala ng may-ari ng app na ito. Ang ginawa para sa app na ito ay ang mga layer ng sakuna at ang mga paliwanag.",
  miniatureLicense: "Buong teksto ng lisensiyang MIT",

  mapHazardLabel: "Sakunang ipinapakita sa mapa",
  mapHazard_flood: "Baha",
  "mapHazard_storm-surge": "Daluyong ng bagyo",
  mapHazard_tsunami: "Tsunami",
  mapHazard_landslide: "Pagguho ng lupa",
  extraTitle: "Nakaguhit na mapa at tinatayang opisyal na datos: {hazard}",
  extraLabel:
    "Nakaguhit na mapang tanaw nang pahilis mula sa itaas, mula Estasyon ng Yokohama, dumaraan sa Minato Mirai, hanggang Yamate, na pinatungan ng mga sona mula sa opisyal na datos: {hazard}",
  "safetyNote_storm-surge":
    "Senaryo lang ito ng daluyong ng bagyo (storm surge). Hindi ito kasalukuyang babala o pagtataya. Tinataya lang ang posisyon dahil hindi itinama ang pagkakaiba ng sistemang geodetiko. Maaari ding mapanganib ang mga lugar na walang kulay.",
  safetyNote_tsunami:
    "Senaryo lang ito ng tsunami. Hindi ito kasalukuyang babala o pagtataya. Maaaring mas malaki ang tunay na tsunami. Maaari ding mapanganib ang mga lugar na walang kulay.",
  safetyNote_landslide:
    "Sangguniang larawan ng mga sona ng pagguho ng lupa (Hunyo 2025). Hindi ito kasalukuyang babala o pagtataya, at hindi magagamit na batayan sa bentahan ng ari-arian o aplikasyon. Maaari ding mapanganib ang mga lugar na walang kulay.",
  "layerOn_storm-surge": "Senaryo ng daluyong",
  layerOn_tsunami: "Senaryo ng tsunami",
  layerOn_landslide: "Mga sonang may babala",
  "shown_storm-surge": "Pinakamalaking senaryo ng daluyong ng bagyo (tinatayang posisyon)",
  shown_tsunami: "Senaryo ng pagbaha dahil sa tsunami (tinatayang posisyon)",
  shown_landslide: "Mga sonang may babala sa pagguho ng lupa (tinatayang posisyon)",
  "hidden_storm-surge":
    "Nakatago ang layer ng daluyong ng bagyo. Hindi ito nangangahulugang walang panganib",
  hidden_tsunami: "Nakatago ang layer ng tsunami. Hindi ito nangangahulugang walang panganib",
  hidden_landslide:
    "Nakatago ang layer ng pagguho ng lupa. Hindi ito nangangahulugang walang panganib",
  "limits_storm-surge":
    "Pinagsama sa senaryong ito ang pinakamalalim na baha sa bawat lugar (Pebrero 2024); hindi ito larawan ng iisang daluyong ng bagyo. Gumagamit ang orihinal na datos ng lumang sistemang geodetiko na JGD2000 at ipinatong nang hindi kino-convert, kaya tinataya lang ang posisyon at hindi pa nasusukat ang laki ng paglihis. Hindi iginuhit ang mga lugar na wala pang 0.01 m ang lalim at ang mga lugar na walang datos.",
  limits_tsunami:
    "Ito ang senaryo ng taong piskal 2020. Sa orihinal na datos, {count} sona ang may maling hugis. Wala silang kulay ng lalim at minarkahan ng guhit-guhit na abo at mga kahong putol-putol ang linya. Walang matitiyak sa loob ng mga kahon. Maaaring mas malaki ang tunay na tsunami kaysa sa senaryong ito.",
  limits_landslide:
    "Ipinapakita ng sangguniang larawang ito ang tinatayang posisyon ng mga sona noong Hunyo 2025. Hindi nito ipinapakita ang eksaktong hangganan at hindi ito legal na dokumento. Hindi ito magagamit sa paliwanag na kailangan sa bentahan ng ari-arian, sa aplikasyon, o sa iba pang dokumentong nangangailangan ng batayan. Maaaring iba na ang kasalukuyang pagtatalaga, kaya tingnan ang mga dokumento ng Prepektura ng Kanagawa.",
  openOfficialMap: "Tingnan ang opisyal na mapa",
  displayOnly: "Ipinapakita lang ang sakunang ito. Hindi matitingnan ang bawat lugar.",
  legendZones: "Uri ng sona (hindi lalim)",
  zoneWarning: "Sonang may babala sa pagguho ng lupa (naitalaga na)",
  zoneSpecial: "Sonang may espesyal na babala sa pagguho ng lupa (naitalaga na)",
  depthRange: "Mula {min} m hanggang wala pang {max} m",
  depthFrom: "{min} m o higit pa",
  extraVersion: "Datos {version}, kinuha noong {retrieved}",
  extraNoColor:
    "Ang mga lugar na walang kulay ay “walang impormasyon”. Hindi ito nangangahulugang walang panganib.",
  extraGuide:
    "Ipinatong ang mga opisyal na sona sa larawang pahilis na parang 0 m ang taas ng lahat ng lupa, kaya hindi kasama ang tunay na taas ng lupa. Ang kulay sa pader o bubong ay hindi nagpapakita ng epekto sa gusaling iyon. Naaaninag ang mga kulay para makita ang lungsod, kaya medyo iba ang hitsura sa talaan ng kulay. Hindi iginuhit ang mga sona sa labas ng larawan.",
  extraFailed:
    "Hindi matiyak ang larawan o ang datos ng mapa, kaya hindi ito ipinapakita. Tingnan ang opisyal na site.",
  "role_storm-surge": "Mga sona ng senaryo ng baha dahil sa daluyong ng bagyo",
  role_tsunami: "Senaryo ng pagbaha dahil sa tsunami",
  role_landslide: "Mga sonang may babala sa pagguho ng lupa",
  asOfLabel: "Petsa ng datos",
  scenarioLabel: "Senaryo",
  datumLabel: "Sistemang geodetiko",
  termsPage: "Pahina ng mga kondisyon",
  processingLabel: "Pagproseso",
  limitsLabel: "Mga limitasyon",
  hashLabel: "SHA-256 ng orihinal",
  releaseLabel: "Naprosesong bersiyon",

  mapTitle: "Hangganan ng mga distrito at senaryo ng baha (walang kalsada at ruta ng paglikas)",
  badgeScenario: "Pinakamalaking ipinapalagay na senaryo; hindi kasalukuyang kalagayan o pagtataya",
  badgeVersion: "Datos ng baha {version}, kinuha noong {retrieved}",
  mapLabel:
    "Mapa ng hangganan ng mga distrito sa bahagi ng Yokohama at ng mga sona ng senaryo ng baha ng Ilog Katabira",
  mapHint:
    "Pindutin ang mapa para tingnan ang lugar na iyon. Maaari ding igalaw ang mapa gamit ang mga arrow key at piliin ang “Tingnan ang gitna”.",
  mapLoading: "Nilo-load ang mapa…",
  mapNoWebgl:
    "Hindi maipakita ng browser na ito ang mapa. Magagawa ang parehong pagtingin gamit ang mga halimbawang koordinado o sa paglalagay ng koordinado.",
  mapFailed:
    "Hindi maiguhit ang mapa. Magagawa ang parehong pagtingin gamit ang mga halimbawang koordinado o sa paglalagay ng koordinado.",
  mapDataFailed:
    "Hindi matiyak ang datos ng mapa, kaya hindi ito ipinapakita. Gamitin ang mga halimbawang koordinado o maglagay ng koordinado.",
  zoomIn: "Palakihin",
  zoomOut: "Paliitin",
  resetView: "Ipakita ang lahat",
  checkCenter: "Tingnan ang gitna",
  tapTooCoarse:
    "Wala pang tiningnan. Masyadong maliit ang mapa para piliin gamit ang daliri, kaya pinalaki ito. Pindutin muli ang lugar.",

  legendTitle: "Lalim ng baha sa senaryo",
  legendNoColor:
    "Ang mga lugar na walang kulay ay “walang impormasyon”. Hindi ito nangangahulugang hindi babahain ang lugar.",
  legendBackground:
    "Mga distrito lang ang nasa likuran, at ang mga linya ay hangganan ng mga ito. Ipinapakita ng disenyong alon ang nasa labas ng datos ng mga distrito (dagat at iba pa); palamuti lang ang mga alon. Ang kulay ng lupa ay para lang makilala ang mga distrito, hindi para ipakita ang taas o antas ng panganib. Ang anino sa gilid ay palamuting parang modelong papel. Hindi iginuhit ang mga ilog at kalsada.",
  keyUnknown: "Guhit-guhit na abo: hindi matiyak",
  keyOutside: "Alon: labas ng datos ng distrito (dagat atbp.)",
  guideTitle: "Paano basahin ang mapa",
  depthRank1: "Wala pang 0.5 m",
  depthRank2: "Mula 0.5 m hanggang wala pang 3 m",
  depthRank3: "Mula 3 m hanggang wala pang 5 m",
  depthRank4: "Mula 5 m hanggang wala pang 10 m",
  depthRank5: "Mula 10 m hanggang wala pang 20 m",
  depthRank6: "20 m o higit pa",

  resultTitle: "Senaryo sa napiling lugar",
  resultIdle:
    "Pumili ng lugar sa detalyadong mapa o ng halimbawang koordinado para makita rito kung pumapatong ito sa opisyal na datos.",
  resultLoading: "Tinitingnan…",
  resultPoint: "Longhitud {lon}, latitud {lat} (paglihis ng posisyon ±{uncertainty} m)",
  error_network: "Hindi makakonekta. Walang ipinapakitang resulta.",
  error_timeout: "Masyadong matagal ang sagot. Walang ipinapakitang resulta.",
  error_server: "Hindi matiyak ang sagot. Walang ipinapakitang resulta.",
  error_invalid_input: "Suriin ang mga numero ng koordinado. Walang ipinapakitang resulta.",
  retry: "Tingnan muli",

  hazard_flood: "Baha (Ilog Katabira)",
  hazard_tsunami: "Tsunami",
  hazard_landslide: "Pagguho ng lupa",
  status_inside: "Nasa loob ng sona ng senaryo",
  status_boundary_uncertain: "Masyadong malapit sa hangganan para matukoy",
  status_coverage_unknown: "Walang impormasyon sa lugar na ito",
  status_data_unavailable: "Hindi matiyak ang datos",
  status_not_loaded: "Walang pagtingin ayon sa lugar",
  detail_inside:
    "Sa senaryong ito, nasa sonang inaasahang babahain nang ganito kalalim ang lugar. Hindi ito hula ng aktuwal na lalim.",
  detail_boundary_uncertain:
    "Wala pang {margin} m ang layo sa hangganan ng sona o ng lalim, kaya hindi ipinapakita ang lalim. Kung malaki ang paglihis ng posisyon, palakihin ang mapa at pumili muli.",
  detail_coverage_unknown:
    "Walang katugmang sona sa datos na ito, o nasa labas ng saklaw ang lugar. Hindi ito nangangahulugang hindi babahain ang lugar.",
  detail_data_unavailable:
    "Hindi pumasa sa pagsusuri ang datos, kaya walang tiningnan. Tingnan ang mga opisyal na site.",
  detail_quarantined:
    "Ang lugar ay nasa loob ng bahaging may maling hugis sa orihinal na datos (kahong abo), o humigit-kumulang {margin} m o mas malapit dito. Kaya walang pagtukoy at hindi ipinapakita ang lalim. Hindi ito nangangahulugang hindi babahain ang lugar. Tingnan ang mga opisyal na site.",
  detail_not_loaded:
    "Hindi tinitingnan ng bersiyong ito ang sakunang ito. Tingnan ang mga opisyal na site.",
  multipleFacts: "May {count} sonang magkakapatong. Ipinapakita ang lahat nang hindi pinagsasama.",
  scenario_maximum_assumed: "Senaryo sa pinakamalakas na ipinapalagay na ulan",
  evidence: "Mga numero ng pinagbatayang datos",
  notIncludedTitle: "Impormasyong hindi kasama sa resultang ito",
  notIncluded_other_rivers: "Baha mula sa mga ilog maliban sa Katabira",
  notIncluded_inland_flood: "Pagbaha sa loob ng lungsod (pag-apaw ng imburnal o kanal)",
  notIncluded_storm_surge: "Daluyong ng bagyo",
  notIncluded_earthquake: "Lindol at sunog",
  notIncluded_facilities: "Lokasyon ng mga lugar ng paglikas at kung bukas ang mga ito sa kasalukuyan",

  pickTitle: "Pumili nang hindi gamit ang mapa",
  demoTitle: "Mga halimbawang koordinado",
  demoHint:
    "Pinili ang mga koordinadong ito mula sa hugis ng datos para masubukan ang app. Hindi kumakatawan ang mga ito sa partikular na gusali o lugar.",
  demo_inside: "Halimbawa sa loob ng sona",
  demo_quarantined: "Halimbawang hindi matukoy dahil sa maling orihinal na datos",
  demo_boundary: "Halimbawa malapit sa hangganan",
  demo_no_polygon: "Halimbawa ng lugar na walang kulay",
  demo_outside_bounds: "Halimbawa sa labas ng saklaw",
  coordinateTitle: "Maglagay ng koordinado",
  lonLabel: "Longhitud",
  latLabel: "Latitud",
  uncertaintyLabel: "Paglihis ng posisyon (0–100 m)",
  submitPoint: "Tingnan ang koordinadong ito",
  formError: "Ilagay bilang numero ang longhitud, latitud, at paglihis na 0 hanggang 100.",

  sourcesTitle: "Tungkol sa app na ito at sa datos",
  role_flood: "Mga sona ng senaryo ng baha",
  role_admin: "Hangganan ng mga distrito sa likuran",
  versionLabel: "Edisyon ng datos",
  retrievedLabel: "Petsa ng pagkuha",
  licenseLabel: "Kondisyon sa paggamit",
  termsLink: "Mga tuntunin ng Pambansang Numerikong Impormasyon sa Lupa ng Japan",
  sourceLink: "Pahina ng pinagmulan",
  processedNote:
    "Pansubok na app ito na nagpoproseso ng pampublikong datos. Hindi ito ginawa o inaprubahan ng pamahalaan ng Japan, ng Prepektura ng Kanagawa, o ng Lungsod ng Yokohama.",
  topologyNote:
    "Sinuri ang mga hugis gamit ang {validator}. Ang mga sonang may mali ay hindi inayos o binura; minarkahan ang mga ito at pinanatili sa datos ng pagtingin. Sadyang malalaki ang mga kahon, kaya kasama rin ang ilang lugar na maaari sanang ipakita.",
  adminOriginNote:
    "Ayon sa pahina ng pinagmulan, ang datos ng mga distrito ay galing sa mga dokumento ng GSI, ang ahensiya ng impormasyong heograpiko ng Japan, at ng Ministeryo ng Panloob na Gawain at Komunikasyon.",
  marginNote:
    "Walang ibinibigay na resulta sa loob ng 30 m, dagdag ang paglihis ng posisyon, mula sa hangganan. Ang 30 m ay pansamantalang halaga para sa bersiyong ito, hindi ang inilathalang katumpakan ng datos.",
  datumNote:
    "JGD2011 ang koordinado ng orihinal na datos ng baha at mga distrito. Itinuturing ito ng mapa na WGS84; hindi pa itinatama o sinusukat ang pagkakaiba.",

  viewLabel: "Palitan ang tanawin",
  viewExplore: "Mapa",
  viewLearn: "Alamin",
  learnTitle: "Alamin kung paano nangyayari ang mga sakuna",
  learnChoose: "Uri ng sakuna",
  learnBadge: "Dayagram (kathang-isip na bayan)",
  learnLimit:
    "Hindi nito ipinapakita ang tunay na lugar, lalim ng tubig, lawak ng pinsala, kasalukuyang kalagayan, o pagtataya.",
  learnSourceNote: "Buod ng app na ito ang paliwanag sa itaas.",
  learnName_flood: "Baha",
  learnName_tsunami: "Tsunami",
  learnName_landslide: "Pagguho ng lupa",
  learnHeadline_flood: "Umaapaw ang ilog at kumakalat ang tubig sa mababang lupa",
  learnHeadline_tsunami: "Gumagalaw ang ilalim ng dagat at patungo sa lupa ang tubig",
  learnHeadline_landslide: "Humihina ang dalisdis at gumagalaw ang lupa at bato",
  learnStep_flood_1: "Naiipon sa ilog ang malakas na ulan at tumataas ang tubig.",
  learnStep_flood_2: "Umaapaw ang tubig sa pilapil, o nasisira ang pilapil, at lumalabas ang tubig.",
  learnStep_flood_3: "Kumakalat ang umapaw na tubig sa mababang lupa.",
  learnStep_tsunami_1:
    "Kapag may malakas na lindol sa ilalim ng dagat, tumataas o bumababa ang sahig ng dagat.",
  learnStep_tsunami_2: "Gumagalaw din ang tubig sa ibabaw nito at kumakalat bilang mga alon.",
  learnStep_tsunami_3: "Umaabot ang mga alon sa baybayin at maaaring pumasok sa lupa.",
  learnStep_landslide_1: "Pinahihina ng malakas na ulan o lindol ang dalisdis.",
  learnStep_landslide_2: "Gumuguho ang dalisdis, at nagsisimulang gumalaw ang lupa at bato.",
  learnStep_landslide_3: "Bumababa ang lupa at bato sa paanan ng dalisdis.",
  learnSource_flood:
    "Opisyal na paliwanag: mga senaryo ng baha (Prepektura ng Kanagawa, sa wikang Hapon)",
  learnSource_tsunami:
    "Opisyal na paliwanag: paano nabubuo ang tsunami (Ahensiyang Meteorolohiko ng Japan, sa wikang Hapon)",
  learnSource_landslide:
    "Opisyal na paliwanag: pagguho ng lupa (Tanggapang Panrehiyon ng Kanto ng MLIT, sa wikang Hapon)",

  mockBadge: "MOCK (halimbawa lang) · Gemini API, hindi nakakonekta",
  originDetails: "Uri ng sagot",
  mockError_network: "Hindi makakonekta. Walang ipinapakitang resulta ng mock.",
  mockError_timeout: "Masyadong matagal ang sagot. Walang ipinapakitang resulta ng mock.",
  mockError_server:
    "Hindi matiyak ang sagot, kaya walang ipinapakitang resulta ng mock. Tingnan ang mga opisyal na site.",
  mockError_invalid_input: "Hindi tinanggap ang kahilingan. Walang ipinapakitang resulta ng mock.",

  explainTitle: "Subukan ang paliwanag",
  explainNote:
    "Inuulit nito ang resulta sa itaas, na mula sa opisyal na datos, gamit ang mga nakatakdang pangungusap ng app. Hindi AI ang sumulat ng mga ito, at walang idinadagdag na bagong pasya.",
  explainButton: "Subukan ang paliwanag (mock)",
  explainLoading: "Pinipili ang nakatakdang paliwanag…",
  explainReady: "Ipinapakita na ang nakatakdang paliwanag.",
  explainEvidence: "Batayan",
  explain_AREA_INSIDE:
    "Ang napiling lugar ay nasa loob ng sona ng senaryo sa pampublikong datos. Kategorya ito ayon sa senaryo, hindi hula ng aktuwal na lalim.",
  explain_BOUNDARY_UNCERTAIN:
    "Masyadong malapit ang lugar sa hangganan ng sona o ng lalim, kaya hindi matukoy ang kategorya nito. Hindi ito nangangahulugang walang panganib ng sakuna.",
  explain_COVERAGE_UNKNOWN:
    "Walang impormasyon ang datos sa lugar na ito, kaya hindi ito malalaman. Hindi ito nangangahulugang walang panganib ng sakuna.",
  explain_DATA_UNAVAILABLE:
    "Hindi matiyak ang orihinal na datos, kaya hindi malalaman ang tungkol sa lugar na ito. Hindi ito nangangahulugang walang panganib ng sakuna.",
  explain_HAZARD_NOT_LOADED:
    "Hindi tinitingnan ng app na ito ang mga sakunang ito ayon sa lugar, kaya hindi ito malalaman. Tingnan ang mga opisyal na site.",

  viewRead: "Basahin",
  readTitle: "Basahin ang paunawa",
  readLimit:
    "Kathang-isip na halimbawa ito ng paunawa. Walang kinikilalang larawan; ipinapakita lang ang inihandang orihinal na teksto at salin.",
  readChoose: "Mga gawa-gawang paunawa",
  noticeName_flood: "Paghahanda sa baha",
  noticeName_tsunami: "Eksibit tungkol sa tsunami",
  noticeName_landslide: "Pagsusuri ng dalisdis",
  noticeName_schedule: "May petsa at oras",
  noticeName_partial: "Hindi mabasa ang ilan",
  noticeName_unreadable: "Hindi mabasa ang lahat",
  noticeName_injection: "May utos sa AI",
  posterIllegible: "Linyang hindi mabasa",
  readButton: "Basahin",
  readIdle: "Hindi pa nababasa ang paunawang ito.",
  readLoading: "Kinukuha ang inihandang resulta…",
  readability_readable: "May inihandang orihinal na teksto ang lahat ng linya.",
  readability_partial: "May mga linyang hindi mabasa. Hindi hinulaan ang nilalaman ng mga ito.",
  readability_unreadable: "Walang linyang mababasa. Hindi hinulaan ang nilalaman.",
  originalTitle: "Orihinal at salin",
  originalLabel: "Orihinal na teksto",
  translationLabel: "Salin",
  originalOnly: "Ipinapakita ang orihinal na teksto nang walang pagbabago.",
  segmentIllegible: "Hindi mabasa, at hindi rin hinulaan.",
  machineLine:
    "Parang utos sa AI ang linyang ito. Ipinapakita lang ito bilang bahagi ng paunawa at hindi sinusunod.",
  actionsTitle: "Nakasulat sa paunawa",
  actionsNote: "Ipinaaalam lang ang nakasulat sa paunawa. Hindi ito tagubilin mula sa app na ito.",
  actionsNone: "Walang linyang magiging batayan, kaya walang kard na ipapakita.",
  action_CHECK_OFFICIAL_INFO:
    "May nakasulat tungkol sa pagtingin ng opisyal na impormasyon. Alamin ang pinakabago mula sa lokal na pamahalaan.",
  action_NOTE_DATE_OR_PLACE:
    "May nakasulat na petsa, oras, o lugar. Itala ito nang eksakto ayon sa orihinal.",
  action_ASK_STAFF_OR_CITY: "Nakasulat kung saan magtatanong.",
  action_PREPARE_IN_ADVANCE: "Tungkol ito sa paghahanda habang wala pang emergency.",
  action_NOTICE_HAS_RESTRICTION:
    "May nakasulat na pagbabawal o limitasyon. Tingnan ang saklaw nito sa orihinal at sa mga karatula sa lugar.",
  action_NOTICE_HAS_EVACUATION_INFO:
    "May nakasulat tungkol sa paglikas. Alamin ang pinakabagong impormasyon mula sa lokal na pamahalaan.",
  actionShow: "Tingnan ang orihinal {segment}",
  compareTitle: "Ang paunawa at ang opisyal na datos ng napiling lugar",
  compareNote:
    "Pinagtabi lang ang magkahiwalay na impormasyon. Kathang-isip ang paunawang ito at walang kaugnayan sa napiling lugar. Walang pasyang ginagawa mula sa pinagsamang dalawa.",
  compareNone: "Walang binabanggit na baha, tsunami, o pagguho ng lupa ang mga linyang nababasa.",
  compareNotice: "Paunawa",
  compareMentioned: "Binabanggit ang “{hazard}” ({segments})",
  comparePoint: "Napiling lugar",
  compareNoPoint: "Wala pang resulta. Pumili ng lugar sa “Mapa” para makita ito rito.",

  drillTitle: "60 segundong pagsasanay sa paghahambing",
  drillChoose: "Parehong may nakasulat na “Antas 4”. Piliin ang ihahambing.",
  drillKind: "Uri ng paunawa",
  "drillArea_storm-surge-alert": "Hilagang bahagi ng kathang-isip na lungsod",
  "drillArea_evacuation-order": "Distrito ng Hibari sa kathang-isip na bayan",
  drillUnknown: "Hindi alam",
  drillNoCause: "Hindi nakasulat sa paunawa ang uri ng sakuna, at hindi ito hinulaan.",
  drillCaution:
    "Parehong mabigat ang impormasyong ito. Ang babalang antas 4 ay hindi nangangahulugang puwedeng hintayin muna ang utos ng paglikas. Sa tunay na sakuna, tingnan ang opisyal na impormasyon. Hindi sinasabi ng pagsasanay na ito kung ano ang dapat gawin.",
  drillBoxes:
    "Ang mga kahon ng batayan ay nasa mga nakapirming koordinado na itinakda sa materyal sa pag-aaral. Hindi ito resulta ng pagbasa ng AI.",
  drillMap: "Buksan ang mapa ng daluyong ng bagyo",
  drillMapNote: "Kathang-isip ang lugar sa paunawa at wala ito sa mapang ito.",

  geminiTitle: "Pagsubok ng pagbasa ng Gemini (mga gawa-gawang larawan lang)",
  geminiButton: "Basahin gamit ang Gemini (gawa-gawang larawan, pagsubok)",
  geminiChoose: "Mga gawa-gawang larawan para sa pagsubok",
  "geminiName_storm-surge-alert": "Babala sa daluyong ng bagyo (kathang-isip)",
  "geminiName_evacuation-order": "Utos ng paglikas (kathang-isip)",
  geminiImageAlt: "Kathang-isip na larawan para sa pag-aaral: {name}",
  geminiCodeLabel: "Access code (hindi sine-save)",
  geminiCost:
    "Isang kahilingan lang ang ipinapadala sa bawat pindot, at maaaring may bayad ito. Hindi ito awtomatikong inuulit.",
  geminiLimit:
    "Dalawang kathang-isip na larawang ginawa para sa app na ito lang ang mababasa. Hindi makapagpapadala ng litrato o teksto. Hindi hinuhusgahan ng app kung totoo ang isang babala o kung kailangan ang paglikas.",
  geminiUnconfirmed: "Hindi pa tiyak / hindi nakakonekta",
  geminiConfirmed: "Natiyak ang pagbasa sa isang larawang ito",
  geminiIdle: "Wala pang ipinapadala.",
  geminiLoading: "Hinihintay ang sagot ng Gemini…",
  geminiReady:
    "Tugma ito sa inihandang sagot. Hindi nito pinatutunayan na tama ring mababasa ang ibang larawan.",
  geminiError_network:
    "Hindi makakonekta, kaya hindi pa tiyak ang resulta. Kung naipadala na ang kahilingan, maaari pa ring may bayad.",
  geminiError_timeout:
    "Masyadong matagal ang sagot, kaya hindi pa tiyak ang resulta. Kung naipadala na ang kahilingan, maaari pa ring may bayad.",
  geminiError_server:
    "Hindi matiyak ang pinagmulan o nilalaman ng sagot, kaya walang ipinapakitang resulta. Kung naipadala na ang kahilingan, maaari pa ring may bayad.",
  geminiError_invalid_input:
    "Hindi tinanggap ang kahilingan, at walang ipinadala sa Gemini. Suriin ang access code.",
  geminiError_budget: "Hindi matiyak kung may sapat pang badyet, kaya walang ipinadala sa Gemini.",
  geminiExpected: "Inihandang sagot",
  geminiRead: "Nabasa ng Gemini",
  geminiField_headline: "Pamagat",
  geminiField_issuer: "Naglabas",
  geminiField_level: "Antas",
  geminiField_area: "Saklaw na lugar",
  geminiField_time: "Oras",
  geminiIssuer_meteorological_agency: "Ahensiyang meteorolohiko",
  geminiIssuer_municipality: "Lungsod, bayan, o nayon",
  geminiCropped: "Naputol sa gilid ng larawan, at hindi hinulaan.",
  "geminiMeaning_storm-surge-alert":
    "Halimbawa ito ng babalang antas 4 tungkol sa daluyong ng bagyo na inilalabas ng ahensiyang meteorolohiko. Iba ito sa utos ng paglikas, na inilalabas ng lungsod, bayan, o nayon.",
  "geminiMeaning_evacuation-order":
    "Halimbawa ito ng utos ng paglikas sa antas ng alerto 4 na inilalabas ng lungsod, bayan, o nayon. Iba ito sa mga babala sa panahon.",
  geminiFixedNote:
    "Hindi Gemini ang sumulat ng paliwanag na ito. Nakatakdang teksto ito na inihanda nang maaga, at hindi pa naihahambing ang mga salita sa opisyal na terminolohiya sa iba't ibang wika.",
  geminiAlertNames:
    "Opisyal na paliwanag: bagong impormasyon sa panahon para sa sakuna (Lungsod ng Yokohama, sa wikang Hapon)",
  geminiOfficialTerms:
    "Opisyal na mga termino: materyal sa iba't ibang wika (Ahensiyang Meteorolohiko ng Japan)",
};
