# CCAI website: implementation report

## Phase 3: brand campaign "CCTV records. CCAI understands."

Branch `feature/brand-campaign-cctv-ccai` (from `feature/content-expansion-usd-pricing`, so it can be merged after phase 2 without conflicts), 2026-12-15. **Local only: not pushed, not merged, not deployed.** No pricing or calculator code changed.

| Touchpoint | Change |
|---|---|
| Home hero | Two-line tagline under the existing H1: «CCTV ضبط می‌کند؛» / «CCAI تحلیل می‌کند.» The CCTV line has a red "rec" dot; the CCAI line is cyan with a detection-frame mark. The H1, lead text, CTAs and meta tags are unchanged. |
| Home `#ccai-campaign` (new) | Placed after "CCAI چیست" and before how-it-works, capabilities and use cases. Contents:<br>• H2 «نسل جدید نظارت تصویری را بشناسید», then the tagline and the explanation;<br>• a compact CCTV vs CCAI comparison, with the note that some CCTV systems already have analytics;<br>• a link to the capabilities page;<br>• the **warning-sign visual**. |
| Warning-sign visual | **Scene:** original SVG (`assets/img/ccai-campaign-scene.svg`, 4.6 KB, 1.5 KB gzipped) showing an entrance, a wall camera, its field of view, a monitored floor zone, a person in a detection frame and a REC/ANALYZING overlay. The only text in the image is short English labels.<br>**Sign:** real HTML text in Vazirmatn, so the Persian is exactly right:<br>• header band "CCAI · AI-Powered Video Surveillance";<br>• «این مکان مجهز به CCAI می‌باشد.»;<br>• «مراقب باشید!» in a cyan label;<br>• «اینجا دوربین‌ها فقط تصویر نمی‌گیرند؛ هوشمندانه تحلیل می‌کنند.»<br>A navy/cyan striped frame echoes the familiar CCTV warning sign.<br>**Layout:** when the figure is at least 520 px wide (CSS container query), the sign hangs on the wall under the camera. Below that width (mobile) it sits under the scene at full readable size.<br>**Caption:** "conceptual campaign image; not a real place or project". |
| Existing comparison table | Added a one-line note: "traditional" means record-only, and some modern CCTV systems also have analytics. |
| Footer (all pages) | English signature "CCTV records. CCAI understands." |
| About | One paragraph explaining the slogan, plus a «شعار» row in the info table. |
| Organization JSON-LD | `slogan` (a standard schema.org property), from `site.mjs → slogan`. |
| llms.txt | One key-fact line: the tagline and what it means (records vs analyses configured events). |

Single source of the slogan: `_src/content/site.mjs → slogan.en / slogan.fa`.

**Tests run (local):**
- `npm run build`: 53 pages. `npm test`: 45 passed (the pricing engine is untouched). `npm run check`: all checks passed.
- **Screenshots** at 1440, 820 and 390 px:
  - no horizontal overflow; Vazirmatn loaded;
  - sign main text 17.7 px (desktop), 20.7 px (tablet), 18.3 px (mobile);
  - no console errors from the new section.
  - The only error is the existing hero `banner.mp4` request, which the local preview server answers badly.
- **Lighthouse, homepage:**
  - mobile: 94 / 100 / 100 / 100, CLS 0;
  - desktop: 99–100 performance over 3 runs (one earlier run gave 91, from run-to-run variance), 100 / 100 / 100, CLS 0.
- **Keyboard:** the section adds one link and no other interactive elements. Motion uses only the existing `.reveal` fade, which respects `prefers-reduced-motion`.
- **Not tested:** real phones, Safari, Firefox, screen readers.

**Screenshots:** `screenshots/brand/`:
- hero-desktop, hero-mobile;
- campaign-desktop, campaign-tablet, campaign-mobile-view1 and view2;
- full-mobile.jpg;
- about-desktop, footer-desktop.

**Owner to confirm:** see VERIFICATION-NEEDED E1–E4.

**Possible follow-ups (not done):**
- a print-ready sign file (PDF/SVG with outlined Persian text) for real signage, brochures and exhibitions;
- an Open Graph share image using the campaign;
- English page copy when `/en/` is built.

---

## Phase 2: content expansion, GEO and USD pricing calculator

Branch `feature/content-expansion-usd-pricing` (from `redesign-seo-geo` @ cfbc1c4), 2026-12-15. **Not pushed, not merged, not deployed.** Production (`main`, 65fc06b) and the live site are untouched.

New docs: [CONTENT-ARCHITECTURE](CONTENT-ARCHITECTURE.md), [PRICING-MODEL](PRICING-MODEL.md), [PRICING-VERIFICATION](PRICING-VERIFICATION.md). Key screenshots are in [screenshots/](screenshots/).

### P2.1 What changed

| Area | Change |
|---|---|
| Pages | 27 → **52 indexable** (+404).<br>• Capabilities: 9 new pages, 15 in total.<br>• Use cases: hub + 8 pages, all new.<br>• Industries: 3 new (warehouses, oil-gas, critical-infrastructure).<br>• Calculator: `/pricing-calculator/` is new.<br>• Knowledge base: 3 new technical articles. |
| Capability pages | 12-section template: problem, scenarios, alerts table, camera/DORI requirements, Edge/Core deployment, limitations, use cases, visible FAQ + FAQPage schema. |
| Industry pages | Added use cases, cameras, architecture, technical notes, pilot *ideas* (not claimed projects), FAQ schema and a calculator CTA. |
| Pricing | All rial/toman prices and the 3 packages are removed. `/pricing/` now shows:<br>• the owner-provided USD hardware table;<br>• the Edge/Core/Hybrid cards;<br>• the **full feature table** (19 events × 4 hardware tiers, with status);<br>• included/excluded lists;<br>• worked examples computed by the engine;<br>• FAQ. |
| Calculator | Inputs:<br>• 1–48 cameras;<br>• architecture: Edge / Core / Hybrid (Hybrid also takes the number of edge channels);<br>• 19 multi-select events in 6 groups, always visible;<br>• an optional description.<br><br>Results:<br>• A: hardware;<br>• B: software range;<br>• C: initial total;<br>• D: support;<br>• E: assumptions/notes, plus a "how is this calculated" breakdown.<br><br>Behaviour:<br>• Above 48 cameras it shows a custom-assessment message and no price.<br>• On mobile, a mini-bar at the bottom shows the live estimate.<br>• The estimate is shown before any contact details are requested. |
| Lead capture | Opens the existing Google Form **pre-filled** (name, phone, company, cameras, events, summary + email in notes). The visitor submits it on Google.<br>• No backend, no secrets, no fake success message: the page says the request is not yet sent. |
| Config | One file: `_src/content/pricing.mjs`. One engine: `assets/js/estimate.js`, shared by browser and tests. |
| Nav | Header items:<br>• قابلیت‌ها<br>• راهکارها<br>• صنایع<br>• فناوری<br>• قیمت<br>• برآورد هزینه<br>• دانشنامه<br>• درباره ما<br>• تماس<br><br>FAQ moved to the footer. |
| GEO | `llms.txt` gains key facts with USD prices (generated from config), architectures, a status legend and a Use cases group. Also updated: `llms-full.txt`, the sitemap (52 URLs) and RSS (7 items). New schema types: Product/Offer, SoftwareApplication, WebApplication, Service. |
| QA tooling | `npm test`: pricing engine, 45 assertions.<br>`npm run check` additionally fails on:<br>• hardware manufacturer/model names in published files;<br>• rial/toman;<br>• FAQ schema questions not visible on the page;<br>• an unreplaced cache-bust placeholder. |

No change to: `CNAME`, `_config.yml`, `robots.txt` policy, DNS, Cloudflare or hosting.

### P2.2 Tests actually executed (local, 2026-12-15)

| Test | Result |
|---|---|
| `npm run build` | 53 pages (52 indexable) |
| `npm test` (engine unit tests) | **45 passed, 0 failed**. Covers:<br>• Edge 1/4/5/8/9/16/17 tier selection;<br>• Core 1/16/30/48;<br>• Hybrid (mixed, all-edge Core-optional, invalid edge count);<br>• >48 gives quote;<br>• 0 / empty / 2.5 / no events / no architecture give errors;<br>• volume bands monotonic;<br>• event discount;<br>• uncertainty margin;<br>• project minimum;<br>• support = 12% of initial;<br>• worked examples. |
| `npm run check` | All checks passed.<br>Negative test: an injected "Jetson", "تومان" and a hidden FAQ question were each caught, then reverted. |
| Browser E2E (Chrome headless via the DevTools protocol, scratch script) | **48 passed, 0 failed**. Covers:<br>• the same capacity cases in the real UI;<br>• 49 cameras shows a custom-assessment message and no price;<br>• invalid inputs show errors;<br>• Hybrid states;<br>• all 19 events stay visible after every architecture/camera change;<br>• select-all / clear;<br>• keyboard: Tab, arrows between architecture radios, Space on checkboxes;<br>• the lead form is hidden until requested, then validated;<br>• the pre-fill URL contains the values, and the status says "not sent yet";<br>• no horizontal overflow at 1440 / 820 / 390 px;<br>• no console errors. |
| Google Form pre-fill | The generated pre-fill URL was fetched; all five values were present in the form. |
| Screenshots | Desktop and mobile screenshots of the calculator, pricing, a use case, the use-case hub, fire/smoke, oil-gas, home and technology: no overflow, no console errors. The only aborted request was the known lazy `banner.mp4` on home. |
| Lighthouse (local, mobile / desktop: perf · a11y · BP · SEO) | • `/pricing-calculator/`: mobile 93–97 · 100 · 100 · 100; desktop 100 · 100 · 100 · 100.<br>• `/pricing/`: mobile 99 · 100 · 100 · 100; desktop 100 · 100\* · 100 · 100.<br>• `/use-cases/workplace-safety/`: mobile 96 · 100 · 100 · 100; desktop 100.<br>• CLS 0 on all pages. |
| Brand-name / rial scan | 0 matches in all published files (enforced by `npm run check`). |

\* The desktop a11y score was 98 on the first run, because of heading order. Fixed by adding an H2; the mobile re-run then scored 100. Desktop was not re-run.

Not tested: real phones, Safari/Firefox, screen readers (only keyboard and ARIA checks were done), and production behaviour behind Cloudflare.

### P2.3 Deployment (unchanged approach)

Same as §3 below: review the branch, then merge to `main`; GitHub Pages serves the committed HTML.
- Before merging, resolve [PRICING-VERIFICATION.md](PRICING-VERIFICATION.md). At minimum: P1–P8, S2, Q4–Q6, F1–F3.
- `/pricing/` changed URL content (USD instead of packages). There are no redirects to add.

### P2.4 Outstanding owner questions (summary)

1. Approve or adjust the software rates, complexity weights, multi-event discount, volume bands, hybrid factor, $500 minimum and range margins (P1–P8).
2. Approve the 12% annual support rate and define what support covers (S2, S3).
3. Confirm the >16 Edge rule and whether multiple small units may be quoted when cheaper (Q4).
4. Confirm the Hybrid assumptions and real capacity under multi-event load (Q5–Q7).
5. Confirm real-time alerts in every configuration (the old Basic package lacked them), the 3 new feasibility events, and all capability statuses (F1–F3).
6. Confirm installation is included, the excluded-items list, payment currency, tax wording and quote validity (F4, F5, C1–C3).
7. Google Form: add an Email field and make Phone optional (L2, L3).
8. Earlier items in [VERIFICATION-NEEDED.md](VERIFICATION-NEEDED.md) remain open: email, social profiles, legal name, capability evidence, privacy review.

---

## Phase 1: redesign (previous branch `redesign-seo-geo`)

Branch: `redesign-seo-geo`, 2026-12-15. Production (`main`) untouched. Section numbers below refer to phase 1. Where phase 2 changed something (packages → USD pricing; old `/pricing/` content), phase 2 takes precedence.

Related docs: [AUDIT](AUDIT.md) · [SEO/GEO strategy](SEO-GEO-STRATEGY.md) · [Verification needed](VERIFICATION-NEEDED.md) · [AI visibility eval](AI-VISIBILITY-EVAL.md)

## 1. What was delivered

### Site (27 indexable pages + 404)
| Section | URLs |
|---|---|
| Home | `/` — hero, "CCAI چیست" answer box, problem, 4-step how-it-works, capabilities (+3 demo videos), industries, traditional-vs-AI table, platform features, packages, FAQ, knowledge teaser, CTA |
| Capabilities | `/capabilities/` (status legend, core / project / feasibility groups, capability↔industry matrix) + `object-detection`, `face-recognition`, `license-plate-recognition`, `pose-estimation`, `image-segmentation`, `intrusion-detection` |
| Industries | `/industries/` (+ warehouses, oil & gas, critical infrastructure sections) + `corporate-buildings`, `retail`, `construction`, `manufacturing`, `transportation`, `healthcare` — each with challenges, data, AI analysis, event table with status, alerts & reporting, value, FAQ |
| Company | `/technology/`, `/pricing/`, `/about/`, `/contact/`, `/demo/`, `/faq/` (19 Q&A), `/privacy/` |
| Knowledge base | `/blog/` + 4 original articles: what is AI CCTV analytics · edge vs cloud · traditional vs AI surveillance · limitations (DORI/IEC 62676-4) |
| Machine-readable | `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `feed.xml` (RSS), `site.webmanifest`, JSON-LD on every page |
| Legacy | `index-old.html`, `index-Main-copy.html` → noindex redirect stubs to `/`; `facedetection.html` → `noindex`; removed `cc-ai.ir/` cPanel leftovers, `.htaccess`, old CSS and Vazir font |

### Architecture
- `_src/` — Node static generator (no runtime dependencies; `sharp` only for the image script). Content is data in `_src/content/*.mjs`; business facts in **one file**, `_src/content/site.mjs`.
- Output is plain HTML committed to the repo root → GitHub Pages serves it exactly as before (Jekyll only copies files; `_src` and `_docs` are never published).
- Root-relative URLs, `dir="rtl"` + CSS logical properties → an English version can be added under `/en/` with the same templates (add `hreflang` pairs then).
- No third-party scripts, cookies or CDNs.

### Design
Brand navy `#0A2A4A` (from the logo and original headings) + cyan accent; camera-viewfinder frame motif; Vazirmatn variable font (subset, 79 KB, all weights); accessible focus states, skip link, `prefers-reduced-motion` respected; mobile menu; consistent CTA ("درخواست دمو و مشاوره") in header, hero, every page end.

## 2. Test results (local, `npm run serve`, Lighthouse 12, Chrome headless)

| Page | Mobile perf | Desktop perf | A11y | Best practices | SEO | CLS |
|---|---|---|---|---|---|---|
| `/` | 95 | 100 | 100 | 100 | 100 | 0 |
| `/industries/retail/` | 97 | 100 | 100 | 100 | 100 | 0 |
| `/faq/` | 99 | 100 | 100 | 100 | 100 | 0 |
| `/capabilities/face-recognition/` | 98 | 100 | 100 | 100 | 100 | 0 |
| `/blog/what-is-ai-cctv-analytics/` | 96 | 100 | 100 | 100 | 100 | 0 |

Mobile performance varies ±3 points between runs.
Mobile LCP 2.0–2.6 s under Lighthouse's simulated slow-4G; local server had no compression — Cloudflare's brotli/caching will improve this in production. Re-run against production after deploy.

`npm run check` (passes): unique titles & descriptions, one `<h1>` per page, canonical = URL, `lang`/`dir`, `alt` on all images, valid JSON-LD with resolvable `@id`s, all internal links and `#anchors` resolve, sitemap ↔ indexable pages match, robots sane. External links: 5 arXiv references (titles verified) and the Google Form.

Visual QA: desktop 1440 px and mobile 390 px screenshots of home, capability, hub, article and pricing — no horizontal overflow, no console errors.

Image weight: industry scenes 1.4–2.2 MB PNG → 20–65 KB WebP (640w) / 54–205 KB (1280w). Videos load only after page load and only when visible, with WebP posters.

## 3. Deployment (GitHub Pages — no infrastructure change)

1. Review the branch: `git checkout redesign-seo-geo && npm ci && npm run serve` → http://localhost:4000.
2. Resolve the high-priority items in `VERIFICATION-NEEDED.md` (B1–B5 capabilities) and `PRICING-VERIFICATION.md`. Edit `_src/content/site.mjs` / page files → `npm run build && npm run check`.
3. Push the branch and open a PR into `main`. Merging deploys (Pages serves `main` root as today). `CNAME` is unchanged.
4. After deploy:
   - Purge Cloudflare cache (or wait ~10 min; Pages sets `max-age=600`).
   - Check `https://cc-ai.ir/robots.txt` — Cloudflare will prepend its managed content-signals block; make sure no `Disallow` lines were added. In Cloudflare → *AI Crawl Control / Bots*, confirm AI **search** crawlers are not blocked (owner decision for training crawlers).
   - Google Search Console & Bing Webmaster Tools: verify the domain (DNS TXT via Cloudflare — needs owner approval), submit `https://cc-ai.ir/sitemap.xml`, request indexing of `/`, `/capabilities/`, `/industries/`, `/faq/`.
   - Validate JSON-LD: https://validator.schema.org and Google Rich Results Test on `/`, `/pricing/`, `/faq/`, one article.
   - Run Lighthouse against production; record AI-visibility baseline (`AI-VISIBILITY-EVAL.md`).
5. Rollback: revert the merge commit on `main` — the old single page returns immediately.

### Maintaining content
- Edit facts: `_src/content/site.mjs`. Edit pages: `_src/content/{home,capabilities,industries,company,blog}.mjs`.
- New article: add an object to `articles` in `blog.mjs` (slug, h1, title, description, datePublished, takeaways, body) → it appears in the blog hub, home teaser, sitemap, RSS, llms files automatically.
- Promote a capability (e.g. fire & smoke) once verified: change its `status` to `core` in `site.mjs`; add a page in `capabilities.mjs` if warranted.
- Always run `npm run build && npm run check` before committing. Images: `npm run images` (sources in `/images`).

## 4. Outstanding issues & recommendations
1. **Verification list** (`VERIFICATION-NEEDED.md`) — especially current prices and the four "feasibility" capabilities.
2. **No email / no social profiles** — adding a domain email (e.g. on cc-ai.ir) and official profiles strengthens trust and entity signals (`sameAs`).
3. **Lead capture** is a generic Google Form. Recommend a dedicated demo form with the fields listed on `/demo/` (site type, camera count, camera/NVR brand, target events). A self-hosted form needs a backend (GitHub Pages is static) — e.g. Cloudflare Worker or a form service; needs approval.
4. **Analytics:** none installed (privacy-friendly by design). For conversion tracking consider Cloudflare Web Analytics (cookieless) — update `/privacy/` if enabled.
5. **Case studies:** the biggest authority gap. Publish 2–3 approved, anonymised deployments with real (measured) outcomes.
6. **Named experts:** add real author bios for articles (E-E-A-T).
7. **Videos:** consider re-encoding to smaller H.264/AV1 files and adding captions; confirm publication rights (D3).
8. **English version** (`/en/`): high value for global AI assistants — templates are ready; translate home, capabilities, technology, FAQ first.
9. Old source images in `/images` remain published (some may be indexed in image search); they are no longer referenced.

## 5. Three-month SEO & GEO roadmap

**Month 1 — Launch & indexation**
- Merge after verification; Search Console + Bing Webmaster; sitemap submission; Cloudflare bot settings check.
- AI-visibility baseline; Lighthouse on production.
- Fix any facts flagged by the team; add email + social `sameAs`.
- Publish: «راهنمای جانمایی دوربین برای تشخیص چهره و پلاک» (camera placement guide).

**Month 2 — Authority content**
- 2 case studies (with approval and measured results).
- Articles: «تشخیص سقوط سالمندان: راهنمای مراکز نگهداری»، «پلاک‌خوانی پلاک‌های ایرانی: چالش‌ها»، «چک‌لیست خرید نرم‌افزار تحلیل ویدیو».
- English versions of home, technology, FAQ, `llms.txt` (English section already present).
- Off-site: list CCAI on relevant Iranian startup/innovation directories (e.g. the Nextra innovation centre's site, knowledge-based company listings if applicable), and contribute expert articles to Persian tech media (Virgool, Zoomit) linking back to the knowledge base — these third-party mentions drive AI recommendations.

**Month 3 — Optimise & expand**
- Search Console query review → refresh titles/descriptions of pages with impressions but low CTR; add FAQ entries for real queries.
- Promote any newly verified capability (fire/smoke, counting) to its own page.
- Second AI-visibility run; compare mentions/citations vs baseline; adjust content toward questions where competitors are cited.
- Optional: dedicated demo form + cookieless analytics for conversion measurement.

KPIs: indexed pages (target: all 27), impressions/clicks for head terms, demo requests per month, AI-visibility (mention/cite rate on the 18-question set), Core Web Vitals (field data in Search Console).
