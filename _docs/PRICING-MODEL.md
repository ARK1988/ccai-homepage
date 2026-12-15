# CCAI pricing model (USD)

Status: **everything is PROPOSED.** Hardware: reference prices of industrial edge AI computers (Dec 2026, [INDUSTRIAL-HARDWARE-REFERENCE.md](INDUSTRIAL-HARDWARE-REFERENCE.md)) plus shipping, customs duty, VAT and importer margin (owner-provided rates); capacities are engineering estimates. Software rates, weights, margins and the support rate: see [PRICING-VERIFICATION.md](PRICING-VERIFICATION.md). Open decisions: [VERIFICATION-NEEDED.md](VERIFICATION-NEEDED.md) §G.
Config version: `2026-12-15`. Private document: `_docs/` is not published.

All numbers live in **one file**, `_src/content/pricing.mjs`. These all read that file and update together after `npm run build`:
- the `/pricing/` page,
- the `/pricing-calculator/` page,
- the worked-example table,
- the `Product`/`Offer` JSON-LD,
- `llms.txt` and `llms-full.txt`.

The formula is implemented once, in `assets/js/estimate.js`. That file is a pure ES module, used both by the browser and by `npm test`.

## 1. What a project costs

```
Initial project value = Hardware + Software licence (one-time)      (calculated separately, then added)
Hardware              = Σ units × CCAI indicative price; Core without a standard price is listed but not added
Support               = first 6 months included; afterwards 12% per year of the initial value
```

The estimate is always shown as a **range (low–high)**, never as a single price. It excludes the following:
- cameras, recorders (NVR/DVR), cabling and network equipment;
- taxes;
- travel outside Tehran;
- third-party integrations;
- data collection and model training for project-based events.

## 2. Hardware (PROPOSED, industrial reference model)

Four price layers are kept apart:

| Layer | Where | Public? |
|---|---|---|
| 1. Hardware acquisition reference cost | `hardwareTiers[].referenceCost` — manufacturer list price, USD, excluding VAT/sales tax, shipping and duty | No (stripped by `publicPricing()`) |
| 2. CCAI indicative hardware price | `price` = referenceCost × landed-cost stack below, rounded up to $10 | Yes (the stack itself is not shown) |
| 3. Software licence | `software` block, unchanged, independent of hardware | Yes |
| 4. Installation / deployment services | Not separately priced; listed as included in `included`. No separate rate exists or was invented | — |

Landed-cost stack (`hardwarePolicy.landedCost`, each step on the running total):

| Step | Rate | Basis | Source |
|---|---|---|---|
| Reference cost | — | Manufacturer list price, USD, excl. tax / shipping / duty | Catalogue, 2026-12-15 |
| + Shipping and insurance | 15% | Reference cost → CIF value | Owner, 2026-12-15 |
| + Customs duty (incl. 1% Red Crescent levy) | 15% | CIF | Owner, 2026-12-15 (cautious end of the 4–15% range reported for HS 8471 in 1405; **customs broker to confirm** the rate for HS 8471.50) |
| + VAT | 10% | CIF + duty → landed cost | 1405 budget circular as reported (one source says 12%; recheck yearly) |
| + Importer margin | 15% | Landed cost | Owner, 2026-12-15 |
| + Extra CCAI markup | none | — | `markup: null`; not requested |
| Rounding | up to $10 | — | — |

Total factor: 1.15 × 1.15 × 1.10 × 1.15 = **1.6729625**.

The site states that hardware prices include international shipping, customs duty, VAT and the importer margin (`pricing.hardwarePriceBasis = 'landed'`, `hardwareFa.basisNote`). The individual rates are not published.

| Unit | Generic category | Channels | Reference | Indicative price | Previous (owner-provided) | Public spec |
|---|---|---|---|---|---|---|
| Edge S | Compact Industrial Edge Unit | 1–4 (estimate) | HW-REF-03 ($999) | $1,680 | $650 | Fanless industrial computer, 8 GB, 128 GB SSD, 2× GbE |
| Edge M | Industrial Edge AI Computer | 5–8 (estimate) | HW-REF-04 ($1,299) | $2,180 | $1,800 | Fanless industrial computer, 8 GB, 128 GB SSD, 2× GbE |
| Edge L | High-Performance Industrial Edge Unit | 9–16 (estimate) | HW-REF-05 ($1,749) | $2,930 | $3,500 | Fanless industrial computer, 16 GB, 128 GB SSD, 2× GbE |
| Core | Central AI Processing Unit | project | — | project-dependent | $7,500 | Rack server or several processing units, sized per project |

Per-tier metadata in `internal`: `sourceRef`, `alternatives`, `verifiedOn`, `pricingStatus`, `ownerApproval`, `engineeringValidation`, `previousPrice`. Product names live only in the internal reference document. No manufacturer, chip, GPU or model name appears anywhere public; `npm run check` fails the build if a banned name appears in a published file, or if the embedded calculator config contains internal data.

### Hardware selection rules

**Edge, 1–16 cameras.** The calculator picks the single tier whose range contains the camera count. The ranges are **engineering estimates**: they assume analysis streams of at most 1080p and must be benchmarked on the selected events (see the capacity matrix in the reference document). The site says so wherever capacities appear.

**Edge, more than 16 cameras.** It uses as many Edge L units as needed, then the smallest tier that fits the remainder. Example: 17 cameras → Edge L + Edge S = $4,610. The page shows a "multi-edge" note saying that the split across units is confirmed in the technical assessment.

**Advanced events.** When any "advanced" event is selected and cameras are processed at the edge, the result shows an engineering-review note. The hardware price is **not** adjusted: there is no evidence for any factor, and hidden adjustments are not allowed.

**Core.** Project-dependent. No catalogue product is a central server, and no single unit in it can decode 48 × 1080p30 streams.
- The calculator lists "1 × Core — وابسته به پروژه؛ پس از ارزیابی فنی".
- Totals are labelled "بدون سخت‌افزار Core", and support is computed on the priced parts only.
- Below 17 cameras the page still notes that Edge is usually more economical.
- If the owner approves a standard Core price, set `referenceCost` on the Core tier and the old behaviour returns (tested).

**Hybrid.** The user sets how many cameras are processed at the edge.
- Those cameras use the Edge rule above.
- If any cameras are processed centrally, Core is added as a project-dependent line.
- If *all* cameras are at the edge, Core is optional. With a priced Core this is a without/with range; while Core is unpriced, no range is invented and a note explains it.

**Above 48 cameras.** No price is shown. The calculator asks for a custom technical assessment.

## 3. Software licence (PROPOSED)

The licence is perpetual and one-time, priced per camera channel and per selected event.

```
rate per channel = platform base + Σ event charges
event charge     = complexity rate × (1.0 for the 3 most expensive events, 0.6 for each further event)
effective chans  = graduated volume bands over the camera count
midpoint         = max(project minimum, rate × effective channels × architecture factor)
low              = midpoint × 0.9
high             = midpoint × (1.2, or 1.35 if any selected event is "project" or "feasibility")
rounded to $10; never below the $500 project minimum
```

| Parameter | Value | Reasoning |
|---|---|---|
| Platform base | $90 per channel | Covers stream ingest, the event engine, alerts, daily reports and the dashboard, in every configuration. |
| Basic event | $35 per channel | Single-class detection or zone rules: intrusion, line crossing, vehicle counting, object detection. |
| Intermediate event | $70 per channel | Tracking or recognition with moderate tuning: LPR, loitering, people counting, PPE, vehicle analytics, historical analysis. |
| Advanced event | $120 per channel | Identity, pose, segmentation or scenario models, or high site-specific tuning: face, pose/fall, segmentation, suspicious behaviour, defect, fire/smoke, abandoned object, anomaly, custom. |
| Full-price events | 3 most expensive | The cost of extra models on a shared inference pipeline falls after the first few. |
| Further events | ×0.6 | Same as above. |
| Volume bands (graduated, like tax brackets) | 1–8 ×1.0 · 9–16 ×0.9 · 17–32 ×0.8 · 33–48 ×0.7 | Larger projects get lower marginal prices. Because the bands are graduated, the price never drops when a camera is added. |
| Architecture factor | Edge 1.0 · Core 1.0 · Hybrid 1.1 | Hybrid adds coordination of several nodes. |
| Project minimum | $500 | Covers setup and configuration of very small projects. |
| Range | 0.9 / 1.2 (+0.15 if uncertain) | Site survey, camera quality and tuning effort are unknown before the assessment. |

Complexity is assigned per event in `pricing.mjs → events[].complexity`.

**Simultaneous events.** Several events on one camera are allowed and priced as above. Whether every combination can actually run on every hardware tier at the same time is an owner question (Q6).

## 4. Support

The first 6 months are included. After that, support costs **12% per year of the initial project value** (hardware + software).
- The rate is configurable: `support.annualRate`.
- It is not compounded.
- It is shown as a range derived from the initial range.
- While Core is project-dependent, support is computed on the priced parts only; the calculator says the Core share is added once Core is priced.

## 5. Worked examples (computed by the engine with the current config)

| Scenario | Hardware | HW cost | Rate per channel | Effective channels | Software | Initial value | Support per year (after month 6) |
|---|---|---|---|---|---|---|---|
| 1 camera, Edge, object detection | 1× Edge S | $1,680 | $125 | 1.0 | $500–$600 (minimum) | $2,180–$2,280 | $260–$270 |
| 4 cameras, Edge, intrusion + object | 1× Edge S | $1,680 | $160 | 4.0 | $580–$770 | $2,260–$2,450 | $270–$290 |
| 8 cameras, Edge, face + LPR + intrusion | 1× Edge M | $2,180 | $315 | 8.0 | $2,270–$3,020 | $4,450–$5,200 | $530–$620 |
| 17 cameras, Edge, intrusion + LPR | 1× Edge L + 1× Edge S | $4,610 | $195 | 16.0 | $2,810–$3,740 | $7,420–$8,350 | $890–$1,000 |
| 20 cameras, Hybrid (12 edge / 8 core), intrusion + face | 1× Edge L + 1× Core | $2,930 + Core (project) | $245 | 18.4 | $4,460–$5,950 | $7,390–$8,880 excl. Core | $890–$1,070 excl. Core |
| 30 cameras, Core, intrusion + PPE + pose + historical | 1× Core | Core (project) | $371 | 26.4 | $8,810–$13,220 | $8,810–$13,220 excl. Core | $1,060–$1,590 excl. Core |
| 48 cameras, Edge, intrusion | 3× Edge L | $8,790 | $125 | 39.2 | $4,410–$5,880 | $13,200–$14,670 | $1,580–$1,760 |
| 48 cameras, Core, all 19 events | 1× Core | Core (project) | $1,218 | 39.2 | $42,970–$64,460 | $42,970–$64,460 excl. Core | $5,160–$7,740 excl. Core |

Software licences are identical to the previous model; only hardware and totals changed.

Derivation for the 8-camera row:

| Step | Calculation | Result |
|---|---|---|
| Rate per channel | $90 base + $120 face + $70 LPR + $35 intrusion | $315 |
| Effective channels | 8 cameras, all in the ×1.0 band | 8.0 |
| Midpoint | $315 × 8 | $2,520 |
| Software range | ×0.9 and ×1.2 | $2,268–$3,024, rounded to $2,270–$3,020 |
| Initial value | Software + Edge M $2,180 | $4,450–$5,200 |
| Support | 12% of the initial value | $530–$620 per year |

The last row (all 19 events) shows the model's upper extreme. Selecting every event on every camera is unrealistic. Owner question Q7 proposes a per-channel event cap.

## 6. Market research (Dec 2026, public sources)

The research covered public list prices and third-party price reports. Vendor prices change often and are hard to compare directly: some are VMS licences without analytics, and some are SaaS prices charged monthly. They are used only to place the proposed rates in a realistic band. **None is quoted on the public site.**

| Product / source | Model | Public figure |
|---|---|---|
| Avigilon (Motorola) ACC Enterprise (spot.ai summary of MSRP) | Perpetual, per channel | ≈ $335 per channel |
| Milestone XProtect (milestonesys.com pricing pages) | Base + device licence | ≈ $524 base, ≈ $177 per device |
| Felenasoft Xeoma (felenasoft.com/xeoma) | Perpetual, per camera, by edition | $9–$99 per camera |
| CVEDIA (cvedia.com/pricing) | Per-channel analytics licence | Published tiers (used as reference) |
| IPVM forum discussions (ipvm.com) | Integrator-reported analytics prices | ≈ $100–$1,000 per channel, depending on analytics |
| Genie9 Sentinel (genie9.com/products/sentinel/pricing) | SaaS | $10–$24.17 per camera per month |
| Fortix AI (g2.com/products/fortix-ai/pricing) | SaaS | $99 per month for 4 cameras |
| Spot AI (getsafeandsound.com/blog/spot-ai-pricing; third-party estimate) | SaaS + hardware | ≈ $99 per camera per month |
| Eagle Eye Networks (spot.ai blog summary) | Cloud VMS | ≈ $5–$50 per camera per month |
| Genetec, Solink, BriefCam (spot.ai blog, Milestone BriefCam page) | Quote-based | No public list price |

**Positioning.** The proposed perpetual analytics prices are $125–$1,218 per channel before volume discounts; a typical 1–3 event project is $125–$400 per channel.
- This sits inside the integrator-reported $100–$1,000 per-channel band for analytics.
- It is close to the perpetual per-channel licences of established VMS vendors.
- Over 3 years it costs less than the SaaS alternatives: at $10–$99 per camera per month, those total $360–$3,560 per camera.

**Not researched.** Local Iranian market prices (a USD-equivalent comparison was not available from public sources). The owner should sanity-check against the local competitors they know.

## 7. Changing the model

1. Edit `_src/content/pricing.mjs`. If a change affects the worked examples, update the expected values in `_src/test-estimate.mjs`.
2. Run `npm run build && npm test && npm run check`.
3. Hardware: change the rates in `hardwarePolicy.landedCost` (or set an extra `markup`); prices are recomputed everywhere. Update `referenceCost` / `internal.verifiedOn` after re-checking the reference pages; update the test constants `S/M/L` in `_src/test-estimate.mjs`.
4. When software and support rates are approved, change `approval.software` and `approval.support` to `'owner-approved'`. Then review the "proposed" disclaimer wording in `pricing-pages.mjs`.
