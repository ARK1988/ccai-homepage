# cc-ai.ir — CCAI website

Persian (RTL) marketing site for **CCAI — هوش مصنوعی مداربسته** (AI video analytics for CCTV). Hosted on GitHub Pages (custom domain via `CNAME`, proxied by Cloudflare).

The pages in the repository root are **generated** by a small Node script; edit the sources in `_src/`, not the HTML.

```bash
npm ci            # installs sharp (only needed for `npm run images`)
npm run build     # regenerate all HTML, sitemap.xml, robots.txt, llms.txt, llms-full.txt, feed.xml
npm test          # pricing-engine unit tests (assets/js/estimate.js) + PoC backend tests (_worker/poc)
npm run check     # QA: links, anchors, titles, descriptions, canonicals, JSON-LD, sitemap,
                  #     no hardware brand/model names, no Iranian-currency prices, FAQ schema = visible FAQ
npm run serve     # preview at http://localhost:4000 (mimics GitHub Pages routing)
npm run images    # rebuild WebP images in assets/img from originals in images/
```

| Path | Purpose |
|---|---|
| `_src/content/site.mjs` | Business facts: contact, capabilities (+ verification status), industries, use cases, nav, order form |
| `_src/content/pricing.mjs` | **All prices** (USD hardware, software rates, support) and the calculator events. See `_docs/PRICING-MODEL.md`. |
| `assets/js/estimate.js` | Pricing engine: pure functions, used by the calculator page and `npm test` |
| `_src/content/*.mjs` | Page content: home, capabilities (+ `capability-details`), use cases, industries (+ `industry-details`), pricing pages, company pages, blog (+ `blog-technical`) |
| `_src/content/poc.mjs`, `poc-page.mjs`, `countries.mjs` | PoC request page (`/request-a-poc/`): option lists and limits shared with the backend, page content, country and mobile-number data. See `_docs/POC-FORM-SPECIFICATION.md`. |
| `_worker/poc/` | PoC backend (Cloudflare Worker, private R2 storage). **Not deployed.** The form stays offline (copy summary only) unless the site is built with `POC_API=…`. See `_worker/poc/README.md`. |
| `_src/build.mjs` | Layout, JSON-LD, sitemap/robots/llms/RSS generation |
| `_src/lib.mjs` | Icons and shared components |
| `assets/` | CSS, JS, subset Vazirmatn font (OFL), optimised images and video posters |
| `videos/` | Demo videos |
| `_docs/` | Audit, SEO/GEO strategy, content architecture, pricing model and verification, verification list, AI-visibility eval, implementation report, PoC audit / specification / privacy requirements / report (not published) |

Folders starting with `_` are not published by GitHub Pages (Jekyll).

Hardware manufacturer or model names must never appear in published files. `npm run check` enforces this.
