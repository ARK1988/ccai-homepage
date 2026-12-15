// /request-a-poc/ — PoC request page. Content is CCAI's own; structure follows the reference audit
// in _docs/POC-REFERENCE-AUDIT.md. Option lists and limits come from poc.mjs (shared with the backend).
import { site, capabilities } from './site.mjs';
import { pocLimits as L, pocIndustries, pocCurrentProcess, pocSources, pocTasks, pocUseCases, pocDeployment, pocStatusLabel } from './poc.mjs';
import { countries } from './countries.mjs';
import { icon, faqList, faqSchema, abs, esc, fa } from '../lib.mjs';

const PATH = '/request-a-poc/';
const enabled = Boolean(site.poc.endpoint);
const capStatus = (slug) => (capabilities.find((c) => c.slug === slug) || {}).status;
const capHref = (slug) => `/capabilities/${slug}/`;
const opt = '<span class="opt">(اختیاری)</span>';
const req = '<span class="req" aria-hidden="true">*</span>';
const maxLabel = L.maxVideoMB % 1024 === 0 ? `${fa(L.maxVideoMB / 1024)} گیگابایت` : `${fa(L.maxVideoMB)} مگابایت`;

// ---------------------------------------------------------------- countries (Persian names, sorted; Iran first)
const faNames = new Intl.DisplayNames(['fa'], { type: 'region' });
const enNames = new Intl.DisplayNames(['en'], { type: 'region' });
const countryList = countries().map((c) => ({ ...c, fa: faNames.of(c.iso), en: enNames.of(c.iso) }))
  .sort((a, b) => (a.iso === 'IR' ? -1 : b.iso === 'IR' ? 1 : a.fa.localeCompare(b.fa, 'fa')));
const countryOptions = countryList.map((c) => `<option value="${c.iso}" data-dial="${c.dial}" data-ex="${c.example}" data-len="${c.lengths.join('.')}" data-trunk="${c.trunk}" data-s="${esc(`${c.fa} ${c.en} ${c.iso} +${c.dial}`.toLowerCase())}"${c.iso === 'IR' ? ' selected' : ''}>${esc(c.fa)} (+${fa(c.dial)})</option>`).join('');

// ---------------------------------------------------------------- searchable multi-select (filter box + native checkboxes)
const msel = ({ name, id, legend, help, items, render = ([v, l]) => l }) => `
<fieldset class="msel" data-msel id="${id}">
  <legend>${legend} ${opt}</legend>
  ${help ? `<p class="help" id="${id}-help">${help}</p>` : ''}
  <div class="msel-box">
    <input type="search" class="msel-search" placeholder="جستجو…" aria-label="جستجو در گزینه‌های ${legend.replace(/<[^>]+>/g, '')}" aria-controls="${id}-list" autocomplete="off">
    <div class="msel-list" id="${id}-list">
      ${items.map((it) => `<label class="msel-opt" data-s="${esc(it[1].toLowerCase())}"><input type="checkbox" name="${name}" value="${it[0]}"${it[2] && it[2].cap ? ` data-cap="${it[2].cap}"` : ''}><span>${render(it)}</span></label>`).join('')}
      <p class="msel-empty" hidden>موردی پیدا نشد.</p>
    </div>
  </div>
  <p class="msel-count" aria-live="polite">موردی انتخاب نشده است.</p>
</fieldset>`;

const statusTag = (status) => status ? `<span class="st st-${status}">${pocStatusLabel[status]}</span>` : '';
const taskRender = ([, l, o]) => `${l} ${statusTag(o.cap ? capStatus(o.cap) : o.status)}`;
const sourceRender = ([, l, v]) => `${l}${v === false ? ' <span class="st st-feasibility">نیاز به بررسی</span>' : ''}`;

// ---------------------------------------------------------------- page content
const steps = [
  ['ارسال ویدئوی نمونه یا لینک امن', 'یک ویدئوی کوتاه و نماینده از محیط واقعی بارگذاری کنید، لینک امن آن را بفرستید یا ارسال ویدئو را به بعد موکول کنید.'],
  ['شرح چالش', 'توضیح دهید در تصویر چه اتفاقی می‌افتد و سامانه باید چه چیزی را تشخیص دهد، بشمارد، طبقه‌بندی یا ردیابی کند یا گزارش دهد.'],
  ['بررسی اولیه امکان‌پذیری فنی', 'تیم CCAI درخواست و تصاویر را بررسی می‌کند و می‌سنجد که آیا مسئله از نظر فنی برای تحلیل هوشمند ویدئو مناسب است.'],
  ['تعیین دامنه و الزامات PoC', 'در صورت تناسب، هدف، داده‌های لازم، شرایط دوربین، معماری پردازش، زمان‌بندی و شرایط تجاری را با شما بررسی و توافق می‌کنیم.'],
  ['اجرای PoC توافق‌شده', 'راهکار توافق‌شده روی تصاویر نماینده و زیرساخت پردازشی توافق‌شده توسعه و آزموده می‌شود.'],
  ['ارزیابی نتایج', 'نتایج با معیارهای موفقیتی که از ابتدا توافق شده‌اند مقایسه و محدودیت‌ها مستند می‌شوند.'],
  ['برنامه‌ریزی استقرار نهایی', 'اگر PoC موفق باشد و هر دو طرف توافق کنند، پیشنهاد استقرار عملیاتی آماده می‌شود.'],
];

const examples = [
  ['تشخیص ورود افراد به محدوده خطر یا ممنوعه', 'intrusion-detection'],
  ['بررسی استفاده کارگران از کلاه ایمنی', 'ppe-detection'],
  ['ثبت پلاک خودروهای ورودی و خروجی', 'license-plate-recognition'],
  ['تشخیص سقوط بیمار یا سالمند', 'pose-estimation'],
  ['جستجوی یک رخداد مشخص در ویدیوهای ضبط‌شده', 'historical-analysis'],
  ['تشخیص عیوب ظاهری محصول روی خط تولید', 'defect-detection'],
  ['شمارش خودروهای ورودی به یک محوطه', 'vehicle-counting'],
  ['تشخیص دود در یک فضای صنعتی', 'fire-smoke-detection'],
];

export const pocFaq = [
  ['آیا اجرای PoC رایگان است؟', 'هزینه یا رایگان بودن PoC به دامنه، داده‌های لازم و زیرساخت آن بستگی دارد و پس از بررسی امکان‌پذیری، به‌صورت جداگانه و مکتوب توافق می‌شود. ثبت درخواست هیچ تعهدی برای دو طرف ایجاد نمی‌کند.'],
  ['آیا هر درخواستی به اجرای PoC منجر می‌شود؟', 'خیر. هر درخواست از نظر امکان‌پذیری فنی بررسی می‌شود. اگر مسئله برای تحلیل هوشمند ویدئو مناسب نباشد یا داده کافی وجود نداشته باشد، نتیجه بررسی و دلیل آن را به شما اعلام می‌کنیم.'],
  ['PoC با درخواست دمو چه فرقی دارد؟', 'در <a href="/demo/">دمو</a> قابلیت‌های فعلی CCAI را می‌بینید و درباره نیازتان مشاوره می‌گیرید. در PoC یک مسئله مشخص روی ویدئوی واقعی محیط شما و با معیارهای موفقیت توافق‌شده آزموده می‌شود.'],
  [`اگر حجم ویدئو بیشتر از ${maxLabel} باشد چه کنم؟`, `گزینه «اشتراک لینک امن» را انتخاب کنید و لینک فایل را از یک سرویس اشتراک فایل بفرستید؛ دسترسی را فقط به گیرنده‌ای که CCAI اعلام می‌کند بدهید. معمولاً یک ویدئوی کوتاه و نماینده برای بررسی اولیه کافی است.`],
  ['آیا برای درخواست باید نوع هوش مصنوعی یا سخت‌افزار را بدانم؟', 'خیر. همه پرسش‌های بخش زمینه فنی اختیاری‌اند. کافی است مسئله و نتیجه موردنظرتان را به زبان ساده توضیح دهید؛ قابلیت‌ها، معماری (<a href="/technology/#architectures">Edge، Core یا ترکیبی</a>) و سخت‌افزار مناسب در بررسی فنی پیشنهاد می‌شوند.'],
  ['آیا موفقیت PoC عملکرد نهایی را تضمین می‌کند؟', 'خیر. PoC نشان می‌دهد راهکار روی تصاویر نماینده و در شرایط آزمون چگونه عمل می‌کند. عملکرد در استقرار نهایی، با دوربین‌ها، نور، فصل‌ها و شرایط عملیاتی واقعی، دوباره ارزیابی می‌شود.'],
  ['با ویدئوی من چه می‌شود؟', 'ویدئو و اطلاعات شما فقط برای بررسی همین درخواست و، در صورت توافق، اجرای PoC استفاده می‌شود. فقط ویدئویی را بفرستید که اجازه اشتراک آن را دارید و بخش‌های غیرضروری را حذف کنید. اگر قرارداد محرمانگی لازم است، پیش از تبادل تصاویر بیشتر درباره آن توافق می‌کنیم.'],
];

const formBody = `
<form id="poc-form" class="poc-form" novalidate data-endpoint="${esc(site.poc.endpoint)}" data-max-mb="${L.maxVideoMB}" data-ext="${L.videoExt.join(',')}" data-min-challenge="${L.minChallenge}" aria-describedby="poc-form-intro">
  <p id="poc-form-intro" class="help">حدود پنج دقیقه زمان می‌برد. فقط فیلدهای دارای ${req.replace(' aria-hidden="true"', '')} الزامی‌اند.</p>
  ${enabled ? '' : `<div class="note-box poc-off" role="note"><strong>ارسال آنلاین این فرم هنوز فعال نشده است.</strong> می‌توانید فرم را کامل کنید و در پایان، خلاصه درخواست را کپی کنید و از طریق تلفن یا تلگرام (<a href="tel:${site.phoneIntl}" dir="ltr">${site.phoneDisplay}</a>) برای ما بفرستید.</div>`}

  <ol class="poc-steps" aria-label="مراحل فرم">
    <li data-step-tab="1" aria-current="step"><span>۱</span> درباره شما</li>
    <li data-step-tab="2"><span>۲</span> چالش شما</li>
    <li data-step-tab="3"><span>۳</span> ویدئو</li>
    <li data-step-tab="4"><span>۴</span> زمینه فنی</li>
    <li data-step-tab="5"><span>۵</span> ارسال</li>
  </ol>
  <div class="poc-errors" id="poc-errors" tabindex="-1" hidden></div>

  <fieldset class="poc-step" data-step="1">
    <legend class="poc-legend">۱. درباره شما</legend>
    <div class="poc-grid">
      <div class="fld"><label for="f-name">نام و نام خانوادگی ${req}</label><input id="f-name" name="fullName" autocomplete="name" maxlength="${L.text.fullName}" required aria-describedby="e-fullName"><p class="field-err" id="e-fullName"></p></div>
      <div class="fld"><label for="f-email">ایمیل کاری ${req}</label><input id="f-email" name="email" type="email" dir="ltr" autocomplete="email" maxlength="${L.text.email}" required aria-describedby="e-email"><p class="field-err" id="e-email"></p></div>
      <div class="fld fld-wide">
        <span class="lbl" id="l-phone">شماره موبایل ${req}</span>
        <div class="phone-row">
          <div class="country-pick">
            <label for="f-country-q" class="visually-hidden">جستجوی کشور یا کد</label>
            <input id="f-country-q" type="search" class="country-q" placeholder="جستجوی کشور یا کد…" autocomplete="off" aria-controls="f-country">
            <label for="f-country" class="visually-hidden">کشور یا منطقه</label>
            <select id="f-country" name="country" required aria-describedby="e-country">${countryOptions}</select>
          </div>
          <div class="phone-input"><span class="dial" id="f-dial" dir="ltr">+98</span><label for="f-phone" class="visually-hidden">شماره موبایل</label><input id="f-phone" name="phone" type="tel" dir="ltr" inputmode="tel" autocomplete="tel-national" maxlength="40" required aria-describedby="phone-help e-phone"></div>
        </div>
        <p class="help" id="phone-help">کشور را انتخاب کنید و شماره را بدون کد بین‌المللی وارد کنید. نمونه: <bdi id="f-phone-ex" dir="ltr">912 345 6789</bdi></p>
        <p class="field-err" id="e-country"></p><p class="field-err" id="e-phone"></p>
      </div>
      <div class="fld"><label for="f-company">نام شرکت یا سازمان ${req}</label><input id="f-company" name="company" autocomplete="organization" maxlength="${L.text.company}" required aria-describedby="e-company"><p class="field-err" id="e-company"></p></div>
      <div class="fld"><label for="f-role">سمت یا نقش شما ${req}</label><input id="f-role" name="role" autocomplete="organization-title" maxlength="${L.text.role}" required placeholder="مثلاً مدیر فنی، مدیر ایمنی، کارشناس حراست" aria-describedby="e-role"><p class="field-err" id="e-role"></p></div>
      <div class="fld"><label for="f-website">وب‌سایت شرکت ${opt}</label><input id="f-website" name="website" type="url" dir="ltr" inputmode="url" autocomplete="url" maxlength="${L.text.website}" placeholder="https://" aria-describedby="e-website"><p class="field-err" id="e-website"></p></div>
    </div>
    ${msel({ name: 'industry', id: 'ms-industry', legend: 'صنعت', help: 'هر تعداد که مرتبط است انتخاب کنید.', items: pocIndustries })}
    <div class="poc-nav"><button type="button" class="btn btn-primary" data-next>مرحله بعد: چالش شما</button></div>
  </fieldset>

  <fieldset class="poc-step" data-step="2" hidden>
    <legend class="poc-legend">۲. چالش شما</legend>
    <div class="fld"><label for="f-challenge">چالش چیست؟ ${req}</label><p class="help" id="h-challenge">توضیح دهید در ویدئو یا محیط چه اتفاقی می‌افتد و چرا برایتان مهم است. زبان ساده کاملاً کافی است.</p><textarea id="f-challenge" name="challenge" rows="5" maxlength="${L.text.challenge}" required aria-describedby="h-challenge e-challenge"></textarea><p class="field-err" id="e-challenge"></p></div>
    <div class="fld"><label for="f-outcome">نتیجه موردنظر ${req}</label><p class="help" id="h-outcome">می‌خواهید سامانه چه چیزی را تشخیص دهد، شناسایی کند، بشمارد، ردیابی کند، اندازه بگیرد یا گزارش دهد؟ مثلاً: هشدار لحظه‌ای، شمارش در هر شیفت، گزارش روزانه.</p><textarea id="f-outcome" name="outcome" rows="3" maxlength="${L.text.outcome}" required aria-describedby="h-outcome e-outcome"></textarea><p class="field-err" id="e-outcome"></p></div>
    <div class="fld"><label for="f-target">اشیاء، افراد یا رخدادهای مهم ${opt}</label><p class="help" id="h-target">اگر می‌دانید، نام ببرید: مثلاً کلاه ایمنی، لیفتراک، پلاک خودرو، ورود به محوطه مخزن.</p><textarea id="f-target" name="target" rows="2" maxlength="${L.text.target}" aria-describedby="h-target"></textarea></div>
    <fieldset class="chk-group"><legend>روش فعلی پایش ${opt}</legend>${pocCurrentProcess.map(([v, l]) => `<label class="chk"><input type="checkbox" name="process" value="${v}"> ${l}</label>`).join('')}</fieldset>
    <div class="fld"><label for="f-impact">اثر کسب‌وکاری یا مشکل عملیاتی ${opt}</label><p class="help" id="h-impact">مثلاً حادثه، توقف تولید، اتلاف وقت اپراتور، سرقت یا هزینه بازبینی دستی.</p><textarea id="f-impact" name="impact" rows="2" maxlength="${L.text.impact}" aria-describedby="h-impact"></textarea></div>
    <div class="poc-nav"><button type="button" class="btn btn-outline" data-prev>مرحله قبل</button><button type="button" class="btn btn-primary" data-next>مرحله بعد: ویدئو</button></div>
  </fieldset>

  <fieldset class="poc-step" data-step="3" hidden>
    <legend class="poc-legend">۳. ویدئو</legend>
    <p>ارسال ویدئو الزامی نیست، اما بررسی امکان‌پذیری را دقیق‌تر و سریع‌تر می‌کند.</p>
    <fieldset class="video-modes"><legend>چگونه ویدئو را به اشتراک می‌گذارید؟</legend>
      <label class="vmode"><input type="radio" name="videoMode" value="upload"${enabled ? ' checked' : ' disabled'}><span><strong>بارگذاری فایل</strong><small>تا ${maxLabel}${enabled ? '' : ' — پس از فعال‌شدن ارسال آنلاین'}</small></span></label>
      <label class="vmode"><input type="radio" name="videoMode" value="link"${enabled ? '' : ' checked'}><span><strong>اشتراک لینک امن</strong><small>برای فایل‌های بزرگ یا ویدئوهای متعدد</small></span></label>
      <label class="vmode"><input type="radio" name="videoMode" value="later"><span><strong>بعداً ارسال می‌کنم</strong><small>درخواست را بدون ویدئو ثبت کنید</small></span></label>
    </fieldset>
    <div class="vpanel" data-mode="upload"${enabled ? '' : ' hidden'}>
      <label for="f-video">فایل ویدئو</label>
      <input id="f-video" name="video" type="file" accept="video/mp4,video/quicktime,video/webm,video/x-matroska,video/x-msvideo,${L.videoExt.map((x) => '.' + x).join(',')}" aria-describedby="h-video e-video">
      <p class="help" id="h-video">قالب‌های MP4، MOV، WebM، MKV یا AVI؛ حداکثر ${maxLabel}. یک ویدئوی نماینده ۳۰ ثانیه تا ۵ دقیقه‌ای معمولاً کافی است. بارگذاری پس از ثبت فرم انجام می‌شود و تا پایان آن باید این صفحه باز بماند.</p>
      <p class="file-info" id="f-video-info" aria-live="polite"></p>
      <p class="field-err" id="e-video"></p>
    </div>
    <div class="vpanel" data-mode="link"${enabled ? ' hidden' : ''}>
      <label for="f-url">لینک امن ویدئو</label>
      <input id="f-url" name="videoUrl" type="url" dir="ltr" inputmode="url" maxlength="${L.text.videoUrl}" placeholder="https://" aria-describedby="h-url e-videoUrl">
      <p class="help" id="h-url">لینک یک سرویس اشتراک فایل با دسترسی محدود. لینک عمومی نسازید؛ دسترسی را فقط به گیرنده‌ای بدهید که CCAI پس از دریافت درخواست به شما اعلام می‌کند.</p>
      <p class="field-err" id="e-videoUrl"></p>
    </div>
    <div class="vpanel" data-mode="later" hidden><p class="help">پس از بررسی درخواست، روش ارسال ویدئو را با شما هماهنگ می‌کنیم.</p></div>
    <details class="video-tips"><summary>چه ویدئویی مفیدتر است؟</summary>
      <ul>
        <li>تصویر همان دوربین، زاویه و محلی که قرار است تحلیل شود.</li>
        <li>شرایط عادی و رخدادهای موردنظر — در حالت ایدئال هر دو.</li>
        <li>نور، آب‌وهوا و شیفت‌های معمول، از جمله شرایط دشوار.</li>
        <li>کیفیت تصویر کافی؛ فایل اصلی بدون ویرایش، متن روی تصویر یا فشرده‌سازی سنگین.</li>
        <li>فقط آنچه لازم است: ویدئوی کوتاه و نماینده معمولاً کافی است. تصاویر شخصی یا حساس غیرضروری نفرستید.</li>
      </ul>
    </details>
    <div class="poc-nav"><button type="button" class="btn btn-outline" data-prev>مرحله قبل</button><button type="button" class="btn btn-primary" data-next>مرحله بعد: زمینه فنی</button></div>
  </fieldset>

  <fieldset class="poc-step" data-step="4" hidden>
    <legend class="poc-legend">۴. زمینه فنی (همه اختیاری)</legend>
    <p class="help">مطمئن نیستید؟ این پرسش‌ها را خالی بگذارید؛ تیم ما در شناسایی الزامات فنی کمک می‌کند. برچسب کنار هر گزینه وضعیت آن را در CCAI نشان می‌دهد: «در دسترس»، «پروژه‌محور» یا «پس از امکان‌سنجی».</p>
    ${msel({ name: 'sources', id: 'ms-sources', legend: 'منبع تصویر', help: 'اتصال CCAI به دوربین‌های مداربسته و IP و دستگاه‌های ضبط (NVR/DVR) موجود است؛ سایر منابع در بررسی فنی ارزیابی می‌شوند.', items: pocSources, render: sourceRender })}
    ${msel({ name: 'tasks', id: 'ms-tasks', legend: 'نوع تحلیل یا رخداد', help: 'انتخاب یک گزینه به معنای در دسترس بودن قطعی آن برای پروژه شما نیست؛ امکان‌پذیری در بررسی فنی تعیین می‌شود.', items: pocTasks, render: taskRender })}
    ${msel({ name: 'useCases', id: 'ms-usecases', legend: 'نزدیک‌ترین کاربرد', help: `برای توضیح هر کاربرد <a href="/use-cases/">راهکارها</a> را ببینید.`, items: pocUseCases })}
    <fieldset class="chk-group"><legend>معماری پردازش ${opt}</legend>${pocDeployment.map(([v, l]) => `<label class="chk"><input type="radio" name="deployment" value="${v}"> ${l}</label>`).join('')}<p class="help">نیازی به انتخاب سخت‌افزار نیست. <a href="/technology/#architectures">مقایسه معماری‌ها</a></p></fieldset>
    <div class="fld"><label for="f-context">توضیحات تکمیلی ${opt}</label><p class="help" id="h-context">تعداد دوربین‌ها، مدل دوربین‌ها، تعداد مکان‌ها، وضوح تصویر، اتصال شبکه، زیرساخت موجود، نیاز به یکپارچه‌سازی، زمان‌بندی موردانتظار یا هر نکته دیگر.</p><textarea id="f-context" name="context" rows="4" maxlength="${L.text.context}" aria-describedby="h-context"></textarea></div>
    <div class="poc-nav"><button type="button" class="btn btn-outline" data-prev>مرحله قبل</button><button type="button" class="btn btn-primary" data-next>مرحله بعد: ارسال</button></div>
  </fieldset>

  <fieldset class="poc-step" data-step="5" hidden>
    <legend class="poc-legend">۵. حریم خصوصی و ارسال</legend>
    <div class="privacy-box">
      <p>ویدئوها ممکن است شامل چهره افراد، پلاک خودرو و اطلاعات محرمانه کسب‌وکار باشند. پیش از ارسال:</p>
      <ul>
        <li>فقط تصاویری را بفرستید که مالک آن هستید یا مجوز اشتراک آن را دارید.</li>
        <li>اطلاعات شخصی یا محرمانه غیرضروری را حذف کنید یا ویدئوی کوتاه‌تری انتخاب کنید.</li>
        <li>اطلاعات و ویدئوی شما فقط برای بررسی همین درخواست و تماس با شما درباره آن استفاده می‌شود.</li>
        <li>${site.poc.retentionText ? esc(site.poc.retentionText) : 'برای پرسش درباره نگهداری یا حذف ویدئو، با ذکر شماره پیگیری با ما تماس بگیرید.'}</li>
        <li>اگر قرارداد محرمانگی لازم است، پیش از تبادل تصاویر بیشتر درباره آن توافق می‌کنیم.</li>
      </ul>
    </div>
    <label class="chk consent"><input type="checkbox" name="consentPrivacy" id="f-consent" required aria-describedby="e-consentPrivacy"> <span><a href="/privacy/" target="_blank" rel="noopener">سیاست حریم خصوصی CCAI</a> را خوانده‌ام و موافقم CCAI از اطلاعاتی که ارسال می‌کنم برای بررسی درخواستم و تماس با من درباره آن استفاده کند. ${req}</span></label>
    <p class="field-err" id="e-consentPrivacy"></p>
    <label class="chk consent"><input type="checkbox" name="consentRights" id="f-rights" required aria-describedby="e-consentRights"> <span>تأیید می‌کنم مالک ویدئو و اطلاعاتی که ارسال می‌کنم هستم یا حقوق، مجوزها و اجازه‌های لازم برای اشتراک آن‌ها را دارم. ${req}</span></label>
    <p class="field-err" id="e-consentRights"></p>
    <div class="hp" aria-hidden="true"><label>Fax <input name="fax" tabindex="-1" autocomplete="off"></label></div>
    ${site.poc.turnstileSiteKey ? `<div class="cf-turnstile" data-sitekey="${esc(site.poc.turnstileSiteKey)}" data-language="fa"></div><p class="help">این بررسی امنیتی با Cloudflare Turnstile برای جلوگیری از ارسال خودکار انجام می‌شود.</p>` : ''}
    <div class="poc-nav">
      <button type="button" class="btn btn-outline" data-prev>مرحله قبل</button>
      ${enabled ? '<button type="submit" class="btn btn-primary" id="poc-submit">ارسال درخواست PoC</button>' : '<button type="button" class="btn btn-primary" id="poc-copy">کپی خلاصه درخواست</button>'}
    </div>
    <div class="poc-progress" id="poc-progress" hidden><div class="bar"><span id="poc-bar"></span></div></div>
    <p class="poc-status" id="poc-status" role="status" aria-live="polite"></p>
    <p class="small-note">هر درخواست از نظر امکان‌پذیری فنی بررسی می‌شود. ثبت درخواست تعهدی برای دو طرف ایجاد نمی‌کند و به معنای پذیرش یا اجرای رایگان PoC نیست.</p>
  </fieldset>
</form>
<div class="poc-success" id="poc-success" tabindex="-1" hidden>
  <h3>درخواست شما ثبت شد</h3>
  <p>شماره پیگیری: <strong class="ref" id="poc-ref" dir="ltr"></strong> <button type="button" class="link-btn" id="poc-ref-copy">کپی</button></p>
  <p>تیم CCAI درخواست شما را از نظر امکان‌پذیری فنی بررسی می‌کند و از طریق ایمیل یا تلفنی که وارد کرده‌اید با شما تماس می‌گیرد. اگر چالش مناسب باشد، دامنه، زمان‌بندی و شرایط PoC را پیشنهاد می‌کنیم. ثبت درخواست به معنای پذیرش یا اجرای رایگان PoC نیست.</p>
  <p>برای پیگیری، شماره بالا را نگه دارید و با <a href="tel:${site.phoneIntl}" dir="ltr">${site.phoneDisplay}</a> (تلفن و تلگرام) تماس بگیرید.</p>
</div>
<noscript><p class="note-box">برای تکمیل این فرم، جاوااسکریپت مرورگر را فعال کنید یا با <a href="tel:${site.phoneIntl}">${site.phoneDisplay}</a> تماس بگیرید.</p></noscript>`;

const body = `
<section class="page-hero">
  <div class="container">
    <nav class="breadcrumbs" aria-label="مسیر صفحه"><ol><li><a href="/">خانه</a></li><li aria-current="page">درخواست PoC</li></ol></nav>
    <p class="eyebrow">درخواست اجرای پایلوت هوش مصنوعی · <span class="en">Proof of Concept</span></p>
    <h1>چالش تصویری شما چیست؟ با یک ویدئو شروع کنیم.</h1>
    <p class="lead">برای بررسی امکان استفاده از هوش مصنوعی روی تصاویر دوربین‌های مداربسته، کافی است مسئله خود را توضیح دهید و در صورت امکان نمونه‌ای از ویدئوی محیط واقعی خود را ارسال کنید. تیم CCAI درخواست شما را از نظر امکان‌پذیری فنی بررسی می‌کند و در صورت تناسب، مسیر اجرای یک پایلوت هدفمند را پیشنهاد می‌دهد.</p>
    <div class="btn-row"><a class="btn btn-primary" href="#poc-request">شروع درخواست PoC ${icon('arrow')}</a><a class="btn btn-ghost" href="#poc-process">مراحل PoC</a></div>
    <ul class="hero-points">
      <li>${icon('check')} به سامانه هوش مصنوعی موجود نیاز ندارید</li>
      <li>${icon('check')} مشخصات فنی کامل لازم نیست</li>
      <li>${icon('check')} ویدئو مفید است، اما الزامی نیست</li>
    </ul>
  </div>
</section>

<section class="section tight">
  <div class="container narrow">
    <p class="note-box" role="note">هر درخواست از نظر امکان‌پذیری فنی بررسی می‌شود. دامنه، زمان‌بندی، خروجی‌ها و شرایط تجاری هر PoC به‌صورت جداگانه توافق می‌شود و ثبت درخواست به معنای اجرای حتمی PoC نیست.</p>
  </div>
</section>

<section class="section soft" id="poc-process">
  <div class="container">
    <div class="section-head center reveal">
      <p class="eyebrow">فرایند</p>
      <h2>فرایند PoC در هفت گام</h2>
      <p>از اولین ویدئو تا تصمیم درباره استقرار؛ در هر مرحله شما تصمیم می‌گیرید که ادامه دهیم یا نه.</p>
    </div>
    <ol class="steps steps-7 reveal">${steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    <p class="small-note reveal" style="text-align:center;margin-top:20px">موفقیت PoC به‌طور خودکار عملکرد سامانه را در همه شرایط عملیاتی تضمین نمی‌کند؛ عملکرد در مرحله استقرار دوباره ارزیابی می‌شود.</p>
  </div>
</section>

<section class="section">
  <div class="container split top">
    <div class="reveal">
      <h2>چرا با ویدئوی واقعی خودتان شروع کنیم؟</h2>
      <p>عملکرد تحلیل هوشمند تصویر به شرایط صحنه وابسته است: زاویه و فاصله دوربین، نور، حرکت و اشیائی که باید تشخیص داده شوند. نتیجه روی تصاویر یک محیط دیگر، چیز زیادی درباره محیط شما نمی‌گوید.</p>
      <p>وقتی از ویدئوی خودتان شروع کنیم، گفت‌وگو از همان ابتدا مشخص است: می‌بینیم چه چیزی در تصویر قابل تشخیص است، چه چیزی دشوار است و کدام <a href="/capabilities/">قابلیت‌ها</a>، دوربین‌ها و <a href="/technology/#architectures">معماری پردازش</a> واقع‌بینانه‌اند — پیش از آنکه کسی متعهد به اجرای پروژه شود. راهنمای کامل‌تر را در <a href="/blog/camera-requirements-for-ai-video-analytics/">الزامات دوربین برای تحلیل ویدیو</a> ببینید.</p>
      <h3>چه کسانی درخواست PoC می‌دهند؟</h3>
      <p>تیم‌های عملیات، ایمنی، حراست، کیفیت، فنی و نوآوری و همچنین مجریان سامانه‌های نظارتی که یک مسئله تصویری مشخص دارند و می‌خواهند بدانند تحلیل هوشمند ویدئو می‌تواند آن را حل کند یا نه.</p>
    </div>
    <div class="card reveal">
      <h2 style="font-size:1.2rem">نمونه چالش‌هایی که می‌توان مطرح کرد</h2>
      <p class="small-note">نمونه‌های توضیحی‌اند، نه پروژه‌های انجام‌شده. برچسب، وضعیت قابلیت مرتبط در CCAI است.</p>
      <ul class="ex-list">${examples.map(([t, cap]) => `<li><a href="${capHref(cap)}">${t}</a> ${statusTag(capStatus(cap))}</li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="section soft">
  <div class="container">
    <div class="grid grid-2">
      <div class="card reveal">
        <h2 style="font-size:1.25rem">یک PoC معمولاً شامل این موارد است</h2>
        <ul class="checklist">
          <li>هدف و معیارهای موفقیتِ روشن و توافق‌شده</li>
          <li>تنظیم یا توسعه مدل برای وظیفه توافق‌شده روی تصاویر نماینده</li>
          <li>نمایش نتیجه روی زیرساخت پردازشی توافق‌شده</li>
          <li>مرور نتایج: آنچه روی تصاویر شما کار کرد و محدودیت‌های شناخته‌شده</li>
          <li>پیشنهاد معماری استقرار و گام‌های بعدی</li>
        </ul>
      </div>
      <div class="card reveal">
        <h2 style="font-size:1.25rem">یک PoC شامل این موارد نیست</h2>
        <ul class="xlist">
          <li>استقرار عملیاتی، یکپارچه‌سازی و بهره‌برداری بلندمدت</li>
          <li>تضمین دقت یا عملکرد در همه شرایط</li>
          <li>تأمین سخت‌افزار، مگر اینکه جداگانه توافق شود</li>
          <li>کارهای خارج از دامنه‌ای که در ابتدا توافق شده است</li>
        </ul>
      </div>
    </div>
    <div class="split top" style="margin-top:32px">
      <div class="reveal">
        <h2 style="font-size:1.3rem">دامنه و شرایط تجاری</h2>
        <p>پس از بررسی امکان‌پذیری، دامنه مکتوب پیشنهاد می‌شود: هدف، معیارهای موفقیت، داده‌های لازم، زیرساخت پردازش، زمان‌بندی و شرایط تجاری. تا هر دو طرف توافق نکنند، کاری آغاز نمی‌شود. رایگان یا پولی بودن PoC و نحوه آن به دامنه‌اش بستگی دارد.</p>
      </div>
      <div class="reveal">
        <h2 style="font-size:1.3rem">از PoC تا استقرار</h2>
        <p>PoC موفق به برنامه استقرار می‌رسد: انتخاب <a href="/pricing/">سخت‌افزار پردازشی</a> و معماری Edge، Core یا ترکیبی، یکپارچه‌سازی با سامانه‌های شما و اجرای مرحله‌ای. برای برآورد اولیه هزینه استقرار، <a href="/pricing-calculator/">محاسبه‌گر برآورد هزینه</a> را ببینید.</p>
      </div>
    </div>
  </div>
</section>

<section class="section" id="poc-request" aria-labelledby="poc-form-title">
  <div class="container poc-wrap">
    <div class="section-head reveal">
      <p class="eyebrow">فرم درخواست</p>
      <h2 id="poc-form-title">درخواست PoC</h2>
    </div>
    ${formBody}
  </div>
</section>

<section class="section soft">
  <div class="container narrow">
    <div class="section-head center"><h2>پرسش‌های متداول درباره PoC</h2></div>
    ${faqList(pocFaq)}
  </div>
</section>`;

const pocPage = {
  path: PATH, type: 'page',
  title: 'درخواست اجرای پایلوت هوش مصنوعی (PoC) | CCAI',
  description: 'چالش تصویری خود را توضیح دهید و در صورت امکان ویدئوی نمونه بفرستید؛ تیم CCAI امکان‌پذیری فنی تحلیل هوشمند تصاویر دوربین مداربسته را بررسی و پایلوت هدفمند پیشنهاد می‌کند.',
  breadcrumbs: [['درخواست PoC', PATH]],
  scripts: ['poc-form'],
  body,
  schema: [
    { ...faqSchema(pocFaq, `${abs(PATH)}#faq`), isPartOf: { '@id': `${abs(PATH)}#webpage` } },
  ],
};

export default [pocPage];
