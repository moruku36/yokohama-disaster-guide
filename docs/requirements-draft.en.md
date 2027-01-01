# Yokohama Disaster Guide

> [!WARNING]
> **Superseded (2027-01-01): do not reuse Small Yokohama material.** The plans in §1, §2, §3 (MVP item 1), and §8 (item 4) to use its tiles or other assets are withdrawn. It is a style reference only; the map decoration is newly made for this project. The original text below is kept as history. Current state: [README](../README.md).

> [!NOTE]
> **Changed again (2027-01-01 19:03 JST):** with the owner's approval, part of the withdrawal above is reversed. The existing Small Yokohama illustration is now the base under the flood layer. Scope and credits are in [chapter 9 of the GIS notes](gis-mvp.ja.md#small-yokohama-overlay) (Japanese). Whether this fits the hackathon rules is unconfirmed.

[日本語版 README](README.ja.md)

> A multilingual, multimodal disaster guide for Yokohama — built on a miniature city map, powered at runtime by the Gemini API.
> Entry for **Build the Future with the Gemini API** (Google DeepMind × Cerebral Valley). Submission deadline: **2027-01-11 16:59 JST**.
> Status: requirements draft (rough by design; deepening is a separate workstream).

## 1. Idea overview

### Problem
Yokohama's disaster risks are local and unevenly distributed, and the information about them does not reach everyone who lives or stays here:

- **Coastal inundation / tsunami**: low-lying waterfront areas face flood, storm-surge and tsunami inundation.
- **Landslides**: Yokohama is hilly; slopes fail even in modest rain, not only in typhoons.
- **Earthquake, fire, typhoon**: city-wide risks, with very different consequences block by block.

Hazard maps exist, but they are dense, Japanese-first, and hard to read even for Japanese residents (the author himself did not know his own area's risks). For foreign residents, immigrants, travelers and language students, the gap is larger: a colored polygon on a map does not answer "where do I go, what do I bring, what must I not do?"

### Concept
Overlay Yokohama disaster information on **Small Yokohama** — the author's existing miniature-city map UI (23 illustrated tiles, buses driving on OpenStreetMap roads) — and let people *learn their neighborhood's risks by looking at a miniature they enjoy*, in their own language, by text, photo, and voice.

- See the miniature city; toggle hazard layers (flood / tsunami / landslide / fire-prone dense areas).
- Tap a place (or use current location) and get a plain-language explanation: what can happen here, how deep, where to go.
- Photograph a Japanese notice (evacuation poster, ward-office leaflet, station sign) and get multilingual action instructions.
- Ask by voice; get spoken guidance. Quiz mode turns preparedness into a game (in the spirit of Tokyo's "play / learn / use").

### Target users
Foreign residents and immigrants in Yokohama; travelers; language-school students; Japanese residents who never read a hazard map; elderly residents who need large type and voice.

### Value proposition
Existing official apps notify and map. This project *explains*: it converts official hazard data and real-world Japanese notices into situated, multilingual, action-oriented guidance, anchored to a lovable miniature of the user's own city. Learning happens before the disaster, in peacetime, through play.

## 2. Scope: what is built during the hackathon vs. existing assets

The hackathon requires the project to be built entirely during the event window. To stay clearly inside that rule:

**Built new during the hackathon (this repository):**
- Disaster overlay layer and hazard data pipeline (ingest, simplify, render).
- All Gemini API integration (multimodal notice reader, explainer, voice, quiz generation).
- Multilingual UI copy, language switching, accessibility modes.
- Deployment, demo, documentation.

**Pre-existing assets used as materials, disclosed in the submission:**
- Small Yokohama illustrated map tiles and its UI concept (author's own prior work) — used as visual material/base layer, like a starter kit or asset pack. If reuse is judged risky, fallback: regenerate a simplified tile set during the window and keep only the concept.
- OpenStreetMap road data (ODbL, attribution required): https://www.openstreetmap.org/copyright/bg
- Public hazard datasets listed in §5 (each with its own terms; check before redistribution).

The submission write-up will state this split explicitly, plus all third-party services used.

## 3. Functional requirements

### MVP (must work in the demo)
1. **Miniature map with hazard overlays** — flood/tsunami inundation and landslide warning zones toggleable over the Small Yokohama tiles; legend in plain language.
2. **Place explanation** — tap a location (or pick a sample address/landmark); Gemini explains the local risks and concrete actions in the selected language, grounded in the hazard data for that point (data in the prompt, not free recall).
3. **Notice photo → action card** — upload/photograph a Japanese disaster notice; Gemini reads it (multimodal) and returns: what it says, who it applies to, where to go, what to bring, what not to do — in the user's language, plus "easy Japanese" (やさしい日本語) version.
4. **Language switching** — at minimum English / Japanese / easy Japanese; design for Chinese (simplified/traditional), Korean, Vietnamese, Tagalog, Nepali (languages common among Yokohama's foreign residents — confirm priority with city statistics during deepening).
5. **Public demo URL**, no paywall, works on a phone browser.

### Extensions (if time allows, in priority order)
6. **Voice guidance** — ask questions by voice, spoken answers (Gemini Live / TTS); hands-free during evacuation practice.
7. **Current-location hazard check** — geolocation → "you are in a ○○ zone; nearest high ground / evacuation site is …".
8. **Evacuation site finder** — nearest designated sites with what each site is for (flood vs. earthquake sites differ).
9. **Quiz / learning mode** — Gemini-generated quizzes from the user's own neighborhood data ("Your street floods to knee height in the worst case — true or false?"), points and badges; borrow Tokyo app's play/learn/use structure.
10. **My Timeline builder** — conversational creation of a personal evacuation timeline (when to leave, where, with whom), exported as a shareable card.
11. **Audio notice reader** — record a disaster-radio / PA announcement; transcribe + translate + summarize actions.
12. **Offline pack** — pre-downloaded hazard tiles + canned guidance for the user's ward (disasters kill connectivity).
13. **Help card** — one-tap multilingual phrases to show neighbors/officials ("I need help", "Where is the evacuation site?"), modeled on Tokyo's 3-language help card, expanded.
14. **Scenario simulator** — "Typhoon approaching, river rising": step-by-step decisions on the miniature, Gemini narrates consequences.

### Non-functional
- Safety: never present generated text as official instruction; always show source data + link to official pages; include "in an emergency follow official announcements" notice. Grounding: hazard facts come from datasets, Gemini only explains/translates.
- Privacy: photos processed for the request only; no account required for MVP.
- Cost control: cache explanations per area/language; small model for translation, larger for reasoning; rate-limit demo.

## 4. How the Gemini API is used (runtime, verifiable)

The app calls the Gemini API at runtime on the server side; judges can exercise it from the public URL. Planned uses:

- **Multimodal understanding**: notice/leaflet/sign photos and PDFs → structured action card (JSON schema output).
- **Long-context grounding**: ward-level hazard summaries + official guidance text in context → place explanations that cite the data they used.
- **Multilingual generation**: same grounded content rendered in the user's language and in easy Japanese, with consistent terminology.
- **Audio**: speech input for questions; TTS/Live voice for spoken guidance (extension).
- **Quiz generation**: questions generated from local hazard data (extension).

Verification readiness: server logs (model name, timestamp, token counts, no personal data) and a visible "Powered by Gemini API" note with the model used; the 150–300 word submission text will describe exactly this. API key stays server-side, never in the repo or client.

Open choice: free tier in Google AI Studio vs. paid tier using existing GCP credit (requires a small prepaid top-up first — owner's decision, not yet done). Design must degrade gracefully under free-tier rate limits (caching, queueing, sample data).

## 5. Candidate data sources (verified to exist; check terms before use)

- **Yokohama "Waiwai Disaster Map"** (city administrative map system; flood/inland-water/storm-surge inundation, landslide zones, evacuation sites, seismic intensity, liquefaction): terms page https://wwwm.city.yokohama.lg.jp/yokohama/Agreement?IsPost=False&MapId=65&RequestPage=/yokohama/PositionSelect?mid=65 — note map copyright/approval constraints; likely link/embed rather than redistribute.
- **Yokohama City disaster pages (multilingual examples)**: Naka Ward disaster prevention (easy Japanese) https://www.city.yokohama.lg.jp/naka/naka-lang/ej/emergency/bousai.html and English https://www.city.yokohama.lg.jp/naka/naka-lang/en/emergency/bousai.html
- **National Land Numerical Information (MLIT)** — free GIS downloads: flood inundation areas, landslide warning zones, tsunami/storm-surge inundation, inland-water inundation. Press release with dataset list: https://www.mlit.go.jp/report/press/tochi_fudousan_kensetsugyo17_hh_000001_00061.html (download site linked from there).
- **Hazard Map Portal (MLIT/GSI)** — "layered hazard map" + links to municipal maps; background explainer: https://rojo-hyakkei.com/hazard-map-mikata/ (portal itself to be linked after confirming canonical URL during deepening).
- **JMA disaster information XML (PULL feeds)** — warnings/advisories, earthquake/tsunami bulletins for live overlays; developer overview article: https://www.issoh.co.jp/tech/details/20071/ (official feed docs to be confirmed during deepening; respect pull limits).
- **OpenStreetMap** — roads, buildings, evacuation-site POIs; ODbL attribution: https://www.openstreetmap.org/copyright/bg
- **Evacuation site data** — via Waiwai map / city open data / national datasets (exact dataset TBD in deepening).

## 6. Prior art and differentiation

- **Tokyo Metropolitan Disaster App** (official; "play / learn / use", disaster books 『東京防災』『東京くらし防災』, quizzes, disaster map with flood-risk and area-danger layers, offline maps, kids/senior modes, EN/ZH/KO/easy-Japanese, 3-language help card): https://www.bousai.metro.tokyo.lg.jp/1028747/ and features https://www.bousai.metro.tokyo.lg.jp/1028747/1028748.html , flood-risk map https://www.bousai.metro.tokyo.lg.jp/taisaku/torikumi/1000217/1012091.html — the strongest reference for structure and learning design. Tokyo-only, fixed content, no generative explanation of arbitrary notices/places.
- **Yokohama City Evacuation Navi** (official app; hazard maps, evacuation sites, My Timeline, AR flood experience, push alerts, EN/ZH/KO): https://play.google.com/store/apps/details?id=jp.lg.yokohama.city.bousai — proves local demand and data availability; reviews suggest setup complexity and Japanese-heavy content. Our angle: zero-install web, explanation-first, miniature-map learning.
- **Safety tips** (Japan Tourism Agency supervised; push alerts for earthquake/tsunami/warnings in 15 languages, communication cards): https://www.mlit.go.jp/kankocho/content/810002937.pdf — alerting is solved; situated learning/explanation is not.
- **NHK WORLD-JAPAN BOSAI / multilingual portal** (preparedness content and alerts in many languages): https://www.nhk.or.jp/nhkworld/en/bosai/ and app alert expansion https://www.nhk.or.jp/corporateinfo/otherpress/pdf/2025/20250423.pdf — content library, not place-specific or interactive.
- **Small San Francisco** (inspiration for Small Yokohama's miniature-city UI; credited in prior articles).

**Differentiation in one line:** official apps tell you *that* danger exists and show official maps; this explains *your street's* danger in *your language*, reads the actual Japanese notice in front of you, and teaches through a miniature of your own city — before anything happens.

## 7. Submission checklist & schedule

Deadline **2027-01-11 16:59 JST**. Owner constraints: Singapore trip 2027-01-14–16, new job starts 2027-01-18 — everything must land by 1/11, buffer included.

- [ ] Public app URL (no paywall, judge-testable)
- [ ] Public GitHub repository (this repo, made public before submission)
- [ ] Demo video 1–2 min, public, English or English subtitles (not slides-only)
- [ ] Title + one-line pitch (≤150 chars)
- [ ] Project description (problem / who it helps / how it works), English
- [ ] Gemini API & Google tools usage, 150–300 words, incl. third-party disclosure and the existing-assets split in §2
- [ ] Team members (solo), eligibility & rules confirmation

Rough schedule: 1/2–1/4 data pipeline + overlay MVP; 1/5–1/7 Gemini features (notice reader, explainer) + languages; 1/8 polish + deploy; 1/9 demo video + write-ups; 1/10 buffer + submit; 1/11 final check before 16:59.

Judging weights to optimize for: Technical Execution 40% (working runtime Gemini, grounded data), Potential Impact 25% (foreign residents of a real city), Innovation/Wow 20% (miniature + multimodal notice reader), Presentation/Demo 15% (2-minute story: photo of a Japanese notice → action card in Vietnamese, on the miniature).

## 8. Open questions / decisions needed

1. API access: AI Studio free tier only, or top up prepaid balance to unlock existing GCP credit (¥3,161) and paid-tier limits? (Owner decision; not yet done.)
2. ~~Join the official Discord~~ — joined 2027-01-01, intro posted in #introductions; announcements summarized in §10.
3. Repository: private during development, public at submission — confirm timing.
4. Small Yokohama tile reuse vs. regenerating assets in-window (§2 fallback).
5. Priority languages beyond EN/JA/easy-Japanese.
6. Hosting target for the public URL and cost ceiling.
7. Which ward(s) to cover deeply in MVP vs. city-wide shallow coverage.

## 9. Repository layout (planned)

```
docs/        requirements, data notes, submission drafts
assets/      map tiles and media (with provenance notes)
src/         app code (to be created during the hackathon)
tests/       tests
README.md    this file (English)
README.ja.md Japanese version
```

## 10. Announcements watch-outs (Discord #announcements, checked 2027-01-01)

Deadline, no API credits, mandatory runtime Gemini API use, judging weights and the submission item list are already in §4 and §7 — not repeated here. Additional points from the official Discord #announcements (posts 2026-12-29–30) and the details page:

- **Submission form**: https://cerebralvalley.ai/e/gemini-new-year-hackathon/hackathon/submit
- **Guide PDFs may carry stale dates/times** — always check the details page for the latest information: https://cerebralvalley.ai/e/gemini-new-year-hackathon/details (note added 2026-12-30, edited 2026-12-31).
- **Project types to avoid** (details page): AI mental-health counseling, basic RAG, Streamlit apps, image analysis, educational chatbots, hiring screening, nutrition coaches, personality tests, medical advice, dashboard-as-the-main-feature, sports analytics, etc. Implication for this project: in the submission text, pitch it as **action support and multilingual access** — not as a "dashboard", "image analysis", or "educational chatbot" (see §1 value proposition and §6 differentiation).
- **Optional focus areas**: Science and discovery / The future of work / Communities and daily life. This project maps directly onto **Communities and daily life**.
- **Build in public is encouraged**: post the development process on X tagging @GoogleDeepMind and @cerebral_valley (for feedback/spotlight; does not affect judging).
- **Fully asynchronous**: no kickoff, workshop, or office-hours announcements. Questions go to #questions, intros/team-finding to #introductions, general chat to #general.
- **IP stays 100% with participants.**
