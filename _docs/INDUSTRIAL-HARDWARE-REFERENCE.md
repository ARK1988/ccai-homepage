# Industrial hardware reference for CCAI hardware pricing (INTERNAL)

Status: **research basis for a PROPOSED hardware price model.** Nothing in this file is an approved price.
Private document: `_docs/` is not published. Product and manufacturer names below are for traceability only and must never appear on the public site (`npm run check` enforces this).

- Research date: **2026-12-15** (prices and pages read that day with a rendering browser).
- Reference catalogue: https://www.seeedstudio.com/Edge-AI-Computer-c-2468.html (56 listings, 3 pages), plus site searches for the industrial product families that the brief named but that are not in that category (industrial RK3576 and industrial Raspberry Pi based units).
- CCAI is **not** a partner, distributor or reseller of this manufacturer, and nothing on the site may suggest it.
- The config refers to products only by the ids below (`HW-REF-xx`, in `_src/content/pricing.mjs → internal.sourceRef`).

## 1. Price basis and caveats

| Topic | Finding |
|---|---|
| Currency | USD. |
| Tax | Not included. China-warehouse product pages say "Shipping and duties calculated at checkout"; US-warehouse pages say "Duty-free. Sales tax and shipping applied at checkout." No page states a VAT-inclusive price. |
| Which price is used | The **catalogue list price** (category or search listing, China warehouse). Some product pages opened from our location showed the **US-warehouse** price instead, which is higher (see the last column of §2). |
| Price changes | Two notices on the product pages: 28 Feb 2026, Jetson-based reComputer/reServer prices "will increase by approximately $50 to $400"; 2 Mar 2026, reComputer R-series "expected to rise by approximately $20–$80". The 2026-12-15 prices may already include these increases. **Re-check prices before every quotation.** |
| Contents | Industrial units ship with a 128 GB NVMe SSD and a 19 V adapter **without** an AC cord (bought separately for the local socket type). |
| Availability | The catalogue marks most reference units "Warehouse Available". The product pages show "In Stock / Back Order" warehouse options; actual lead time for delivery to Iran was not checked and is not known. Export-control and shipping restrictions for Iran were **not** assessed and are an owner/legal question (see §8). |

## 2. Eligible industrial computers (complete units, industrial design, suitable for continuous vision inference)

AI performance is as listed on the product page (INT8 "TOPS"); it is a marketing peak figure, not a CCTV channel count.

| Id | Product (internal only) | Category | List price | AI processing | Memory / storage | Ethernet / PoE | Cooling / enclosure | Power | Operating temp. | Warranty | Notes | Price seen on product page |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| HW-REF-01 | reComputer Industrial RK3576-0432 (-0864) | Industrial edge AI box | $299 ($339) | Rockchip RK3576, 6 TOPS NPU | 4 GB / 32 GB eMMC (8 GB / 64 GB) | 2× GbE, one PoE **PD** (powered, not supplying) | Fanless, aluminium, DIN-rail / wall | 9–36 V DC | 0–60 °C with 0.7 m/s airflow | 2 years | Production lifetime "until January 2036". Single-model benchmark only: YOLO11 77.9 FPS at 640×640. | $299 / $339 |
| HW-REF-02 | reComputer Industrial J3010 | Industrial edge AI computer | $899 | Jetson Orin Nano 4 GB, 20 TOPS | 4 GB / 128 GB SSD | 2× GbE, one PoE PSE 802.3af 15 W | Fanless, passive heatsink; desk, DIN rail, wall, VESA | 12–24 V DC terminal block | −20…60 °C with 0.7 m/s airflow | 2 years | IP40. Vibration 3 Grms, shock 50 G. Decode 11× 1080p30 H.265. | $899 |
| **HW-REF-03** | reComputer Industrial J3011 | Industrial edge AI computer | **$999** | Jetson Orin Nano 8 GB, 40 TOPS | 8 GB / 128 GB SSD | 2× GbE, one PoE PSE 15 W | Fanless; DIN rail, wall, VESA | 12–24 V DC | −20…60 °C with airflow | 2 years | IP40. Decode 1× 4K60, 2× 4K30, 5× 1080p60, 11× 1080p30 (H.265). | $1,036.99 (US warehouse) |
| **HW-REF-04** | reComputer Industrial J4011 | Industrial edge AI computer | **$1,299** | Jetson Orin NX 8 GB, 70 TOPS | 8 GB / 128 GB SSD | 2× GbE, one PoE PSE 15 W | Fanless; DIN rail, wall, VESA | 12–24 V DC | −20…60 °C with airflow | 2 years | IP40. Decode 1× 8K30, 2× 4K60, 4× 4K30, 9× 1080p60, 18× 1080p30. | $1,347.99 (US warehouse) |
| **HW-REF-05** | reComputer Industrial J4012 | Industrial edge AI computer | **$1,749** | Jetson Orin NX 16 GB, 100 TOPS | 16 GB / 128 GB SSD | 2× GbE, one PoE PSE 15 W | Fanless; DIN rail, wall, VESA | 12–24 V DC | −20…60 °C with airflow | 2 years | Same decode as J4011. Page lists "AI Video Analytics" as an application. | $1,814.99 (US warehouse) |
| HW-REF-06 | reServer Industrial J3010 | Industrial AI NVR server | $1,099 | Orin Nano 4 GB, 20 TOPS | 4 GB / 128 GB SSD + 2× 2.5" SATA bays | 1× GbE + 4× GbE PoE PSE 15 W | Fanless, passive; desk, DIN rail, VESA; 2.8 kg | 12–36 V DC | −20…60 °C with airflow | 2 years | The page's spec line says "Orin NX 4GB" (inconsistent; other lines say Orin Nano). | $1,099 |
| HW-REF-07 | reServer Industrial J3011 | Industrial AI NVR server | $1,199 | Orin Nano 8 GB, 40 TOPS | 8 GB / 128 GB SSD + 2 SATA bays | 1× + 4× PoE PSE | As above | 12–36 V DC | As above | 2 years | Good fit when the unit must power cameras or keep local storage. | $1,199 |
| HW-REF-08 | reServer Industrial J4011 | Industrial AI NVR server | $1,499 | Orin NX 8 GB, 70 TOPS | 8 GB / 128 GB SSD + 2 SATA bays | 1× + 4× PoE PSE | As above | 12–36 V DC | As above | 2 years | | $1,499 |
| HW-REF-09 | reServer Industrial J4012 | Industrial AI NVR server | $1,899 | Orin NX 16 GB, 100 TOPS | 16 GB / 128 GB SSD + 2 SATA bays | 1× + 4× PoE PSE | As above | 12–36 V DC | As above | 2 years | | $1,899 |
| HW-REF-10 | reComputer Industrial R2046-10 | Industrial AI controller (Raspberry Pi CM5) | $805.86 | Hailo-8 M.2, 26 TOPS | per bundle | 1× GbE PoE **PD** + 1× 100 M | Fanless | PoE 802.3at 25.5 W | −20…65 °C (feature text) | 2 years | Controller form factor with many DI/DO; only one camera-side GbE port. | $805.86 |
| HW-REF-11 | reComputer Industrial R2235-12 (R22 family) | Industrial AI NVR (Raspberry Pi CM5) | from $636.90 (bundle listing) | Hailo-8 M.2, 26 TOPS | 8 GB / 32 GB eMMC (R2245-12: 16 GB) | 4× GbE PoE PSE (12 W/port) + 1× GbE | Fanless, IP40, DIN rail / wall | 9–36 V DC | −20…50 °C (spec table; feature text says −20…65 °C) | 2 years | **Only product with a documented stream figure:** "up to 4× 1080p video streams at 30 FPS" for its analytics. Page also has an inconsistent CPU description (CM5 / A76 vs BCM2711 / A72). | $660.99 (R2235-12), $1,019.99 (R2245-12) |
| HW-REF-12 | reComputer Rugged J4012 | Rugged IP66 edge AI computer | $2,299 | Orin NX 16 GB, 100 TOPS | 16 GB / 128 GB SSD | 5× GbE, 4× PSE, all M12 | IP66, sealed M12 connectors; desk / wall; 3.5 kg | 19–48 V DC (M12) | −20…60 °C (25 W mode) | 2 years | Certification listed as "(Pending) RoHS, CE, FCC". Page names outdoor video analytics as an application. | $2,299 |
| HW-REF-13 | reComputer Rugged J3011 | Rugged IP66 edge AI computer | $1,299 | Orin Nano 8 GB, 40 TOPS | 8 GB / 128 GB SSD | 5× GbE, 4× PSE, M12 | IP66 | 19–48 V DC | −20…60 °C (15 W mode) | 2 years | Certification pending (same family as HW-REF-12). | $1,299 |

Datasheets (official):
- reComputer Industrial (HW-REF-02…05): https://files.seeedstudio.com/products/NVIDIA/reComputer-Industrial-Reference-Guide.pdf
- reServer Industrial (HW-REF-06…09): https://files.seeedstudio.com/wiki/reServer-Industrial/reServer-Industrial-Datasheet.pdf
- reComputer Rugged (HW-REF-12, 13): https://files.seeedstudio.com/products/NVIDIA-Jetson/reComputer_rugged_J401_datasheet.pdf
- Industrial RK3576 (HW-REF-01): product page only ("Rockchip RK3576 Datasheet" link is the chip datasheet).
- R22 / R2046 (HW-REF-10, 11): product pages; datasheet links not captured.

Product pages:
- HW-REF-01 https://www.seeedstudio.com/reComputer-Industrial-RK3576-0432-p-7014.html · https://www.seeedstudio.com/reComputer-Industrial-RK3576-0864-p-7015.html
- HW-REF-02 https://www.seeedstudio.com/reComputer-Industrial-J3010-p-5686.html
- HW-REF-03 https://www.seeedstudio.com/reComputer-Industrial-J3011-p-5682.html
- HW-REF-04 https://www.seeedstudio.com/reComputer-Industrial-J4011-p-5681.html
- HW-REF-05 https://www.seeedstudio.com/reComputer-Industrial-J4012-p-5684.html
- HW-REF-06…09 https://www.seeedstudio.com/reServer-industrial-J3010-p-5749.html · …J3011-p-5750.html · …J4011-p-5748.html · …J4012-p-5747.html
- HW-REF-10 https://www.seeedstudio.com/reComputer-Industrial-R2046-10-p-6971.html
- HW-REF-11 https://www.seeedstudio.com/reComputer-Industrial-R22-Optional-Accessories-The-Most-Reliable-and-Powerful-Raspberry-Pi-Edge-AI-IOT-NVR-with-26-Tops.html
- HW-REF-12 https://www.seeedstudio.com/reComputer-Rugged-J4012-p-6920.html · HW-REF-13 https://www.seeedstudio.com/reComputer-Rugged-J3011-p-6921.html

## 3. Excluded products (and why)

| Products | Price(s) | Reason |
|---|---|---|
| reComputer Classic J5011 / J5012 | $2,699 / $3,999 | Listed as "Ultimate AI **Developer Kit**". |
| reComputer Jetson AGX Orin Developer Kit bundles (incl. GMSL) | $2,506–$3,985 | Developer kits. |
| reComputer Mini J5011 / J5012 (± GMSL) | $2,859–$4,579 | Described for "robot prototyping and development", desk mount only, fan-cooled, −10…60 °C. Development / robotics product. |
| reComputer Robotics J3011 / J4011 / J4012 / J5011 / J5012 (± GMSL) | $789–$4,699 | Robotics platforms (GMSL camera links, robot use cases), not CCTV deployment units. |
| reComputer J3010 / J3011 / J4011 / J4012 / J4012B (and "w/o power adapter" variants) | $644–$1,425 | Commercial aluminium boxes with fan, desk/wall only; J4012: one Ethernet port, −10…60 °C, 1-year warranty. Not industrial-designated. |
| reComputer Super J3010 / J3011 / J4011 / J4012 and J401 bundles | $669–$1,449 | Fan-cooled desk/wall boxes, not industrial-designated (Super J4012: −20…65 °C at 25 W, 2-year warranty — closest to industrial; could be reconsidered by engineering). |
| All "& optional accessories" configurator listings (Classic, Mini, Super J401, Robotics, reServer Industrial, J401B, reComputer Industrial) | ranges such as $1.30–$8,806.45 | Bundle configurators mixing the base unit with accessories; the base units are evaluated individually above. |
| Lumeo AI Gateway / Lumeo Super AI Gateway | $0–$1,449 | Bundled with third-party software; not a neutral hardware reference. |
| reComputer Industrial J2012, reComputer J2012, reServer J2032, Jetson SUB Mini PC (V2), J1020 v2 | $279–$1,199 | Previous-generation modules (Xavier NX / Nano 4 GB) or consumer mini PCs. Lifecycle not verified; excluded to avoid pricing on older platforms. |
| reComputer J202 carrier board; RK3576 modules, module IO board, dev kits (incl. RK1820 accelerator kit) | $18–$379 | Carrier boards, compute modules / SoMs and dev kits. |
| reComputer RK3576-20 / -30 / -40, RK3588-40 | $159–$349 | "Open Rockchip AI Box **tailored for AI Application Development**". |
| reComputer Industrial R20 / R21 bundles | from $504.90 / $510.40 | Listed as "Edge AI/IOT **Controller**"; the AI-accelerator configuration of the low-priced options was not verified, so deployment suitability for video analytics is not established. |
| reComputer R1225 LoRaWAN gateway, reCamera | $299.90–$400 | Gateway / AI camera, not an edge computer for existing CCTV streams. |
| SSDs, power cords, LoRa / 4G modules, antennas, TPM, UPS modules | — | Accessories. |

## 4. Reference prices named in the brief

| Brief | Found on 2026-12-15 |
|---|---|
| $299 | HW-REF-01 (Industrial RK3576, 4 GB / 32 GB). ✓ |
| $504.90 | Lowest option of the R20 controller bundle (SKU 100045506). Excluded (controller, see §3). |
| $636.90 | Starting price of the R22 NVR bundle listing (HW-REF-11). The configurable option prices seen on the product page were $660.99 / $1,019.99. |
| $899 | HW-REF-02 (Industrial J3010) and the start of the "reComputer Industrial & optional accessories" range. ✓ |
| $949.05, $982.29, $1,696.53 | **Not found** on any page read. Arithmetic only, not evidence: $949.05 = 95% of $999 and $1,696.53 = 97% of $1,749, so these may have been temporary discount prices. Not used. |
| $1,299 | HW-REF-04 (Industrial J4011) and HW-REF-13 (Rugged J3011). ✓ |

## 5. Channel-capacity evidence

What the evidence supports:
- **Decode ceilings** (manufacturer specs, H.265). These are hard upper limits on how many camera streams a unit can even decode, before any AI runs. A unit cannot analyse more streams than it can decode.
- **One documented analytics figure:** "up to 4× 1080p at 30 FPS" (HW-REF-11).
- **One single-model benchmark:** YOLO11 at 77.9 FPS, 640×640 (HW-REF-01).

What the evidence does **not** give: the number of CCAI channels per unit for any event mix. No CCAI benchmark exists in the repository.

| Tier | Channels (config) | Reference | Decode ceiling 1080p30 | Decode ceiling 4K30 | Inference evidence | Status |
|---|---|---|---|---|---|---|
| Edge S | 1–4 | HW-REF-03 | 11 | 2 | 40 TOPS (peak); no stream figure | **Engineering estimate**. 4 × 1080p is within the decode limit; 4 × 4K is **not** (limit 2). |
| Edge M | 5–8 | HW-REF-04 | 18 | 4 | 70 TOPS; no stream figure | **Engineering estimate**. 8 × 1080p within decode limit; 8 × 4K exceeds it. |
| Edge L | 9–16 | HW-REF-05 | 18 | 4 | 100 TOPS; no stream figure | **Engineering estimate**. 16 × 1080p30 uses ~89% of the decode limit, so there is little headroom; 4K is impossible above 4 streams. |
| Multi-Edge | 17–48 | n × HW-REF-05 (+ remainder tier) | n × 18 | n × 4 | — | Estimate; camera distribution across units to be designed per site. |
| Core | 1–48 | none | — | — | — | **Project-dependent** (see §6). |

Consequences built into the model:
- The public site states that capacities are engineering estimates, assume **analysis streams of at most 1080p**, and are validated on the selected events before a contract (`pricing.hardwareFa.capacityNote`).
- Selecting any "advanced" event shows an engineering-review note. The hardware price is **not** raised automatically, because no evidence supports any particular factor.
- The 4 / 8 / 16 / 48 boundaries are unchanged and stay configurable (`minChannels` / `maxChannels`). There is no evidence to move them, and they need engineering approval.
- More than 48 channels still gets no automatic price.

Proposed benchmark to replace the estimates (engineering):
1. Hardware: one HW-REF-03, -04 and -05 unit.
2. Streams: 1080p H.265 RTSP at the frame rates customers use (e.g. 15 and 25 fps), analysis on the main stream and on a sub-stream.
3. Event sets: basic (intrusion), intermediate (LPR), advanced (face + pose), and mixed.
4. Record the maximum channels per unit at which every stream is analysed at the target rate with no dropped frames, plus CPU/GPU/memory load and temperature in a closed cabinet.
5. Put the results in the matrix above and set `capacity: 'validated'` for each tier that is covered.

## 6. Core

- The catalogue contains **no central / rack server**.
- The strongest units in it (AGX Orin class, Mini / Robotics series) are development or robotics products. Their decode limits (18× / 22× 1080p30 for the 32 GB / 64 GB modules, per the Mini J501 page) are below 48 streams. So **one** such unit cannot be the standard 48-channel Core.
- Core therefore has no standard price: `referenceCost: null`, `price: null`.
- The calculator lists Core as "وابسته به پروژه؛ پس از ارزیابی فنی". Totals say they exclude Core hardware, and support is computed on the priced parts only.
- The previous owner-provided Core price ($7,500, rack server, 64 GB RAM, 2 TB SSD) is recorded in `internal.previousPrice`. If the owner approves a standard Core configuration and price, set `referenceCost` and the estimator prices Core again; this is covered by a test.

## 7. Proposed tiers

| Tier | Generic public name | Reference (list price) | Proposed price incl. shipping, duty, VAT, importer margin | Previous price | Alternatives (internal) |
|---|---|---|---|---|---|
| Edge S | Compact Industrial Edge Unit | HW-REF-03 ($999) | **$1,680** | $650 | HW-REF-02 ($899, 4 GB — only for single-event / very small sites, after benchmark); HW-REF-07 ($1,199, when the unit must power the cameras or store locally); HW-REF-13 ($1,299, outdoor IP66); HW-REF-11 (from $636.90, different software platform, see below) |
| Edge M | Industrial Edge AI Computer | HW-REF-04 ($1,299) | **$2,180** | $1,800 | HW-REF-08 ($1,499, PoE / storage) |
| Edge L | High-Performance Industrial Edge Unit | HW-REF-05 ($1,749) | **$2,930** | $3,500 | HW-REF-09 ($1,899, PoE / storage); HW-REF-12 ($2,299, outdoor IP66) |
| Core | Central AI Processing Unit | — | **project-dependent** | $7,500 | — |

Why these references:
- One processing family for all three Edge tiers. The same software stack, images and support process then apply to every tier.
- The lowest-cost **complete, fanless, industrial-designated** unit was chosen in each processing class, because the brief asks for commercially deployable hardware, not the cheapest box.
- 8 GB memory was chosen for Edge S rather than 4 GB, to leave room for several concurrent models.
- The RK3576 (HW-REF-01) and Raspberry-Pi/Hailo units (HW-REF-10, 11) run a **different AI software stack**. Using them requires porting and validating the CCAI pipeline, so they are documented as candidates, not as standard tiers. HW-REF-11 is notable because its 4 × 1080p30 figure matches the Edge S range; engineering should decide whether a lower-cost Edge S on that platform is worth the porting effort.
- Assumption to confirm: that CCAI's current software targets the same processing family as HW-REF-02…05. This is inferred from the hardware names the site was required to remove. It is not documented in the repository.

## 8. Landed cost and margin

Applied since the owner's decision of 2026-12-15 (see `PRICING-MODEL.md` §2 for the step table): shipping and insurance 15%, customs duty 15% (incl. Red Crescent levy), VAT 10%, importer margin 15%; total factor 1.6729625. Alternatives priced the same way: e.g. HW-REF-02 $899 → $1,510; HW-REF-07 $1,199 → $2,010; HW-REF-08 $1,499 → $2,510; HW-REF-09 $1,899 → $3,180; HW-REF-12 $2,299 → $3,850; HW-REF-13 $1,299 → $2,180.

Earlier wording of this section, kept for the remaining items:

`hardwarePolicy.markup` is `null` (`markupStatus: 'awaiting-owner-approval'`). Formula when it is set:

```
CCAI indicative hardware price = ceil(referenceCost × (1 + markup) / 10) × 10
```

While the markup is null, the public price equals the reference price, and the site labels it «قیمت مرجع سخت‌افزار». The site also states that shipping, customs, tax and supply costs are not included (`pricing.hardwareFa.basisNote`). `publicPricing()` strips the reference costs and the markup from what the browser receives.

Cost items the owner must quantify (not estimated here):
- supply margin;
- international shipping and insurance;
- import duty and customs clearance;
- payment and currency-transfer costs;
- local warranty / RMA handling (the manufacturer warranty is 2 years; servicing it from Iran is not established);
- larger SSDs if customers need them (accessory prices shown on the same site, US warehouse: 256 GB $111.99, 512 GB $183.99, 1 TB $239.99, 2 TB $412.99 — not verified as list prices);
- AC cord, mounting and cabinet;
- image preparation, burn-in and on-site installation labour.

Whether these become part of the markup, separate quotation lines or installation services is an owner decision.
Export-control and sanctions compliance for delivering this hardware to Iran is a **legal** question and was not assessed.

## 9. Re-verification checklist (before each quotation or price update)

1. Open each reference product page and note the list price, warehouse and any price notice.
2. Update `referenceCost` and `internal.verifiedOn` in `_src/content/pricing.mjs`.
3. Run `npm run build && npm test && npm run check`, then update the tables here and in `PRICING-MODEL.md`.
