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
  phone: '09335262523',
  phoneIntl: '+989335262523',
  phoneDisplay: '۰۹۳۳ ۵۲۶ ۲۵۲۳',
  addressFull: 'تهران، خیابان کارگر شمالی، پردیس فنی دانشگاه تهران، دانشکده مکانیک قدیم، مرکز نوآوری نکسترا',
  addressLocality: 'تهران',
  streetAddress: 'خیابان کارگر شمالی، پردیس فنی دانشگاه تهران، دانشکده مکانیک قدیم، مرکز نوآوری نکسترا',
  foundedFa: '۱۳۹۷',
  // Existing order form (Google Forms) — preserved from the original site.
  orderForm: 'https://docs.google.com/forms/d/e/1FAIpQLSdR6o1UemzYiCWYuXqNb71hiKBjdGN9dy5qCgPms7ulKyF4gg/viewform?usp=preview',
  logo: '/assets/img/logo-512.png',
  ogImage: '/assets/img/og-ccai.jpg',
  buildDate: '2026-12-15',
  sameAs: [], // VERIFY: add official LinkedIn / Instagram / Telegram channel URLs when available.
};

export const nav = [
  ['قابلیت‌ها', '/capabilities/'],
  ['کاربرد در صنایع', '/industries/'],
  ['فناوری', '/technology/'],
  ['بسته‌ها و قیمت', '/pricing/'],
  ['دانشنامه', '/blog/'],
  ['پرسش‌های متداول', '/faq/'],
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
  { slug: 'historical-analysis', page: false, href: '/technology/#historical', status: 'core', icon: 'history', name: 'تحلیل ویدیوهای ضبط‌شده', en: 'Historical Video Analysis',
    short: 'استخراج رخدادها از تصاویر آرشیوی، علاوه بر پردازش لحظه‌ای تصاویر زنده.' },
  { slug: 'ppe-detection', page: false, status: 'project', icon: 'hardhat', name: 'تشخیص تجهیزات ایمنی (کلاه ایمنی)', en: 'PPE Detection',
    short: 'تشخیص استفاده یا عدم استفاده از کلاه ایمنی در کارگاه؛ برای شرایط هر کارگاه تنظیم می‌شود.' },
  { slug: 'suspicious-behavior', page: false, status: 'project', icon: 'eye', name: 'تشخیص رفتارهای مشخص و مشکوک', en: 'Suspicious Behavior Detection',
    short: 'تشخیص سناریوهای از پیش تعریف‌شده مانند درگیری یا برداشتن کالا، بر پایه تحلیل حالت بدن؛ هر سناریو جداگانه تعریف و آزموده می‌شود.' },
  { slug: 'vehicle-analytics', page: false, status: 'project', icon: 'car', name: 'تحلیل ترافیک و رخدادهای خودرویی', en: 'Traffic & Vehicle Analytics',
    short: 'شناسایی خودروها برای تشخیص سریع تصادف، تحلیل ترافیک و مدیریت پارکینگ.' },
  { slug: 'defect-detection', page: false, status: 'project', icon: 'factory', name: 'تشخیص عیوب ظاهری محصول', en: 'Visual Defect Detection',
    short: 'شناسایی ایرادات ظاهری محصولات در خط تولید؛ کاملاً وابسته به نوع محصول و نمونه‌های معیوب موجود.' },
  { slug: 'fire-smoke-detection', page: false, status: 'feasibility', icon: 'flame', name: 'تشخیص آتش و دود', en: 'Fire & Smoke Detection',
    short: 'تشخیص تصویری شعله و دود. جایگزین سامانه‌های اعلام حریق استاندارد نیست و تنها مکمل آن‌هاست.' },
  { slug: 'people-counting', page: false, status: 'feasibility', icon: 'users', name: 'شمارش افراد و تحلیل صف', en: 'People Counting & Queue Analytics',
    short: 'شمارش ورود و خروج افراد یا طول صف بر پایه شناسایی انسان در تصویر.' },
  { slug: 'vehicle-counting', page: false, status: 'feasibility', icon: 'traffic', name: 'شمارش خودرو', en: 'Vehicle Counting',
    short: 'شمارش خودروها در عبور از یک خط یا ورود به یک محدوده، بر پایه شناسایی خودرو.' },
  { slug: 'anomaly-detection', page: false, status: 'feasibility', icon: 'alert', name: 'تشخیص ناهنجاری عمومی', en: 'Anomaly Detection',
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
  { slug: 'warehouses', page: false, icon: 'warehouse', name: 'انبارها و لجستیک', en: 'Warehouses & Logistics',
    short: 'کنترل تردد افراد و خودروها، تشخیص ورود به محدوده‌های ممنوعه و پایش ایمنی کارکنان در انبار.' },
  { slug: 'oil-gas', page: false, icon: 'drop', name: 'نفت، گاز و پتروشیمی', en: 'Oil, Gas & Petrochemical',
    short: 'پایش محدوده‌های حساس، ایمنی کارکنان و تجهیزات ایمنی فردی؛ با ملاحظات ویژه محیط‌های صنعتی.' },
  { slug: 'critical-infrastructure', page: false, icon: 'infra', name: 'زیرساخت‌های حیاتی', en: 'Critical Infrastructure',
    short: 'پایش محیطی و کنترل دسترسی به تأسیسات حساس، با پردازش تصاویر در محل و بدون ارسال ویدیو به سرویس ابری.' },
];

// Packages — copied verbatim (values) from the original site. VERIFY prices are still current.
export const plans = [
  { id: 'basic', name: 'بسته پایه', cams: 'حداکثر ۴ دوربین', price: '۷۳ تا ۱۱۸', unit: 'میلیون تومان', license: 'لایسنس دائمی',
    min: 730000000, max: 1180000000,
    features: ['نصب، راه‌اندازی و آموزش سامانه', 'گزارش‌گیری روزانه', 'امکان سفارشی‌سازی', 'پشتیبانی رایگان در ۶ ماه اول'],
    support: 'پشتیبانی (اختیاری): ۱ تا ۴ میلیون تومان در سال' },
  { id: 'pro', name: 'بسته حرفه‌ای', cams: 'حداقل ۵ و حداکثر ۸ دوربین', price: '۱۵۸ تا ۲۱۸', unit: 'میلیون تومان', license: 'لایسنس دائمی', featured: true,
    min: 1580000000, max: 2180000000,
    features: ['نصب، راه‌اندازی و آموزش سامانه', 'گزارش‌گیری روزانه', 'هشدار لحظه‌ای', 'امکان سفارشی‌سازی', 'پشتیبانی رایگان در ۶ ماه اول'],
    support: 'پشتیبانی ۲۴ ساعته در ۷ روز هفته (اختیاری): ۱۰ تا ۱۶ میلیون تومان در سال' },
  { id: 'enterprise', name: 'بسته سازمانی', cams: 'حداقل ۹ دوربین', price: 'از ۳۴۵', unit: 'میلیون تومان', license: 'لایسنس دائمی',
    min: 3450000000, max: null,
    features: ['نصب، راه‌اندازی و آموزش سامانه', 'گزارش‌گیری روزانه', 'هشدار لحظه‌ای', 'امکان سفارشی‌سازی', 'پشتیبانی رایگان در ۶ ماه اول'],
    support: 'پشتیبانی ویژه (اختیاری): از ۲۷ میلیون تومان در سال' },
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
