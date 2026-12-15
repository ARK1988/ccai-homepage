# cc-ai.ir — CCAI website

Persian (RTL) marketing site for **CCAI — هوش مصنوعی مداربسته** (AI video analytics for CCTV). Hosted on GitHub Pages (custom domain via `CNAME`, proxied by Cloudflare).

The pages in the repository root are **generated** by a small Node script; edit the sources in `_src/`, not the HTML.

```bash
npm ci            # installs sharp (only needed for `npm run images`)
npm run build     # regenerate all HTML, sitemap.xml, robots.txt, llms.txt, llms-full.txt, feed.xml
npm run check     # QA: links, anchors, titles, descriptions, canonicals, JSON-LD, sitemap
npm run serve     # preview at http://localhost:4000 (mimics GitHub Pages routing)
npm run images    # rebuild WebP images in assets/img from originals in images/
```

| Path | Purpose |
|---|---|
| `_src/content/site.mjs` | Business facts: contact, capabilities (+ verification status), industries, packages/prices |
| `_src/content/*.mjs` | Page content (home, capabilities, industries, company pages, blog) |
| `_src/build.mjs` | Layout, JSON-LD, sitemap/robots/llms/RSS generation |
| `_src/lib.mjs` | Icons and shared components |
| `assets/` | CSS, JS, subset Vazirmatn font (OFL), optimised images and video posters |
| `videos/` | Demo videos |
| `_docs/` | Audit, SEO/GEO strategy, verification list, AI-visibility eval, implementation report (not published) |

Folders starting with `_` are not published by GitHub Pages (Jekyll).
