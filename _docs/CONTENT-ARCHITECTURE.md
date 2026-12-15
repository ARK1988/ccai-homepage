# CCAI site: content architecture

Branch: `feature/content-expansion-usd-pricing` (from `redesign-seo-geo`), 2026-12-15. The site has **53 HTML pages: 52 indexable, plus the 404 page.**

## 1. Model: three layers plus support content

The site is organised in three layers:

1. **Capabilities** (`/capabilities/…`): *what* the system can detect or analyse. Each capability is one technical building block.
2. **Use cases** (`/use-cases/…`): *business problems*. Each one combines several capabilities into a workflow, with alerts, reports and an architecture.
3. **Industries** (`/industries/…`): *who* the site is for. Each page covers sector problems, recommended use cases, cameras, architecture and pilot ideas.

Support content sits around these layers:
- **Technology** (`/technology/` with an `#architectures` section) and the **knowledge base** (`/blog/`) provide the technical authority.
- **Pricing** (`/pricing/`) and the **calculator** (`/pricing-calculator/`) handle commercial intent.

Every capability carries a status, shown everywhere with the same legend:

| Status | Meaning |
|---|---|
| **core** | Stated on the original site. |
| **project** | Built per site. |
| **feasibility** | Not a current claim; offered only after review. |

## 2. Page inventory

| Layer | Pages | Source |
|---|---|---|
| Home | `/` | `home.mjs` |
| Capabilities | Hub + 15 pages. Original six: object-detection, face-recognition, license-plate-recognition, pose-estimation, image-segmentation, intrusion-detection. **New nine:** historical-analysis, ppe-detection, suspicious-behavior, vehicle-analytics, defect-detection, fire-smoke-detection, people-counting, vehicle-counting, anomaly-detection. | `capabilities.mjs` + `capability-details.mjs` |
| Use cases (new) | Hub + 8 pages: perimeter-security, access-control, workplace-safety, parking-vehicle-management, warehouse-operations, traffic-monitoring, fall-detection-care, multi-site-monitoring | `use-cases.mjs` |
| Industries | Hub + 9 pages: corporate-buildings, retail, construction, manufacturing, transportation, healthcare, **plus new** warehouses, oil-gas, critical-infrastructure | `industries.mjs` + `industry-details.mjs` |
| Pricing (new) | `/pricing/` (rebuilt in USD), `/pricing-calculator/` | `pricing-pages.mjs` + `pricing.mjs` |
| Company | technology, about, contact, demo, faq, privacy, 404 | `company.mjs` |
| Knowledge base | Hub + 7 articles. **New:** camera-requirements-for-ai-video-analytics, edge-core-hybrid-video-analytics-architecture, ai-video-analytics-cost-factors | `blog.mjs` + `blog-technical.mjs` |

### Capability page template (12 sections)

Each capability page has these 12 sections:
1. Definition / answer box
2. Problem it solves
3. How it works
4. Real scenarios
5. Alerts and reports, as a table of event, output and channel
6. Camera requirements, including DORI pixel density
7. Deployment: Edge / Core, with a calculator link
8. Limitations
9. Related use cases
10. Related industries
11. FAQ, which is visible on the page and also in the FAQPage schema
12. CTA

The nine new pages show status badges. Every "project" or "feasibility" page says plainly that the capability is not a finished product. They use a "glance" panel instead of the demo videos, because there are no demo videos for these capabilities.

### Use-case page template

Each use-case page has these sections:
- Problem
- Capabilities combined, each with its status
- Workflow
- Alerts
- Recommended architecture
- Related industries
- FAQ
- CTA

Each page carries Service and FAQPage schema.

### Industry page additions

The following sections were added to every industry page:
- Use cases
- Recommended cameras
- Architecture
- Technical notes
- **Pilot ideas.** These are explicitly framed as ideas, not completed projects; no customer references were invented.
- FAQ, with schema
- Calculator CTA

## 3. Internal linking map

| Use case | Capabilities | Industries |
|---|---|---|
| perimeter-security | intrusion, object, historical, suspicious-behaviour | warehouses, critical-infrastructure, construction, oil-gas, manufacturing |
| access-control | face, LPR, intrusion, historical | corporate-buildings, warehouses, manufacturing, healthcare |
| workplace-safety | PPE, intrusion, pose, object, fire/smoke | construction, manufacturing, oil-gas, warehouses |
| parking-vehicle-management | LPR, vehicle-analytics, historical, vehicle-counting | transportation, corporate-buildings, warehouses, retail |
| warehouse-operations | intrusion, LPR, object, historical, fire/smoke | warehouses, manufacturing, retail, transportation |
| traffic-monitoring | vehicle-analytics, object, LPR, vehicle-counting | transportation, critical-infrastructure |
| fall-detection-care | pose, object, intrusion | healthcare |
| multi-site-monitoring | intrusion, object, historical, LPR, anomaly | critical-infrastructure, oil-gas, retail, warehouses, transportation |

The links run both ways:
- capability → use cases (`capability-details.mjs → useCases`);
- use case → capabilities and industries;
- industry → use cases (derived from `useCaseIndustries`).

Every capability, use-case and industry page also links to `/pricing-calculator/`.

The header nav contains:
- قابلیت‌ها
- راهکارها
- صنایع
- فناوری
- قیمت
- برآورد هزینه
- دانشنامه
- درباره ما
- تماس

FAQ moved to the footer. The footer has capability, use-case and company/pricing columns.

`npm run check` verifies that every internal link and `#anchor` resolves.

## 4. Machine-readable and GEO layer

The table lists each machine-readable output and how it changed in this phase.

| File | Change |
|---|---|
| `sitemap.xml` | 52 URLs, generated from the page list. |
| `robots.txt` | Unchanged policy. All crawlers are allowed; no new restrictions. |
| `llms.txt` | Now includes:<br>• key facts, including a USD price line generated from `pricing.mjs`;<br>• the capability status legend;<br>• Edge/Core/Hybrid;<br>• a new "Use cases" group;<br>• pricing and calculator links. |
| `llms-full.txt` | Full text of all indexable pages. |
| `feed.xml` | RSS with 7 articles. |
| JSON-LD | The new pages carry these schema types:<br>• **Pricing page:** `SoftwareApplication`, an `ItemList` of hardware `Product`s with USD `Offer`s, and `FAQPage`.<br>• **Calculator:** `WebApplication`.<br>• **Use cases:** `Service` and `FAQPage`.<br>• **Hubs:** `CollectionPage` and `ItemList`.<br>FAQPage markup is used **only** where the same questions are visible on the page; `npm run check` enforces this. |

The requested FAQ topics are answered visibly on `/pricing/`, `/pricing-calculator/` or `/faq/`:
- what AI CCTV analytics is;
- Edge vs Core;
- licensing;
- Edge capacity;
- when Core is needed;
- cost factors;
- what support includes;
- simultaneous events;
- existing cameras.

## 5. Content policy enforced by `npm run check`

- **No hardware manufacturer or model names** in any published file. The banned list covers NVIDIA, Jetson, Orin, Xavier, RTX, GeForce, CUDA, Intel, Xeon, AMD, Hailo, Coral, Qualcomm, and camera brands such as Hikvision and Dahua.
- **No rial or toman prices** in any published file.
- FAQ schema questions must be visible on the page.
- The cache-busting placeholder must not be left unreplaced.

## 6. Adding content

| To add | Where to add it | Notes |
|---|---|---|
| A capability | `site.mjs → capabilities` (status), then `capability-details.mjs → details[id]` | Set `page:true`. |
| A use case | `site.mjs → useCases` and `use-cases.mjs` | Add the mapping in `useCaseCaps` / `useCaseIndustries`. |
| An industry | `site.mjs → industries` and `industry-details.mjs → deep[id]` | — |
| An article | `blog.mjs` or `blog-technical.mjs` | Appears automatically in the hub, sitemap, RSS and llms files. |
