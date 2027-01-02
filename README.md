# Yokohama Disaster Guide

[日本語](README.ja.md)

**[Open the live public demo](https://yokohama-disaster-guide.vercel.app/)** · **[Start the English demo](https://yokohama-disaster-guide.vercel.app/?lang=en)**

A web app for learning about Yokohama's disaster risks before an emergency, in twelve languages. You can look up a river flood scenario on a map, view storm surge, tsunami, and landslide maps, and see how floods, tsunamis, and landslides happen in illustrated models.

**Languages:** 日本語, やさしい日本語 (easy Japanese), English, 简体中文, 繁體中文, 한국어, Tiếng Việt, नेपाली, Filipino, Bahasa Indonesia, မြန်မာဘာသာ, and Español. All text and translations are fixed and prepared in advance; neither native readers nor disaster-terminology experts have reviewed them yet.

## Try it in 60 seconds

1. Open the [English demo](https://yokohama-disaster-guide.vercel.app/?lang=en) and select **60-second comparison drill**.
2. Compare two fictional Level 4 notices. The issuer is marked first. Choose **Time** from the list to see that one timestamp is cut off and stays unknown.
3. Choose **Type of hazard**, then **Open the storm surge map**, to explore the same hazard type in the miniature city (not the fictional location).

![English comparison drill: one selector highlights the cropped and readable times](docs/images/current/drill-en.png)

[Mobile storm surge view](docs/images/current/drill-surge-mobile.png) · 12 interface languages · 4 hazard maps · educational prototype.

**Release scope:** the public drill uses fixed answers and source-defined evidence boxes, not live Gemini. A separate protected local Gemini trial succeeded on one synthetic image; see [Gemini reading trial](#gemini-reading-trial-off-by-default-not-in-the-public-demo). The public app does not call the API.

It is an entry for **Build the Future with the Gemini API** (Google DeepMind × Cerebral Valley), due **2027-01-11 16:59 JST**.

> [!IMPORTANT]
> **This is a public educational prototype, not an official disaster service.** The public demo does not call Gemini: the notice reading and explanations are mocks with fixed answers. It does not replace warnings or evacuation information. In an emergency, check the [Yokohama City disaster information portal](https://bousai.city.yokohama.lg.jp/).

## Screens

### Twelve interface languages (screen examples)

![Burmese flood map on desktop](docs/images/current/flood-my-desktop.png)

[ネパール語 / Nepali (320px)](docs/images/current/flood-ne-mobile.png) · [Indonesian (320px)](docs/images/current/flood-id-mobile.png)

### Explore: check a point on the flood map

![Explore screen in English: an illustrated map of Yokohama seen from above at an angle, with flood depth in see-through blue, grey hatching over places that cannot be verified, and a switch between the plain map and the flood scenario](docs/images/current/flood-en.png)

The first map is the illustration from [Small Yokohama](https://github.com/moruku36/small-yokohama), which the owner published earlier. The official flood scenario is drawn over it.

- **Move and zoom directly on the map.** Drag to move it. Zoom with the mouse wheel or two fingers; the buttons still work. On the illustration, a double-click also zooms in, and the arrow keys, `+`, `-`, and `0` work once it is selected. To scroll the page, point outside the map.
- **Darker blue means deeper water.** The switch above the map shows or hides the flood layer. It does not show water rising over time.
- **Grey hatching means the source data cannot be verified there.** No colour does not mean a place will stay dry.
- **Positions on the illustration are approximate.** The overlay treats all ground as 0 m high. Colour over a building does not show how deep that building would flood.
- **Press “Check a point on the detailed map” to look up a place.** Select a point on the flat map that opens to see its depth, or the reason no depth can be given.

Both flood maps cover one scenario: maximum-scale flooding from the Katabira River (FY2024 source). They do not cover the whole coast, storm surge, tsunami, or inland flooding. For inland flooding use the [official Yokohama City inland-flood hazard maps](https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/kasen-gesuido/gesuido/bousai/naisuihm.html). The outlines on the flat map are official data; its paper edges, shadows, and waves are decoration. For official preparedness maps, see [Nishi Ward](https://sogo-bousai.city.yokohama.lg.jp/en/map/region/nishiku/) and [Naka Ward](https://sogo-bousai.city.yokohama.lg.jp/en/map/region/nakaku/). For current alerts and shelter openings, use the [city disaster portal](https://bousai.city.yokohama.lg.jp/).

#### Other hazards: view only

Four buttons above the illustration choose flood, storm surge, tsunami, or landslide. Only one is shown at a time, each with its own colours and legend.

![Storm surge scenario and legend](docs/images/current/storm-surge-en.png)

[Tsunami screen](docs/images/current/tsunami-en.png) · [Landslide screen](docs/images/current/landslide-en.png) · [Mobile storm surge (Japanese)](docs/images/current/mobile-ja-storm-surge.png) · [Mobile flood (easy Japanese)](docs/images/current/mobile-easy-flood.png)

| Hazard | What is shown | Main limits |
|---|---|---|
| Storm surge | Greatest assumed depth at each place, Tokyo Bay coast (February 2024) | The source uses an older datum (JGD2000) and is drawn without conversion, so positions are approximate. The offset has not been measured |
| Tsunami | Assumed flood depth (FY2020, the latest edition for Kanagawa) | 170 invalid source shapes appear as grey hatched boxes, not as depths. A real tsunami can be larger |
| Landslide | Warning zones and special warning zones (June 2025). These are zones, not depths | Reference only. Not valid for property disclosure, applications, or other legal use. Current designations may differ |

- **You cannot check a point for these three hazards.** The detailed map and point lookup cover the flood only. A flood result is hidden while another hazard is shown, and returns with the flood map.
- **No colour does not mean a place is free of danger.** None of these maps is a live warning or forecast.
- **Each map links to an official one.** Storm surge opens the prefecture's own map (PDF). Tsunami and landslide open the top page of the national [Hazard Map Portal](https://disaportal.gsi.go.jp/).
- **A file that cannot be verified is not drawn.** The browser checks its size, SHA-256, and contents against the list built into the app.

### Learn: see how each hazard works

![Learn screen in English: a cutaway model of an imaginary town with numbered markers, a badge reading "Schematic, not a real map", and a three-step explanation](docs/images/current/learning-en.png)

Choose flood, tsunami, or landslide to see a three-step explanation and a link to an official page. The town is imaginary, and the drawings do not show real places, depths, or affected areas.

### Read: try the notice reader (mock)

![Read screen in English: a synthetic Japanese notice beside its original text, English translation, and evidence cards, with a badge saying MOCK and Gemini API not connected](docs/images/current/notice-en.png)

[Japanese mobile Read view](docs/images/current/read-ja-mobile.png) · 3 visible controls before reading instead of 15.

Choose one of seven imaginary notices from the list and press "Read" to see its original Japanese, a translation in the selected language, and cards that quote the lines they are based on. In Japanese, lines that only repeat the notice stay folded until you press a card. The original stays the same in every language. **No image is recognised.** The app returns text prepared in advance for each notice, and you cannot upload a photo.

The Explore result also has a "Try an explanation (mock)" button. It restates the map result in fixed sentences. Both features are labelled MOCK on screen.

#### 60-second comparison drill (mock)

The drill is a separate mode of the Read view. A button below the notice opens it, and a button at the top leads back. The two are never shown together, and each keeps its state. **To start in English, open `/?lang=en`** (locally <http://127.0.0.1:3000/?lang=en>) and press "60-second comparison drill". The plain address still opens in Japanese.

**The drill follows the selected language, in all twelve languages.** Only the words quoted from the notices stay in Japanese. The translations are fixed text and have not been reviewed by experts.

It compares two imaginary notices that both say Level 4: a storm surge danger warning from the weather agency and an evacuation order from a town. Choose what to compare from one list, such as the issuer or the time, to mark the printed words on both images.

- **Nothing in the drill is read by AI.** The answers are fixed, and the evidence boxes use fixed coordinates defined in the teaching material. It sends nothing to Gemini, and its result is never mixed with the Gemini trial below.
- **What is not printed stays unknown.** The cut-off time and the missing cause of the evacuation order are shown as "Unknown" in the selected language, not guessed.
- **Only a button opens the storm surge map.** It appears beside the storm surge notice when you compare the type of hazard. The places in the notices are imaginary and are not on the map. The evacuation order names no hazard, so it leads to no map.
- **It is for learning only.** It does not show current warnings, shelters, or whether a place is in danger, and it does not tell anyone what to do.

#### Gemini reading trial (off by default, not in the public demo)

The code to have Gemini read an image through LOLIPOP! AI Gateway is ready. **One real local call succeeded on 2027-01-02 (JST); the public demo still does not include it.**

![Actual local Gemini image-reading result, with the original example and its verified fields](docs/images/current/gemini-trial-ja.png)

The image-reading trial matched all eight fields of one synthetic notice, including the issuing agency, restricted target area, and cropped timestamp. The gateway verified the requested and served Hydrogen model, Vertex provider, and zero fallbacks. It is not evidence of accuracy for other images.

- **Only two imaginary images drawn for this app can be sent.** Photos, text, and locations cannot.
- **It appears only when three environment variables are set on the server:** `YDG_GEMINI_ENABLED`, `AI_GATEWAY_API_KEY`, and `YDG_GEMINI_ACCESS_CODE`. It is then a third mode of the Read view with its own button. Without them, neither the button nor the panel exists.
- **Each press with a valid access code sends at most one request, only if the budget check passes.** Nothing is retried automatically. A failed request after sending can still cost money.
- **A result is shown only if the response headers prove the model and provider, and every field matches the prepared answer.** Otherwise the screen says "Not confirmed / not connected".
- **Nothing is sent unless enough budget is confirmed.** The server needs evidence signed by a trusted monitor within the last 60 seconds. It tells a confirmed zero, a confirmed spend, and an unknown spend apart, so a failed lookup never counts as ¥0. That monitor has not been built or connected, so for now every request stops before sending.

> [!WARNING]
> The budget check does not replace a hard limit: spending is reported late, and the app itself has no hard limit on the number or cost of requests. Do not put a key without a spending limit on a public server. A dedicated ¥50 project limit exists, but its key has not been issued or verified. Keep the public route disabled until the key, cost and access controls are confirmed.

Settings, checks, and open questions are in the [Gemini trial notes](docs/gemini-gateway.ja.md) (Japanese).

## What works now

Latest local checks for the simplified Read view (2027-01-02 JST): typecheck and build passed; 296 unit, 34 targeted browser and 5 protected-route tests passed (335 total). The initial Read controls fell from 15 to 3 at 1280, 360 and 320 px; all 12 locales and both modes fit each width. Browser tests used no real Gemini API. One prior real-Gemini test is reported separately below.

Budget-guard local checks: typecheck and build passed; 339 unit and 8 targeted browser tests passed. Seven additional built-route cases with an intercepted fake gateway confirmed five refusals and two expected synthetic sends; no real external requests. The monitor and the dedicated key are not connected.

Map gesture local checks: 342 unit and 49 targeted Chrome browser cases passed (two initially failed and were corrected and rerun); typecheck and build passed. Pointer, wheel and CDP touch input were exercised, including map boundaries and no unintended lookup. Physical Safari/Firefox devices have not been verified.

| Feature | Status |
|---|---|
| Katabira River flood scenario (maximum assumed rainfall) over the illustrated map | Local tests passed; positions are approximate |
| Detailed flat map and point lookup | Implemented |
| Illustrated flood, tsunami, and landslide explanations | Implemented |
| Japanese, easy Japanese, and English | Implemented with fixed text; not yet reviewed by readers of each language |
| Simplified Chinese, Korean, and Vietnamese | Available in the public demo. Fixed text, not yet reviewed by readers of each language; ward names are romanized |
| Traditional Chinese, Nepali, Filipino, Indonesian, Burmese, and Spanish | Available in the public demo. Fixed text, not reviewed by native readers or experts; ward names are romanized |
| Storm surge, tsunami, and landslide maps | Available in the public demo. View only on the illustrated map; no point lookup |
| Other rivers, inland flooding, earthquakes | Not included |
| Evacuation sites and routes, live warnings or site status | Not included |
| Reading of Japanese notices | Mock only: seven synthetic notices with fixed answers |
| 60-second drill with two imaginary notices | Mock with fixed source evidence and explicit map link. Available in twelve interface languages |
| Explanations of a map result | Mock only: fixed sentences chosen from the lookup result |
| Gemini calls through the gateway | Code written for two imaginary images only. Off by default; one real local synthetic-image call passed; not in the public demo |
| Photo upload | Not included |
| Public URL | [Live on Vercel](https://yokohama-disaster-guide.vercel.app/); source repository is public |

The local trial on 2027-01-02 confirmed one actual image input and structured output through the app, HTTP 200, eight of eight expected fields, and the provider headers. The usage console later showed the call (03:08 JST, 2,293 tokens) as ¥1, and the balance fell by ¥1.1641. **It was charged to the default gateway key, not to the planned ¥50 project:** that project's key has not been issued, so its limit did not cover this call. No repeat call was made, and the trial stays disabled in preview and public deployments. General OCR, translation quality, data retention, production activation and contest eligibility remain unverified. See the [trial evidence](docs/gemini-gateway.ja.md) (Japanese).

## Run it locally

You need Node.js 24 or later. The processed map data is already in this repository.

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:3000>.

### Rebuild the map data (optional)

You need Python 3.9 or later. Put these two files in `../gis-input`, next to the repository folder. Keep them zipped: the build stops if a file's SHA-256 is different.

| File | SHA-256 |
|---|---|
| [A31a-24_14_10_GEOJSON.zip](https://nlftp.mlit.go.jp/ksj/gml/data/A31a/A31a-24/A31a-24_14_10_GEOJSON.zip) | `bc693b1d4c738bf4452e8b68847ae1818dc29594588a62f4db78b5fd53f7bc9a` |
| [N03-20260101_14_GML.zip](https://nlftp.mlit.go.jp/ksj/gml/data/N03/N03-2026/N03-20260101_14_GML.zip) | `27ab5aa2982fc6fe81e9c0b08ca75d18177e8228527b2e602ce803e681e7e561` |

```sh
npm run data:build
npm run data:check
```

These commands cover the flood and ward data only. The storm surge, tsunami, and landslide files have a separate build that needs Shapely 2.0.7; see the [extra hazard data notes](docs/extra-hazard-data.ja.md) (Japanese).

### Run the checks

```sh
npm run typecheck
npm test
npm run test:pipeline
npm run test:data
npm run build
npm run e2e    # uses the Chrome already installed on your computer

npm run gemini:images    # draws the PNG files used by the Gemini trial
npm run e2e:gemini       # the trial screen, with dummy settings; sends nothing outside
```

## How it works

```mermaid
flowchart LR
  subgraph now["Implemented in the public demo"]
    A["Official GIS files<br>fixed by SHA-256"] --> B["Python build"]
    B --> C["Lookup data"]
    B --> D["Display data"]
    C --> E["Lookup API"]
    E --> F["Explore screen"]
    D --> F
    N["Small Yokohama<br>illustration (existing)"] --> F
    X["Storm surge, tsunami,<br>landslide files<br>(view only)"] -->|"checked by the browser"| F
    G["Original drawings<br>and fixed text"] --> H["Learn screen"]
    K["Synthetic notices"] --> L["Mock provider<br>and checks"]
    E -->|"categories only"| L
    L --> M["Read screen and<br>explanations"]
  end
  subgraph later["Planned, not connected"]
    I["Approved gateway"] -.-> J["Gemini"]
  end
  L -.-> I
```

The lookup uses the original shapes and never involves AI. The Learn screen uses no hazard data and sends no location. For a mock explanation, the server looks the point up again and passes on only categories, not the location.

## Limits of the flood data

- **Some source shapes are invalid.** An audit found 81 invalid shapes among the 3,458 flood areas. Of these, 40 fall in the map area and are marked with grey boxes instead of colour. The other 878 areas there are drawn.
- **Most lookups do not return a depth.** The app gives no depth near a boundary or a grey box. In a comparison of 998 sample points from the real data, none returned a depth, so there is no real "inside an area" example. We did not loosen the rules to create one.
- **No colour does not mean a place will stay dry.** It means this data has no information there.
- **The results have not been checked against the official map.** The comparison above used a second implementation by the same author, so it is not independent proof.

Public deployment verified on 2027-01-01: unauthenticated desktop/mobile views loaded all 24 image tiles and 681 flood shapes without page errors or external requests; the GIS lookup returned HTTP 200 and the expected release `gis-60e76c616b31`. The deploy fix passed 184 unit, 5 GIS data and 18 targeted browser tests.

Previous full local verification: **244/244 tests passed** (184 unit, 5 GIS data, 55 browser); typecheck and build passed. [Verification and desktop/mobile screenshots](docs/evidence/miniature-overlay-verification.ja.md) (Japanese). No live Gemini calls, no field accuracy or contest eligibility assessment.

Both sets of counts above predate the new changes. **Six-language local verification: 310/310 checks passed** (220 unit, 9 real GIS data, 81 browser); typecheck and production build passed. Separately, all 17 extra hazard data pipeline unit tests passed. See the [current verification record](docs/evidence/multi-hazard-verification.ja.md) (Japanese). On 2027-01-02, [PR #7](https://github.com/moruku36/yokohama-disaster-guide/pull/7) was released on Vercel: 72 public browser combinations (4 hazards × 6 locales × 3 widths) passed; three GeoJSON hashes matched, the flood API returned HTTP 200 and the expected release, and no browser page errors or external requests were observed. What changed and what still needs checking is in [chapters 10 and 11 of the GIS notes](docs/gis-mvp.ja.md#six-locales) (Japanese). These counts are for the six-language version; the twelve-language change is described in [chapter 12](docs/gis-mvp.ja.md#twelve-locales) (Japanese).

**Twelve-language local verification:** 388/388 automated checks passed (292 unit, 9 GIS data, 83 desktop/mobile browser, and 4 configured Gemini-panel tests with dummy settings). Typecheck and production build passed. After a small 320px Indonesian selector adjustment, the build and the relevant twelve-language mobile test passed again. Visual checks of the six added languages at 320px and Burmese at 1280px showed no horizontal overflow, page errors or external requests. No additional Gemini call, translation expert review, or production deployment. [Verification details](docs/gis-mvp.ja.md#twelve-locales).

Test results: [GIS/learning verification](docs/evidence/gis-mvp-verification.ja.md) and [Gemini mock verification](docs/evidence/gemini-mock-verification.ja.md) (Japanese). Both were recorded before the illustrated map was added; its status is in [chapter 9 of the GIS notes](docs/gis-mvp.ja.md#small-yokohama-overlay) (Japanese). Lookup rules and data handling: [GIS notes](docs/gis-mvp.ja.md) (Japanese).

## Data and licences

### Existing material: the illustrated map

The base picture comes from Small Yokohama (MIT, © 2026 moruku36), which existed before the hackathon. The app uses 24 tiles from its release `full-yokohama-v1` unchanged, and reuses part of its coordinate conversion code. The picture was made from © OpenStreetMap contributors (ODbL) data and Geospatial Information Authority of Japan seamless photos. The [licence](public/data/miniature/LICENSE) and the [SHA-256 of each file](public/data/miniature/SHA256SUMS) are included.

New work made during the hackathon: the flood and other hazard layers, the data checks and point lookup, the guidance in twelve languages, and the Learn and Read screens. Hackathon eligibility for this existing material is **unconfirmed**. The exact GSI seamless-photo source at zoom 18 is listed in [category 2 of the official GSI tile register](https://maps.gsi.go.jp/development/ichiran.html), which permits use with attribution; short credits with source links are always visible beneath the map, and the full attribution is under “About this app and its data”. This check is specific to that source and does not establish eligibility for the hackathon.

### Hazard and ward data

The flood scenario and ward outlines are made by processing these datasets from Japan's Ministry of Land, Infrastructure, Transport and Tourism (MLIT). Both are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- [National Land Numerical Information, flood inundation areas (A31a, FY2024)](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31a-2024.html)
- [National Land Numerical Information, administrative areas (N03, 2026-01-01)](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html)

The three view-only maps are made by processing these datasets. The [manifest](public/data/extra-hazards/manifest.json) records the full attribution, processing, and hashes, and the app shows them under “About this app and its data”.

- [Kanagawa Prefecture, storm surge inundation areas for the Tokyo Bay coast (February 2024)](https://catalog.opendata.pref.kanagawa.jp/dataset/36a1b06b87a386958396c4e6b0083528/resource/232d6c25-60c9-4343-ba0b-d024b53a595f): CC BY. The version number of the licence has not been confirmed.
- [MLIT National Land Numerical Information, tsunami inundation (A40, FY2020)](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A40-2024.html): CC BY 4.0
- [MLIT National Land Numerical Information, landslide warning areas (A33, FY2025)](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A33-2025.html): CC BY 4.0 with [some restrictions](https://nlftp.mlit.go.jp/ksj/other/agreement_01.html)

The Learn screen links to pages by [Kanagawa Prefecture](https://www.pref.kanagawa.jp/docs/f4i/cnt/f3747/p1039490.html), the [Japan Meteorological Agency](https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html), and the [MLIT Kanto Regional Development Bureau](https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000078.html). Its text is our own short summary. Its drawings, and the paper-model decoration on the flat map, were made for this project.

None of these organisations made, reviewed, or endorsed this app.

## Credits

- **Owner:** Mori
- **Implementation:** Claude Code (Claude Opus 5.6, high effort)
- **Review and verification:** Codex
- **Development process:** Prism (`moruku36/pstack-prism`), not part of the app
- **Illustrated map:** Small Yokohama, the owner's existing open-source project
- **Flat map display:** MapLibre GL JS
- **Runtime AI (one local trial verified):** Gemini through LOLIPOP! AI Gateway. The public runtime remains disabled; Gemini did not contribute to development.

These credits do not imply endorsement by any company or project.

## More documents

- [Document index](docs/README.md)
- [Architecture](docs/architecture.ja.md) (Japanese)
- Original requirements draft: [English](docs/requirements-draft.en.md) / [Japanese](docs/requirements-draft.ja.md). These record the early plan, not what the app does now. Reusing Small Yokohama was withdrawn at first, then adopted again the same day with the owner's approval.
