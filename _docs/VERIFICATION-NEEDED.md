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

## F. Request a Demo form (Google Forms)
See `DEMO-FORM-SETUP.md` and `DEMO-FORM-SPECIFICATION.md`.
- F1 Create the demo Google Form in the CCAI Google account from the specification, then paste its `…/viewform` link into `demoForm` in `_src/content/site.mjs`. Until then, /demo/ keeps using the existing order form.
- F2 Approve the form wording: consents, the optional video-link help text, and the confirmation message (no response-time promise, no free demo or PoC promise).
- F3 Legal review of the privacy policy (D1). The form's privacy checkbox links to `/privacy/`, which goes live only with the redesign.
- F4 Choose who receives the form's response notifications (the Google account that owns the form).

## G. Industrial hardware pricing model (branch `feature/industrial-hardware-pricing`, Dec 2026)
Research and sources: [INDUSTRIAL-HARDWARE-REFERENCE.md](INDUSTRIAL-HARDWARE-REFERENCE.md). Model: [PRICING-MODEL.md](PRICING-MODEL.md) §2. **Not deployed**; every item below needs a decision before merge.

Owner decisions:
- G1 Approve the proposed tier references and indicative prices: Edge S $999, Edge M $1,299, Edge L $1,749, replacing $650 / $1,800 / $3,500. Edge S goes **up**; Edge M and L go **down**.
- G2 Hardware markup: set `hardwarePolicy.markup` (a fraction), or keep the reference prices. Until then the site shows «قیمت مرجع سخت‌افزار». Nothing was guessed.
- G3 Decide how shipping, insurance, import duty, customs clearance, payment/transfer costs, local warranty/RMA handling, larger SSDs, AC cords and installation labour are covered: in the markup, as separate quotation lines, or as installation services. Not quantified anywhere.
- G4 Core: accept "project-dependent" (no automatic Core hardware price), or approve a standard Core configuration and price. The previous $7,500 rack server is kept in `internal.previousPrice`, unused.
- G5 Is showing reference-based hardware prices publicly acceptable at all? Alternative: show hardware as "from …" only, or only in quotations.
- G6 Legal: export-control / sanctions and import compliance for this hardware's origin and supply route to Iran (not assessed).
- G7 Confirm that the site must not suggest any relationship with the reference manufacturer (it does not).

Engineering decisions:
- G8 Confirm which processing platform the current CCAI software runs on. The proposal assumes the same family as the Edge references; this is inferred, not documented.
- G9 Run the benchmark in the reference document §5 and replace the channel-range estimates (1–4 / 5–8 / 9–16 per unit) with measured values per event set. Until then every capacity is labelled an engineering estimate.
- G10 Confirm the public assumption "analysis streams of at most 1080p". The decode limits make 4K on all channels impossible at the current ranges (e.g. 2 × 4K30 on Edge S, 4 × 4K30 on Edge M/L).
- G11 Multi-unit Edge above 16 cameras: confirm the stacking rule (Edge L units plus a remainder unit), or prefer Core (also PRICING-VERIFICATION Q4).
- G12 Evaluate the alternatives listed per tier: the 4-PoE/SATA NVR variant, the IP66 rugged variant for outdoor sites, and the lower-cost 26-TOPS NVR (HW-REF-11, documented 4 × 1080p30), which would need software porting.
- G13 The reference catalogue has price-increase notices (28 Feb / 2 Mar 2026). Re-verify prices before any quotation; `internal.verifiedOn` is 2026-12-15.
