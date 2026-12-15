// /pricing/ and /pricing-calculator/. Every number comes from ./pricing.mjs; worked examples
// are computed with the same engine the browser runs (assets/js/estimate.js).
import { site, capabilities } from './site.mjs';
import { pricing as P, publicPricing } from './pricing.mjs';
import { estimate, usd as usdRaw } from '../../assets/js/estimate.js';
import { icon, badge, cta, faqList, faqSchema, capBySlug, capHref, abs, esc, fa } from '../lib.mjs';

const usd = (x) => `<bdi class="usd">${usdRaw(x)}</bdi>`;
const pct = (x) => `${fa(Math.round(x * 100))}٪`;
const hw = (id) => P.hardware.find((h) => h.id === id);
const edgeTiers = P.hardware.filter((h) => h.kind === 'edge');
const core = hw('core');
const corePriced = typeof core.price === 'number';
// Hardware price cell: a number, or the project-dependent label (Core without a standard price).
const hwPrice = (h) => typeof h.price === 'number' ? usd(h.price) : P.hardwareFa.coreProject;
const refBasis = P.hardwarePriceBasis === 'reference';
const coreText = corePriced ? `سرور Core ${usd(core.price)} (تا ${fa(core.maxChannels)} دوربین)` : `سخت‌افزار Core ${P.hardwareFa.coreProject}`;
const evLink = (e) => e.cap ? `<a href="${capHref(capBySlug(e.cap))}">${e.fa}</a>` : e.fa;

const hero = ({ crumbs, eyebrow, h1, lead, ctas = '' }) => `
<section class="page-hero">
  <div class="container">
    <nav class="breadcrumbs" aria-label="مسیر صفحه"><ol><li><a href="/">خانه</a></li>${crumbs.map(([t, h], i) => i === crumbs.length - 1 ? `<li aria-current="page">${t}</li>` : `<li><a href="${h}">${t}</a></li>`).join('')}</ol></nav>
    <p class="eyebrow">${eyebrow}</p>
    <h1>${h1}</h1>
    <p class="lead">${lead}</p>
    ${ctas}
  </div>
</section>`;

export const DISCLAIMER = 'این یک برآورد تقریبی پروژه است، نه پیش‌فاکتور نهایی. قیمت نهایی به ارزیابی فنی، منابع تصویر، رخدادهای موردنیاز، زیرساخت و شرایط خاص هر پروژه بستگی دارد.';

// ---------------------------------------------------------------- shared blocks
const hardwareTable = () => `<div class="table-wrap"><table>
  <thead><tr><th scope="col">پیکربندی</th><th scope="col">ظرفیت</th><th scope="col">مشخصات عمومی</th><th scope="col">${refBasis ? 'قیمت مرجع سخت‌افزار (هر واحد)' : 'قیمت سخت‌افزار (هر واحد)'}</th></tr></thead>
  <tbody>${P.hardware.map((h) => `<tr><th scope="row"><bdi>${h.name}</bdi><br><small>${h.fa}</small></th>
    <td>${h.kind === 'core' ? 'وابسته به پروژه*' : h.minChannels === 1 ? `تا ${fa(h.maxChannels)} کانال دوربین†` : `${fa(h.minChannels)} تا ${fa(h.maxChannels)} کانال دوربین†`}</td>
    <td>${h.spec.join('، ')}</td><td>${hwPrice(h)}</td></tr>`).join('')}</tbody>
</table></div>
<p class="small-note">† ${P.hardwareFa.capacityNote}</p>
<p class="small-note">* Core در هر استقراری لازم نیست. پیکربندی آن (یک سرور یا چند واحد پردازشی) به تعداد جریان‌ها، رخدادها، افزونگی و ذخیره‌سازی بستگی دارد و قیمتش پس از ارزیابی فنی تعیین می‌شود.</p>
<p class="small-note">${P.hardwareFa.basisNote} فهرست قطعات و سازنده سخت‌افزار جزو اطلاعات عمومی نیست.</p>`;

const archCards = () => `<div class="grid grid-3">${P.architectures.map((a) => `<div class="card reveal" id="arch-${a.id}">
  <div class="icon-box">${icon(a.id === 'edge' ? 'cpu' : a.id === 'core' ? 'server' : 'layers')}</div>
  <h3>${a.fa}</h3><p>${a.short}</p></div>`).join('')}</div>`;

// Full feature table: every service line of the old pricing table + every detection event,
// shown for every hardware configuration (features never disappear when the configuration changes).
const featureTable = () => {
  const cols = P.hardware;
  return `<div class="table-wrap"><table class="feature-table">
  <thead><tr><th scope="col">ویژگی یا رخداد</th>${cols.map((h) => `<th scope="col"><bdi>${h.name}</bdi></th>`).join('')}<th scope="col">وضعیت</th></tr></thead>
  <tbody>
    <tr class="group-row"><th scope="rowgroup" colspan="${cols.length + 2}">خدمات و امکانات سامانه</th></tr>
    ${P.included.map((f) => `<tr><th scope="row">${f}</th>${cols.map(() => '<td>✓</td>').join('')}<td>در همه پیکربندی‌ها</td></tr>`).join('')}
    <tr><th scope="row">پشتیبانی پس از ۶ ماه اول</th>${cols.map(() => `<td>${pct(P.support.annualRate)} سالانه${P.approval.support === 'owner-approved' ? '' : ` (${P.supportProposedFa.short})`}</td>`).join('')}<td>اختیاری</td></tr>
    ${P.categories.map((c) => `<tr class="group-row"><th scope="rowgroup" colspan="${cols.length + 2}">${c.fa}</th></tr>
    ${P.events.filter((e) => e.cat === c.id).map((e) => `<tr><th scope="row">${evLink(e)}</th>${cols.map(() => '<td>✓</td>').join('')}<td>${badge(e.status)}</td></tr>`).join('')}`).join('')}
  </tbody>
</table></div>
<p class="small-note">همه رخدادها در همه پیکربندی‌های سخت‌افزاری قابل انتخاب‌اند؛ پیکربندی فقط ظرفیت و قیمت را تغییر می‌دهد. رخدادهای «پروژه‌محور» و «پس از امکان‌سنجی» پیش از قرارداد روی تصاویر واقعی بررسی می‌شوند. ترکیب چند رخداد پیشرفته روی کانال‌های زیاد، در ارزیابی فنی از نظر ظرفیت تأیید می‌شود.</p>`;
};

const included = () => `<div class="grid grid-2">
  <div class="card"><h3>${icon('check')} در برآورد گنجانده شده</h3><ul class="checklist">${P.included.map((x) => `<li>${x}</li>`).join('')}<li>${corePriced ? 'سخت‌افزار پردازشی (Edge یا Core) متناسب با پیکربندی' : 'سخت‌افزار پردازشی Edge متناسب با پیکربندی (سخت‌افزار Core پس از ارزیابی فنی)'}</li></ul></div>
  <div class="card"><h3>${icon('x')} در برآورد گنجانده نشده (در پیش‌فاکتور جداگانه)</h3><ul>${P.excluded.map((x) => `<li>${x}</li>`).join('')}</ul></div>
</div>`;

// Worked examples computed with the live engine
const examples = [
  { label: 'ساختمان کوچک: ۴ دوربین، Edge، ورود به محدوده و شناسایی اشیاء', input: { channels: 4, architecture: 'edge', events: ['intrusion-detection', 'object-detection'] } },
  { label: 'ورودی اداری: ۸ دوربین، Edge، چهره + پلاک + ورود به محدوده', input: { channels: 8, architecture: 'edge', events: ['face-recognition', 'license-plate-recognition', 'intrusion-detection'] } },
  { label: 'کارخانه: ۳۰ دوربین، Core، ورود به محدوده + کلاه ایمنی + تشخیص سقوط + تحلیل آرشیو', input: { channels: 30, architecture: 'core', events: ['intrusion-detection', 'ppe-detection', 'pose-estimation', 'historical-analysis'] } },
].map((x) => ({ ...x, r: estimate(x.input, P) }));
const exampleTable = () => `<div class="table-wrap"><table>
  <thead><tr><th scope="col">نمونه</th><th scope="col">سخت‌افزار</th><th scope="col">لایسنس نرم‌افزار</th><th scope="col">برآورد اولیه پروژه</th><th scope="col">پشتیبانی سالانه پس از ۶ ماه</th></tr></thead>
  <tbody>${examples.map(({ label, r }) => `<tr><th scope="row">${label}</th>
    <td>${r.hardware.lines.map((l) => `${fa(l.count)}× <bdi>${l.name}</bdi>${l.projectBased ? ` (${P.hardwareFa.coreProject})` : ''}`).join(' + ')}${r.hardware.low ? `<br>${usd(r.hardware.low)}` : ''}</td>
    <td>${usd(r.software.low)} تا ${usd(r.software.high)}</td>
    <td><strong>${usd(r.initial.low)} تا ${usd(r.initial.high)}</strong>${r.initial.excludesProjectHardware ? '<br><small>بدون سخت‌افزار Core</small>' : ''}</td>
    <td>${usd(r.support.low)} تا ${usd(r.support.high)}</td></tr>`).join('')}</tbody>
</table></div>
<p class="small-note">نمونه‌ها با همان فرمول محاسبه‌گر و پارامترهای فعلی محاسبه شده‌اند و برآورد تقریبی‌اند، نه پیش‌فاکتور.${corePriced ? '' : ' در نمونه‌های Core، سخت‌افزار Core در جمع نیامده و پس از ارزیابی فنی تعیین می‌شود.'}</p>`;

// ---------------------------------------------------------------- FAQ (visible on the page + FAQPage schema)
const maxEdge = edgeTiers[edgeTiers.length - 1];
export const pricingFaq = [
  ['تحلیل ویدیوی دوربین مداربسته با هوش مصنوعی چیست؟', 'استفاده از مدل‌های بینایی ماشین برای درک خودکار تصاویر دوربین‌ها: تشخیص افراد، چهره‌ها، خودروها، پلاک‌ها، حالات بدن و اشیاء و تبدیل آن‌ها به رخداد، هشدار و گزارش. <a href="/blog/what-is-ai-cctv-analytics/">توضیح کامل</a>'],
  ['تفاوت پردازش Edge و Core چیست؟', `در معماری Edge، واحدهای پردازشی کنار دوربین‌ها (در همان ساختمان یا سایت) تصاویر را تحلیل می‌کنند. در معماری Core، تصاویر همه دوربین‌ها به یک سرور پردازش مرکزی می‌رسد. معماری ترکیبی هر دو را به کار می‌برد. <a href="/blog/edge-core-hybrid-video-analytics-architecture/">مقایسه کامل</a>`],
  ['لایسنس نرم‌افزار چگونه محاسبه می‌شود؟', `لایسنس دائمی و یک‌باره است و به تعداد کانال دوربین، تعداد و پیچیدگی رخدادهای انتخابی و معماری بستگی دارد. هرچه دوربین‌ها و رخدادهای پیچیده‌تر بیشتر باشند، لایسنس گران‌تر است؛ برای کانال‌های بیشتر تخفیف حجمی پلکانی اعمال می‌شود. نتیجه به‌صورت بازه قیمت ارائه می‌شود.`],
  ['یک واحد Edge چند دوربین را پردازش می‌کند؟', `${edgeTiers.map((h) => `${h.name} ${h.minChannels === 1 ? `تا ${fa(h.maxChannels)}` : `${fa(h.minChannels)} تا ${fa(h.maxChannels)}`} کانال`).join('، ')}. برای بیش از ${fa(maxEdge.maxChannels)} کانال، چند واحد Edge به کار می‌رود و هیچ واحدی بیش از ظرفیت خودش بار نمی‌گیرد. ${P.hardwareFa.capacityNote}`],
  ['چه زمانی سرور Core لازم است؟', `وقتی تصاویر دوربین‌ها از قبل در یک اتاق سرور یا مرکز کنترل جمع می‌شوند، یا وقتی پردازش و پایش متمرکز برای چند ساختمان لازم است. Core برای هر پروژه‌ای لازم نیست؛ برای پروژه‌های کوچک، Edge معمولاً اقتصادی‌تر است. ${corePriced ? `ظرفیت مرجع Core تا ${fa(core.maxChannels)} کانال است.` : 'پیکربندی و قیمت سخت‌افزار Core به تعداد جریان‌ها، رخدادها، افزونگی و ذخیره‌سازی بستگی دارد و پس از ارزیابی فنی تعیین می‌شود.'}`],
  ['قیمت سخت‌افزار چگونه تعیین شده است؟', `${P.hardwareFa.basisNote} سخت‌افزار و لایسنس نرم‌افزار جداگانه محاسبه می‌شوند.`],
  ['چه عواملی هزینه تحلیل ویدیو با هوش مصنوعی را تعیین می‌کند؟', 'تعداد کانال‌های دوربین، تعداد و پیچیدگی رخدادها، معماری (Edge، Core یا ترکیبی)، نیاز به جمع‌آوری داده برای رخدادهای پروژه‌محور، یکپارچه‌سازی با سامانه‌های دیگر و شرایط نصب. <a href="/blog/ai-video-analytics-cost-factors/">راهنمای عوامل هزینه</a>'],
  ['آیا پشتیبانی اولیه در قیمت گنجانده شده است؟', `بله. ${fa(P.support.includedMonths)} ماه اول پشتیبانی پس از استقرار در برآورد اولیه گنجانده شده است. پس از آن، پشتیبانی و نگهداری سالانه برابر ${pct(P.support.annualRate)} ارزش اولیه پروژه (سخت‌افزار و لایسنس نرم‌افزار) برآورد می‌شود.${P.approval.support === 'owner-approved' ? '' : ` ${P.supportProposedFa.note}`} دامنه نهایی پشتیبانی تابع قرارداد است.`],
  ['آیا چند رخداد می‌تواند هم‌زمان روی یک دوربین فعال باشد؟', 'بله؛ می‌توانید چند رخداد را برای پروژه انتخاب کنید. هر رخداد بار پردازشی اضافه می‌کند و ترکیب نهایی رخدادها در هر دوربین، در ارزیابی فنی از نظر ظرفیت سخت‌افزار تأیید می‌شود.'],
  ['آیا CCAI با دوربین‌های مداربسته موجود کار می‌کند؟', 'بله. CCAI به دوربین‌ها و ضبط‌کننده‌های (NVR/DVR) برندهای مختلف متصل می‌شود. کیفیت و جانمایی هر دوربین برای قابلیت موردنظر بررسی می‌شود؛ برای برخی قابلیت‌ها مانند پلاک‌خوانی یا شناسایی چهره ممکن است جابه‌جایی یا دوربین تکمیلی لازم باشد. <a href="/blog/camera-requirements-for-ai-video-analytics/">الزامات دوربین</a>'],
  ['برای بیش از ۴۸ دوربین چه باید کرد؟', `برآورد خودکار تا ${fa(P.maxChannels)} کانال انجام می‌شود. برای پروژه‌های بزرگ‌تر، طراحی سخت‌افزار و قیمت در ارزیابی فنی اختصاصی تعیین می‌شود. از طریق <a href="${site.demoHref}">درخواست ارزیابی</a> یا تماس با ${site.phoneDisplay} اقدام کنید.`],
];

// ================================================================ /pricing/
const pricingPage = {
  path: '/pricing/', type: 'page',
  title: 'قیمت هوش مصنوعی مداربسته CCAI؛ سخت‌افزار، لایسنس و پشتیبانی (دلار)',
  description: `قیمت‌گذاری CCAI به دلار: سخت‌افزار Edge از ${usdRaw(hw('edge-s').price)}${corePriced ? ` تا سرور Core ${usdRaw(core.price)}` : '، Core وابسته به پروژه'}، لایسنس دائمی نرم‌افزار بر اساس تعداد دوربین و رخدادها، ${P.support.includedMonths} ماه پشتیبانی رایگان و محاسبه‌گر برآورد هزینه پروژه.`,
  breadcrumbs: [['قیمت', '/pricing/']],
  body: `${hero({ crumbs: [['قیمت', '/pricing/']], eyebrow: '<span class="en">Pricing (USD)</span>', h1: 'قیمت هوش مصنوعی مداربسته CCAI',
    lead: 'هزینه هر پروژه از چهار جزء شفاف تشکیل می‌شود: سخت‌افزار پردازشی، لایسنس دائمی نرم‌افزار، برآورد اولیه کل پروژه و پشتیبانی سالانه پس از ۶ ماه اول. همه مبالغ به دلار آمریکا هستند.',
    ctas: `<div class="btn-row"><a class="btn btn-primary" href="/pricing-calculator/">محاسبه برآورد هزینه پروژه ${icon('arrow')}</a><a class="btn btn-ghost" href="${site.demoHref}">درخواست ارزیابی و پیش‌فاکتور</a></div>` })}
<section class="section">
  <div class="container">
    <div class="answer-box" style="max-width:900px"><span class="label">قیمت در یک نگاه</span>
      <p>سخت‌افزار Edge از ${usd(hw('edge-s').price)} (تا ${fa(hw('edge-s').maxChannels)} دوربین) و ${coreText}. لایسنس نرم‌افزار دائمی است و با تعداد دوربین‌ها و پیچیدگی رخدادهای انتخابی تغییر می‌کند. ${fa(P.support.includedMonths)} ماه اول پشتیبانی رایگان است و پس از آن، پشتیبانی سالانه ${pct(P.support.annualRate)} ارزش اولیه پروژه است${P.approval.support === 'owner-approved' ? '' : ` (${P.supportProposedFa.short})`}. برای برآورد پروژه خودتان از <a href="/pricing-calculator/">محاسبه‌گر</a> استفاده کنید.</p></div>
    <h2 style="font-size:1.35rem;margin-top:8px">اجزای قیمت هر پروژه</h2>
    <ol class="steps reveal" aria-label="اجزای قیمت پروژه">
      <li><h3>سخت‌افزار</h3><p>واحدهای Edge یا Core، متناسب با تعداد دوربین‌ها و معماری؛ جدا از لایسنس محاسبه می‌شود.</p></li>
      <li><h3>لایسنس نرم‌افزار</h3><p>دائمی؛ بر اساس تعداد کانال، رخدادها و پیچیدگی آن‌ها.</p></li>
      <li><h3>برآورد اولیه پروژه</h3><p>جمع سخت‌افزار و لایسنس، به‌صورت بازه قیمت.</p></li>
      <li><h3>پشتیبانی سالانه</h3><p>${fa(P.support.includedMonths)} ماه اول رایگان؛ سپس ${pct(P.support.annualRate)} ارزش اولیه در سال${P.approval.support === 'owner-approved' ? '' : ` (${P.supportProposedFa.short})`}.</p></li>
    </ol>
  </div>
</section>
<section class="section soft" id="hardware">
  <div class="container">
    <div class="section-head"><h2>سخت‌افزار پردازشی</h2><p>پیکربندی سخت‌افزار از تعداد دوربین‌ها و معماری تعیین می‌شود. قیمت‌ها برای هر واحد است و مبنای آن‌ها زیر جدول آمده است.</p></div>
    ${hardwareTable()}
  </div>
</section>
<section class="section" id="architectures">
  <div class="container">
    <div class="section-head"><h2>معماری استقرار: Edge، Core یا ترکیبی</h2><p>معماری تعیین می‌کند تصاویر کجا پردازش شوند و چه سخت‌افزاری لازم است.</p></div>
    ${archCards()}
    <div class="prose" style="margin-top:28px">
      <h3>قواعد تعیین سخت‌افزار</h3>
      <ul>
        <li><strong>Edge:</strong> ${edgeTiers.map((h) => `${h.minChannels === 1 ? `تا ${fa(h.maxChannels)}` : `${fa(h.minChannels)} تا ${fa(h.maxChannels)}`} دوربین ← <bdi>${h.name}</bdi>`).join('؛ ')}. بیش از ${fa(maxEdge.maxChannels)} دوربین ← به تعداد لازم <bdi>${maxEdge.name}</bdi> و یک واحد کوچک‌تر برای باقی‌مانده. مثلاً ۱۷ دوربین = <bdi>Edge L</bdi> + <bdi>Edge S</bdi>.</li>
        <li><strong>Core:</strong> ${corePriced ? `یک سرور Core تا ${fa(core.maxChannels)} دوربین.` : 'یک سرور یا چند واحد پردازشی، بسته به تعداد جریان‌ها، رخدادها و افزونگی؛ سخت‌افزار Core پس از ارزیابی فنی قیمت‌گذاری می‌شود و برآورد خودکار آن را در جمع نمی‌آورد.'}</li>
        <li><strong>ترکیبی:</strong> واحدهای Edge برای دوربین‌هایی که در محل پردازش می‌شوند و Core اگر بخشی از دوربین‌ها به‌صورت مرکزی پردازش شوند. ${corePriced ? 'اگر همه دوربین‌ها در Edge پردازش شوند، Core اختیاری است و برآورد به‌صورت بازه (بدون و با Core) نشان داده می‌شود.' : 'اگر همه دوربین‌ها در Edge پردازش شوند، Core اختیاری است؛ پایش متمرکز ممکن است روی سرور موجود شما اجرا شود.'}</li>
        <li><strong>ظرفیت:</strong> ${P.hardwareFa.capacityNote} رخدادهای پیشرفته بار پردازشی بیشتری دارند و ممکن است واحد بزرگ‌تر یا واحد بیشتری لازم کنند.</li>
        <li>بیش از ${fa(P.maxChannels)} دوربین: ارزیابی فنی اختصاصی.</li>
      </ul>
      <p>برآورد خودکار فرض می‌کند دوربین‌ها در یک محل‌اند. در پروژه‌های چندسایتی، هر سایت واحد Edge خودش را لازم دارد و پیکربندی نهایی در ارزیابی فنی تعیین می‌شود. توضیح فنی بیشتر: <a href="/technology/#architectures">فناوری و معماری</a>.</p>
    </div>
  </div>
</section>
<section class="section soft" id="software">
  <div class="container prose">
    <h2>لایسنس نرم‌افزار چگونه قیمت‌گذاری می‌شود؟</h2>
    <p>لایسنس نرم‌افزار CCAI <strong>دائمی</strong> است و یک بار پرداخت می‌شود. مبلغ آن به این متغیرها بستگی دارد:</p>
    <ul class="checklist">
      <li><strong>تعداد کانال‌های دوربین:</strong> هر کانال یک هزینه پایه پلتفرم (دریافت تصویر، موتور رخداد، هشدار و گزارش) دارد.</li>
      <li><strong>رخدادهای انتخابی:</strong> هر رخداد به هزینه هر کانال اضافه می‌شود؛ رخدادهای پیچیده‌تر از نظر پردازشی (مانند شناسایی چهره یا تحلیل حالت بدن) گران‌ترند.</li>
      <li><strong>ترکیب رخدادها:</strong> از رخداد چهارم به بعد، به دلیل استفاده مشترک از پردازش پایه، با ضریب کمتری محاسبه می‌شوند.</li>
      <li><strong>تخفیف حجمی پلکانی:</strong> کانال‌های بیشتر با ضریب کمتری محاسبه می‌شوند؛ پلکانی، تا اضافه شدن یک دوربین هرگز قیمت را کم نکند.</li>
      <li><strong>معماری:</strong> معماری ترکیبی به دلیل هماهنگی چند گره پردازشی، ضریب کمی بالاتر دارد.</li>
      <li><strong>عدم قطعیت:</strong> اگر رخداد پروژه‌محور یا نیازمند امکان‌سنجی انتخاب شود، سقف بازه بالاتر می‌رود.</li>
    </ul>
    <p>نتیجه یک <strong>بازه قیمت</strong> است، نه عدد قطعی. توضیح کامل در راهنمای <a href="/blog/ai-video-analytics-cost-factors/">عوامل هزینه تحلیل ویدیو با هوش مصنوعی</a>.</p>
    <h3>نمونه برآوردها</h3>
    ${exampleTable()}
  </div>
</section>
<section class="section" id="support">
  <div class="container prose">
    <h2>پشتیبانی و نگهداری</h2>
    <ul>
      <li><strong>${fa(P.support.includedMonths)} ماه اول پس از استقرار:</strong> در برآورد اولیه گنجانده شده است.</li>
      <li><strong>پس از آن:</strong> پشتیبانی و نگهداری سالانه برابر ${pct(P.support.annualRate)} ارزش اولیه پروژه (سخت‌افزار + لایسنس نرم‌افزار) در سال؛ مرکب نیست و هر سال روی همان مبنا محاسبه می‌شود.${P.approval.support === 'owner-approved' ? '' : ` ${P.supportProposedFa.note}`}</li>
      <li>سامانه‌های هوش مصنوعی به پایش و به‌روزرسانی مدل‌ها نیاز دارند، چون نور، فصل و چیدمان محیط تغییر می‌کند. دامنه نهایی پشتیبانی تابع قرارداد است.</li>
    </ul>
  </div>
</section>
<section class="section soft" id="features">
  <div class="container">
    <div class="section-head"><h2>جدول کامل امکانات و رخدادها</h2><p>همه خدمات سامانه و همه رخدادهای قابل انتخاب، در همه پیکربندی‌ها.</p></div>
    ${featureTable()}
  </div>
</section>
<section class="section" id="included">
  <div class="container">
    <div class="section-head"><h2>چه چیزی در برآورد هست و چه چیزی نیست؟</h2></div>
    ${included()}
    <p class="note-box" style="margin-top:24px">${DISCLAIMER}</p>
  </div>
</section>
<section class="section soft">
  <div class="container narrow">
    <div class="section-head center"><h2>پرسش‌های مربوط به قیمت</h2></div>
    ${faqList(pricingFaq)}
  </div>
</section>
${cta({ title: 'برآورد هزینه پروژه خودتان را ببینید', text: 'تعداد دوربین‌ها، معماری و رخدادها را انتخاب کنید تا برآورد سخت‌افزار، لایسنس، کل پروژه و پشتیبانی سالانه را ببینید.', primary: ['محاسبه برآورد هزینه', '/pricing-calculator/'], secondary: ['درخواست ارزیابی و پیش‌فاکتور', site.demoHref] })}`,
  schema: [
    { '@type': 'SoftwareApplication', '@id': `${site.url}/#software`, name: 'CCAI', alternateName: 'هوش مصنوعی مداربسته', applicationCategory: 'SecurityApplication', operatingSystem: 'On-premises appliance',
      description: 'سامانه تحلیل ویدیوی دوربین مداربسته با هوش مصنوعی؛ لایسنس دائمی بر اساس تعداد کانال و رخدادها.', publisher: { '@id': `${site.url}/#organization` }, url: abs('/pricing/') },
    { '@type': 'ItemList', '@id': `${abs('/pricing/')}#hardware`, name: 'پیکربندی‌های سخت‌افزاری CCAI',
      itemListElement: P.hardware.map((h, i) => ({ '@type': 'ListItem', position: i + 1, item: {
        '@type': 'Product', '@id': `${abs('/pricing/')}#${h.id}`, name: `CCAI ${h.name}`, description: `${h.fa}؛ ${h.kind === 'core' ? 'ظرفیت وابسته به پروژه' : `${h.minChannels === 1 ? 'تا' : `${h.minChannels} تا`} ${h.maxChannels} کانال دوربین (برآورد مهندسی)`}؛ ${h.spec.join('، ')}`,
        ...(typeof h.price === 'number' ? { offers: { '@type': 'Offer', price: h.price, priceCurrency: 'USD', url: abs('/pricing/#hardware'), seller: { '@id': `${site.url}/#organization` } } } : {}) } })) },
    { ...faqSchema(pricingFaq, `${abs('/pricing/')}#faq`), isPartOf: { '@id': `${abs('/pricing/')}#webpage` } },
  ],
};

// ================================================================ /pricing-calculator/
const cfgJson = JSON.stringify({ pricing: publicPricing(), form: { base: site.demoForm, fields: site.demoFormFields }, phone: site.phoneIntl }).replace(/</g, '\\u003c');

const eventFieldsets = () => P.categories.map((c) => `
<fieldset class="ev-group" data-cat="${c.id}">
  <legend>${c.fa}</legend>
  <div class="ev-tools"><button type="button" class="link-btn" data-select="${c.id}">انتخاب همه</button><button type="button" class="link-btn" data-clear="${c.id}">حذف انتخاب</button></div>
  ${P.events.filter((e) => e.cat === c.id).map((e) => `<label class="ev">
    <input type="checkbox" name="events" value="${e.id}"${['intrusion-detection'].includes(e.id) ? ' checked' : ''}>
    <span class="ev-name">${e.fa}</span> ${badge(e.status)}
    ${e.note ? `<span class="ev-note">${e.note}</span>` : ''}
  </label>`).join('')}
</fieldset>`).join('');

const calcPage = {
  path: '/pricing-calculator/', type: 'page',
  title: 'محاسبه‌گر برآورد هزینه هوش مصنوعی مداربسته (دلار) | CCAI',
  description: 'برآورد آنلاین هزینه هوش مصنوعی مداربسته به دلار: تعداد دوربین، معماری Edge، Core یا ترکیبی و رخدادها را انتخاب کنید و بازه قیمت سخت‌افزار، لایسنس و پشتیبانی را ببینید.',
  breadcrumbs: [['قیمت', '/pricing/'], ['محاسبه‌گر برآورد هزینه', '/pricing-calculator/']],
  scripts: ['calculator'],
  body: `${hero({ crumbs: [['قیمت', '/pricing/'], ['محاسبه‌گر برآورد هزینه', '/pricing-calculator/']], eyebrow: '<span class="en">Project Cost Estimator (USD)</span>',
    h1: 'محاسبه‌گر برآورد هزینه پروژه هوش مصنوعی مداربسته',
    lead: 'در سه گام، برآورد اولیه دلاری پروژه‌تان را ببینید: تعداد دوربین، معماری و رخدادها. برای دیدن برآورد، هیچ اطلاعات تماسی لازم نیست.' })}
<section class="section tight">
  <div class="container">
    <p class="note-box" role="note">${DISCLAIMER}</p>
    <noscript><p class="note-box">برای محاسبه خودکار، جاوااسکریپت مرورگر را فعال کنید. جدول سخت‌افزار، قواعد محاسبه و نمونه برآوردها در همین صفحه و در <a href="/pricing/">صفحه قیمت</a> آمده است.</p></noscript>
    <div class="calc" id="calc" data-engine="/assets/js/estimate.js?v=${'%ENGINE_VER%'}">
      <form class="calc-form" id="calc-form" novalidate>
        <section class="calc-step" aria-labelledby="s1">
          <h2 id="s1"><span class="step-n">۱</span> تعداد دوربین‌ها</h2>
          <label for="channels">تعداد کانال‌های دوربین که هم‌زمان تحلیل می‌شوند</label>
          <div class="num-row">
            <input id="channels" name="channels" type="number" inputmode="numeric" min="${P.minChannels}" step="1" value="8" required aria-describedby="channels-help channels-err">
            <input id="channels-range" type="range" min="${P.minChannels}" max="${P.maxChannels}" value="8" aria-label="تعداد دوربین (اسلایدر)">
          </div>
          <p id="channels-help" class="help">منظور، دوربین‌هایی است که سامانه تصاویرشان را هم‌زمان تحلیل می‌کند (نه کل دوربین‌های مجموعه). برآورد خودکار تا ${fa(P.maxChannels)} کانال.</p>
          <p id="channels-err" class="field-err" aria-live="polite"></p>
        </section>
        <section class="calc-step" aria-labelledby="s2">
          <h2 id="s2"><span class="step-n">۲</span> معماری استقرار</h2>
          <div class="arch-options" role="radiogroup" aria-labelledby="s2">
            ${P.architectures.map((a, i) => `<label class="arch-opt"><input type="radio" name="architecture" value="${a.id}"${i === 0 ? ' checked' : ''}><span class="arch-title">${a.fa}</span><span class="arch-desc">${a.short}</span></label>`).join('')}
          </div>
          <div class="hybrid-row" id="hybrid-row" hidden>
            <label for="edgeChannels">چند کانال در Edge (محل) پردازش شوند؟ باقی‌مانده در Core پردازش می‌شود.</label>
            <input id="edgeChannels" name="edgeChannels" type="number" inputmode="numeric" min="1" step="1" value="4" aria-describedby="edge-err">
            <p id="edge-err" class="field-err" aria-live="polite"></p>
          </div>
        </section>
        <section class="calc-step" aria-labelledby="s3">
          <h2 id="s3"><span class="step-n">۳</span> رخدادهای موردنیاز</h2>
          <p class="help">هر تعداد رخداد را می‌توانید انتخاب کنید. همه رخدادها در همه پیکربندی‌ها در دسترس‌اند و فقط قیمت تغییر می‌کند. <a href="/capabilities/">راهنمای وضعیت‌ها</a></p>
          <div class="ev-tools all"><button type="button" class="link-btn" data-select="*">انتخاب همه رخدادها</button><button type="button" class="link-btn" data-clear="*">حذف همه</button></div>
          ${eventFieldsets()}
          <p id="events-err" class="field-err" aria-live="polite"></p>
        </section>
        <section class="calc-step" aria-labelledby="s4">
          <h2 id="s4"><span class="step-n">۴</span> توضیح پروژه <small>(اختیاری)</small></h2>
          <label for="project">نوع محل، شرایط دوربین‌ها یا هر نکته دیگر</label>
          <textarea id="project" name="project" rows="3" maxlength="800"></textarea>
        </section>
      </form>
      <aside class="calc-result" aria-labelledby="res-title">
        <div class="result-card" id="result" aria-live="polite">
          <h2 id="res-title">برآورد شما</h2>
          <p class="help">برای دیدن برآورد، گزینه‌ها را انتخاب کنید.</p>
        </div>
      </aside>
    </div>
    <div class="lead-box" id="lead" hidden>
      <h2>درخواست پیش‌فاکتور دقیق</h2>
      <p>مشخصات زیر همراه با برآورد شما در فرم درخواست CCAI (Google Forms) قرار می‌گیرد. فرم در زبانه جدید باز می‌شود؛ پرسش‌های باقی‌مانده را کامل کنید. <strong>درخواست شما فقط پس از زدن دکمه «ارسال» در همان فرم ثبت می‌شود.</strong> این فرم شماره موبایل را الزامی می‌داند. ثبت فرم درخواست پیگیری است، نه پیش‌فاکتور قطعی یا خرید.</p>
      <form id="lead-form" novalidate>
        <div class="lead-grid">
          <div><label for="l-name">نام و نام خانوادگی *</label><input id="l-name" name="name" required autocomplete="name"></div>
          <div><label for="l-company">نام شرکت یا مجموعه</label><input id="l-company" name="company" autocomplete="organization"></div>
          <div><label for="l-email">ایمیل *</label><input id="l-email" name="email" type="email" required autocomplete="email" dir="ltr"></div>
          <div><label for="l-phone">تلفن (اختیاری در این مرحله)</label><input id="l-phone" name="phone" type="tel" autocomplete="tel" dir="ltr" inputmode="tel"></div>
        </div>
        <p id="lead-err" class="field-err" aria-live="polite"></p>
        <div class="btn-row">
          <button class="btn btn-primary" type="submit">تکمیل اطلاعات درخواست ${icon('arrow')}</button>
          <button class="btn btn-outline" type="button" id="copy-summary">کپی خلاصه برآورد</button>
          <a class="btn btn-outline" href="tel:${site.phoneIntl}">${icon('phone')} تماس تلفنی</a>
        </div>
        <p id="lead-status" class="lead-status" aria-live="polite"></p>
      </form>
    </div>
    <script type="application/json" id="pricing-config">${cfgJson}</script>
  </div>
</section>
<section class="section soft">
  <div class="container prose">
    <h2>این برآورد چگونه محاسبه می‌شود؟</h2>
    <ol>
      <li><strong>سخت‌افزار:</strong> از تعداد دوربین‌ها و معماری، جدا از لایسنس. ${edgeTiers.map((h) => `<bdi>${h.name}</bdi> ${usd(h.price)}`).join('، ')} و <bdi>Core</bdi> ${hwPrice(core)}. ${P.hardwareFa.basisNote} جزئیات در <a href="/pricing/#architectures">قواعد تعیین سخت‌افزار</a>.</li>
      <li><strong>لایسنس نرم‌افزار:</strong> هزینه پایه هر کانال به‌علاوه رخدادهای انتخابی بر اساس پیچیدگی، با تخفیف حجمی پلکانی و ضریب معماری. نتیجه به‌صورت بازه: کف ${pct(P.range.low)} و سقف ${pct(P.range.high)} مقدار محاسبه‌شده؛ با رخدادهای پروژه‌محور یا نیازمند امکان‌سنجی، سقف ${pct(P.range.high + P.range.uncertaintyHighAdd)}. حداقل لایسنس هر پروژه ${usd(P.software.projectMinimum)}.</li>
      <li><strong>برآورد اولیه پروژه:</strong> سخت‌افزار + لایسنس نرم‌افزار${corePriced ? '' : '؛ وقتی Core در پیکربندی باشد، سخت‌افزار Core در این جمع نیست'}.</li>
      <li><strong>پشتیبانی سالانه:</strong> ${fa(P.support.includedMonths)} ماه اول رایگان؛ سپس ${pct(P.support.annualRate)} برآورد اولیه پروژه در سال (غیرمرکب${P.approval.support === 'owner-approved' ? '' : `؛ نرخ ${P.supportProposedFa.short}`}).</li>
    </ol>
    <h3>نمونه برآوردها</h3>
    ${exampleTable()}
    <h2>چه چیزی در برآورد هست و چه چیزی نیست؟</h2>
    ${included()}
    <h2>سخت‌افزار پردازشی</h2>
    ${hardwareTable()}
    <h2>معماری‌ها</h2>
    ${archCards()}
    <p>برای انتخاب رخدادها، توضیح هر قابلیت را ببینید: ${capabilities.map((c) => `<a href="${capHref(c)}">${c.name}</a>`).join('، ')}. برای سناریوهای ترکیبی، <a href="/use-cases/">راهکارها</a> را ببینید.</p>
  </div>
</section>
<section class="section">
  <div class="container narrow">
    <div class="section-head center"><h2>پرسش‌های متداول درباره برآورد هزینه</h2></div>
    ${faqList(pricingFaq)}
  </div>
</section>
${cta({ title: 'برآورد دقیق‌تر می‌خواهید؟', text: 'با تصاویر نمونه دوربین‌ها و شرح نیازتان، ارزیابی فنی و پیش‌فاکتور دقیق دریافت کنید.', primary: ['درخواست ارزیابی و پیش‌فاکتور', site.demoHref], secondary: ['صفحه قیمت', '/pricing/'] })}`,
  schema: [
    { '@type': 'WebApplication', '@id': `${abs('/pricing-calculator/')}#app`, name: 'محاسبه‌گر برآورد هزینه CCAI', applicationCategory: 'BusinessApplication', operatingSystem: 'Any (web browser)',
      isAccessibleForFree: true, inLanguage: 'fa-IR', publisher: { '@id': `${site.url}/#organization` }, url: abs('/pricing-calculator/') },
    { ...faqSchema(pricingFaq, `${abs('/pricing-calculator/')}#faq`), isPartOf: { '@id': `${abs('/pricing-calculator/')}#webpage` } },
  ],
};

export default [pricingPage, calcPage];
