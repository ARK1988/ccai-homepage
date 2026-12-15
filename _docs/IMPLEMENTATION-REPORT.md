# CCAI website redesign — implementation report

Branch: `redesign-seo-geo` · Date: 2026-12-15 · Production (`main`) untouched.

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
2. Resolve the high-priority items in `VERIFICATION-NEEDED.md` (A1 prices, B1–B5 capabilities). Edit `_src/content/site.mjs` / page files → `npm run build && npm run check`.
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
