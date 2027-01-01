# Yokohama Disaster Guide

[日本語](README.ja.md)

A web app for learning about Yokohama's disaster risks before an emergency, in Japanese, easy Japanese, and English. You can look up a river flood scenario on a map, and see how floods, tsunamis, and landslides happen in illustrated models.

It is an entry for **Build the Future with the Gemini API** (Google DeepMind × Cerebral Valley), due **2027-01-11 16:59 JST**.

> [!IMPORTANT]
> **This is a prototype that runs only on your own computer.** It has no public URL, and the app does not call Gemini yet: the notice reading and explanations are mocks with fixed answers. It does not replace warnings or evacuation information. In an emergency, check the [Yokohama City disaster information portal](https://bousai.city.yokohama.lg.jp/).

## Screens

### Explore: check a point on the flood map

![Explore screen in English: ward outlines with coloured flood depth areas along the Katabira River, grey dashed boxes over unverifiable areas, and a result panel for the selected point](docs/images/map-en.png)

The map covers one modeled scenario: maximum-scale flooding from the Katabira River (FY2024 source). The selected point in this screenshot is unverifiable. An unshaded area is not a safety finding. For official preparedness maps, see [Nishi Ward](https://sogo-bousai.city.yokohama.lg.jp/en/map/region/nishiku/) and [Naka Ward](https://sogo-bousai.city.yokohama.lg.jp/en/map/region/nakaku/). For current alerts and shelter openings, use the [city disaster portal](https://bousai.city.yokohama.lg.jp/).

### Learn: see how each hazard works

![Learn screen in English: a cutaway model of an imaginary town with numbered markers, a badge reading "Schematic, not a real map", and a three-step explanation](docs/images/learning-en.png)

Choose flood, tsunami, or landslide to see a three-step explanation and a link to an official page. The town is imaginary, and the drawings do not show real places, depths, or affected areas.

### Read: try the notice reader (mock)

![Read screen in English: a synthetic Japanese notice beside its original text, English translation, and evidence cards, with a badge saying MOCK and Gemini API not connected](docs/images/notice-en.png)

Choose one of seven imaginary notices to see its original Japanese, a translation, and cards that quote the lines they are based on. **No image is recognised.** The app returns text prepared in advance for each notice, and you cannot upload a photo.

The Explore result also has a "Try an explanation (mock)" button. It restates the map result in fixed sentences. Both features are labelled MOCK on screen.

## What works now

| Feature | Status |
|---|---|
| Katabira River flood map (maximum assumed rainfall) and point lookup | Implemented |
| Illustrated flood, tsunami, and landslide explanations | Implemented |
| Japanese, easy Japanese, and English | Implemented with fixed text; not yet reviewed by readers of each language |
| Tsunami and landslide map layers | Not included; explanations only |
| Other rivers, inland flooding, storm surge, earthquakes | Not included |
| Evacuation sites and routes, live warnings or site status | Not included |
| Reading of Japanese notices | Mock only: seven synthetic notices with fixed answers |
| Explanations of a map result | Mock only: fixed sentences chosen from the lookup result |
| Gemini API calls and photo upload | Not connected. Planned, through an approved gateway |
| Public URL | Planned |

For Gemini, the only check so far is one manual test in the gateway's playground, where a synthetic message returned `PONG`. Calls from the app, image input, JSON output, authentication, data retention, and cost are all unconfirmed. So is whether calls through the gateway meet the hackathon rules; the mock is not evidence that they do. See the [mock notes](docs/gemini-mock.ja.md) (Japanese).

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

### Run the checks

```sh
npm run typecheck
npm test
npm run test:pipeline
npm run test:data
npm run build
npm run e2e    # uses the Chrome already installed on your computer
```

## How it works

```mermaid
flowchart LR
  subgraph now["Implemented, local only"]
    A["Official GIS files<br>fixed by SHA-256"] --> B["Python build"]
    B --> C["Lookup data"]
    B --> D["Display data"]
    C --> E["Lookup API"]
    E --> F["Explore screen"]
    D --> F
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

Test results: [GIS/learning verification](docs/evidence/gis-mvp-verification.ja.md) and [Gemini mock verification](docs/evidence/gemini-mock-verification.ja.md) (Japanese). Lookup rules and data handling: [GIS notes](docs/gis-mvp.ja.md) (Japanese).

## Data and licences

The map is made by processing these datasets from Japan's Ministry of Land, Infrastructure, Transport and Tourism (MLIT). Both are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- [National Land Numerical Information, flood inundation areas (A31a, FY2024)](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31a-2024.html)
- [National Land Numerical Information, administrative areas (N03, 2026-01-01)](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html)

The Learn screen links to pages by [Kanagawa Prefecture](https://www.pref.kanagawa.jp/docs/f4i/cnt/f3747/p1039490.html), the [Japan Meteorological Agency](https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html), and the [MLIT Kanto Regional Development Bureau](https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000078.html). Its text is our own short summary, and its drawings were made for this project.

None of these organisations made, reviewed, or endorsed this app.

## Credits

- **Owner:** Mori
- **Implementation:** Claude Code (Claude Opus 5.6, high effort)
- **Review and verification:** Codex
- **Development process:** Prism (`moruku36/pstack-prism`), not part of the app
- **Map display:** MapLibre GL JS
- **Planned runtime AI:** Gemini, through LOLIPOP! AI Gateway. Gemini did not contribute to development.

These credits do not imply endorsement by any company or project.

## More documents

- [Document index](docs/README.md)
- [Architecture](docs/architecture.ja.md) (Japanese)
- Original requirements draft: [English](docs/requirements-draft.en.md) / [Japanese](docs/requirements-draft.ja.md). These record the early plan, not what the app does now.
