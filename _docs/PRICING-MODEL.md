# CCAI pricing model (USD)

Status: **hardware prices are owner-provided. Software rates, weights, margins and the support rate are PROPOSED** and need owner approval (see [PRICING-VERIFICATION.md](PRICING-VERIFICATION.md)).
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
Initial project value = Hardware + Software licence (one-time)
Support               = first 6 months included; afterwards 12% per year of the initial value
```

The estimate is always shown as a **range (low–high)**, never as a single price. It excludes the following:
- cameras, recorders (NVR/DVR), cabling and network equipment;
- taxes;
- travel outside Tehran;
- third-party integrations;
- data collection and model training for project-based events.

## 2. Hardware (owner-provided, fixed prices)

| Unit | Channels | Price | Public spec |
|---|---|---|---|
| Edge S | 1–4 | $650 | Industrial enclosure, 256 GB SSD |
| Edge M | 5–8 | $1,800 | Industrial enclosure, 512 GB SSD |
| Edge L | 9–16 | $3,500 | Industrial enclosure, 1 TB SSD |
| Core | up to 48 | $7,500 | Rack/server, 64 GB RAM, 2 TB SSD |

No manufacturer, chip, GPU or model names appear anywhere public. `npm run check` fails the build if any banned name appears in a published file.

### Hardware selection rules

**Edge, 1–16 cameras.** The calculator picks the single tier whose range contains the camera count.

**Edge, more than 16 cameras.** It uses as many Edge L units as needed, then the smallest tier that fits the remainder. Example: 17 cameras → Edge L + Edge S = $4,150. The page shows a "multi-edge" note. *(Owner rule to confirm: Q4.)*

**Core.** One Core server for 1–48 cameras.
- Below 17 cameras the page notes that Edge is usually more economical.
- Event load can also limit how many channels a Core handles. This needs confirmation (Q6).

**Hybrid.** The user sets how many cameras are processed at the edge.
- Those cameras use the Edge rule above.
- If any cameras are processed centrally, one Core is added.
- If *all* cameras are at the edge, central monitoring may run on an existing server, so Core is **optional**: the low end excludes it and the high end includes it.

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

## 5. Worked examples (computed by the engine with the current config)

| Scenario | Hardware | HW cost | Rate per channel | Effective channels | Software | Initial value | Support per year (after month 6) |
|---|---|---|---|---|---|---|---|
| 1 camera, Edge, object detection | 1× Edge S | $650 | $125 | 1.0 | $500–$600 (minimum) | $1,150–$1,250 | $140–$150 |
| 4 cameras, Edge, intrusion + object | 1× Edge S | $650 | $160 | 4.0 | $580–$770 | $1,230–$1,420 | $150–$170 |
| 8 cameras, Edge, face + LPR + intrusion | 1× Edge M | $1,800 | $315 | 8.0 | $2,270–$3,020 | $4,070–$4,820 | $490–$580 |
| 17 cameras, Edge, intrusion + LPR | 1× Edge L + 1× Edge S | $4,150 | $195 | 16.0 | $2,810–$3,740 | $6,960–$7,890 | $840–$950 |
| 20 cameras, Hybrid (12 edge / 8 core), intrusion + face | 1× Edge L + 1× Core | $11,000 | $245 | 18.4 | $4,460–$5,950 | $15,460–$16,950 | $1,860–$2,030 |
| 30 cameras, Core, intrusion + PPE + pose + historical | 1× Core | $7,500 | $371 | 26.4 | $8,810–$13,220 | $16,310–$20,720 | $1,960–$2,490 |
| 48 cameras, Core, all 19 events | 1× Core | $7,500 | $1,218 | 39.2 | $42,970–$64,460 | $50,470–$71,960 | $6,060–$8,640 |

Derivation for the 8-camera row:

| Step | Calculation | Result |
|---|---|---|
| Rate per channel | $90 base + $120 face + $70 LPR + $35 intrusion | $315 |
| Effective channels | 8 cameras, all in the ×1.0 band | 8.0 |
| Midpoint | $315 × 8 | $2,520 |
| Software range | ×0.9 and ×1.2 | $2,268–$3,024, rounded to $2,270–$3,020 |
| Initial value | Software + Edge M $1,800 | $4,070–$4,820 |
| Support | 12% of the initial value | $490–$580 per year |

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
3. When software and support rates are approved, change `approval.software` and `approval.support` to `'owner-approved'`. Then review the "proposed" disclaimer wording in `pricing-pages.mjs`.
