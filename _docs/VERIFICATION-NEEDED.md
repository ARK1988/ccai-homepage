# Facts the CCAI team must verify before / soon after launch

Everything on the new site is derived from the original cc-ai.ir content or is general, technically accurate explanation. Where the original site was silent, the new site says "after feasibility review" rather than claiming a capability. Please confirm or correct each item; all facts live in `_src/content/site.mjs` (and the page files listed) so a fix is one edit + `npm run build`.

## A. Business facts (high priority)
| # | Item | Current site text | Where |
|---|---|---|---|
| A1 | ~~Package prices in toman~~. **Obsolete in phase 2:** packages and all rial/toman prices were removed. USD pricing questions are now in [PRICING-VERIFICATION.md](PRICING-VERIFICATION.md). | — | `pricing.mjs` |
| A2 | ~~Is processing hardware included?~~ **Resolved in phase 2:** hardware is priced separately (Edge S/M/L, Core), using the owner-provided USD prices. | — | `pricing.mjs` |
| A3 | Official email address (old commented-out code had `info@ccai.ir` — a different domain, not used). | None published | `site.mjs` |
| A4 | Social profiles (LinkedIn/Instagram/Telegram channel) for `sameAs`. | None | `site.mjs → sameAs` |
| A5 | Legal entity name / registration (for About page, schema `legalName`, trust). | Not stated | about |
| A6 | Latin spelling of «نکسترا» innovation center (used as "Nextra" in llms.txt). | Nextra | `build.mjs` llms text |
| A7 | Business hours. | Not stated | contact |
| A8 | Relationship (if any) between CCAI and EdgeTech (edgetec.ai). The repo contains an unused EdgeTech logo; the site makes **no** claim. | None | — |
| A9 | Real authors / technical contributors for articles (currently "تیم فنی CCAI"). | Team byline | `blog.mjs` |

## B. Capabilities
Status legend on the site: **core** (stated on original site) · **project** (stated as application, needs per-site tuning) · **feasibility** (not stated; offered only after review).

| # | Capability | Status shown | Question |
|---|---|---|---|
| B1 | Fire & smoke detection | feasibility | Does CCAI actually have this? (It appeared only in an old draft menu.) |
| B2 | People counting / queue length | feasibility | Same (old draft menu had «شمارش افراد/اشیاء خاص»). |
| B3 | Vehicle counting | feasibility | Same. |
| B4 | General anomaly detection | feasibility | Same. |
| B5 | Object tracking («تعقیب سوژه‌های متحرک»), smart archive search, 3D interactive maps | not shown | Appeared only in the old draft menu — confirm before adding. |
| B6 | PPE (helmet) detection | project | Is it production-ready? |
| B7 | Theft / suspicious-behaviour scenarios | project | Which scenarios exist today? |
| B8 | Defect detection, accident detection, traffic analysis | project | Delivered before? |
| B9 | Iranian plate support (standard/free-zone/motorcycle plates?) | text says the model must be trained for the Iranian format | LPR page |
| B10 | Analog cameras via DVR supported? | "compatibility checked before execution" | FAQ, technology |
| B11 | Integration with barriers/gates, payroll/attendance software | "checked during feasibility" | LPR & corporate pages |
| B12 | Where face galleries / events are stored; remote access mechanism | "on-site processing; storage defined per project" | face, privacy, FAQ |
| B13 | ~~Basic package = daily reporting only?~~ **Obsolete in phase 2:** there are no packages. Real-time alerts are now listed in every configuration; confirm this as PRICING-VERIFICATION F1. | — | `pricing.mjs → included` |
| B14 | Nine capabilities now have their own pages: historical analysis (core), PPE / suspicious behaviour / vehicle analytics / defect detection (project), fire & smoke / people counting / vehicle counting / anomaly detection (feasibility). Each page states its status. Confirm the statuses and the page wording. | see pages | `capability-details.mjs` |
| B15 | New event options not on the original site: line crossing, loitering, abandoned/removed object (feasibility). | calculator, pricing | `pricing.mjs → events` |
| B16 | Industry pages list "pilot ideas". They are explicitly *not* completed projects. Confirm none should be removed. | industry pages | `industry-details.mjs → pilots` |
| B17 | New industry pages: warehouses, oil & gas, energy & critical infrastructure. Confirm CCAI wants to target these sectors. | industry pages | `industry-details.mjs` |

## C. Process
| # | Item | Current site text |
|---|---|---|
| C1 | Demo/consultation process (4 steps: request → needs call → feasibility → proposal). | `/demo/` |
| C2 | Is a demo free? | Not claimed |
| C4 | The calculator pre-fills this Google Form. It needs an **Email** field, and **Phone** should be optional; see PRICING-VERIFICATION L2/L3. | `site.mjs → orderFormFields` |
| C3 | The Google Form (`…viewform?usp=preview`) is still the right form for demo requests as well as orders? A dedicated demo form is recommended. | `site.mjs → orderForm` |

## D. Legal
- D1 Privacy policy (`/privacy/`) is a factual draft based on how the site works (no cookies/analytics, Google Forms, on-site video processing). Have it reviewed legally.
- D2 Industry images are illustrative renders; the footer says so. Confirm none are customer footage.
- D3 The demo videos (`/videos/*.mp4`): confirm CCAI has the right to publish them (some appear to show public crowds).

## E. Brand campaign (phase 3)
- E1 Approve the slogan as official brand copy: "CCTV records. CCAI understands." / «CCTV ضبط می‌کند؛ CCAI تحلیل می‌کند.». It appears in the hero, the campaign section, the footer, About, the Organization schema (`slogan`) and llms.txt.
- E2 Approve the sign wording, used exactly as briefed: «این مکان مجهز به CCAI می‌باشد. مراقب باشید!». Optional editorial alternative: «…مجهز به CCAI است.» (many Persian style guides prefer «است» to «می‌باشد»).
- E3 The campaign image is conceptual. If a real installation photo is used later, it needs the customer's written permission.
- E4 Existing asset, not part of this change: the hero demo video `banner.mp4` shows a camera with a brand-like word printed on its body. It does not look like a real manufacturer, but please confirm it is acceptable under the "no hardware brand names" rule.

## F. PoC request (phase 4)
Online submission is **off** in the committed build. The full list of decisions is in `POC-IMPLEMENTATION-REPORT.md` (section 9) and `POC-PRIVACY-REQUIREMENTS.md`.
- F1 Approve the Cloudflare setup (R2 bucket, KV, Worker, route `cc-ai.ir/api/poc*`), and confirm the account and its terms allow this use.
- F2 Notification channel: a Telegram bot and private chat, and/or an official e-mail address (depends on A3).
- F3 Update the privacy policy before go-live (it currently says forms use Google Forms) and set its version date.
- F4 Retention and deletion periods for videos and requests; whether videos may ever be used for model training.
- F5 Turnstile on or off (a third-party script, so it needs a policy mention).
- F6 Confirm the page wording: no free-PoC promise, scope and terms agreed individually, NDA available on request, a 1 GB upload limit.
- F7 Confirm the AI task status pills on the form. They come from the capability statuses (B), so verifying B verifies these.
