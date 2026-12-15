import { site, capabilities, industries, useCases } from './site.mjs';
import { icon, badge, statusLegend, cta, faqList, faqSchema, video, scene, capBySlug, capHref, capLink, indLink, relatedList, abs, STATUS, esc } from '../lib.mjs';
import { details, media as newMedia, complexityNote } from './capability-details.mjs';

const serviceSchema = (c, description) => ({
  '@type': 'Service',
  '@id': `${abs(`/capabilities/${c.slug}/`)}#service`,
  name: c.name,
  alternateName: c.en,
  serviceType: c.en,
  description,
  provider: { '@id': `${site.url}/#organization` },
  areaServed: { '@type': 'Country', name: 'Iran' },
  url: abs(`/capabilities/${c.slug}/`),
});

const COMPLEXITY_FA = { basic: 'پایه', intermediate: 'متوسط', advanced: 'پیشرفته' };
const ucBySlug = (s) => { const u = useCases.find((x) => x.slug === s); if (!u) throw new Error('use case ' + s); return u; };

// "At a glance" panel used as hero media when a capability has no photo/video.
const glance = (c, d) => `<div class="vf-bar"><span>CCAI · ${c.en.toUpperCase()}</span><span>AT A GLANCE</span></div>
<div class="glance">
  <div class="icon-box">${icon(c.icon)}</div>
  <dl>
    <div><dt>وضعیت</dt><dd>${badge(c.status)}</dd></div>
    <div><dt>پیچیدگی پردازشی</dt><dd>${COMPLEXITY_FA[d.complexity]}</dd></div>
    <div><dt>معماری مناسب</dt><dd>Edge، Core یا ترکیبی</dd></div>
    <div><dt>منبع تصویر</dt><dd>دوربین یا ضبط‌کننده موجود (<span class="en">RTSP/ONVIF</span>)</dd></div>
  </dl>
</div>`;

// Sections shared by every capability page (problem first; the rest after the main content).
const problemSection = (d) => `<h2 id="problem">چه مسئله‌ای را حل می‌کند؟</h2><p>${d.problem}</p>`;
const detailSections = (c, d) => `
<h2 id="scenarios">سناریوهای واقعی</h2>
<ul>${d.scenarios.map((s) => `<li>${s}</li>`).join('')}</ul>

<h2 id="alerts">نمونه رخدادها و هشدارها</h2>
<div class="table-wrap"><table>
  <thead><tr><th scope="col">رخداد</th><th scope="col">آنچه اپراتور دریافت می‌کند</th></tr></thead>
  <tbody>${d.alerts.map(([e, o]) => `<tr><td>${e}</td><td>${o}</td></tr>`).join('')}</tbody>
</table></div>
<p class="small-note">هشدارها از طریق پیامک یا پیام‌رسان‌های رایج ارسال و همه رخدادها در گزارش‌ها ثبت می‌شوند. نمونه‌های بالا توضیحی‌اند؛ رخدادهای هر پروژه در ارزیابی فنی تعریف می‌شوند.</p>

<h2 id="camera">الزامات دوربین و نصب</h2>
<ul class="checklist">${d.camera.map((s) => `<li>${s}</li>`).join('')}</ul>
<p>راهنمای کامل‌تر را در مقاله <a href="/blog/camera-requirements-for-ai-video-analytics/">الزامات دوربین برای تحلیل ویدیو با هوش مصنوعی</a> بخوانید.</p>

<h2 id="deployment">ملاحظات استقرار: Edge، Core یا ترکیبی</h2>
<p>${d.deploy}</p>
<p><strong>پیچیدگی پردازشی: ${COMPLEXITY_FA[d.complexity]}.</strong> ${complexityNote[d.complexity]} این پیچیدگی در <a href="/pricing-calculator/">برآورد هزینه پروژه</a> هم لحاظ می‌شود. تفاوت معماری‌ها را در <a href="/technology/#architectures">فناوری و معماری CCAI</a> ببینید.</p>

<h2 id="limitations">محدودیت‌ها و هشدار کاذب</h2>
<ul>${d.limits.map((s) => `<li>${s}</li>`).join('')}</ul>
<p>هیچ سامانه بینایی ماشینی بدون خطا نیست. به همین دلیل CCAI عدد دقت کلی اعلام نمی‌کند و عملکرد هر قابلیت را روی تصاویر واقعی محیط شما می‌سنجد. بیشتر بخوانید: <a href="/blog/ai-video-analytics-limitations/">چالش‌ها و محدودیت‌های تحلیل ویدیو با هوش مصنوعی</a>.</p>

<h2 id="use-cases">راهکارهایی که از این قابلیت استفاده می‌کنند</h2>
<ul>${d.useCases.map((s) => { const u = ucBySlug(s); return `<li><a href="/use-cases/${s}/">${u.name}</a>: ${u.short}</li>`; }).join('')}</ul>`;

function capPage({ slug, title, description, lead, media, content, faq, relatedInd, relatedCap }) {
  const c = capBySlug(slug);
  const d = details[slug];
  const path = `/capabilities/${slug}/`;
  const body = `
<section class="page-hero with-media">
  <div class="container">
    <div>
      <nav class="breadcrumbs" aria-label="مسیر صفحه"><ol><li><a href="/">خانه</a></li><li><a href="/capabilities/">قابلیت‌ها</a></li><li aria-current="page">${c.name}</li></ol></nav>
      <p class="eyebrow"><span class="en">${c.en}</span></p>
      <h1>${c.h1 || title.split(' | ')[0]}</h1>
      <p class="lead">${lead}</p>
      <p>${badge(c.status, true)}</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="/demo/">${c.status === 'core' ? 'درخواست دمو این قابلیت' : 'درخواست امکان‌سنجی'} ${icon('arrow')}</a>
        <a class="btn btn-ghost" href="/pricing-calculator/">برآورد هزینه</a>
      </div>
    </div>
    <div class="viewfinder">${media || glance(c, d)}</div>
  </div>
</section>
<section class="section">
  <div class="container layout-aside">
    <article class="prose">
      ${content.replace(/(<\/div>)/, `$1\n${problemSection(d)}`)}
      ${detailSections(c, d)}
      <h2 id="faq">پرسش‌های متداول</h2>
      ${faqList(faq)}
      <p class="meta-line" style="color:var(--muted)">آخرین به‌روزرسانی: ۲۴ آذر ۱۴۰۵، نوشته تیم فنی CCAI</p>
    </article>
    <aside class="aside">
      ${relatedList('راهکارهای مرتبط', d.useCases.map((s) => [ucBySlug(s).name, `/use-cases/${s}/`]))}
      ${relatedList('کاربرد در صنایع', relatedInd.map((s) => { const i = industries.find((x) => x.slug === s); return [i.name, i.page ? `/industries/${s}/` : `/industries/#${s}`]; }))}
      ${relatedList('قابلیت‌های مرتبط', relatedCap.map((s) => { const x = capBySlug(s); return [x.name, capHref(x)]; }))}
      <div class="card"><h2>هزینه پروژه‌تان چقدر است؟</h2><p>تعداد دوربین، معماری و رخدادها را انتخاب کنید و برآورد اولیه دلاری بگیرید.</p><a class="btn btn-dark" href="/pricing-calculator/">محاسبه برآورد</a></div>
      <div class="card"><h2>روی ویدئوی خودتان آزمایش کنید</h2><p>مسئله و یک ویدئوی نمونه بفرستید تا امکان‌پذیری اجرای پایلوت (PoC) بررسی شود.</p><a class="btn btn-outline" href="/request-a-poc/?cap=${c.slug}">درخواست PoC</a></div>
    </aside>
  </div>
</section>
${cta({ title: c.status === 'core' ? undefined : 'این قابلیت برای پروژه شما امکان‌پذیر است؟', text: c.status === 'core' ? undefined : 'تصاویر نمونه دوربین‌ها و شرح نیازتان را بفرستید تا امکان‌پذیری، الزامات و برآورد هزینه بررسی شود.', primary: c.status === 'core' ? ['درخواست دمو و مشاوره', '/demo/'] : ['درخواست PoC با ویدئوی خودتان', `/request-a-poc/?cap=${c.slug}`], secondary: ['برآورد هزینه پروژه', '/pricing-calculator/'] })}`;
  return {
    path, type: 'capability', title, description, body,
    breadcrumbs: [['قابلیت‌ها', '/capabilities/'], [c.name, path]],
    schema: [serviceSchema(c, description), { ...faqSchema(faq, `${abs(path)}#faq`), isPartOf: { '@id': `${abs(path)}#webpage` } }],
  };
}

const vf = (name, label) => `<div class="vf-bar"><span>CCAI · ${label}</span><span class="vf-live">DEMO</span></div>${video(name, label)}`;
const vfImg = (slug, alt, label) => `<div class="vf-bar"><span>CCAI · ${label}</span><span>ILLUSTRATIVE</span></div>${scene(slug, alt, { eager: true, sizes: '(max-width: 900px) 100vw, 480px' })}`;

// Pages for capabilities whose whole content lives in capability-details.mjs
function dataCapPage(slug) {
  const c = capBySlug(slug), d = details[slug], m = newMedia[slug];
  const media = !m ? null : m[0] === 'img' ? vfImg(m[1], m[2], m[3]) : vf(m[1], m[2]);
  const content = `
<div class="answer-box"><span class="label">${c.name} چیست؟</span><p>${d.definition}</p></div>
<h2 id="how">چگونه کار می‌کند؟</h2>
<ol>${d.how.map(([h, t]) => `<li><strong>${h}:</strong> ${t}</li>`).join('')}</ol>
<h2 id="status">وضعیت این قابلیت در CCAI</h2>
<p>${badge(c.status, true)} ${c.status === 'project'
    ? 'این کاربرد بر پایه قابلیت‌های اصلی CCAI ساخته می‌شود، اما برای هر محیط به تعریف دقیق سناریو، جمع‌آوری نمونه و تنظیم مدل نیاز دارد. امکان‌پذیری و دامنه آن در ارزیابی فنی تعیین می‌شود.'
    : c.status === 'feasibility'
      ? 'این مورد جزو قابلیت‌های اعلام‌شده فعلی CCAI نیست. به لطف توسعه‌پذیری سامانه، در صورت نیاز پروژه، امکان‌پذیری آن روی تصاویر واقعی محیط شما بررسی می‌شود. این صفحه دانش عمومی فنی را توضیح می‌دهد، نه مشخصات یک محصول آماده.'
      : 'این قابلیت در وب‌سایت CCAI به‌عنوان قابلیت فعلی معرفی شده است.'}</p>
<h2 id="industries">صنایع مرتبط</h2>
<ul>${d.relatedInd.map((s) => `<li>${indLink(s)}</li>`).join('')}</ul>`;
  return capPage({ slug, title: d.title, description: d.description, lead: d.lead, media, content, faq: d.faq, relatedInd: d.relatedInd, relatedCap: d.relatedCap });
}

const pages = [
// ---------------------------------------------------------------- Object detection
capPage({
  slug: 'object-detection',
  title: 'تشخیص و طبقه‌بندی اشیاء در تصاویر دوربین مداربسته | CCAI',
  description: 'تشخیص اشیاء (Object Detection) در CCAI: شناسایی و دسته‌بندی انسان، خودرو و اشیای مختلف در تصاویر دوربین مداربسته؛ پایه کنترل تردد، تشخیص ورود به محدوده و تحلیل ترافیک.',
  lead: 'پایه بیشتر تحلیل‌های هوشمند تصویری: CCAI انسان، چهره، خودرو، پلاک و اشیای دیگر را در تصاویر دوربین مداربسته پیدا و دسته‌بندی می‌کند.',
  media: vf('face-detection', 'OBJECT DETECTION'),
  content: `
<div class="answer-box"><span class="label">تشخیص اشیاء چیست؟</span>
<p>تشخیص اشیاء (<span class="en">Object Detection</span>) یکی از وظایف پایه بینایی ماشین است: مدل هوش مصنوعی در هر تصویر، محل هر شیء را با یک کادر (<span class="en">Bounding Box</span>) مشخص و نوع آن را تعیین می‌کند؛ مثلاً «انسان»، «خودرو» یا «کلاه ایمنی». طبقه‌بندی (<span class="en">Classification</span>) هم هر شیء شناسایی‌شده را در دسته‌ای دقیق‌تر قرار می‌دهد یا ویژگی‌هایش را مشخص می‌کند.</p></div>

<h2>تشخیص اشیاء در دوربین مداربسته چگونه کار می‌کند؟</h2>
<ol>
  <li><strong>دریافت فریم‌ها:</strong> تصاویر از جریان ویدیویی دوربین یا دستگاه ضبط دریافت می‌شوند.</li>
  <li><strong>استنتاج مدل:</strong> یک شبکه عصبی آموزش‌دیده برای هر شیء سه خروجی می‌دهد: موقعیت (کادر)، نوع (کلاس) و میزان اطمینان (<span class="en">Confidence</span>).</li>
  <li><strong>فیلتر و آستانه:</strong> تشخیص‌های کم‌اطمینان کنار گذاشته می‌شوند. انتخاب آستانه، تعادل میان «هشدار کاذب» و «رخداد ازدست‌رفته» را تعیین می‌کند.</li>
  <li><strong>تبدیل به رخداد:</strong> خروجی مدل با قواعد کاربردی ترکیب می‌شود؛ مثلاً «حضور انسان در محدوده X پس از ساعت کاری» یا «ورود خودرو با پلاک ناشناس».</li>
</ol>

<h2>آنچه CCAI ارائه می‌دهد</h2>
<p>شناسایی و طبقه‌بندی در CCAI شامل این موارد است:</p>
<ul class="checklist">
  <li>شناسایی چهره در تصویر و تشخیص هویت یا حالت چهره (${capLink('face-recognition', 'تشخیص چهره')})</li>
  <li>شناسایی پلاک خودرو در تصویر و تعیین شماره آن (${capLink('license-plate-recognition', 'پلاک‌خوان')})</li>
  <li>شناسایی بدن انسان و دیگر اشیای موجود در تصویر و طبقه‌بندی هر کدام</li>
</ul>
<p>بسیاری از رخدادهای کاربردی بر همین پایه ساخته می‌شوند: ${capLink('intrusion-detection', 'تشخیص ورود به محدوده')}، تشخیص کلاه ایمنی در کارگاه و شناسایی خودروها برای تحلیل ترافیک.</p>

<h2>کاربردها</h2>
<ul>
  <li>${indLink('corporate-buildings')}: تشخیص افراد و خودروها در ورودی‌ها و محدوده‌ها.</li>
  <li>${indLink('construction')}: تشخیص افراد، کلاه ایمنی و ورود به محدوده‌های خطر.</li>
  <li>${indLink('transportation')}: شناسایی خودروها برای تشخیص تصادف و مدیریت ترافیک و پارکینگ.</li>
  <li>${indLink('retail')}: شناسایی مشتریان برای درک رفتار و جریان حرکت در فروشگاه.</li>
</ul>

<h2>چه چیزی دقت تشخیص را تعیین می‌کند؟</h2>
<ul>
  <li><strong>اندازه شیء در تصویر:</strong> هرچه شیء پیکسل‌های بیشتری از تصویر را بگیرد، تشخیص مطمئن‌تر است. اشیای دور در دوربین‌های زاویه‌باز سخت‌تر تشخیص داده می‌شوند.</li>
  <li><strong>نور و شب:</strong> در تصاویر مادون‌قرمز (<span class="en">IR</span>) شب، رنگ از بین می‌رود و برخی کلاس‌ها سخت‌تر تفکیک می‌شوند.</li>
  <li><strong>هم‌پوشانی و شلوغی:</strong> افرادی که پشت هم یا پشت اجسام قرار می‌گیرند ممکن است جا بیفتند.</li>
  <li><strong>شباهت محیط به داده‌های آموزشی:</strong> اشیای خاص یک صنعت معمولاً به جمع‌آوری نمونه و آموزش یا تنظیم مدل نیاز دارند.</li>
</ul>
<p>به همین دلیل CCAI پیش از اجرا، تصاویر واقعی دوربین‌های هر محل را بررسی می‌کند. درباره محدودیت‌ها در مقاله <a href="/blog/ai-video-analytics-limitations/">چالش‌ها و محدودیت‌های تحلیل ویدیو با هوش مصنوعی</a> بیشتر بخوانید.</p>`,
  faq: [
    ['تفاوت تشخیص اشیاء و طبقه‌بندی تصویر چیست؟', 'طبقه‌بندی تصویر فقط می‌گوید «در این تصویر چه چیزی هست»، اما تشخیص اشیاء علاوه بر نوع، محل دقیق هر شیء را هم با یک کادر مشخص می‌کند و می‌تواند چندین شیء را هم‌زمان در یک تصویر پیدا کند. برای دوربین مداربسته که در هر تصویر چند فرد یا خودرو وجود دارد، تشخیص اشیاء لازم است.'],
    ['CCAI چه اشیایی را تشخیص می‌دهد؟', 'قابلیت‌های اعلام‌شده CCAI شامل شناسایی انسان، چهره، خودرو و پلاک خودرو و طبقه‌بندی آن‌هاست. تشخیص اشیای خاص یک صنعت (مثلاً قطعه‌ای در خط تولید) به داده‌های نمونه و تنظیم مدل نیاز دارد و پس از امکان‌سنجی انجام می‌شود.'],
    ['آیا تشخیص اشیاء در شب هم کار می‌کند؟', 'به نور محیط و توان دید در شب دوربین (مثلاً نور مادون‌قرمز) بستگی دارد. در تصاویر شب، دقت تشخیص معمولاً کمتر از روز است. این موضوع برای هر دوربین پیش از اجرا بررسی می‌شود.'],
  ],
  relatedInd: ['corporate-buildings', 'construction', 'transportation', 'retail'],
  relatedCap: ['face-recognition', 'license-plate-recognition', 'intrusion-detection', 'image-segmentation'],
}),

// ---------------------------------------------------------------- Face recognition
capPage({
  slug: 'face-recognition',
  title: 'تشخیص و شناسایی چهره با دوربین مداربسته | CCAI',
  description: 'تشخیص چهره با هوش مصنوعی در CCAI: یافتن چهره در تصاویر دوربین مداربسته، شناسایی هویت افراد تعریف‌شده و تحلیل حالت چهره برای کنترل تردد و حضور و غیاب، با پردازش در محل.',
  lead: 'CCAI چهره افراد را در تصاویر دوربین مداربسته پیدا می‌کند، آن را با فهرست افراد تعریف‌شده تطبیق می‌دهد و حالت چهره را تحلیل می‌کند؛ پایه کنترل تردد و ثبت ساعات حضور پرسنل.',
  media: vf('face-detection', 'FACE DETECTION'),
  content: `
<div class="answer-box"><span class="label">تشخیص چهره و شناسایی چهره چه تفاوتی دارند؟</span>
<p><strong>تشخیص چهره</strong> (<span class="en">Face Detection</span>) یعنی پیدا کردن محل چهره‌ها در تصویر. <strong>شناسایی چهره</strong> (<span class="en">Face Recognition</span>) یعنی تعیین اینکه چهره به کدام فرد از فهرست تعریف‌شده تعلق دارد. <strong>تحلیل حالت چهره</strong> (<span class="en">Facial Expression Analysis</span>) نیز حالت ظاهری چهره را برآورد می‌کند. CCAI هر سه را در قالب قابلیت شناسایی و طبقه‌بندی ارائه می‌دهد.</p></div>

<h2>شناسایی چهره با هوش مصنوعی چگونه انجام می‌شود؟</h2>
<ol>
  <li><strong>تشخیص و هم‌ترازی:</strong> چهره در فریم پیدا و برای کاهش اثر زاویه، هم‌تراز می‌شود.</li>
  <li><strong>استخراج ویژگی:</strong> یک شبکه عصبی برای هر چهره یک بردار عددی (<span class="en">Embedding</span>) می‌سازد که ویژگی‌های متمایز چهره را خلاصه می‌کند.</li>
  <li><strong>تطبیق:</strong> این بردار با بردارهای افراد ثبت‌شده در فهرست مقایسه می‌شود. اگر شباهت از آستانه تعیین‌شده بیشتر باشد، فرد شناسایی و در غیر این صورت «ناشناس» ثبت می‌شود.</li>
  <li><strong>ثبت رخداد:</strong> نتیجه با زمان، دوربین و تصویر ثبت می‌شود و می‌تواند به هشدار یا گزارش تبدیل شود.</li>
</ol>

<h2>آنچه CCAI ارائه می‌دهد</h2>
<ul class="checklist">
  <li>شناسایی چهره در تصویر و تشخیص هویت افراد تعریف‌شده</li>
  <li>تشخیص حالت چهره‌های شناسایی‌شده</li>
  <li>مدیریت خودکار تردد افراد با تشخیص چهره و ثبت دقیق ساعات کاری پرسنل</li>
  <li>شناسایی ترددهای غیرمجاز و ثبت آن در گزارش یا ارسال هشدار</li>
  <li>پردازش تصاویر در محل مشتری، بدون ارسال تصویر چهره به سرویس ابری</li>
</ul>

<h2>کاربردها</h2>
<ul>
  <li>${indLink('corporate-buildings')}: کنترل تردد افراد و حضور و غیاب پرسنل.</li>
  <li>${indLink('retail')}: تحلیل حالت چهره و رفتار مشتریان برای بهبود تجربه خرید.</li>
  <li>${indLink('healthcare')}: در کنار تحلیل حالت بدن، برای مراقبت دقیق‌تر از بیماران و سالمندان.</li>
</ul>

<h2>الزامات دوربین برای تشخیص چهره</h2>
<p>شناسایی چهره حساس‌ترین قابلیت به جانمایی دوربین است. دوربین‌هایی که برای دید کلی محوطه نصب شده‌اند، معمولاً برای شناسایی چهره مناسب نیستند. نکات کلیدی:</p>
<ul>
  <li>دوربین در نقطه عبور ناگزیر (درب ورودی، گیت، راهرو) و تقریباً هم‌سطح چهره نصب شود.</li>
  <li>چهره با وضوح کافی و از روبه‌رو دیده شود؛ زاویه زیاد از بالا یا پهلو دقت را کاهش می‌دهد.</li>
  <li>نور پشت سر افراد (مثلاً درِ شیشه‌ای رو به آفتاب) چهره را تاریک می‌کند.</li>
  <li>ماسک، کلاه، عینک آفتابی و حرکت سریع، دقت شناسایی را کم می‌کنند.</li>
</ul>

<h2>حریم خصوصی و استفاده مسئولانه</h2>
<p>تصویر چهره داده‌ای حساس است. پیشنهاد ما به هر مجموعه این است که افراد را از وجود سامانه آگاه کند، دسترسی به نتایج و فهرست افراد را محدود نگه دارد، مدت نگهداری داده‌ها را مشخص کند و سامانه را فقط برای هدف تعریف‌شده (مثل کنترل تردد) به کار ببرد. پردازش در محل در CCAI کمک می‌کند تصاویر و داده‌های چهره درون مجموعه بمانند.</p>`,
  faq: [
    ['آیا با دوربین‌های مداربسته معمولی می‌توان چهره را شناسایی کرد؟', 'در بسیاری از موارد بله، به شرطی که دوربین در جای مناسب نصب شده باشد و چهره را با وضوح کافی و از روبه‌رو ببیند. دوربین‌هایی که برای دید کلی محوطه و از ارتفاع زیاد نصب شده‌اند، معمولاً برای شناسایی هویت مناسب نیستند و ممکن است جابه‌جایی یا دوربین تکمیلی لازم باشد.'],
    ['تصاویر و اطلاعات چهره کجا پردازش می‌شوند؟', 'در CCAI پردازش تصاویر در محل مشتری انجام می‌شود و برای تشخیص چهره، ارسال تصویر به سرویس ابری لازم نیست. جزئیات نگهداری داده‌ها و سطح دسترسی کاربران در هر پروژه با مشتری تعیین می‌شود.'],
    ['تشخیص چهره برای حضور و غیاب چه مزیتی دارد؟', 'نیاز به کارت یا تماس فیزیکی را حذف می‌کند و ثبت تردد را خودکار انجام می‌دهد. علاوه بر ثبت ساعات کاری پرسنل، ترددهای غیرمجاز هم شناسایی و گزارش می‌شوند.'],
  ],
  relatedInd: ['corporate-buildings', 'retail', 'healthcare'],
  relatedCap: ['object-detection', 'license-plate-recognition', 'intrusion-detection'],
}),

// ---------------------------------------------------------------- LPR
capPage({
  slug: 'license-plate-recognition',
  title: 'پلاک‌خوان هوشمند (ANPR/LPR) با دوربین مداربسته | CCAI',
  description: 'پلاک‌خوان هوشمند CCAI: تشخیص پلاک خودرو در تصاویر دوربین مداربسته و خواندن شماره آن با هوش مصنوعی (ANPR/LPR) برای کنترل تردد خودروها، مدیریت پارکینگ و ثبت ورود و خروج.',
  lead: 'CCAI پلاک خودروها را در تصاویر دوربین مداربسته پیدا می‌کند و شماره آن را می‌خواند تا ورود و خروج خودروها خودکار ثبت، کنترل و گزارش شود.',
  media: vfImg('access-control', 'تصویر نمایشی ورودی خودرو با پلاک‌خوان و راهبند', 'ANPR / LPR'),
  content: `
<div class="answer-box"><span class="label">پلاک‌خوان هوشمند چیست؟</span>
<p>پلاک‌خوان یا تشخیص خودکار پلاک (<span class="en">ANPR: Automatic Number Plate Recognition</span> یا <span class="en">LPR</span>) فناوری‌ای است که پلاک خودرو را در تصویر پیدا می‌کند و با تشخیص نویسه‌ها (<span class="en">OCR</span>)، شماره آن را به متن تبدیل می‌کند. نتیجه همراه با زمان و تصویر خودرو ثبت می‌شود و می‌تواند با فهرست خودروهای مجاز مقایسه شود.</p></div>

<h2>پلاک‌خوانی با هوش مصنوعی چگونه کار می‌کند؟</h2>
<ol>
  <li><strong>تشخیص خودرو و پلاک:</strong> مدل تشخیص اشیاء، خودرو و ناحیه پلاک را در فریم پیدا می‌کند.</li>
  <li><strong>خواندن نویسه‌ها:</strong> ناحیه پلاک جدا و نویسه‌های آن (اعداد و حرف) خوانده می‌شود. پلاک‌های ایرانی قالب و نویسه‌های فارسی خاص خود را دارند و مدل باید برای همین قالب آموزش دیده باشد.</li>
  <li><strong>اعتبارسنجی:</strong> نتیجه با قالب معتبر پلاک سنجیده و از چند فریم برای اطمینان بیشتر استفاده می‌شود.</li>
  <li><strong>اقدام:</strong> پلاک با فهرست مجاز یا ممنوع مقایسه و رخداد ثبت، گزارش یا اعلام می‌شود.</li>
</ol>

<h2>آنچه CCAI ارائه می‌دهد</h2>
<ul class="checklist">
  <li>شناسایی پلاک خودرو در تصویر و تعیین شماره آن</li>
  <li>مدیریت خودکار تردد وسایل نقلیه در کنار تشخیص چهره و محدوده</li>
  <li>شناسایی ترددهای غیرمجاز خودرو و گزارش ورود و خروج</li>
  <li>کمک به مدیریت پارکینگ‌ها در کنار شناسایی خودروها</li>
</ul>
<p class="note-box">اتصال به راهبند، گیت یا سامانه‌های دیگر مجموعه در مرحله امکان‌سنجی هر پروژه بررسی می‌شود.</p>

<h2>کاربردها</h2>
<ul>
  <li>${indLink('corporate-buildings')}: کنترل ورود و خروج خودروهای پرسنل و مهمانان.</li>
  <li>${indLink('transportation')}: مدیریت پارکینگ و تحلیل تردد خودروها.</li>
  <li>${indLink('warehouses')}: ثبت ورود و خروج کامیون‌ها و خودروهای حمل بار.</li>
</ul>

<h2>الزامات نصب دوربین پلاک‌خوان</h2>
<ul>
  <li>دوربین به‌طور اختصاصی روی مسیر ورود یا خروج و با زاویه کم نسبت به پلاک نصب شود.</li>
  <li>برای خودروهای در حال حرکت، تنظیم سرعت شاتر دوربین اهمیت دارد تا پلاک تار نشود.</li>
  <li>در شب، نور مادون‌قرمز مناسب لازم است و نور شدید چراغ خودرو نباید پلاک را بپوشاند.</li>
  <li>پلاک‌های کثیف، آسیب‌دیده یا پوشیده، دقت خواندن را کاهش می‌دهند.</li>
</ul>
<p>دوربین‌های عمومی محوطه که از فاصله دور و زاویه زیاد تصویر می‌گیرند، معمولاً برای خواندن پلاک کافی نیستند. CCAI پیش از اجرا تصاویر دوربین‌های شما را بررسی می‌کند.</p>`,
  faq: [
    ['تفاوت ANPR و LPR چیست؟', 'هر دو اصطلاح به یک فناوری اشاره دارند: تشخیص خودکار پلاک خودرو و خواندن شماره آن. ANPR بیشتر در اروپا و LPR بیشتر در آمریکا رایج است.'],
    ['آیا پلاک‌خوان با دوربین‌های موجود کار می‌کند؟', 'اگر دوربین با زاویه و فاصله مناسب پلاک را با وضوح کافی ببیند، بله. دوربین‌های عمومی محوطه معمولاً کافی نیستند و برای ورودی‌ها اغلب یک دوربین با جانمایی اختصاصی پیشنهاد می‌شود.'],
    ['آیا پلاک‌خوان در شب کار می‌کند؟', 'با نور مادون‌قرمز مناسب و تنظیم صحیح دوربین بله. شرایط نوری هر ورودی پیش از اجرا بررسی می‌شود.'],
  ],
  relatedInd: ['corporate-buildings', 'transportation', 'warehouses'],
  relatedCap: ['object-detection', 'face-recognition', 'intrusion-detection'],
}),

// ---------------------------------------------------------------- Pose estimation
capPage({
  slug: 'pose-estimation',
  title: 'تخمین حالت بدن و تشخیص سقوط با هوش مصنوعی | CCAI',
  description: 'تخمین حالت بدن (Pose Estimation) در CCAI: استخراج اسکلت بدن از تصاویر دوربین مداربسته برای تشخیص سقوط و زمین‌خوردن، درگیری و ژست‌های خاص و اعلام هشدار به افراد مسئول.',
  lead: 'CCAI اسکلت بدن افراد را در تصاویر دوربین مداربسته استخراج و حرکات آن‌ها را تحلیل می‌کند تا رخدادهایی مانند سقوط و زمین‌خوردن، درگیری و ژست‌های خاص تشخیص داده شوند.',
  media: vf('pose', 'POSE ESTIMATION'),
  content: `
<div class="answer-box"><span class="label">تخمین حالت بدن چیست؟</span>
<p>تخمین حالت بدن (<span class="en">Pose Estimation</span>) روشی در بینایی ماشین است که نقاط کلیدی بدن هر فرد، مانند سر، شانه‌ها، آرنج‌ها، مچ‌ها، لگن، زانوها و مچ پاها را در تصویر پیدا می‌کند و با اتصال آن‌ها یک «اسکلت» می‌سازد. تحلیل تغییرات این اسکلت در طول زمان نشان می‌دهد فرد ایستاده، نشسته یا افتاده است و چه حرکتی انجام می‌دهد.</p></div>

<h2>تشخیص سقوط با دوربین مداربسته چگونه کار می‌کند؟</h2>
<ol>
  <li>برای هر فرد در هر فریم، نقاط کلیدی بدن استخراج می‌شود.</li>
  <li>دنباله‌ای از فریم‌ها بررسی می‌شود تا تغییر ناگهانی ارتفاع و جهت بدن (مثلاً از حالت ایستاده به افقی) دیده شود.</li>
  <li>اگر پس از این تغییر، فرد برای مدتی روی زمین بماند، رخداد «سقوط» ثبت می‌شود.</li>
  <li>هشدار همراه با تصویر و محل دوربین برای افراد مسئول، مثلاً کادر درمان، ارسال می‌شود.</li>
</ol>
<p>رخدادهای دیگر، مانند درگیری یا یک ژست خاص، به همین شکل با الگوهای حرکتی ویژه خود تعریف می‌شوند.</p>

<h2>آنچه CCAI ارائه می‌دهد</h2>
<ul class="checklist">
  <li>تشخیص اسکلت بدن و حرکات و ژست‌های انسان</li>
  <li>تشخیص سقوط یا زمین‌خوردن افراد</li>
  <li>تشخیص ژست‌های خاص</li>
  <li>تشخیص درگیری</li>
  <li>تشخیص سناریوهای مشخص مرتبط با رفتار افراد (مانند برداشتن کالا) و حوادث مرتبط با انسان در یک محیط؛ هر سناریو جداگانه تعریف و روی تصاویر محیط آزموده می‌شود.</li>
</ul>

<h2>کاربردها</h2>
<ul>
  <li>${indLink('healthcare')}: مراقبت پیوسته‌تر از بیماران و سالمندان و اعلام فوری سقوط به کادر درمان.</li>
  <li>${indLink('construction')}: شناسایی حالت بدن برای تشخیص خطرات احتمالی و کاهش حوادث.</li>
  <li>${indLink('retail')}: درک رفتار مشتریان و کمک به پیشگیری از سرقت.</li>
  <li>${indLink('manufacturing')}: پایش ایمنی کارکنان در محیط کار.</li>
</ul>

<h2>محدودیت‌ها و نکات اجرایی</h2>
<ul>
  <li><strong>پوشیدگی بدن:</strong> اگر بخش زیادی از بدن پشت تخت، میز یا افراد دیگر باشد، تشخیص دقیق اسکلت دشوار می‌شود.</li>
  <li><strong>زاویه و ارتفاع دوربین:</strong> دوربین‌های کاملاً عمودی (رو به پایین) تشخیص سقوط را سخت‌تر می‌کنند.</li>
  <li><strong>حالت‌های مشابه:</strong> دراز کشیدن عادی، خم شدن یا نشستن روی زمین ممکن است با سقوط اشتباه گرفته شود؛ قواعد زمانی و تنظیم برای هر محیط، هشدار کاذب را کاهش می‌دهد.</li>
  <li><strong>محیط‌های شلوغ:</strong> در جمعیت زیاد، تفکیک بدن افراد از هم دشوارتر است.</li>
</ul>
<p>یک مزیت مهم این روش آن است که تحلیل بر پایه حرکت بدن انجام می‌شود و برای تشخیص سقوط، شناسایی هویت فرد لازم نیست.</p>`,
  faq: [
    ['آیا دوربین مداربسته می‌تواند زمین‌خوردن سالمندان را تشخیص دهد؟', 'بله. با تخمین حالت بدن، تغییر ناگهانی وضعیت بدن از ایستاده به افتاده و ماندن روی زمین تشخیص داده می‌شود و هشدار برای مراقبان ارسال می‌شود. دقت به جانمایی دوربین و میزان دید آن به بدن فرد بستگی دارد.'],
    ['آیا تشخیص حالت بدن هویت افراد را مشخص می‌کند؟', 'خیر. تخمین حالت بدن فقط موقعیت اعضای بدن و حرکات را تحلیل می‌کند و برای تشخیص سقوط یا درگیری به شناسایی هویت نیازی ندارد.'],
    ['هشدار کاذب در تشخیص سقوط چگونه کم می‌شود؟', 'با تعریف قواعد زمانی (مثلاً ماندن روی زمین برای مدتی مشخص)، تعیین محدوده‌های مجاز مانند تخت، و تنظیم سامانه روی تصاویر واقعی همان محیط.'],
  ],
  relatedInd: ['healthcare', 'construction', 'retail', 'manufacturing'],
  relatedCap: ['object-detection', 'intrusion-detection', 'suspicious-behavior'],
}),

// ---------------------------------------------------------------- Segmentation
capPage({
  slug: 'image-segmentation',
  title: 'ناحیه‌بندی تصویر (Image Segmentation) در تحلیل ویدیو | CCAI',
  description: 'ناحیه‌بندی تصویر در CCAI: تفکیک تصاویر دوربین مداربسته به نواحی و پیکسل‌های برچسب‌دار برای تعیین مرز دقیق اشیاء و تحلیل جداگانه هر شیء؛ تفاوت با تشخیص اشیاء و کاربردها.',
  lead: 'وقتی کادر دور اشیاء کافی نیست: CCAI تصویر را به نواحی برچسب‌دار تفکیک می‌کند تا مرز هر شیء با دقت پیکسلی مشخص شود و هر شیء جداگانه تحلیل شود.',
  media: vf('segmentation', 'SEGMENTATION'),
  content: `
<div class="answer-box"><span class="label">ناحیه‌بندی تصویر چیست؟</span>
<p>ناحیه‌بندی تصویر (<span class="en">Image Segmentation</span>) یعنی تفکیک یک تصویر به چندین ناحیه یا پیکسل‌های مجزا و اختصاص یک برچسب به هر ناحیه. برخلاف تشخیص اشیاء که دور هر شیء یک کادر مستطیلی می‌کشد، ناحیه‌بندی مرز واقعی شیء را مشخص می‌کند.</p></div>

<h2>انواع ناحیه‌بندی</h2>
<div class="table-wrap"><table>
  <thead><tr><th scope="col">نوع</th><th scope="col">خروجی</th><th scope="col">مثال</th></tr></thead>
  <tbody>
    <tr><th scope="row">معنایی (<span class="en">Semantic</span>)</th><td>هر پیکسل یک دسته دارد، بدون تفکیک نمونه‌ها</td><td>کدام بخش تصویر «جاده» و کدام «پیاده‌رو» است</td></tr>
    <tr><th scope="row">نمونه‌ای (<span class="en">Instance</span>)</th><td>هر شیء جداگانه و با مرز خودش</td><td>تفکیک تک‌تک خودروها با شکل دقیق هر کدام</td></tr>
    <tr><th scope="row">جامع (<span class="en">Panoptic</span>)</th><td>ترکیب دو روش بالا</td><td>تحلیل کامل صحنه شهری</td></tr>
  </tbody>
</table></div>

<h2>آنچه CCAI ارائه می‌دهد</h2>
<ul class="checklist">
  <li>تفکیک تصویر به نواحی و پیکسل‌های مجزا و برچسب‌گذاری هر ناحیه</li>
  <li>تعیین مرز اشیاء با دقت بالا</li>
  <li>تحلیل جداگانه هر شیء پس از تفکیک</li>
</ul>

<h2>چه زمانی ناحیه‌بندی لازم است؟</h2>
<ul>
  <li><strong>اندازه‌گیری سطح و مساحت:</strong> وقتی مساحت اشغال‌شده یا شکل دقیق یک ناحیه مهم است، مانند پایش پیشرفت کار در ${indLink('construction', 'پروژه‌های عمرانی')}.</li>
  <li><strong>بازرسی ظاهری:</strong> تعیین مرز دقیق یک ایراد روی سطح محصول در ${indLink('manufacturing', 'خطوط تولید')}.</li>
  <li><strong>تحلیل صحنه:</strong> تفکیک نواحی مانند مسیر عبور خودرو و پیاده در ${indLink('transportation', 'حمل‌ونقل شهری')}.</li>
  <li><strong>اشیای نامنظم:</strong> جایی که کادر مستطیلی بخش زیادی از پس‌زمینه را هم شامل می‌شود.</li>
</ul>

<h2>ملاحظات فنی</h2>
<p>مدل‌های ناحیه‌بندی معمولاً به توان پردازشی بیشتری نسبت به تشخیص اشیاء نیاز دارند و آموزش آن‌ها به داده‌های برچسب‌خورده در سطح پیکسل نیاز دارد که تهیه‌اش زمان‌برتر است. به همین دلیل در هر پروژه بررسی می‌شود که آیا تشخیص اشیاء کافی است یا ناحیه‌بندی ارزش افزوده واقعی دارد.</p>`,
  faq: [
    ['تفاوت ناحیه‌بندی تصویر و تشخیص اشیاء چیست؟', 'تشخیص اشیاء محل هر شیء را با یک کادر مستطیلی مشخص می‌کند، اما ناحیه‌بندی برای هر پیکسل تعیین می‌کند که به کدام شیء یا ناحیه تعلق دارد. ناحیه‌بندی دقیق‌تر است، اما به پردازش و داده آموزشی بیشتری نیاز دارد.'],
    ['ناحیه‌بندی در دوربین مداربسته چه کاربردی دارد؟', 'هر جا شکل و مساحت دقیق مهم باشد: پایش پیشرفت پروژه‌های عمرانی، بازرسی ظاهری محصولات، تفکیک نواحی صحنه در تحلیل ترافیک و تحلیل اشیای نامنظم.'],
  ],
  relatedInd: ['construction', 'manufacturing', 'transportation'],
  relatedCap: ['object-detection', 'pose-estimation', 'defect-detection'],
}),

// ---------------------------------------------------------------- Intrusion
capPage({
  slug: 'intrusion-detection',
  title: 'تشخیص ورود به محدوده ممنوعه با دوربین مداربسته | CCAI',
  description: 'تشخیص ورود به محدوده با هوش مصنوعی در CCAI: تعریف ناحیه روی تصویر دوربین مداربسته و ثبت یا اعلام ورود افراد و خودروها به نواحی ممنوعه یا خطرناک، با هشدار کاذب کمتر از تشخیص حرکت.',
  lead: 'روی تصویر هر دوربین محدوده تعریف کنید تا CCAI ورود افراد یا خودروها به نواحی ممنوعه یا خطرناک را تشخیص دهد و ثبت یا اعلام کند.',
  media: vfImg('construction', 'تصویر نمایشی کارگاه ساختمانی با محدوده خطر و هشدار ورود', 'ZONE DETECTION'),
  content: `
<div class="answer-box"><span class="label">تشخیص ورود به محدوده چیست؟</span>
<p>در تشخیص ورود به محدوده (<span class="en">Intrusion / Restricted-Zone Detection</span>)، ناحیه‌ای روی تصویر دوربین مشخص می‌شود و سامانه هر بار که فرد یا خودرویی وارد آن ناحیه شود، رخداد ثبت می‌کند یا هشدار می‌دهد. ترکیب این قابلیت با تشخیص اشیاء باعث می‌شود فقط ورود «انسان» یا «خودرو» رخداد حساب شود، نه هر حرکتی در تصویر.</p></div>

<h2>تفاوت با «تشخیص حرکت» در دستگاه‌های ضبط</h2>
<p>قابلیت تشخیص حرکت (<span class="en">Motion Detection</span>) در بسیاری از دستگاه‌های ضبط، فقط تغییر پیکسل‌ها را می‌سنجد؛ به همین دلیل با تکان خوردن شاخه درختان، تغییر نور، باران یا عبور حیوانات هم فعال می‌شود و هشدارهای کاذب زیادی تولید می‌کند. در تحلیل مبتنی بر هوش مصنوعی، ابتدا نوع شیء تشخیص داده می‌شود و فقط ورود اشیای مهم به محدوده رخداد حساب می‌شود.</p>

<h2>آنچه CCAI ارائه می‌دهد</h2>
<ul class="checklist">
  <li>شناسایی محدوده‌ها در تصویر و تشخیص حضور یا ورود افراد و خودروها</li>
  <li>کنترل تردد در کنار تشخیص چهره و پلاک و شناسایی ترددهای غیرمجاز</li>
  <li>شناسایی ورود به محدوده‌های خطر در کارگاه‌ها برای کاهش حوادث</li>
  <li>اعلام رخداد با هشدار لحظه‌ای و ثبت در گزارش‌ها</li>
</ul>

<h2>کاربردها</h2>
<ul>
  <li>${indLink('construction')}: محدوده عملیات ماشین‌آلات، گودها و نواحی خطر.</li>
  <li>${indLink('corporate-buildings')}: اتاق‌های سرور، انبارها و ورودی‌های محدود.</li>
  <li>${indLink('warehouses')}: نواحی ممنوعه و مسیرهای تردد لیفتراک.</li>
  <li>${indLink('critical-infrastructure')} و ${indLink('oil-gas')}: پایش محدوده تأسیسات حساس.</li>
</ul>

<h2>نکات اجرایی</h2>
<ul>
  <li>محدوده‌ها بر اساس دید هر دوربین تعریف می‌شوند؛ اگر زاویه دوربین تغییر کند، محدوده باید بازبینی شود.</li>
  <li>در محیط‌های باز و شب، کیفیت دید دوربین تعیین‌کننده دقت است.</li>
  <li>بهتر است قواعد کاربردی (مثلاً ساعات مجاز یا افراد مجاز) هم‌زمان تعریف شوند تا فقط رخدادهای واقعاً مهم اعلام شوند.</li>
</ul>`,
  faq: [
    ['تشخیص ورود به محدوده با تشخیص حرکت چه تفاوتی دارد؟', 'تشخیص حرکت به هر تغییر در تصویر واکنش نشان می‌دهد، از تکان شاخه‌ها تا تغییر نور. تشخیص ورود به محدوده مبتنی بر هوش مصنوعی ابتدا نوع شیء (انسان یا خودرو) را تشخیص می‌دهد و فقط ورود همین اشیاء به ناحیه تعریف‌شده را رخداد حساب می‌کند؛ بنابراین هشدار کاذب کمتری دارد.'],
    ['آیا می‌توان برای هر دوربین چند محدوده تعریف کرد؟', 'تعریف محدوده‌ها و رخدادها متناسب با نیاز هر مجموعه انجام می‌شود. تعداد و نوع محدوده‌ها در مرحله امکان‌سنجی با توجه به دید هر دوربین تعیین می‌شود.'],
  ],
  relatedInd: ['construction', 'corporate-buildings', 'warehouses', 'critical-infrastructure'],
  relatedCap: ['object-detection', 'face-recognition', 'license-plate-recognition', 'ppe-detection'],
}),
...['historical-analysis', 'ppe-detection', 'suspicious-behavior', 'vehicle-analytics', 'defect-detection', 'fire-smoke-detection', 'people-counting', 'vehicle-counting', 'anomaly-detection'].map(dataCapPage),
];

// ---------------------------------------------------------------- Hub
const group = (status) => capabilities.filter((c) => c.status === status);
const hubCard = (c) => `<div class="card reveal${c.page || c.href ? ' linked' : ''}" id="${c.slug}">
  <div class="icon-box">${icon(c.icon)}</div>${badge(c.status)}
  <h3>${c.page || c.href ? `<a class="stretched" href="${capHref(c)}">${c.name}</a>` : c.name}</h3>
  <p class="en" style="font-size:.9rem;margin-bottom:6px">${c.en}</p>
  <p>${c.short}</p></div>`;

const hubBody = `
<section class="page-hero">
  <div class="container">
    <nav class="breadcrumbs" aria-label="مسیر صفحه"><ol><li><a href="/">خانه</a></li><li aria-current="page">قابلیت‌ها</li></ol></nav>
    <p class="eyebrow"><span class="en">AI Video Analytics Capabilities</span></p>
    <h1>قابلیت‌های هوش مصنوعی CCAI برای تحلیل تصاویر دوربین مداربسته</h1>
    <p class="lead">از شناسایی اشیاء و چهره تا پلاک‌خوانی، تشخیص سقوط و ورود به محدوده. در این صفحه وضعیت هر قابلیت را شفاف مشخص کرده‌ایم: کدام‌ها جزو قابلیت‌های فعلی CCAI هستند و کدام‌ها پس از امکان‌سنجی بررسی می‌شوند.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    ${statusLegend()}
    <div class="section-head"><h2>قابلیت‌های فعلی CCAI</h2><p>این قابلیت‌ها در وب‌سایت CCAI به‌عنوان قابلیت فعلی معرفی شده‌اند. قابلیت‌های اصلی شامل شناسایی و طبقه‌بندی موجودیت‌ها، تشخیص حالات بدن و ناحیه‌بندی تصویر است.</p></div>
    <div class="grid grid-3">${group('core').map(hubCard).join('')}</div>
  </div>
</section>
<section class="section soft">
  <div class="container">
    <div class="section-head"><h2>کاربردهای پروژه‌محور</h2><p>این کاربردها بر پایه قابلیت‌های اصلی ساخته می‌شوند، اما برای هر محیط نیازمند جمع‌آوری نمونه، تعریف دقیق سناریو و تنظیم مدل‌اند.</p></div>
    <div class="grid grid-2">${group('project').map(hubCard).join('')}</div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><h2>قابلیت‌هایی که پس از امکان‌سنجی بررسی می‌شوند</h2><p>این موارد جزو قابلیت‌های اعلام‌شده فعلی CCAI نیستند. به لطف توسعه‌پذیری سامانه، در صورت نیاز پروژه، امکان‌پذیری آن‌ها روی تصاویر واقعی محیط شما بررسی می‌شود.</p></div>
    <div class="grid grid-2">${group('feasibility').map(hubCard).join('')}</div>
  </div>
</section>
<section class="section soft">
  <div class="container">
    <div class="section-head"><h2>از قابلیت تا رخداد کاربردی</h2><p>هر رخداد کاربردی از ترکیب یک یا چند قابلیت پایه ساخته می‌شود.</p></div>
    <div class="table-wrap reveal"><table>
      <thead><tr><th scope="col">رخداد یا کاربرد</th><th scope="col">قابلیت‌های پایه</th><th scope="col">صنایع</th></tr></thead>
      <tbody>
        <tr><th scope="row">کنترل تردد و حضور و غیاب</th><td>${capLink('face-recognition')}، ${capLink('license-plate-recognition')}، ${capLink('intrusion-detection')}</td><td>${indLink('corporate-buildings')}</td></tr>
        <tr><th scope="row">اعلام سقوط بیمار یا سالمند</th><td>${capLink('pose-estimation')}</td><td>${indLink('healthcare')}</td></tr>
        <tr><th scope="row">ایمنی کارگاه و محدوده خطر</th><td>${capLink('object-detection')}، ${capLink('pose-estimation')}، ${capLink('intrusion-detection')}</td><td>${indLink('construction')}</td></tr>
        <tr><th scope="row">رفتار مشتری و پیشگیری از سرقت</th><td>${capLink('pose-estimation')}، ${capLink('face-recognition', 'تحلیل حالت چهره')}</td><td>${indLink('retail')}</td></tr>
        <tr><th scope="row">تشخیص تصادف و مدیریت ترافیک و پارکینگ</th><td>${capLink('object-detection')}، ${capLink('license-plate-recognition')}</td><td>${indLink('transportation')}</td></tr>
        <tr><th scope="row">بازرسی ظاهری محصول</th><td>${capLink('object-detection')}، ${capLink('image-segmentation')}</td><td>${indLink('manufacturing')}</td></tr>
      </tbody>
    </table></div>
  </div>
</section>
${cta({ title: 'قابلیت موردنیازتان را در این فهرست نمی‌بینید؟', text: 'سامانه CCAI توسعه‌پذیر است. نیاز خود را شرح دهید تا امکان‌پذیری آن روی تصاویر محیط شما بررسی شود.', primary: ['درخواست PoC با ویدئوی خودتان', '/request-a-poc/'], secondary: ['درخواست مشاوره فنی', '/demo/'] })}`;

pages.unshift({
  path: '/capabilities/', type: 'page',
  title: 'قابلیت‌های هوش مصنوعی برای دوربین مداربسته | CCAI',
  description: 'فهرست قابلیت‌های CCAI برای تحلیل تصاویر دوربین مداربسته با هوش مصنوعی: تشخیص اشیاء، تشخیص چهره، پلاک‌خوان، تشخیص سقوط، ناحیه‌بندی و تشخیص ورود به محدوده، با وضعیت شفاف هر قابلیت.',
  body: hubBody,
  breadcrumbs: [['قابلیت‌ها', '/capabilities/']],
  schema: [{
    '@type': 'ItemList', '@id': `${abs('/capabilities/')}#list`, name: 'قابلیت‌های CCAI',
    itemListElement: capabilities.filter((c) => c.page).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: abs(capHref(c)) })),
  }],
});

export default pages;
