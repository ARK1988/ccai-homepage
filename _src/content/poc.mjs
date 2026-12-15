// =====================================================================================
// PoC request: shared definition used by BOTH the page (_src/content/poc-page.mjs) and the
// backend (_worker/poc). Option ids are what the backend accepts; labels are what visitors see.
// Keep this file free of imports so the Worker bundle stays small.
//
// Capability-backed options carry `cap` (a capability slug in site.mjs); the page reads the
// verified status (core / project / feasibility) from there, so the form never shows a
// capability as more available than the rest of the site does.
// =====================================================================================

export const pocLimits = {
  maxVideoMB: 1024,                 // shown on the page; enforced by the backend
  chunkMB: 8,                       // upload part size (R2 multipart: equal parts >= 5 MiB)
  videoExt: ['mp4', 'm4v', 'mov', 'webm', 'mkv', 'avi'],
  text: { fullName: 120, email: 200, company: 160, role: 100, website: 2048, challenge: 3000, outcome: 2000, target: 1500, impact: 1500, context: 2000, videoUrl: 1000, otherProcess: 200 },
  minChallenge: 15,                 // characters; plain language is fine, but not empty
  minFillSeconds: 4,                // anti-bot: a human needs longer than this to fill the form
};

export const pocIndustries = [
  ['manufacturing', 'تولید و صنایع'],
  ['warehousing-logistics', 'انبارداری و لجستیک'],
  ['oil-gas', 'نفت، گاز و پتروشیمی'],
  ['energy-utilities', 'انرژی و تأسیسات'],
  ['critical-infrastructure', 'زیرساخت‌های حیاتی'],
  ['construction', 'ساخت‌وساز و پروژه‌های عمرانی'],
  ['transportation', 'حمل‌ونقل و پارکینگ'],
  ['retail', 'فروشگاه‌ها و مراکز خرید'],
  ['healthcare', 'بیمارستان‌ها و مراکز درمانی و نگهداری'],
  ['education', 'آموزش و پردیس‌های دانشگاهی'],
  ['commercial-buildings', 'ساختمان‌های اداری و تجاری'],
  ['public-facilities', 'اماکن و تأسیسات عمومی'],
  ['other', 'سایر / در فهرست نیست'],
];

export const pocCurrentProcess = [
  ['human-monitoring', 'پایش انسانی (اپراتور)'],
  ['cctv-recording', 'فقط ضبط تصاویر دوربین مداربسته'],
  ['existing-analytics', 'تحلیل ویدیوی موجود'],
  ['manual-inspection', 'بازرسی دستی'],
  ['other', 'سایر'],
];

// Visual input sources. `verified: true` = stated on the site (existing CCTV / IP cameras via NVR/DVR, RTSP/ONVIF).
export const pocSources = [
  ['cctv', 'دوربین‌های مداربسته و سامانه‌های نظارتی موجود', true],
  ['ip-cameras', 'دوربین‌های IP و شبکه', true],
  ['recorded-video', 'ویدیوهای ضبط‌شده (آرشیو)', true],
  ['ptz', 'دوربین‌های گردان (PTZ)', false],
  ['thermal', 'دوربین‌های حرارتی و مادون قرمز', false],
  ['machine-vision', 'دوربین‌های صنعتی و بینایی ماشین', false],
  ['mobile', 'دوربین تلفن همراه', false],
  ['drone', 'تصاویر پهپاد', false],
  ['other', 'سایر', false],
  ['not-sure', 'مطمئن نیستم', null],
];

// AI tasks. `cap` -> status from site.mjs; otherwise `status` is set here (never "core" without a cap).
export const pocTasks = [
  ['object-detection', 'شناسایی اشیاء', { cap: 'object-detection' }],
  ['object-classification', 'طبقه‌بندی اشیاء', { cap: 'object-detection' }],
  ['face', 'تشخیص یا شناسایی چهره (در چارچوب قوانین و مجوزهای لازم)', { cap: 'face-recognition' }],
  ['lpr', 'پلاک‌خوانی (ANPR/LPR)', { cap: 'license-plate-recognition' }],
  ['intrusion', 'ورود به محدوده و حفاظت محیطی', { cap: 'intrusion-detection' }],
  ['pose', 'تخمین حالت بدن', { cap: 'pose-estimation' }],
  ['fall', 'تشخیص سقوط', { cap: 'pose-estimation' }],
  ['segmentation', 'ناحیه‌بندی تصویر', { cap: 'image-segmentation' }],
  ['historical', 'تحلیل ویدیوهای ضبط‌شده', { cap: 'historical-analysis' }],
  ['ppe', 'انطباق با تجهیزات ایمنی (PPE)', { cap: 'ppe-detection' }],
  ['activity', 'تشخیص رفتار و فعالیت', { cap: 'suspicious-behavior' }],
  ['defect', 'تشخیص عیوب ظاهری', { cap: 'defect-detection' }],
  ['vehicle-analytics', 'تحلیل ترافیک و رخدادهای خودرویی', { cap: 'vehicle-analytics' }],
  ['people-counting', 'شمارش افراد', { cap: 'people-counting' }],
  ['vehicle-counting', 'شمارش خودرو', { cap: 'vehicle-counting' }],
  ['fire-smoke', 'تشخیص آتش و دود', { cap: 'fire-smoke-detection' }],
  ['anomaly', 'تشخیص ناهنجاری تصویری', { cap: 'anomaly-detection' }],
  ['tracking', 'ردیابی اشیاء', { status: 'feasibility' }],
  ['custom', 'سایر / نیاز سفارشی', { status: 'project' }],
  ['not-sure', 'مطمئن نیستم', {}],
];

// Use cases: the site's use-case pages (slug = page) plus a few problem types visitors bring.
export const pocUseCases = [
  ['perimeter-security', 'حفاظت محیطی و محدوده‌های ممنوعه', { page: true }],
  ['access-control', 'کنترل تردد و جلوگیری از ورود غیرمجاز', { page: true }],
  ['workplace-safety', 'ایمنی کارکنان و انطباق با تجهیزات ایمنی', { page: true }],
  ['parking-vehicle-management', 'مدیریت پارکینگ و ورود و خروج خودرو', { page: true }],
  ['warehouse-operations', 'امنیت و پایش عملیات انبار', { page: true }],
  ['traffic-monitoring', 'پایش ترافیک و رخدادهای جاده‌ای', { page: true }],
  ['fall-detection-care', 'تشخیص سقوط و مراقبت از بیماران و سالمندان', { page: true }],
  ['multi-site-monitoring', 'پایش متمرکز چند سایت', { page: true }],
  ['counting', 'شمارش افراد یا خودروها', {}],
  ['production-line', 'پایش خط تولید و کنترل کیفیت ظاهری', {}],
  ['other', 'سایر / کاربرد سفارشی', {}],
];

export const pocDeployment = [
  ['edge', 'پردازش لبه (Edge) در کنار دوربین‌ها'],
  ['core', 'پردازش متمرکز (Core) روی سرور مرکزی'],
  ['hybrid', 'معماری ترکیبی (Hybrid)'],
  ['not-sure', 'مطمئن نیستم؛ معماری مناسب را پیشنهاد دهید'],
];

export const pocVideoModes = ['upload', 'link', 'later'];

export const pocStatusLabel = { core: 'در دسترس', project: 'پروژه‌محور', feasibility: 'پس از امکان‌سنجی' };

export const ids = (list) => list.map((x) => x[0]);
