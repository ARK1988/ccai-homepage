import { site, capabilities, industries, useCases, platformFeatures } from './site.mjs';
import { pricing as PR } from './pricing.mjs';
import { icon, capCard, indCard, cta, faqList, video, abs } from '../lib.mjs';
import { articles } from './blog.mjs';

const homeFaq = [
  ['CCAI چیست و چه کاری انجام می‌دهد؟', 'CCAI (مخفف Close Circuit Artificial Intelligence، به فارسی «هوش مصنوعی مداربسته») سامانه‌ای برای تحلیل هوشمند تصاویر دوربین‌های مداربسته است. CCAI با مدل‌های بینایی ماشین، افراد، چهره‌ها، پلاک خودروها، حالات بدن و اشیاء را در تصویر تشخیص می‌دهد و رخدادهای تعریف‌شده را به‌صورت هشدار لحظه‌ای و گزارش اعلام می‌کند.'],
  ['آیا برای استفاده از CCAI باید دوربین‌ها را عوض کنیم؟', 'معمولاً خیر. CCAI برای اتصال به دوربین‌ها و دستگاه‌های ذخیره‌ساز (NVR/DVR) برندهای مختلف طراحی شده است. کیفیت تصویر، زاویه و نور هر دوربین پیش از اجرا بررسی می‌شود؛ ممکن است برای برخی قابلیت‌ها مانند پلاک‌خوانی یا تشخیص چهره، جابه‌جایی یا تنظیم دوربین لازم باشد.'],
  ['آیا تصاویر برای پردازش به اینترنت یا فضای ابری ارسال می‌شوند؟', 'خیر. پردازش تصاویر در CCAI در محل مشتری انجام می‌شود و برای تحلیل، ارسال ویدیو به سرویس ابری لازم نیست. تنها هشدارها و گزارش‌ها برای کاربران مجاز ارسال یا نمایش داده می‌شوند.'],
  ['آیا CCAI ویدیوهای ضبط‌شده قبلی را هم تحلیل می‌کند؟', 'بله. CCAI علاوه بر پردازش لحظه‌ای تصاویر زنده، امکان شناسایی و گزارش‌گیری از رخدادهای گذشته را نیز فراهم می‌کند.'],
  ['هزینه راه‌اندازی CCAI چقدر است؟', `هزینه از دو جزء اصلی تشکیل می‌شود: سخت‌افزار پردازشی (از ${'$'}${PR.hardware[0].price.toLocaleString('en-US')} برای یک واحد Edge تا ۴ دوربین) و لایسنس دائمی نرم‌افزار که به تعداد دوربین‌ها و رخدادهای انتخابی بستگی دارد. ${PR.support.includedMonths === 6 ? '۶' : PR.support.includedMonths} ماه اول پشتیبانی رایگان است. برآورد پروژه خودتان را در <a href="/pricing-calculator/">محاسبه‌گر برآورد هزینه</a> ببینید.`],
  ['آیا CCAI هشدار لحظه‌ای ارسال می‌کند؟', 'بله. رخدادهای شناسایی‌شده به‌صورت لحظه‌ای از طریق پیامک یا پیام‌رسان‌های رایج به گوشی همراه افراد مسئول اعلام و در گزارش‌ها ثبت می‌شوند.'],
];

const body = `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <p class="eyebrow">تحلیل ویدیو با هوش مصنوعی · <span class="en">AI Video Analytics</span></p>
      <h1>دوربین‌های مداربسته فعلی‌تان را با <span class="accent">هوش مصنوعی</span> هوشمند کنید</h1>
      <p class="hero-tagline"><span class="t-cctv"><span class="en">CCTV</span> ضبط می‌کند؛</span> <span class="t-ccai"><span class="en">CCAI</span> تحلیل می‌کند.</span></p>
      <p class="lead">CCAI (هوش مصنوعی مداربسته) تصاویر دوربین‌های مداربسته را در محل و با بینایی ماشین تحلیل می‌کند، رخدادهای مهم را در لحظه و در ویدیوهای ضبط‌شده تشخیص می‌دهد و با هشدار و گزارش به شما اطلاع می‌دهد.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="${site.demoHref}">درخواست دمو ${icon('arrow')}</a>
        <a class="btn btn-ghost" href="/capabilities/">مشاهده قابلیت‌ها</a>
      </div>
      <ul class="hero-points">
        <li>${icon('lock')} پردازش در محل، بدون ارسال ویدیو به ابر</li>
        <li>${icon('plug')} سازگار با دوربین‌ها و NVR موجود</li>
        <li>${icon('history')} تحلیل لحظه‌ای و آرشیوی</li>
      </ul>
    </div>
    <div class="viewfinder" role="img" aria-label="نمونه خروجی تحلیل تصویر دوربین مداربسته با هوش مصنوعی CCAI">
      <div class="vf-bar"><span>CAM 01 · CCAI ANALYTICS</span><span class="vf-live">LIVE</span></div>
      ${video('banner', 'نمونه خروجی تحلیل ویدیویی CCAI')}
    </div>
  </div>
</section>

<section class="section" id="what-is-ccai">
  <div class="container split top">
    <div class="reveal">
      <p class="eyebrow">CCAI چیست؟</p>
      <h2>سامانه تحلیل هوشمند تصاویر دوربین مداربسته</h2>
      <div class="answer-box">
        <span class="label">به زبان ساده</span>
        <p>CCAI یک سامانه تحلیل ویدیویی مبتنی بر هوش مصنوعی (<span class="en">AI Video Analytics</span>) برای دوربین‌های مداربسته است. CCAI به دوربین‌ها و دستگاه‌های ضبط موجود متصل می‌شود، با مدل‌های بینایی ماشین (<span class="en">Computer Vision</span>) افراد، چهره‌ها، پلاک خودروها، حالات بدن و اشیاء را در تصویر تشخیص می‌دهد و رخدادهای تعریف‌شده را به‌صورت هشدار لحظه‌ای و گزارش در اختیار کاربر قرار می‌دهد. پردازش تصاویر در محل مشتری انجام می‌شود.</p>
      </div>
      <p>نتیجه، تعادلی میان <strong>دقت، سرعت و هزینه</strong> است: به‌جای خرید دوربین‌های «هوشمند» جدید، از همان زیرساختی که دارید داده قابل‌استفاده و قابل‌اقدام به دست می‌آورید.</p>
    </div>
    <div class="reveal">
      <p class="eyebrow">مسئله</p>
      <h2>دوربین‌ها همه‌چیز را ضبط می‌کنند، اما کسی همه را نمی‌بیند</h2>
      <p>در بیشتر مجموعه‌ها تصاویر دوربین‌ها فقط ضبط می‌شود و معمولاً پس از وقوع حادثه بازبینی می‌شود. یک اپراتور نمی‌تواند ساعت‌ها و به‌طور هم‌زمان ده‌ها تصویر را با تمرکز کامل زیر نظر بگیرد، و جستجوی یک رخداد در ساعت‌ها ویدیوی ضبط‌شده کاری کند و پرهزینه است.</p>
      <p>هوش مصنوعی این ضبط منفعل را به <strong>پایش فعال</strong> تبدیل می‌کند: مدل‌ها پیوسته تصاویر را تحلیل می‌کنند و تنها رخدادهای مهم را، همراه با زمان و تصویر، به اطلاع افراد مسئول می‌رسانند.</p>
      <a class="link-arrow" href="/blog/traditional-cctv-vs-ai-video-analytics/">تفاوت دوربین مداربسته سنتی و هوشمند ${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="section dark campaign" id="ccai-campaign" aria-labelledby="campaign-title">
  <div class="container campaign-grid">
    <div class="campaign-copy reveal">
      <p class="eyebrow">نظارت تصویری هوشمند · <span class="en">AI-Powered CCTV</span></p>
      <h2 id="campaign-title">نسل جدید نظارت تصویری را بشناسید</h2>
      <p class="campaign-tagline"><span><span class="en">CCTV</span> ضبط می‌کند؛</span> <span class="t-ccai"><span class="en">CCAI</span> تحلیل می‌کند.</span></p>
      <p>با CCAI، دوربین‌های نظارتی فراتر از ضبط تصاویر عمل می‌کنند. سامانه تحلیل هوشمند ویدئو (<span class="en">AI Video Analytics</span>) جریان تصویر دوربین‌ها را تحلیل می‌کند، رخدادهای تعریف‌شده برای هر پروژه را شناسایی می‌کند و اطلاعات کاربردی را در قالب هشدار و گزارش در اختیار اپراتور قرار می‌دهد.</p>
      <div class="cc-compare">
        <div class="cc-col">
          <h3>دوربین مداربسته متداول</h3>
          <ul>
            <li>تصاویر را ضبط و نگهداری می‌کند.</li>
            <li>معمولاً به پایش انسانی یا بازبینی بعدی وابسته است.</li>
            <li>اساساً یک سامانه ثبت تصویر است.</li>
          </ul>
        </div>
        <div class="cc-col cc-ccai">
          <h3>با <span class="en">CCAI</span></h3>
          <ul>
            <li>جریان تصویر را با هوش مصنوعی تحلیل می‌کند.</li>
            <li>رخدادهای تعریف‌شده را شناسایی می‌کند.</li>
            <li>به اپراتور کمک می‌کند روی رخدادهای مهم تمرکز کند.</li>
            <li>هشدار و گزارش را وارد روند پایش می‌کند.</li>
          </ul>
        </div>
      </div>
      <p class="campaign-note">برخی سامانه‌های مداربسته امروزی هم قابلیت‌های تحلیلی دارند. CCAI یک سامانه تحلیل ویدیو با هوش مصنوعی است که به دوربین‌ها و ضبط‌کننده‌های موجود افزوده می‌شود؛ رخدادهای قابل‌تشخیص به قابلیت‌های تعریف‌شده در هر پروژه و کیفیت تصویر بستگی دارد.</p>
      <a class="link-arrow" href="/capabilities/">چه رخدادهایی را می‌توان تعریف کرد؟ ${icon('arrow')}</a>
    </div>
    <figure class="campaign-visual reveal">
      <div class="cv-frame">
        <img src="/assets/img/ccai-campaign-scene.svg" width="600" height="420" loading="lazy" decoding="async" alt="تصویر مفهومی: ورودی یک ساختمان با دوربین نظارتی؛ کادر تشخیص هوشمند دور فردی که وارد محدوده تعریف‌شده جلوی در شده کشیده شده است.">
        <div class="ccai-sign">
          <div class="sign-plate">
            <div class="sign-band" dir="ltr">${icon('cctv')}<span class="sign-brand">CCAI</span><span class="sign-label" lang="en">AI-Powered Video Surveillance</span></div>
            <div class="sign-body">
              <p class="sign-main">این مکان مجهز به <span class="en">CCAI</span> می‌باشد.</p>
              <p class="sign-alert">مراقب باشید!</p>
              <p class="sign-sub">اینجا دوربین‌ها فقط تصویر نمی‌گیرند؛ هوشمندانه تحلیل می‌کنند.</p>
            </div>
          </div>
        </div>
      </div>
      <figcaption>تصویر مفهومی کارزار CCAI؛ نمایش یک مکان یا پروژه واقعی نیست.</figcaption>
    </figure>
  </div>
</section>

<section class="section soft" id="how-it-works">
  <div class="container">
    <div class="section-head center reveal">
      <p class="eyebrow">نحوه کار</p>
      <h2>CCAI چگونه تصاویر دوربین مداربسته را تحلیل می‌کند؟</h2>
      <p>از تصویر خام تا هشدار و گزارش، در چهار مرحله و روی زیرساخت فعلی شما.</p>
    </div>
    <ol class="steps reveal">
      <li><h3>اتصال به زیرساخت موجود</h3><p>CCAI به جریان تصویر دوربین‌ها یا دستگاه‌های ضبط (NVR/DVR) متصل می‌شود.</p></li>
      <li><h3>پردازش در محل</h3><p>مدل‌های بینایی ماشین روی سخت‌افزار پردازشی در محل مشتری، تصاویر را فریم‌به‌فریم تحلیل می‌کنند.</p></li>
      <li><h3>تشخیص رخداد</h3><p>خروجی مدل‌ها با قواعد تعریف‌شده (محدوده، زمان، نوع فرد یا شیء) سنجیده و رخدادها ثبت می‌شوند.</p></li>
      <li><h3>هشدار و گزارش</h3><p>رخدادهای مهم با پیامک یا پیام‌رسان اعلام می‌شوند و گزارش‌ها روی گوشی و رایانه در دسترس‌اند.</p></li>
    </ol>
    <p class="reveal" style="margin-top:24px;text-align:center"><a class="link-arrow" href="/technology/">فناوری و معماری CCAI ${icon('arrow')}</a></p>
  </div>
</section>

<section class="section" id="capabilities">
  <div class="container">
    <div class="section-head reveal">
      <p class="eyebrow">قابلیت‌ها</p>
      <h2>قابلیت‌های هوش مصنوعی CCAI</h2>
      <p>قابلیت‌های اصلی CCAI شامل شناسایی و طبقه‌بندی موجودیت‌های مختلف در تصویر، تشخیص حالات بدن و ناحیه‌بندی تصویر است. رخدادهای کاربردی، مانند کنترل تردد یا تشخیص سقوط، از ترکیب همین قابلیت‌ها ساخته می‌شوند.</p>
    </div>
    <div class="grid grid-3">${capabilities.filter((c) => c.page).map(capCard).join('')}</div>
    <div class="grid grid-3" style="margin-top:20px">
      <figure class="card reveal"><div class="card-media">${video('face-detection', 'نمونه تشخیص چهره و شناسایی اشیاء')}</div><figcaption><strong>شناسایی و طبقه‌بندی:</strong> تشخیص چهره و موجودیت‌ها در تصویر</figcaption></figure>
      <figure class="card reveal"><div class="card-media">${video('pose', 'نمونه تشخیص حالات و اسکلت بدن')}</div><figcaption><strong>حالات بدن:</strong> استخراج اسکلت بدن و تحلیل حرکت</figcaption></figure>
      <figure class="card reveal"><div class="card-media">${video('segmentation', 'نمونه ناحیه‌بندی تصویر')}</div><figcaption><strong>ناحیه‌بندی:</strong> تعیین مرز دقیق اشیاء در سطح پیکسل</figcaption></figure>
    </div>
    <p class="reveal" style="margin-top:28px"><a class="btn btn-outline" href="/capabilities/">همه قابلیت‌ها و وضعیت هر کدام</a></p>
  </div>
</section>

<section class="section soft" id="industries">
  <div class="container">
    <div class="section-head reveal">
      <p class="eyebrow">کاربرد در صنایع</p>
      <h2>کاربردهای هوش مصنوعی مداربسته در صنایع و کسب‌وکارها</h2>
      <p>دوربین‌های مداربسته امروز تقریباً در همه مکان‌ها نصب شده‌اند؛ منبع داده‌ای بی‌نظیر که با تحلیل درست می‌تواند مسائل متنوعی را حل کند.</p>
    </div>
    <div class="grid grid-3">${industries.filter((i) => i.page).map((i) => indCard(i)).join('')}</div>
    <p class="reveal" style="margin-top:28px"><a class="link-arrow" href="/industries/">انبارها، صنایع نفت و گاز، زیرساخت‌های حیاتی و سایر صنایع ${icon('arrow')}</a></p>
  </div>
</section>

<section class="section" id="comparison">
  <div class="container narrow">
    <div class="section-head center reveal">
      <p class="eyebrow">تفاوت</p>
      <h2>دوربین مداربسته سنتی در برابر نظارت تصویری هوشمند</h2>
    </div>
    <div class="table-wrap reveal">
      <table class="compare">
        <caption class="visually-hidden">مقایسه دوربین مداربسته سنتی با سامانه هوشمند CCAI</caption>
        <thead><tr><th scope="col">معیار</th><th scope="col">دوربین مداربسته سنتی</th><th scope="col">با CCAI</th></tr></thead>
        <tbody>
          <tr><td>نحوه پایش</td><td>وابسته به توجه اپراتور</td><td>تحلیل خودکار و پیوسته همه تصاویر</td></tr>
          <tr><td>واکنش به رخداد</td><td>معمولاً پس از وقوع و با بازبینی</td><td>هشدار لحظه‌ای به افراد مسئول</td></tr>
          <tr><td>بررسی گذشته</td><td>مرور دستی ساعت‌ها ویدیو</td><td>گزارش رخدادهای شناسایی‌شده در بازه موردنظر</td></tr>
          <tr><td>خروجی</td><td>ویدیوی خام</td><td>رخداد، آمار و گزارش ساخت‌یافته</td></tr>
          <tr><td>افزایش دوربین‌ها</td><td>نیاز به اپراتور بیشتر</td><td>افزایش توان پردازش سامانه</td></tr>
          <tr><td>زیرساخت</td><td>—</td><td>استفاده از همان دوربین‌ها و دستگاه‌های ضبط</td></tr>
        </tbody>
      </table>
    </div>
    <p class="small-note reveal" style="margin-top:12px">منظور از دوربین مداربسته سنتی، سامانه‌ای است که فقط تصویر را ضبط می‌کند؛ برخی سامانه‌های مداربسته امروزی نیز قابلیت‌های تحلیلی دارند.</p>
  </div>
</section>

<section class="section dark" id="platform">
  <div class="container">
    <div class="section-head reveal">
      <p class="eyebrow">ویژگی‌های سامانه</p>
      <h2>سامانه‌ای که با نیاز شما رشد می‌کند</h2>
    </div>
    <div class="grid grid-3">${platformFeatures.map((f) => `<div class="card reveal"><div class="icon-box">${icon(f.icon)}</div><h3>${f.title}</h3><p>${f.text}</p></div>`).join('')}</div>
  </div>
</section>

<section class="section" id="use-cases">
  <div class="container">
    <div class="section-head reveal">
      <p class="eyebrow">راهکارها</p>
      <h2>از قابلیت تا راهکار: مسائل واقعی که حل می‌شوند</h2>
      <p>هر راهکار نشان می‌دهد چند قابلیت چگونه کنار هم یک مسئله امنیتی یا عملیاتی را حل می‌کنند.</p>
    </div>
    <div class="grid grid-4">${useCases.map((u) => `<div class="card linked reveal"><div class="icon-box">${icon(u.icon)}</div><h3><a class="stretched" href="/use-cases/${u.slug}/">${u.name}</a></h3><p>${u.short}</p></div>`).join('')}</div>
  </div>
</section>

<section class="section soft" id="pricing">
  <div class="container">
    <div class="section-head center reveal">
      <p class="eyebrow">قیمت (دلار)</p>
      <h2>قیمت شفاف: سخت‌افزار، لایسنس و پشتیبانی</h2>
      <p>سخت‌افزار پردازشی متناسب با تعداد دوربین‌ها و لایسنس دائمی نرم‌افزار بر اساس تعداد کانال و رخدادها. ${PR.support.includedMonths === 6 ? '۶' : PR.support.includedMonths} ماه اول پشتیبانی رایگان است.</p>
    </div>
    <div class="grid grid-4">${PR.hardware.map((h) => `<div class="card plan reveal"><h3><bdi>${h.name}</bdi></h3><p class="cams">${h.kind === 'core' ? (typeof h.price === 'number' ? 'سرور مرکزی، تا ' + h.maxChannels.toLocaleString('fa-IR') + ' دوربین' : 'پردازش متمرکز') : (h.minChannels === 1 ? 'تا ' + h.maxChannels.toLocaleString('fa-IR') : h.minChannels.toLocaleString('fa-IR') + ' تا ' + h.maxChannels.toLocaleString('fa-IR')) + ' دوربین'}</p><p class="price">${typeof h.price === 'number' ? `<bdi class="usd">$${h.price.toLocaleString('en-US')}</bdi> <small>${PR.hardwarePriceBasis === 'reference' ? 'قیمت مرجع سخت‌افزار' : 'سخت‌افزار'}</small>` : `<small>${PR.hardwareFa.coreProject}</small>`}</p><p class="note">${h.fa}</p></div>`).join('')}</div>
    <p class="small-note" style="text-align:center;margin-top:16px">${PR.hardwareFa.basisNote}</p>
    <div class="btn-row" style="justify-content:center;margin-top:28px"><a class="btn btn-primary" href="/pricing-calculator/">محاسبه برآورد هزینه پروژه ${icon('arrow')}</a><a class="btn btn-outline" href="/pricing/">جزئیات قیمت</a></div>
  </div>
</section>

<section class="section soft" id="faq">
  <div class="container narrow">
    <div class="section-head center reveal">
      <p class="eyebrow">پرسش‌های متداول</p>
      <h2>پرسش‌های رایج درباره هوش مصنوعی مداربسته</h2>
    </div>
    ${faqList(homeFaq)}
    <p style="margin-top:24px;text-align:center"><a class="link-arrow" href="/faq/">همه پرسش‌ها و پاسخ‌ها ${icon('arrow')}</a></p>
  </div>
</section>

<section class="section" id="knowledge">
  <div class="container">
    <div class="section-head reveal">
      <p class="eyebrow">دانشنامه</p>
      <h2>راهنماهای تخصصی تحلیل ویدیو با هوش مصنوعی</h2>
    </div>
    <div class="grid grid-2">${articles.map((a) => `<div class="card linked reveal"><div class="icon-box">${icon('book')}</div><h3><a class="stretched" href="${a.path}">${a.h1}</a></h3><p>${a.description}</p></div>`).join('')}</div>
  </div>
</section>

${cta()}
`;

export default {
  path: '/',
  type: 'home',
  title: 'CCAI | هوش مصنوعی مداربسته؛ تحلیل هوشمند تصاویر دوربین مداربسته',
  ogTitle: 'CCAI — هوش مصنوعی برای دوربین‌های مداربسته',
  llmsTitle: 'Home — CCAI AI video analytics for CCTV',
  description: 'CCAI تصاویر دوربین‌های مداربسته موجود را در محل و با هوش مصنوعی تحلیل می‌کند: تشخیص چهره، پلاک‌خوان، تشخیص سقوط، ورود به محدوده و هشدار لحظه‌ای. درخواست دمو.',
  body,
  schema: [{
    '@type': 'SoftwareApplication',
    '@id': `${site.url}/#software`,
    name: 'CCAI',
    alternateName: ['هوش مصنوعی مداربسته', 'Close Circuit Artificial Intelligence'],
    applicationCategory: 'SecurityApplication',
    applicationSubCategory: 'AI video analytics for CCTV',
    description: 'سامانه تحلیل هوشمند تصاویر دوربین‌های مداربسته با هوش مصنوعی و بینایی ماشین، با پردازش در محل، هشدار لحظه‌ای و گزارش‌گیری.',
    url: `${site.url}/`,
    inLanguage: 'fa-IR',
    publisher: { '@id': `${site.url}/#organization` },
    featureList: capabilities.filter((c) => c.status === 'core').map((c) => `${c.name} (${c.en})`),
  }],
};
