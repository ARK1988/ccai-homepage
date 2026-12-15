// Shared helpers: icons, small HTML components, escaping.
import { site, capabilities, industries } from './content/site.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
export const abs = (p) => site.url + p;

// ---------- Icons (inline SVG sprite; stroke icons on a 24px grid) ----------
const P = (d) => d.split('|').map((x) => x.startsWith('<') ? x : `<path d="${x}"/>`).join('');
const ICONS = {
  cctv: P('M16.75 12h3.63a1 1 0 0 1 .9 1.45l-2.04 4.07a1 1 0 0 1-1.7.13l-2.13-2.97|M17.1 9.05a1 1 0 0 1 .45 1.34l-3.1 6.21a1 1 0 0 1-1.35.45L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z|M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15|M2 21v-4|M7 9h.01'),
  scan: P('M3 7V5a2 2 0 0 1 2-2h2|M17 3h2a2 2 0 0 1 2 2v2|M21 17v2a2 2 0 0 1-2 2h-2|M7 21H5a2 2 0 0 1-2-2v-2|<rect x="7" y="7" width="10" height="10" rx="1.5"/>'),
  face: P('M3 7V5a2 2 0 0 1 2-2h2|M17 3h2a2 2 0 0 1 2 2v2|M21 17v2a2 2 0 0 1-2 2h-2|M7 21H5a2 2 0 0 1-2-2v-2|M8 14s1.5 2 4 2 4-2 4-2|M9 9h.01|M15 9h.01'),
  plate: P('<rect x="2" y="6" width="20" height="12" rx="2"/>|M6 12h2|M10 12h4|M16 12h2|M2 9h20'),
  car: P('M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2|<circle cx="7" cy="17" r="2"/>|M9 17h6|<circle cx="17" cy="17" r="2"/>'),
  pose: P('<circle cx="12" cy="4.5" r="2"/>|M12 7.5V13l-3 7.5|M12 13l3 7.5|M6.5 10.5 12 9l5.5 1.5'),
  layers: P('m12 2 9 5-9 5-9-5z|m3 12 9 5 9-5|m3 17 9 5 9-5'),
  zone: P('<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 3"/>|<circle cx="12" cy="9" r="2"/>|M12 11v4l-2 3|M12 15l2 3'),
  shield: P('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z|m9 12 2 2 4-4'),
  bell: P('M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9|M10.3 21a1.94 1.94 0 0 0 3.4 0'),
  chart: P('M3 3v18h18|m7 15 4-5 4 3 5-7'),
  plug: P('M12 22v-5|M9 8V2|M15 8V2|M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z'),
  scale: P('M15 3h6v6|M9 21H3v-6|m21 3-7 7|m3 21 7-7'),
  code: P('m16 18 6-6-6-6|m8 6-6 6 6 6'),
  support: P('<circle cx="12" cy="12" r="10"/>|<circle cx="12" cy="12" r="4"/>|m4.9 4.9 4.3 4.3|m14.8 14.8 4.3 4.3|m14.8 9.2 4.3-4.3|m4.9 19.1 4.3-4.3'),
  server: P('<rect x="2" y="3" width="20" height="8" rx="2"/>|<rect x="2" y="13" width="20" height="8" rx="2"/>|M6 7h.01|M6 17h.01'),
  cpu: P('<rect x="4" y="4" width="16" height="16" rx="2"/>|<rect x="9" y="9" width="6" height="6"/>|M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3'),
  history: P('M3 12a9 9 0 1 0 3-6.7L3 8|M3 3v5h5|M12 7v5l4 2'),
  lock: P('<rect x="3" y="11" width="18" height="11" rx="2"/>|M7 11V7a5 5 0 0 1 10 0v4'),
  check: P('M20 6 9 17l-5-5'),
  arrow: P('M19 12H5|m12 19-7-7 7-7'),
  phone: P('M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z'),
  pin: P('M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z|<circle cx="12" cy="10" r="3"/>'),
  send: P('m22 2-7 20-4-9-9-4z|M22 2 11 13'),
  building: P('<rect x="4" y="2" width="16" height="20" rx="2"/>|M9 22v-4h6v4|M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01'),
  cart: P('<circle cx="8" cy="21" r="1"/>|<circle cx="19" cy="21" r="1"/>|M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12'),
  hardhat: P('M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1z|M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5|M4 15v-3a6 6 0 0 1 6-6|M14 6a6 6 0 0 1 6 6v3'),
  factory: P('M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z|M17 18h1|M12 18h1|M7 18h1'),
  traffic: P('<rect x="7" y="2" width="10" height="20" rx="3"/>|<circle cx="12" cy="7" r="1.5"/>|<circle cx="12" cy="12" r="1.5"/>|<circle cx="12" cy="17" r="1.5"/>'),
  health: P('M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z|M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27'),
  warehouse: P('M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35z|M6 18h12|M6 14h12|<rect x="6" y="10" width="12" height="12"/>'),
  flame: P('M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z'),
  users: P('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|<circle cx="9" cy="7" r="4"/>|M22 21v-2a4 4 0 0 0-3-3.87|M16 3.13a4 4 0 0 1 0 7.75'),
  alert: P('m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3|M12 9v4|M12 17h.01'),
  eye: P('M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z|<circle cx="12" cy="12" r="3"/>'),
  zap: P('M13 2 3 14h9l-1 8 10-12h-9l1-8z'),
  menu: P('M4 6h16M4 12h16M4 18h16'),
  x: P('M18 6 6 18M6 6l12 12'),
  book: P('M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'),
  drop: P('M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z'),
  city: P('M3 21h18|M5 21V7l8-4v18|M19 21V11l-6-4|M9 9h.01M9 13h.01M9 17h.01'),
  sliders: P('M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'),
  clock: P('<circle cx="12" cy="12" r="10"/>|M12 6v6l4 2'),
  file: P('M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M16 13H8|M16 17H8|M10 9H8'),
  target: P('<circle cx="12" cy="12" r="10"/>|<circle cx="12" cy="12" r="6"/>|<circle cx="12" cy="12" r="2"/>'),
  infra: P('M12 2v20|M2 12h20|m4.9 4.9 14.2 14.2|m19.1 4.9-14.2 14.2|<circle cx="12" cy="12" r="4"/>'),
};
export const iconSprite = () => `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')}</svg>`;
export const icon = (name, cls = '') => {
  if (!ICONS[name]) throw new Error('Unknown icon ' + name);
  return `<svg class="i-${name}${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
};

// ---------- Components ----------
export const STATUS = {
  core: { label: 'قابلیت فعلی CCAI', cls: 'badge-core', schema: 'Available' },
  project: { label: 'پروژه‌محور (نیازمند آموزش/تنظیم برای هر محیط)', short: 'پروژه‌محور', cls: 'badge-project' },
  feasibility: { label: 'در صورت نیاز، پس از امکان‌سنجی', short: 'پس از امکان‌سنجی', cls: 'badge-feasibility' },
};
export const badge = (status, long = false) => `<span class="badge ${STATUS[status].cls}">${long ? STATUS[status].label : (STATUS[status].short || STATUS[status].label)}</span>`;

export const statusLegend = () => `<div class="legend" role="note"><strong>راهنمای وضعیت:</strong>
  <span>${badge('core')} در وب‌سایت CCAI به‌عنوان قابلیت فعلی معرفی شده است</span>
  <span>${badge('project')} برای هر محیط نیازمند جمع‌آوری داده و تنظیم مدل است</span>
  <span>${badge('feasibility')} جزو قابلیت‌های اعلام‌شده نیست؛ بر اساس نیاز پروژه بررسی می‌شود</span></div>`;

export const cta = ({ title = 'آماده‌اید دوربین‌های مداربسته خود را هوشمند کنید؟', text = 'شرایط محل، تعداد دوربین‌ها و رخدادهایی را که برایتان مهم است بگویید تا کارشناسان CCAI راهکار مناسب را بررسی و پیشنهاد کنند.', primary = ['درخواست دمو و مشاوره', '/demo/'], secondary = ['برآورد هزینه پروژه', '/pricing-calculator/'] } = {}) => `
<section class="section tight" aria-label="درخواست دمو">
  <div class="container">
    <div class="cta-band reveal">
      <div><h2>${title}</h2><p>${text}</p></div>
      <div class="btn-row">
        <a class="btn btn-primary" href="${primary[1]}">${primary[0]} ${icon('arrow')}</a>
        ${secondary ? `<a class="btn btn-ghost" href="${secondary[1]}">${secondary[0]}</a>` : ''}
      </div>
    </div>
  </div>
</section>`;

// FAQ: items = [[question, answerHtml], ...]
export const faqList = (items) => `<div class="faq">${items.map(([q, a]) => `
  <details><summary><h3>${q}</h3></summary><div class="faq-a">${a.trim().startsWith('<') ? a : `<p>${a}</p>`}</div></details>`).join('')}</div>`;

export const faqSchema = (items, id) => ({
  '@type': 'FAQPage', '@id': id,
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() } })),
});

export const scene = (slug, alt, { eager = false, sizes = '(max-width: 900px) 100vw, 560px', cls = '' } = {}) =>
  `<img class="${cls}" src="/assets/img/scenes/${slug}-640.webp" srcset="/assets/img/scenes/${slug}-640.webp 640w, /assets/img/scenes/${slug}-1280.webp 1280w" sizes="${sizes}" width="1280" height="896" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

export const video = (name, label) => `<video data-lazy muted loop playsinline preload="none" width="1280" height="720" poster="/assets/img/posters/${name}.webp" aria-label="${esc(label)}"><source data-src="/videos/${name}.mp4" type="video/mp4"></video>`;

export const capCard = (c) => `<div class="card linked reveal">
  <div class="icon-box">${icon(c.icon)}</div>
  ${badge(c.status)}
  <h3><a class="stretched" href="${capHref(c)}">${c.name}</a></h3>
  <p>${c.short}</p>
</div>`;

export const indCard = (i, { withImage = true } = {}) => `<div class="card linked reveal">
  ${withImage && i.image ? `<div class="card-media">${scene(i.image, i.imageAlt)}</div>` : `<div class="icon-box">${icon(i.icon)}</div>`}
  <h3><a class="stretched" href="${i.page ? `/industries/${i.slug}/` : `/industries/#${i.slug}`}">${i.name}</a></h3>
  <p>${i.short}</p>
</div>`;

export const capHref = (c) => c.page ? `/capabilities/${c.slug}/` : (c.href || `/capabilities/#${c.slug}`);
export const capBySlug = (s) => { const c = capabilities.find((x) => x.slug === s); if (!c) throw new Error('cap ' + s); return c; };
export const indBySlug = (s) => { const c = industries.find((x) => x.slug === s); if (!c) throw new Error('ind ' + s); return c; };
export const capLink = (s, text) => { const c = capBySlug(s); return `<a href="${capHref(c)}">${text || c.name}</a>`; };
export const indLink = (s, text) => { const c = indBySlug(s); return `<a href="${c.page ? `/industries/${c.slug}/` : `/industries/#${c.slug}`}">${text || c.name}</a>`; };

export const relatedList = (title, links) => `<div class="card"><h2>${title}</h2><ul>${links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`;
