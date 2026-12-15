// Site QA: npm run check  — validates the built HTML in the repo root.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from './content/site.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['node_modules', '.git', '_src', '_docs', 'images', 'videos', 'cc-ai.ir']);
const LEGACY = new Set(['index-old.html', 'index-Main-copy.html', 'facedetection.html']);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  if (e.isDirectory()) return SKIP_DIRS.has(e.name) ? [] : walk(path.join(d, e.name));
  return e.name.endsWith('.html') ? [path.join(d, e.name)] : [];
});
const files = walk(root).filter((f) => !LEGACY.has(path.relative(root, f)));
const errors = [], warnings = [];
const err = (f, m) => errors.push(`${path.relative(root, f)}: ${m}`);
const warn = (f, m) => warnings.push(`${path.relative(root, f)}: ${m}`);
const get = (html, re) => (html.match(re) || [])[1];
const titles = new Map(), descs = new Map();
const external = new Set();
const idsCache = new Map();

// Content policy (Dec 2026): hardware is described generically — no manufacturer, chip, GPU, CPU
// or model names in anything published. Old toman/rial prices must not reappear.
const BANNED_HW = /\b(nvidia|jetson|orin|xavier|geforce|quadro|tesla\s?t4|rtx|ada\s+lovelace|l4\s+gpu|cuda|tensorrt|deepstream|intel|xeon|core\s?i[3579]|amd|ryzen|epyc|radeon|hailo|coral|edge\s?tpu|movidius|myriad|qualcomm|snapdragon|rockchip|ambarella|ascend|supermicro|dell|lenovo|hikvision|dahua|advantech|seeed(?:\s?studio)?|recomputer|reserver|raspberry\s?pi|broadcom|rk3[0-9]{3}|rk1820|agx|j[1-5]0[1-4][0-2])\b/i;
const BANNED_PRICE = /(تومان|ریال|\bIRR\b|\btoman\b|\brial\b)/i;
const visibleText = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
const policy = (f, text, label) => {
  const hw = text.match(BANNED_HW); if (hw) err(f, `hardware brand/model name in ${label}: "${hw[0]}"`);
  const pr = text.match(BANNED_PRICE); if (pr) err(f, `obsolete toman/rial price reference in ${label}: "${pr[0]}"`);
};

const resolve = (href) => {
  let p = decodeURIComponent(href.split('#')[0].split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  return null;
};
const idsOf = (f) => {
  if (!idsCache.has(f)) idsCache.set(f, new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsCache.get(f);
};

for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const is404 = f.endsWith('404.html');
  const title = get(html, /<title>([^<]*)<\/title>/);
  const desc = get(html, /<meta name="description" content="([^"]*)"/);
  const canonical = get(html, /<link rel="canonical" href="([^"]*)"/);
  if (!title) err(f, 'missing <title>');
  else {
    if (titles.has(title)) err(f, `duplicate title with ${titles.get(title)}`); titles.set(title, f);
    if (title.length > 75) warn(f, `long title (${title.length} chars)`);
  }
  if (!desc) err(f, 'missing meta description');
  else {
    if (descs.has(desc)) err(f, 'duplicate description'); descs.set(desc, f);
    if (!is404 && (desc.length < 70 || desc.length > 200)) warn(f, `description length ${desc.length}`);
  }
  if (!is404) {
    const rel = '/' + path.relative(root, f).replace(/\\/g, '/').replace(/index\.html$/, '');
    if (canonical !== 'https://cc-ai.ir' + rel) err(f, `canonical mismatch: ${canonical} vs ${rel}`);
  }
  policy(f, html, 'page source');
  if (html.includes('%ENGINE_VER%')) err(f, 'unreplaced %ENGINE_VER% placeholder');
  // Demo form: only a real public Google Forms embed may be published; no file uploads anywhere on the site.
  for (const m of html.matchAll(/<iframe[^>]*\ssrc="([^"]*)"/g)) {
    if (!/^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]{20,}\/viewform\?embedded=true&(amp;)?hl=fa$/.test(m[1])) err(f, `unexpected iframe src (only the Google Forms demo embed is allowed): ${m[1]}`);
    else if (site.orderFormBase && m[1].startsWith(site.orderFormBase)) err(f, 'demo embed points at the order form (a local preview build?); set site.demoForm to the demo form or rebuild without DEMO_FORM_URL');
  }
  // Demo-request destinations (see site.demoHref): every demo / assessment / consultation CTA must reach the
  // published demo form, never the order form, an edit link or the removed PoC page.
  if (/docs\.google\.com\/forms\/d\/(?!e\/)/.test(html)) err(f, 'Google Forms edit/owner URL in public output (use the /d/e/…/viewform responder link)');
  if (/request-a-poc/.test(html)) err(f, 'link to the removed /request-a-poc/ page');
  const formIds = new Set([site.orderFormBase, site.demoForm].filter(Boolean).map((u) => u.match(/\/d\/e\/([^/]+)/)[1]));
  for (const m of html.matchAll(/docs\.google\.com\/forms\/d\/e\/([A-Za-z0-9_-]+)/g)) if (!formIds.has(m[1])) err(f, `unknown Google Form id ${m[1]} (only site.orderForm and site.demoForm are allowed)`);
  const demoTargets = new Set([site.demoHref, '#demo-form', ...(site.demoForm ? [site.demoForm + '?hl=fa'] : [])]);
  // The pricing calculator's request hand-off must open the demo form, not the order form.
  const cfg = html.match(/<script type="application\/json" id="pricing-config">([\s\S]*?)<\/script>/);
  if (cfg && site.demoForm) {
    const form = JSON.parse(cfg[1]).form || {};
    if (form.base !== site.demoForm) err(f, `calculator hand-off opens ${form.base} instead of site.demoForm`);
    if (!form.fields || !Object.values(form.fields).every((v) => /^entry\.\d+$/.test(v))) err(f, 'calculator hand-off fields must be Google Forms entry IDs');
  }
  // The embedded pricing config must be publicPricing(): no traceability data, reference costs or markup.
  if (cfg) {
    const raw = cfg[1];
    for (const k of ['"internal"', '"referenceCost"', '"markup"', 'HW-REF-', '"previousPrice"', '"sourceRef"']) if (raw.includes(k)) err(f, `internal hardware pricing data in the public calculator config: ${k}`);
    for (const h of JSON.parse(raw).pricing.hardware) if (h.kind === 'edge' && typeof h.price !== 'number') err(f, `edge tier ${h.id} has no price`);
  }
  // Applies while the demo form is connected (with site.demoForm empty, /demo/ falls back to the order form).
  if (site.demoForm) for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const href = ((m[1].match(/\shref="([^"]*)"/) || [])[1] || '').replace(/&amp;/g, '&');
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (site.orderFormBase && href.startsWith(site.orderFormBase) && !/سفارش/.test(text)) err(f, `order-form link not labelled as an order ("${text}")`);
    const inPageAnchor = href.startsWith('#') && href !== '#demo-form'; // e.g. a table-of-contents link to a section about evaluation
    if (/دمو|ارزیابی|امکان‌سنجی|مشاوره/.test(text) && !inPageAnchor && !demoTargets.has(href)) err(f, `demo CTA "${text}" points to ${href || '(no href)'} instead of ${site.demoHref}`);
  }
  if (/<input[^>]*type="file"/i.test(html)) err(f, 'file upload input found (the site must not collect video files)');
  if (/PLACEHOLDER|REPLACE_WITH|YOUR_FORM_ID/.test(html)) err(f, 'unreplaced placeholder text');
  // FAQPage only where the same questions are visible on the page
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let g; try { g = JSON.parse(m[1])['@graph'] || []; } catch { continue; }
    const faqs = g.flatMap((n) => [].concat(n['@type']).includes('FAQPage') ? [n.mainEntity] : n.mainEntity && n['@type'] === 'FAQPage' ? [n.mainEntity] : []);
    const vis = visibleText(html).replace(/\s+/g, ' ');
    for (const list of faqs) for (const q of list || []) if (!vis.includes(q.name.replace(/\s+/g, ' '))) err(f, `FAQ schema question not visible on page: ${q.name}`);
  }
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) err(f, `${h1s} <h1> elements`);
  if (!/<html lang="fa-IR" dir="rtl"/.test(html)) err(f, 'missing lang/dir');
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(m[0])) err(f, `img without alt: ${m[0].slice(0, 80)}`);
    if (!/\swidth="/.test(m[0]) || !/\sheight="/.test(m[0])) warn(f, `img without dimensions: ${m[0].slice(0, 80)}`);
  }
  // JSON-LD
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const graph = data['@graph'] || [data];
      const ids = new Set();
      const collect = (o) => { if (Array.isArray(o)) return o.forEach(collect); if (o && typeof o === 'object') { if (o['@id'] && o['@type']) ids.add(o['@id']); Object.values(o).forEach(collect); } };
      collect(graph);
      const refs = JSON.stringify(graph).match(/"@id":"[^"]+"/g) || [];
      for (const n of graph) if (!n['@type']) err(f, 'JSON-LD node without @type');
      // every referenced @id that is local to this site should be defined in the graph or be a known page anchor
      for (const r of refs) {
        const id = r.slice(7, -1);
        if (!ids.has(id) && id.startsWith('https://cc-ai.ir') && !/#(article|webpage|blog)$/.test(id)) warn(f, `JSON-LD reference not defined in page graph: ${id}`);
      }
    } catch (e) { err(f, 'invalid JSON-LD: ' + e.message); }
  }
  // Links & assets
  for (const m of html.matchAll(/\s(?:href|src|data-src|srcset)="([^"]+)"/g)) {
    for (const raw of m[1].split(',').map((s) => s.trim().split(' ')[0])) {
      if (!raw || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('data:')) continue;
      if (/^https?:\/\//.test(raw)) {
        if (raw.startsWith('https://cc-ai.ir')) { const local = raw.replace('https://cc-ai.ir', '') || '/'; if (!resolve(local)) err(f, `broken absolute link ${raw}`); }
        else external.add(raw);
        continue;
      }
      if (raw.startsWith('#')) { if (raw.length > 1 && !idsOf(f).has(raw.slice(1))) err(f, `missing anchor ${raw}`); continue; }
      if (!raw.startsWith('/')) { err(f, `relative URL (use root-relative): ${raw}`); continue; }
      const target = resolve(raw);
      if (!target) { err(f, `broken link ${raw}`); continue; }
      const hash = raw.split('#')[1];
      if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) err(f, `missing anchor ${raw}`);
    }
  }
}

// Policy checks on every other published text file
for (const t of ['llms.txt', 'llms-full.txt', 'feed.xml', 'sitemap.xml', 'robots.txt', 'site.webmanifest', 'assets/js/estimate.js', 'assets/js/calculator.js', 'assets/js/site.js', 'assets/css/site.css', 'README.md']) {
  const fp = path.join(root, t);
  if (fs.existsSync(fp)) policy(fp, fs.readFileSync(fp, 'utf8'), t);
}

// Sitemap
const sm = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const u of smUrls) if (!resolve(u.replace('https://cc-ai.ir', '') || '/')) errors.push(`sitemap: missing ${u}`);
const indexable = files.filter((f) => !/noindex/.test(fs.readFileSync(f, 'utf8').match(/<meta name="robots" content="([^"]*)"/)?.[1] || ''));
if (smUrls.length !== indexable.length) errors.push(`sitemap has ${smUrls.length} URLs but ${indexable.length} indexable pages`);
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
if (/Disallow:\s*\/\s*$/m.test(robots)) errors.push('robots.txt disallows everything');
if (!/Sitemap: https:\/\/cc-ai\.ir\/sitemap\.xml/.test(robots)) errors.push('robots.txt missing sitemap');

console.log(`Checked ${files.length} pages, ${smUrls.length} sitemap URLs.`);
console.log(`External links (${external.size}):\n  ` + [...external].join('\n  '));
if (warnings.length) console.log(`\nWarnings (${warnings.length}):\n  ` + warnings.join('\n  '));
if (errors.length) { console.log(`\nERRORS (${errors.length}):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log('\nAll checks passed.');
