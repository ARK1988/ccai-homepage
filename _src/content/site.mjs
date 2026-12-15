// Single source of truth for business facts. Everything here was taken from the
// pre-redesign cc-ai.ir homepage (Oct 2025). Items marked VERIFY in _docs/VERIFICATION-NEEDED.md
// must be confirmed by the CCAI team.

export const site = {
  url: 'https://cc-ai.ir',
  name: 'CCAI',
  fullName: 'Close Circuit Artificial Intelligence',
  faName: 'هوش مصنوعی مداربسته',
  lang: 'fa',
  locale: 'fa_IR',
  dir: 'rtl',
  tagline: 'هوش مصنوعی برای تحلیل تصاویر دوربین‌های مداربسته',
  // Brand slogan (campaign "CCTV records. CCAI understands."). Used in hero, campaign section, footer, About, schema, llms.txt.
  slogan: { en: 'CCTV records. CCAI understands.', fa: 'CCTV ضبط می‌کند؛ CCAI تحلیل می‌کند.' },
  phone: '09335262523',
  phoneIntl: '+989335262523',
  phoneDisplay: '۰۹۳۳ ۵۲۶ ۲۵۲۳',
  addressFull: 'تهران، خیابان کارگر شمالی، پردیس فنی دانشگاه تهران، دانشکده مکانیک قدیم، مرکز نوآوری نکسترا',
  addressLocality: 'تهران',
  streetAddress: 'خیابان کارگر شمالی، پردیس فنی دانشگاه تهران، دانشکده مکانیک قدیم، مرکز نوآوری نکسترا',
  foundedFa: '۱۳۹۷',
  // Existing order form (Google Forms) — preserved from the original site.
  orderForm: 'https://docs.google.com/forms/d/e/1FAIpQLSdR6o1UemzYiCWYuXqNb71hiKBjdGN9dy5qCgPms7ulKyF4gg/viewform?usp=preview',
  // Base link of the order form (used by npm run check to keep it out of demo CTAs).
  orderFormBase: 'https://docs.google.com/forms/d/e/1FAIpQLSdR6o1UemzYiCWYuXqNb71hiKBjdGN9dy5qCgPms7ulKyF4gg/viewform',
  // Request a Demo form (Google Forms): the ONE place to connect it. See _docs/DEMO-FORM-SETUP.md.
  // Create the form from _docs/DEMO-FORM-SPECIFICATION.md, then paste its public link between the quotes,
  // in the form  https://docs.google.com/forms/d/e/<form id>/viewform
  // Empty (the default): /demo/ embeds nothing and keeps linking to the existing order form above.
  // A malformed link stops the build. DEMO_FORM_URL in the environment overrides it for a local preview only.
  // Connected 2026-12-15 (published, owner-configured form).
  demoForm: process.env.DEMO_FORM_URL || 'https://docs.google.com/forms/d/e/1FAIpQLSf5TJ71xrXO2umJwvWem-CP5dw4mGd02eEZoIz7r-6O0f-qPg/viewform',
  // Where every "request a demo" CTA on the site points: straight to the embedded published form on /demo/.
  // Derived from demoForm, so connecting/disconnecting the form changes every CTA at once.
  // The pricing calculator opens the demo form pre-filled with these fields (the visitor completes and submits it
  // on Google's page). Entry IDs read from the published form on 2026-12-15; if the form's questions change, re-check them.
  // Consent questions are never pre-filled.
  demoFormFields: { name: 'entry.427732958', email: 'entry.1048592776', phone: 'entry.1167163956', company: 'entry.1359903364', events: 'entry.1529082271', notes: 'entry.143345627' },
  get demoHref() { return this.demoForm ? '/demo/#demo-form' : '/demo/'; },
  logo: '/assets/img/logo-512.png',
  ogImage: '/assets/img/og-ccai.jpg',
  buildDate: '2026-12-15',
  sameAs: [], // VERIFY: add official LinkedIn / Instagram / Telegram channel URLs when available.
};

export const nav = [
  ['قابلیت‌ها', '/capabilities/'],
  ['راهکارها', '/use-cases/'],
  ['صنایع', '/industries/'],
  ['فناوری', '/technology/'],
  ['قیمت', '/pricing/'],
  ['برآورد هزینه', '/pricing-calculator/'],
  ['دانشنامه', '/blog/'],
  ['درباره ما', '/about/'],
  ['تماس', '/contact/'],
];

// status: core = stated as a CCAI capability on the original site
//         project = stated as an application on the original site, but inherently needs per-site data/tuning
//         feasibility = NOT stated on the original site; offered only after a feasibility review
export const capabilities = [
  { slug: 'object-detection', page: true, status: 'core', icon: 'scan', name: 'شناسایی و طبقه‌بندی اشیاء', en: 'Object Detection & Classification',
    short: 'تشخیص و دسته‌بندی انسان، خودرو و اشیای مختلف در تصویر؛ پایهٔ بیشتر رخدادهای هوشمند.' },
  { slug: 'face-recognition', page: true, status: 'core', icon: 'face', name: 'تشخیص و شناسایی چهره', en: 'Face Detection & Recognition',
    short: 'یافتن چهره در تصویر، تطبیق آن با فهرست افراد تعریف‌شده و تشخیص حالت چهره؛ برای کنترل تردد و حضور و غیاب.' },
  { slug: 'license-plate-recognition', page: true, status: 'core', icon: 'plate', name: 'پلاک‌خوان هوشمند (ANPR/LPR)', en: 'License Plate Recognition',
    short: 'تشخیص پلاک خودرو در تصویر و خواندن شماره آن برای کنترل تردد خودروها و مدیریت پارکینگ.' },
  { slug: 'pose-estimation', page: true, status: 'core', icon: 'pose', name: 'تخمین حالت بدن و تشخیص سقوط', en: 'Pose Estimation & Fall Detection',
    short: 'استخراج اسکلت بدن و تحلیل حرکات برای تشخیص سقوط و زمین‌خوردن، درگیری و ژست‌های خاص.' },
  { slug: 'image-segmentation', page: true, status: 'core', icon: 'layers', name: 'ناحیه‌بندی تصویر', en: 'Image Segmentation',
    short: 'تفکیک پیکسل‌به‌پیکسل تصویر و تعیین مرز دقیق اشیاء برای تحلیل‌هایی که دقت مکانی بالا می‌خواهند.' },
  { slug: 'intrusion-detection', page: true, status: 'core', icon: 'zone', name: 'تشخیص ورود به محدوده', en: 'Intrusion & Restricted-Zone Detection',
    short: 'تعریف محدوده روی تصویر دوربین و ثبت یا اعلام ورود افراد و خودروها به نواحی غیرمجاز یا خطرناک.' },
  { slug: 'historical-analysis', page: true, status: 'core', icon: 'history', name: 'تحلیل ویدیوهای ضبط‌شده', en: 'Historical Video Analysis',
    short: 'استخراج رخدادها از تصاویر آرشیوی، علاوه بر پردازش لحظه‌ای تصاویر زنده.' },
  { slug: 'ppe-detection', page: true, status: 'project', icon: 'hardhat', name: 'تشخیص تجهیزات ایمنی (کلاه ایمنی)', en: 'PPE Detection',
    short: 'تشخیص استفاده یا عدم استفاده از کلاه ایمنی در کارگاه؛ برای شرایط هر کارگاه تنظیم می‌شود.' },
  { slug: 'suspicious-behavior', page: true, status: 'project', icon: 'eye', name: 'تشخیص رفتارهای مشخص و مشکوک', en: 'Suspicious Behavior Detection',
    short: 'تشخیص سناریوهای از پیش تعریف‌شده مانند درگیری یا برداشتن کالا، بر پایه تحلیل حالت بدن؛ هر سناریو جداگانه تعریف و آزموده می‌شود.' },
  { slug: 'vehicle-analytics', page: true, status: 'project', icon: 'car', name: 'تحلیل ترافیک و رخدادهای خودرویی', en: 'Traffic & Vehicle Analytics',
    short: 'شناسایی خودروها برای تشخیص سریع تصادف، تحلیل ترافیک و مدیریت پارکینگ.' },
  { slug: 'defect-detection', page: true, status: 'project', icon: 'factory', name: 'تشخیص عیوب ظاهری محصول', en: 'Visual Defect Detection',
    short: 'شناسایی ایرادات ظاهری محصولات در خط تولید؛ کاملاً وابسته به نوع محصول و نمونه‌های معیوب موجود.' },
  { slug: 'fire-smoke-detection', page: true, status: 'feasibility', icon: 'flame', name: 'تشخیص آتش و دود', en: 'Fire & Smoke Detection',
    short: 'تشخیص تصویری شعله و دود. جایگزین سامانه‌های اعلام حریق استاندارد نیست و تنها مکمل آن‌هاست.' },
  { slug: 'people-counting', page: true, status: 'feasibility', icon: 'users', name: 'شمارش افراد و تحلیل صف', en: 'People Counting & Queue Analytics',
    short: 'شمارش ورود و خروج افراد یا طول صف بر پایه شناسایی انسان در تصویر.' },
  { slug: 'vehicle-counting', page: true, status: 'feasibility', icon: 'traffic', name: 'شمارش خودرو', en: 'Vehicle Counting',
    short: 'شمارش خودروها در عبور از یک خط یا ورود به یک محدوده، بر پایه شناسایی خودرو.' },
  { slug: 'anomaly-detection', page: true, status: 'feasibility', icon: 'alert', name: 'تشخیص ناهنجاری عمومی', en: 'Anomaly Detection',
    short: 'تشخیص رویدادهای غیرعادیِ از پیش تعریف‌نشده؛ حوزه‌ای که نرخ هشدار کاذب در آن بالاتر است و ارزیابی دقیق می‌خواهد.' },
];

export const industries = [
  { slug: 'corporate-buildings', page: true, icon: 'building', image: 'access-control', imageAlt: 'تصویر نمایشی ورودی ساختمان اداری با گیت کنترل تردد و دوربین مداربسته', name: 'کنترل تردد و ساختمان‌های اداری', en: 'Corporate Buildings & Access Control',
    short: 'مدیریت خودکار تردد افراد و خودروها و ثبت ساعات حضور پرسنل با تشخیص چهره، پلاک و محدوده.' },
  { slug: 'retail', page: true, icon: 'cart', image: 'retail', imageAlt: 'تصویر نمایشی فروشگاه با نقشه حرارتی حرکت مشتریان', name: 'فروشگاه‌ها و مراکز خرید', en: 'Retail & Shopping Centers',
    short: 'درک رفتار مشتریان، کاهش زمان انتظار در صف، بهینه‌سازی چیدمان و کمک به پیشگیری از سرقت.' },
  { slug: 'construction', page: true, icon: 'hardhat', image: 'construction', imageAlt: 'تصویر نمایشی کارگاه ساختمانی با هشدار ورود به محدوده خطر', name: 'ساختمان و پروژه‌های عمرانی', en: 'Construction Sites',
    short: 'شناسایی خطرات ایمنی، استفاده از کلاه ایمنی، ورود به محدوده‌های خطر و پایش پیشرفت کار.' },
  { slug: 'manufacturing', page: true, icon: 'factory', image: 'manufacturing', imageAlt: 'تصویر نمایشی خط تولید با بازرسی تصویری محصولات', name: 'کارخانه‌ها و صنایع تولیدی', en: 'Manufacturing & Industrial Facilities',
    short: 'شناسایی عیوب ظاهری محصول، تحلیل فرایند تولید و کشف گلوگاه‌ها، و ایمنی کارکنان.' },
  { slug: 'transportation', page: true, icon: 'traffic', image: 'transportation', imageAlt: 'تصویر نمایشی تقاطع شهری با تحلیل هوشمند ترافیک', name: 'حمل‌ونقل، پارکینگ و شهر هوشمند', en: 'Transportation, Parking & Smart Cities',
    short: 'شناسایی خودروها برای تشخیص سریع تصادف، مدیریت ترافیک و پارکینگ و کنترل تردد خودرو.' },
  { slug: 'healthcare', page: true, icon: 'health', image: 'healthcare', imageAlt: 'تصویر نمایشی اتاق بیمار با هشدار تشخیص سقوط', name: 'بیمارستان‌ها و مراکز نگهداری', en: 'Healthcare & Elderly Care',
    short: 'مراقبت پیوسته‌تر از بیماران و سالمندان؛ مثلاً تشخیص سقوط و اعلام فوری به کادر درمان.' },
  { slug: 'warehouses', page: true, icon: 'warehouse', name: 'انبارها و لجستیک', en: 'Warehouses & Logistics',
    short: 'کنترل تردد افراد و خودروها، تشخیص ورود به محدوده‌های ممنوعه و پایش ایمنی کارکنان در انبار.' },
  { slug: 'oil-gas', page: true, icon: 'drop', name: 'نفت، گاز و پتروشیمی', en: 'Oil, Gas & Petrochemical',
    short: 'پایش محدوده‌های حساس، ایمنی کارکنان و تجهیزات ایمنی فردی؛ با ملاحظات ویژه محیط‌های صنعتی.' },
  { slug: 'critical-infrastructure', page: true, icon: 'infra', name: 'انرژی و زیرساخت‌های حیاتی', en: 'Energy, Utilities & Critical Infrastructure',
    short: 'پایش محیطی و کنترل دسترسی به تأسیسات حساس، با پردازش تصاویر در محل و بدون ارسال ویدیو به سرویس ابری.' },
];

// Old toman packages (basic / pro / enterprise) were removed in Dec 2026 and replaced by the
// USD estimator. All price numbers now live in ./pricing.mjs. Old values: _docs/PRICING-VERIFICATION.md

// Use cases: how several capabilities work together to solve one operational problem.
// Page content: ./use-cases.mjs
export const useCases = [
  { slug: 'perimeter-security', icon: 'shield', name: 'حفاظت هوشمند محیطی و محدوده‌های ممنوعه', en: 'Smart Perimeter & Restricted-Zone Security',
    short: 'تشخیص ورود افراد و خودروها به محوطه، کنار حصار و نواحی ممنوعه در ساعات تعریف‌شده، با هشدار لحظه‌ای به‌جای نظارت چشمی دائمی.' },
  { slug: 'access-control', icon: 'lock', name: 'کنترل تردد و جلوگیری از ورود غیرمجاز', en: 'Access Control & Unauthorized Entry Prevention',
    short: 'شناسایی افراد با چهره و خودروها با پلاک در ورودی‌ها، ثبت حضور و غیاب و اعلام تردد افراد یا خودروهای ناشناس.' },
  { slug: 'workplace-safety', icon: 'hardhat', name: 'ایمنی کارکنان و انطباق با تجهیزات ایمنی', en: 'Workplace Safety & PPE Compliance',
    short: 'پایش استفاده از کلاه ایمنی، ورود به محدوده خطر و زمین‌خوردن افراد در کارگاه و کارخانه، با گزارش برای واحد HSE.' },
  { slug: 'parking-vehicle-management', icon: 'car', name: 'مدیریت پارکینگ و ورود و خروج خودرو', en: 'Parking & Vehicle Access Management',
    short: 'پلاک‌خوانی در ورودی و خروجی، ثبت زمان ورود و خروج، فهرست خودروهای مجاز و تحلیل رخدادهای خودرویی در محوطه.' },
  { slug: 'warehouse-operations', icon: 'warehouse', name: 'امنیت و پایش عملیات انبار', en: 'Warehouse Security & Operations Monitoring',
    short: 'کنترل ورود افراد و خودروها به انبار و سکوی بارگیری، پایش نواحی ممنوعه پس از ساعت کاری و گزارش رخدادها از آرشیو.' },
  { slug: 'traffic-monitoring', icon: 'traffic', name: 'پایش جریان ترافیک و رخدادهای جاده‌ای', en: 'Traffic Flow & Road Incident Monitoring',
    short: 'شناسایی خودروها برای تشخیص سریع تصادف و توقف غیرعادی و تحلیل جریان ترافیک در تقاطع‌ها و معابر.' },
  { slug: 'fall-detection-care', icon: 'health', name: 'تشخیص سقوط و مراقبت از بیماران و سالمندان', en: 'Fall Detection for Patient & Elderly Care',
    short: 'تحلیل حالت بدن برای اعلام فوری زمین‌خوردن بیمار یا سالمند به کادر مراقبت، بدون نیاز به ابزار پوشیدنی.' },
  { slug: 'multi-site-monitoring', icon: 'server', name: 'پایش متمرکز چند سایت و سایت‌های دور', en: 'Centralized Multi-Site & Remote-Site Monitoring',
    short: 'پردازش تصاویر هر سایت با Edge و جمع‌آوری رخدادها و گزارش‌ها در یک مرکز کنترل؛ مناسب شعب، تأسیسات و سایت‌های بدون نیرو.' },
];

// Platform features stated on the original site
export const platformFeatures = [
  { icon: 'plug', title: 'تجمیع‌پذیری', text: 'قابل اتصال به دوربین‌ها و دستگاه‌های ذخیره‌ساز (NVR/DVR) برندها و زیرساخت‌های مختلف؛ بدون نیاز به تعویض دوربین‌های موجود.' },
  { icon: 'scale', title: 'مقیاس‌پذیری', text: 'با افزایش تعداد دوربین‌ها و رخدادها، توان پردازش تصویر، ذخیره‌سازی و ارسال هشدار سامانه قابل گسترش است.' },
  { icon: 'code', title: 'توسعه‌پذیری', text: 'قابلیت‌های هوش مصنوعی و گزارش‌ها متناسب با نیاز هر مجموعه توسعه می‌یابد و می‌توان رخداد یا گزارش جدید تعریف کرد.' },
  { icon: 'chart', title: 'گزارش‌گیری جامع', text: 'گزارش رخدادهای لحظه‌ای و گذشته به‌صورت کاربرپسند، روی گوشی یا رایانه و از داخل یا خارج مجموعه.' },
  { icon: 'bell', title: 'ارسال هشدار', text: 'اعلام رخدادهای لحظه‌ای به گوشی همراه از طریق پیامک یا پیام‌رسان‌های رایج.' },
  { icon: 'support', title: 'پشتیبانی و به‌روزرسانی مدل‌ها', text: 'سامانه‌های هوش مصنوعی به پایش و به‌روزرسانی مداوم مدل‌ها نیاز دارند؛ پشتیبانی به‌صورت سالانه قابل تمدید است.' },
];
