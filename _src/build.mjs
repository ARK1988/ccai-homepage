// CCAI static site generator. Run: npm run build
// Writes plain HTML into the repository root so GitHub Pages can serve it with no build step on their side.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, nav, capabilities, industries, useCases } from './content/site.mjs';
import { pricing } from './content/pricing.mjs';
import { esc, iconSprite, icon, abs, capHref } from './lib.mjs';
import home from './content/home.mjs';
import capabilityPages from './content/capabilities.mjs';
import industryPages from './content/industries.mjs';
import companyPages from './content/company.mjs';
import blogPages, { articles } from './content/blog.mjs';
import useCasePages from './content/use-cases.mjs';
import pricingPages from './content/pricing-pages.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = [home, ...capabilityPages, ...useCasePages, ...industryPages, ...pricingPages, ...companyPages, ...blogPages];

// ---------- JSON-LD ----------
const ORG_ID = `${site.url}/#organization`;
const SITE_ID = `${site.url}/#website`;
const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: site.name,
  alternateName: [site.fullName, site.faName],
  slogan: site.slogan.en,
  url: `${site.url}/`,
  logo: { '@type': 'ImageObject', '@id': `${site.url}/#logo`, url: abs(site.logo), width: 512, height: 512, caption: 'CCAI' },
  image: { '@id': `${site.url}/#logo` },
  description: 'CCAI (Close Circuit Artificial Intelligence | هوش مصنوعی مداربسته) سامانه‌ای ایرانی برای تحلیل هوشمند تصاویر دوربین‌های مداربسته با هوش مصنوعی و بینایی ماشین است که تصاویر را در محل پردازش می‌کند و رخدادهای مهم را به‌صورت لحظه‌ای و از آرشیو تشخیص می‌دهد.',
  telephone: site.phoneIntl,
  address: { '@type': 'PostalAddress', streetAddress: site.streetAddress, addressLocality: site.addressLocality, addressCountry: 'IR' },
  contactPoint: [{ '@type': 'ContactPoint', telephone: site.phoneIntl, contactType: 'sales', areaServed: 'IR', availableLanguage: ['fa'] }],
  areaServed: { '@type': 'Country', name: 'Iran' },
  knowsAbout: ['AI video analytics', 'CCTV analytics', 'Computer vision', 'Intelligent video surveillance', 'Edge AI', 'Face recognition', 'License plate recognition', 'Pose estimation', 'Fall detection', 'Image segmentation', 'Intrusion detection', 'Perimeter security', 'Video analytics architecture', 'Edge and centralized video processing', 'تحلیل ویدیو با هوش مصنوعی', 'بینایی ماشین', 'دوربین مداربسته هوشمند'],
  ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
};
const website = { '@type': 'WebSite', '@id': SITE_ID, url: `${site.url}/`, name: site.name, alternateName: site.faName, inLanguage: 'fa-IR', publisher: { '@id': ORG_ID } };

function graphFor(p) {
  const url = abs(p.path);
  const crumbs = [['خانه', '/'], ...(p.breadcrumbs || [])];
  const graph = [organization, website];
  const webpage = {
    '@type': p.webPageType || 'WebPage', '@id': `${url}#webpage`, url, name: p.title, description: p.description,
    inLanguage: 'fa-IR', isPartOf: { '@id': SITE_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: abs(p.image || site.ogImage) },
    dateModified: p.dateModified || site.buildDate,
    ...(p.datePublished ? { datePublished: p.datePublished } : {}),
    ...(p.path === '/' ? { about: { '@id': ORG_ID } } : {}),
    ...(p.webPageExtra || {}),
  };
  if (p.path !== '/') {
    webpage.breadcrumb = { '@id': `${url}#breadcrumb` };
    graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: crumbs.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(href) })) });
  }
  graph.push(webpage);
  for (const s of p.schema || []) graph.push(s);
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

// ---------- Layout ----------
const header = (p) => `
<a class="skip-link" href="#main">پرش به محتوای اصلی</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/" aria-label="CCAI — صفحه اصلی">
      <img src="/assets/img/logo-96.webp" width="40" height="40" alt="">
      <span class="brand-text"><span class="brand-name">CCAI</span><span class="brand-sub">هوش مصنوعی مداربسته</span></span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="باز و بسته کردن منو">${icon('menu')}${icon('x')}</button>
    <nav class="main-nav" id="main-nav" aria-label="منوی اصلی">
      <ul>${nav.map(([t, h]) => `<li><a href="${h}"${p.path.startsWith(h) && h !== '/' ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
      <a class="btn btn-primary mobile-cta" href="${site.demoHref}">درخواست دمو</a>
    </nav>
    <a class="btn btn-primary header-cta" href="${site.demoHref}">درخواست دمو</a>
  </div>
</header>`;

const footer = () => `
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-about">
        <h2>CCAI — هوش مصنوعی مداربسته</h2>
        <p>CCAI (<span class="en">Close Circuit Artificial Intelligence</span>) سامانه تحلیل هوشمند تصاویر دوربین‌های مداربسته است که با بینایی ماشین، رخدادهای مهم را به‌صورت لحظه‌ای و از آرشیو تشخیص می‌دهد. پردازش تصاویر در محل مشتری انجام می‌شود.</p>
        <p class="brand-sig" lang="en">${site.slogan.en}</p>
      </div>
      <div>
        <h2>قابلیت‌ها</h2>
        <ul>${capabilities.filter((c) => c.status === 'core').map((c) => `<li><a href="${capHref(c)}">${c.name}</a></li>`).join('')}<li><a href="/capabilities/">همه قابلیت‌ها</a></li></ul>
      </div>
      <div>
        <h2>راهکارها</h2>
        <ul>${useCases.map((u) => `<li><a href="/use-cases/${u.slug}/">${u.name}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h2>صنایع</h2>
        <ul>${industries.filter((c) => c.page).map((c) => `<li><a href="/industries/${c.slug}/">${c.name}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h2>CCAI</h2>
        <ul>
          <li><a href="/about/">درباره ما</a></li>
          <li><a href="/technology/">فناوری و معماری</a></li>
          <li><a href="/pricing/">قیمت</a></li>
          <li><a href="/pricing-calculator/">محاسبه‌گر برآورد هزینه</a></li>
          <li><a href="${site.demoHref}">درخواست دمو</a></li>
          <li><a href="/blog/">دانشنامه</a></li>
          <li><a href="/faq/">پرسش‌های متداول</a></li>
          <li><a href="/privacy/">حریم خصوصی</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <h2>تماس با ما</h2>
        <ul class="contact-mini">
          <li>${site.addressFull}</li>
          <li>تلفن و تلگرام: <a class="phone" href="tel:${site.phoneIntl}">${site.phoneDisplay}</a></li>
          <li><a href="/contact/">همه راه‌های ارتباطی</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date(site.buildDate).getFullYear()} CCAI. تمامی حقوق محفوظ است.</span>
      <span>تصاویر صنایع در این وب‌سایت نمایشی‌اند و تصویر پروژه‌های مشتریان نیستند.</span>
    </div>
  </div>
</footer>`;

function render(p) {
  const url = abs(p.path === '/404.html' ? '/' : p.path);
  const img = abs(p.image || site.ogImage);
  const robots = p.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  return `<!DOCTYPE html>
<html lang="fa-IR" dir="rtl" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<meta name="robots" content="${robots}">
${p.noindex ? '' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="fa" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">`}
<meta name="theme-color" content="#051526">
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:site_name" content="CCAI">
<meta property="og:locale" content="fa_IR">
<meta property="og:title" content="${esc(p.ogTitle || p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="CCAI — هوش مصنوعی برای دوربین‌های مداربسته">
${p.ogType === 'article' ? `<meta property="article:published_time" content="${p.datePublished}">
<meta property="article:modified_time" content="${p.dateModified || p.datePublished}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.ogTitle || p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${img}">
<link rel="preload" href="/assets/fonts/vazirmatn-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${CSS_VER}">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="دانشنامه CCAI" href="${site.url}/feed.xml">
<script>document.documentElement.className='js'</script>
<script type="application/ld+json">${graphFor(p)}</script>
</head>
<body>
${iconSprite()}
${header(p)}
<main id="main">
${p.body}
</main>
${footer()}
<script src="/assets/js/site.js?v=${JS_VER}" defer></script>
${(p.scripts || []).map((n) => `<script type="module" src="/assets/js/${n}.js?v=${hash(`assets/js/${n}.js`)}"></script>`).join('\n')}
</body>
</html>
`;
}

// Cache-busting versions from file contents
import crypto from 'node:crypto';
// Hash with normalised line endings so a Windows (CRLF) checkout builds the same output as Linux.
const hash = (f) => crypto.createHash('md5').update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
const CSS_VER = hash('assets/css/site.css');
const JS_VER = hash('assets/js/site.js');
const ENGINE_VER = hash('assets/js/estimate.js');

// ---------- Write pages ----------
const outFile = (p) => p.path === '/404.html' ? '404.html' : path.join(p.path.replace(/^\//, ''), 'index.html');
const seen = new Set();
for (const p of pages) {
  if (seen.has(p.path)) throw new Error('Duplicate path ' + p.path);
  seen.add(p.path);
  const f = path.join(root, outFile(p));
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, render(p).replace(/%ENGINE_VER%/g, ENGINE_VER));
}

// ---------- sitemap.xml ----------
const indexable = pages.filter((p) => !p.noindex);
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${p.dateModified || site.buildDate}</lastmod></url>`).join('\n')}
</urlset>
`);

// ---------- robots.txt ----------
fs.writeFileSync(path.join(root, 'robots.txt'), `# robots.txt — https://cc-ai.ir
# Policy (documented in _docs/IMPLEMENTATION-REPORT.md): all search engines and AI search/answer
# crawlers are welcome. No crawler is restricted. Changing this requires owner approval.
# Note: Cloudflare may prepend its own managed "content signals" block to this file.

User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`);

// ---------- llms.txt / llms-full.txt ----------
const toText = (html) => html
  .replace(/<svg[\s\S]*?<\/svg>/g, '')
  .replace(/<(script|style|video|nav)[\s\S]*?<\/\1>/g, '')
  .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, '\n# $1\n')
  .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '\n## $1\n')
  .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, '\n### $1\n')
  .replace(/<li[^>]*>/g, '\n- ')
  .replace(/<(th|td)[^>]*>/g, ' | ')
  .replace(/<\/(p|div|tr|ul|ol|table|section|details|figure|li)>/g, '\n')
  .replace(/<br\s*\/?>/g, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).filter((l, i, a) => l || (a[i - 1] || '').trim())
  .join('\n').replace(/\n{3,}/g, '\n\n').trim();

const group = (title, list) => `## ${title}\n\n${list.map((p) => `- [${p.llmsTitle || p.title}](${abs(p.path)}): ${p.description}`).join('\n')}\n`;
const byType = (t) => indexable.filter((p) => p.type === t);
const llms = `# CCAI — هوش مصنوعی مداربسته (Close Circuit Artificial Intelligence)

> CCAI is an Iranian AI video analytics system for CCTV cameras. It connects to a site's existing cameras and NVR/DVR recorders, processes video on-premises with computer vision models, detects events in real time and in recorded footage, and delivers alerts (SMS or common messengers) and reports. Website language: Persian (fa-IR).

> CCAI (هوش مصنوعی مداربسته) سامانه‌ای برای تحلیل هوشمند تصاویر دوربین‌های مداربسته با هوش مصنوعی و بینایی ماشین است. CCAI به دوربین‌ها و دستگاه‌های ضبط موجود متصل می‌شود، تصاویر را در محل مشتری پردازش می‌کند و رخدادهای مهم را به‌صورت لحظه‌ای و از ویدیوهای ضبط‌شده تشخیص می‌دهد.

Key facts (as published on cc-ai.ir):
- Brand tagline: "${site.slogan.en}" (Persian: «${site.slogan.fa}»). Meaning: a conventional CCTV system records video; CCAI analyses the video streams and detects the events configured for each project.
- Current capabilities: object detection and classification, face detection and recognition (including facial expression), license plate recognition (ANPR/LPR), pose estimation (fall detection, fights, specific gestures), image segmentation, restricted-zone/intrusion detection, real-time alerts, historical (recorded) video analysis, reporting.
- Project-based applications (require per-site data and tuning): PPE/helmet detection, defined suspicious-behaviour scenarios, traffic and vehicle analytics, visual defect detection, custom events.
- Not part of the announced feature set (feasibility review only): fire and smoke detection, people/queue counting, vehicle counting, general anomaly detection, line crossing, loitering, abandoned-object detection.
- Use cases: perimeter and restricted-zone security; access control; workplace safety and PPE; parking and vehicle access; warehouse security; traffic monitoring; fall detection in care settings; centralized multi-site monitoring.
- Industries: office buildings and access control, retail, construction, manufacturing, transportation/parking, healthcare, warehousing and logistics, oil/gas/petrochemical, energy and critical infrastructure.
- Deployment architectures: Edge (processing on site next to the cameras), Core (central processing server) or Hybrid. Connects to existing cameras and NVR/DVR recorders (RTSP/ONVIF). Video is analysed on the customer's premises.
- Pricing (USD): processing hardware, priced separately from the software licence — ${pricing.hardware.map((h) => h.kind === 'core' && typeof h.price !== 'number' ? `${h.name} (central processing): project-dependent, priced after a technical assessment` : `${h.name} ${h.kind === 'core' ? 'central server, up to ' : h.minChannels === 1 ? 'up to ' : `${h.minChannels}–`}${h.maxChannels} camera channels: $${h.price.toLocaleString('en-US')}`).join('; ')}${pricing.hardwarePriceBasis === 'reference' ? ' (reference prices of equivalent industrial edge AI computers, excluding shipping, import duty, taxes and supply costs; channel capacities are engineering estimates validated per project)' : ' (based on list prices of equivalent industrial edge AI computers, including international shipping, import duty, VAT and importer margin; channel capacities are engineering estimates validated per project)'}. Software is a perpetual licence priced per camera channel by the number and computational complexity of the selected events and the architecture, with graduated volume discounts; estimates are given as a range. First ${pricing.support.includedMonths} months of support included; afterwards annual support is estimated at ${Math.round(pricing.support.annualRate * 100)}% of the initial project value${pricing.approval.support === 'owner-approved' ? '' : ' (proposed rate, subject to final confirmation in the quotation)'}. Online estimator: ${site.url}/pricing-calculator/ (indicative estimates, not quotations).
- Team active since 1397 SH (2018/2019); based at the Nextra (نکسترا) innovation center, University of Tehran Technical Campus (old Mechanical Engineering faculty), North Kargar St., Tehran, Iran. Phone/Telegram: +98 933 526 2523.

${group('Main pages', indexable.filter((p) => ['home', 'page'].includes(p.type)))}
${group('Capabilities (قابلیت‌ها)', byType('capability'))}
${group('Use cases (راهکارها)', byType('usecase'))}
${group('Industries (کاربرد در صنایع)', byType('industry'))}
${group('Knowledge base (دانشنامه)', byType('article'))}
## Optional

- [Full text of the site for LLMs](${site.url}/llms-full.txt): all page content as plain text.
- [Sitemap](${site.url}/sitemap.xml)
`;
fs.writeFileSync(path.join(root, 'llms.txt'), llms);

const full = `# CCAI — هوش مصنوعی مداربسته — full site text
Source: ${site.url} — generated ${site.buildDate}. Persian (fa-IR).

${indexable.map((p) => `\n\n==============================\nURL: ${abs(p.path)}\nTitle: ${p.title}\n${p.datePublished ? `Published: ${p.datePublished}\n` : ''}Updated: ${p.dateModified || site.buildDate}\n==============================\n\n${toText(p.body)}`).join('')}
`;
fs.writeFileSync(path.join(root, 'llms-full.txt'), full);

// ---------- RSS ----------
const rfc822 = (d) => new Date(d + 'T08:00:00Z').toUTCString();
fs.writeFileSync(path.join(root, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>دانشنامه CCAI — هوش مصنوعی مداربسته</title>
<link>${site.url}/blog/</link>
<atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>
<description>مقالات تخصصی درباره تحلیل ویدیو با هوش مصنوعی، بینایی ماشین و دوربین مداربسته هوشمند</description>
<language>fa-IR</language>
<lastBuildDate>${rfc822(site.buildDate)}</lastBuildDate>
${articles.map((a) => `<item><title>${esc(a.h1)}</title><link>${abs(a.path)}</link><guid>${abs(a.path)}</guid><pubDate>${rfc822(a.datePublished)}</pubDate><description>${esc(a.description)}</description></item>`).join('\n')}
</channel>
</rss>
`);

// ---------- Web manifest ----------
fs.writeFileSync(path.join(root, 'site.webmanifest'), JSON.stringify({
  name: 'CCAI — هوش مصنوعی مداربسته', short_name: 'CCAI', lang: 'fa', dir: 'rtl', start_url: '/', display: 'browser',
  background_color: '#051526', theme_color: '#051526',
  icons: [{ src: '/assets/img/logo-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/img/logo-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2));

console.log(`Built ${pages.length} pages (${indexable.length} indexable).`);
