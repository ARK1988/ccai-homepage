# Pricing: items that need owner approval

Until these items are confirmed, the public pricing page and the calculator show every software and support figure as an **estimate**, with the mandated disclaimer. The hardware prices were originally provided by you; the branch `feature/industrial-hardware-pricing` proposes replacing them with an industrial reference model (see [INDUSTRIAL-HARDWARE-REFERENCE.md](INDUSTRIAL-HARDWARE-REFERENCE.md) and VERIFICATION-NEEDED §G). Q4 and Q6 below are partly answered by the capacity matrix there.

Every item below lives in `_src/content/pricing.mjs`, unless another file is named. To apply a decision: edit the file, then run `npm run build && npm test && npm run check`.

## A. Software licence (all proposed — see PRICING-MODEL.md §3 and §6)

| # | Item | Proposed value | Decision |
|---|---|---|---|
| P1 | Platform base rate per channel | $90 | ☐ approve ☐ change to ___ |
| P2 | Event complexity rates per channel: basic / intermediate / advanced | $35 / $70 / $120 | ☐ ☐ |
| P3 | Complexity class of each of the 19 events (table in `pricing.mjs → events`) | see file | ☐ ☐ |
| P4 | Multi-event discount: 3 most expensive events at full price, the rest at 60% | 3 / 0.6 | ☐ ☐ |
| P5 | Volume bands (graduated): ≤8 ×1.0 · ≤16 ×0.9 · ≤32 ×0.8 · ≤48 ×0.7 | as listed | ☐ ☐ |
| P6 | Hybrid software factor | ×1.1 | ☐ ☐ |
| P7 | Minimum software licence per project | $500 | ☐ ☐ |
| P8 | Range margins: low ×0.9, high ×1.2, plus 0.15 when a project or feasibility event is selected | as listed | ☐ ☐ |
| P9 | Licence model: perpetual, one-time (the original site said «لایسنس دائمی») | perpetual | ☐ ☐ |

## B. Support

| # | Item | Proposed | Decision |
|---|---|---|---|
| S1 | First 6 months included (as on the original site) | 6 months | ☐ |
| S2 | After that, 12% per year of the initial value (hardware + software), not compounded | 12% | ☐ approve ☐ change |
| S3 | What support covers: remote support, updates, on-site visits? The site currently says only "support and updates". | not detailed | ☐ define |

## C. Hardware rules

**Q4 — Edge above 16 cameras.** Currently: as many Edge L units as needed, plus one smaller unit for the remainder. Example: 17 cameras → Edge L + Edge S. Is that how you would quote it, or do you prefer Core above 16?

Related point: several small units are sometimes cheaper than one bigger unit.

| Cameras | Single unit | Several small units |
|---|---|---|
| 8 | Edge M $1,800 | 2× Edge S $1,300 |
| 12 | Edge L $3,500 | 3× Edge S $1,950 |

The calculator always picks the single matching tier, as specified in the brief. Do you want the cheaper multi-unit option, or is one unit preferred for installation and maintenance?

**Q5 — Hybrid.**
- Is one Core always included when any camera is processed centrally?
- When all cameras are at the edge, Core is shown as optional: the low end excludes it, the high end includes it.
- Are the hybrid assumptions correct?

**Q6 — Real capacity under event load.**
- Can an Edge S really run 4 cameras with *several advanced events at once* (for example face + pose + segmentation)?
- Can Core run 48 cameras with many events?
- If not, give the derating rule. The site currently states the channel ranges you provided and says simultaneous events are "confirmed in the technical assessment".

**Q7 — Event limit.** Should there be a maximum number of events per camera? Selecting all 19 events on 48 cameras gives about $43k–$64k of software, which is unrealistic.

## D. Features and events

**F1 — Real-time alerts in every configuration.**
- The site now lists the same service lines for every configuration: installation, setup and training; daily reports; real-time alerts; customisation; 6 months of support; perpetual licence.
- In the **old Basic package, real-time alerts were *not* included** (daily reports only).
- Confirm that real-time alerts are now standard. If not, they can be priced as an option.

**F2 — Three new event options**, not on the original site and marked "feasibility": line crossing, loitering, abandoned/removed object. Keep, rename or remove?

**F3 — Capability statuses** (core / project / feasibility) for all 19 events, especially:
- the four "feasibility" capabilities that now have their own pages: fire & smoke, people counting, vehicle counting, anomaly detection;
- the "project" ones: PPE, defect, suspicious behaviour, vehicle analytics.

See also VERIFICATION-NEEDED B1–B8.

**F4 — Installation "included".** The old table included installation, setup and training. Is that still true at USD prices, including outside Tehran? (Travel is currently listed as excluded.)

**F5 — Excluded items.**
- Current list: cameras/NVR/cabling/network, taxes, travel outside Tehran, third-party integration, data collection and model training for project events.
- Anything to add (site survey fee, licence transfer)?
- Anything to remove?

## E. Currency and commercial terms

**C1 — USD only.** All rial and toman prices were removed from the site.

Old prices, recorded here for reference only:

| Package | Price | Support |
|---|---|---|
| Basic | 73–118 million toman | 1–4 million toman |
| Professional | 158–218 million toman | 10–16 million toman |
| Enterprise | from 345 million toman | from 27 million toman |

How will customers in Iran pay — USD-equivalent at the invoice date? Should the site say so?

**C2 — Taxes.** Prices are shown excluding tax. What is the correct VAT wording?

**C3 — Validity.** How long is an estimate or quote valid?

## F. Lead form

**L1 — Current approach.** "Request a quote" opens the existing Google Form, **pre-filled** with:
- name, company and phone;
- camera count and events;
- a full estimate summary in the notes field.

The visitor submits it on Google. Nothing is sent from the site itself, and there are no secrets in client code. All five pre-fill values were verified.

**L2 — The Google Form has no email field.**
- The calculator puts the email into the notes text.
- Recommendation: add an "Email" question to the form, then add its `entry.` id to `site.mjs → orderFormFields`.

**L3 — Phone is required in the Google Form.** The calculator follows the brief and keeps phone optional ("تلفن (اختیاری در این مرحله)"). Visitors who leave it empty must type it on the Google Form, and the status message tells them so. Make phone optional in the Google Form so both places match.

**L4 — Dedicated backend (optional, needs approval).** A Cloudflare Worker or a form service could submit directly and send an email notification. Not built: it would change infrastructure.

## G. Copy

**G1 — Disclaimer text.** The pricing page and the calculator show this text:

> «این یک برآورد تقریبی پروژه است، نه پیش‌فاکتور نهایی. قیمت نهایی به ارزیابی فنی، منابع تصویر، رخدادهای موردنیاز، زیرساخت و شرایط خاص هر پروژه بستگی دارد.»

It is the mandated disclaimer from the brief. Confirm the wording. The exact text lives in `pricing-pages.mjs → DISCLAIMER`.

**G2 — Worked-example scenarios on /pricing/.** Are the three examples representative?
- 4 cameras Edge
- 8 cameras Edge with face + LPR + intrusion
- 30 cameras Core with four events
