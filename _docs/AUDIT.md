# CCAI website — initial audit (2026-12-15)

Scope: repository `ARK1988/ccai-homepage` (branch `main` @ 65fc06b), live site https://cc-ai.ir, reference site https://edgetec.ai.

## 1. Repository & infrastructure

| Item | Finding |
|---|---|
| Stack | One hand-written `index.html` (Bootstrap 5.1 RTL, Bootstrap Icons, AOS, Alpine.js, PureCounter, all loaded from public CDNs) + `css/main.css` + Vazir font (single weight). No build step. |
| Hosting | GitHub Pages (`CNAME` = `cc-ai.ir`) **behind a Cloudflare proxy** (`server: cloudflare`, `x-github-request-id` headers). `www` and `http://` 301-redirect to `https://cc-ai.ir/`. |
| robots.txt | Not in the repo. Cloudflare's *managed robots.txt* serves only its "content signals" comment block — no `User-agent`, no rules, no `Sitemap`. |
| sitemap.xml | 404. |
| AI crawlers | GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Googlebot and Bingbot all receive HTTP 200 (no edge blocking at the time of testing). |
| Leftover/duplicate files served publicly | `index-old.html`, `index-Main-copy.html` (duplicate content), `facedetection.html` (developer test page that calls `127.0.0.1:5000`), `cc-ai.ir/` (cPanel/Passenger leftovers incl. `stderr.log`), empty `.htaccess`. |
| Unused assets | `images/edgetec-logo.svg` (368 KB, not referenced), several clip-art PNGs. |
| GitHub Actions | None present. |

## 2. Live site (SEO / technical)

- `<title>` was literally `www.cc-ai.ir`; no meta description, canonical, Open Graph, Twitter card or JSON-LD.
- No `<h1>`; heading levels used for styling (h3/h5 for the hero).
- Single page: no URL exists for any capability, industry, pricing, FAQ or company topic → almost nothing for search engines or answer engines to rank or cite.
- Copy was short and largely un-quotable (no definitions, no Q&A, no explicit "CCAI is …" statement).
- Images: six 1280px PNGs of 1.4–2.2 MB each; four autoplaying MP4s (1.3–2 MB) loading immediately.
- Six render-blocking third-party CSS/JS requests; footer contained `fab fa-*` icons from Font Awesome, which was never loaded (empty social links pointing to `#`).
- Contact: one phone (also Telegram), address, Google Form for orders. No email address published.
- Positive: correct `lang="fa" dir="rtl"`, Persian font, real product information (capabilities, applications, packages with prices, team background).

## 3. Reference site (edgetec.ai) — what to adopt (structure only)

- Clear hero H1 + one primary CTA repeated through the page ("Request a PoC").
- Taxonomy-driven architecture: industries, use cases, AI tasks, input sources, hardware — each with its own crawlable page.
- "How it works" step sequence; explicit, cautious claims ("illustrative", "not guaranteed"), schematic visuals with a disclaimer.
- Knowledge/blog content on edge vs cloud, hardware choice, industrial challenges.
- **Not adopted:** its text, its numerical claims, its 178-use-case breadth (CCAI has not verified that scope). No relationship between EdgeTech and CCAI is stated on either site, so none is claimed.

## 4. Roadmap executed

1. Static site generator in `_src/` (Node, no runtime dependencies) → crawlable HTML for every topic; GitHub Pages unchanged.
2. Information architecture: home, capabilities hub + 6 capability pages, industries hub + 6 industry pages, technology, pricing, about, contact, demo, FAQ, privacy, knowledge base + 4 articles, 404.
3. New design system (brand navy from the logo + cyan accent, Vazirmatn variable font, camera-viewfinder motif), mobile-first RTL with logical CSS properties (LTR-ready).
4. Technical SEO: titles, descriptions, canonicals, OG/Twitter, JSON-LD graph, sitemap, robots, llms.txt, llms-full.txt, RSS, manifest, 404.
5. Performance: WebP images (−95%), font subsetting, no CDN dependencies, lazy video with posters, `content-visibility`.
6. Verification flags for every capability that was not stated on the original site.
