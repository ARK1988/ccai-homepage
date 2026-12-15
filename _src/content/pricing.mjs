// =====================================================================================
// CCAI pricing configuration — THE single place where every price number lives.
// The calculator page embeds publicPricing() as JSON; the estimator (assets/js/estimate.js)
// and the pricing page read it. Edit values here, run `npm run build`, and every page,
// the calculator and llms.txt update together. Formula: _docs/PRICING-MODEL.md
//
// status:
//   hardware         -> PROPOSED (Dec 2026): reference costs taken from list prices of industrial
//                       edge AI computers (_docs/INDUSTRIAL-HARDWARE-REFERENCE.md) plus owner-provided
//                       shipping / duty / importer-margin rates and 1405 VAT; channel capacities await
//                       engineering approval. The previous
//                       owner-provided prices are kept in each tier's `internal.previousPrice`.
//   software rates, complexity weights, volume bands, range margins, support rate
//                    -> PROPOSED, awaiting owner approval (see _docs/PRICING-VERIFICATION.md)
//
// Never put hardware manufacturer, chip, GPU, processor or product model names in this file or
// anywhere public: reference products are identified only by opaque ids (HW-REF-xx) that resolve
// in the internal document. `npm run check` fails the build if such names appear in published files.
// The calculator page embeds publicPricing() — never this object — so `internal`, `referenceCost`
// and the markup never reach the browser.
// =====================================================================================

// ---------------------------------------------------------------- Hardware pricing policy
// CCAI indicative hardware price = landed cost of the reference unit + importer margin (+ optional
// extra CCAI markup), rounded up to `rounding`. Steps, each on the running total (Iranian customs practice):
//   1. referenceCost      manufacturer list price, USD, excl. VAT / sales tax, shipping and duty
//   2. + shipping         international freight + insurance          -> CIF value
//   3. + customsDuty      import duty incl. the 1% Red Crescent levy, on CIF
//   4. + vat              VAT on (CIF + duty)                         -> landed cost
//   5. + importerMargin   importing company's profit on the landed cost
//   6. + markup           optional extra CCAI margin (null = none)
// Rates: owner-provided 2026-12-15 (duty chosen at the cautious end of the 4–15% range reported for
// HS 8471 in 1405 — confirm the exact rate with a customs broker; VAT 10% per the 1405 budget circular).
export const hardwarePolicy = {
  currency: 'USD',
  verifiedOn: '2026-12-15',
  referenceBasis: 'manufacturer list price, USD, excl. VAT/sales tax, shipping and import duty',
  landedCost: {
    shipping: 0.15,          // owner-provided
    customsDuty: 0.15,       // owner-provided (cautious); customs broker to confirm for HS 8471.50
    vat: 0.10,               // 1405 general VAT rate on imports (some sources report 12%; recheck yearly)
    importerMargin: 0.15,    // owner-provided
  },
  ratesStatus: 'owner-provided-2026-12-15',
  markup: null,              // optional extra CCAI margin on top of the importer margin — not set
  markupStatus: 'none-requested',
  rounding: 10,
};

// Multiplier from reference cost to price (before rounding): 1.15 × 1.15 × 1.10 × 1.15 = 1.6729625
export const hardwareFactor = () => {
  const c = hardwarePolicy.landedCost;
  return (1 + c.shipping) * (1 + c.customsDuty) * (1 + c.vat) * (1 + c.importerMargin) * (1 + (hardwarePolicy.markup || 0));
};
const indicativePrice = (h) => {
  if (h.referenceCost == null) return null;               // project-dependent (Core)
  return Math.ceil((h.referenceCost * hardwareFactor()) / hardwarePolicy.rounding) * hardwarePolicy.rounding;
};

// kind: 'edge' units process cameras on site; 'core' is central processing.
// capacity: 'engineering-estimate' = the channel range is NOT a benchmark result; it must be validated
//   on the selected events before a quotation (see the capacity matrix in the internal reference).
// internal: traceability only; stripped from everything published.
const hardwareTiers = [
  { id: 'edge-s', kind: 'edge', name: 'Edge S', category: 'Compact Industrial Edge Unit', minChannels: 1, maxChannels: 4,
    referenceCost: 999, capacity: 'engineering-estimate',
    fa: 'واحد پردازش لبه صنعتی فشرده برای پروژه‌های کوچک',
    spec: ['رایانه صنعتی بدون فن', 'حافظه ۸ گیگابایت', 'SSD ۱۲۸ گیگابایت', 'دو درگاه اترنت گیگابیت'],
    specEn: ['Fanless industrial computer', '8 GB memory', '128 GB SSD', '2× Gigabit Ethernet'],
    internal: { sourceRef: 'HW-REF-03', alternatives: ['HW-REF-02', 'HW-REF-07', 'HW-REF-11', 'HW-REF-13'], verifiedOn: '2026-12-15',
      pricingStatus: 'proposed', ownerApproval: 'pending', engineeringValidation: 'benchmark-required', previousPrice: 650 } },
  { id: 'edge-m', kind: 'edge', name: 'Edge M', category: 'Industrial Edge AI Computer', minChannels: 5, maxChannels: 8,
    referenceCost: 1299, capacity: 'engineering-estimate',
    fa: 'رایانه صنعتی هوش مصنوعی لبه برای پروژه‌های متوسط',
    spec: ['رایانه صنعتی بدون فن', 'حافظه ۸ گیگابایت', 'SSD ۱۲۸ گیگابایت', 'دو درگاه اترنت گیگابیت'],
    specEn: ['Fanless industrial computer', '8 GB memory', '128 GB SSD', '2× Gigabit Ethernet'],
    internal: { sourceRef: 'HW-REF-04', alternatives: ['HW-REF-08'], verifiedOn: '2026-12-15',
      pricingStatus: 'proposed', ownerApproval: 'pending', engineeringValidation: 'benchmark-required', previousPrice: 1800 } },
  { id: 'edge-l', kind: 'edge', name: 'Edge L', category: 'High-Performance Industrial Edge Unit', minChannels: 9, maxChannels: 16,
    referenceCost: 1749, capacity: 'engineering-estimate',
    fa: 'واحد پردازش لبه صنعتی پرظرفیت برای پروژه‌های بزرگ‌تر',
    spec: ['رایانه صنعتی بدون فن', 'حافظه ۱۶ گیگابایت', 'SSD ۱۲۸ گیگابایت', 'دو درگاه اترنت گیگابیت'],
    specEn: ['Fanless industrial computer', '16 GB memory', '128 GB SSD', '2× Gigabit Ethernet'],
    internal: { sourceRef: 'HW-REF-05', alternatives: ['HW-REF-09', 'HW-REF-12'], verifiedOn: '2026-12-15',
      pricingStatus: 'proposed', ownerApproval: 'pending', engineeringValidation: 'benchmark-required', previousPrice: 3500 } },
  // Core: the reference catalogue contains no central / rack server, and a central workload depends on
  // stream count, events, redundancy and storage — so Core has no standard price (project-dependent).
  { id: 'core', kind: 'core', name: 'Core', category: 'Central AI Processing Unit', minChannels: 1, maxChannels: 48,
    referenceCost: null, capacity: 'project',
    fa: 'پردازش متمرکز برای پروژه‌هایی که تحلیل متمرکز ویدیو لازم دارند',
    spec: ['سرور رک یا چند واحد پردازشی', 'پیکربندی بر اساس تعداد جریان‌ها، رخدادها و افزونگی'],
    specEn: ['Rack server or several processing units', 'Sized to stream count, events and redundancy'],
    internal: { sourceRef: null, verifiedOn: '2026-12-15', pricingStatus: 'project-dependent', ownerApproval: 'pending',
      engineeringValidation: 'per-project', previousPrice: 7500 } },
].map((h) => ({ ...h, price: indicativePrice(h) }));

export const pricing = {
  version: '2026-12-15',
  approval: { hardware: 'proposed', software: 'proposed', support: 'proposed' },
  // 'landed': public hardware prices include shipping, customs duty, VAT and the importer margin.
  hardwarePriceBasis: 'landed',
  hardwareFa: {
    basisNote: 'قیمت سخت‌افزار بر پایه قیمت فهرست تجهیزات صنعتی معادل (دلار آمریکا، آذر ۱۴۰۵) است و حمل و بیمه بین‌المللی، حقوق ورودی گمرک، مالیات بر ارزش افزوده و سود واردکننده را شامل می‌شود. نرخ‌ها پیش از صدور پیش‌فاکتور به‌روز می‌شوند.',
    capacityNote: 'ظرفیت کانال هر واحد برآورد مهندسی است، نه نتیجه آزمون؛ با فرض جریان تحلیل حداکثر 1080p و پیش از قرارداد، روی رخدادهای انتخابی آزموده و تأیید می‌شود.',
    coreProject: 'وابسته به پروژه؛ پس از ارزیابی فنی',
  },
  // While approval.support is not 'owner-approved', every public mention of the support rate is labelled as proposed.
  supportProposedFa: { short: 'پیشنهادی', note: 'این نرخ پیشنهادی است و پس از تأیید نهایی، در پیشنهاد قیمت قطعی می‌شود.' },
  currency: 'USD',
  minChannels: 1,
  maxChannels: 48, // above this the calculator asks for a custom technical assessment

  // ---------------------------------------------------------------- Hardware (PROPOSED, see hardwareTiers above)
  // price: CCAI indicative price in USD, or null when project-dependent.
  hardware: hardwareTiers,

  // ---------------------------------------------------------------- Architectures
  // softwareFactor: multiplier on the software licence (hybrid = multi-node coordination).
  architectures: [
    { id: 'edge', fa: 'لبه (Edge)', softwareFactor: 1.0,
      short: 'پردازش در کنار دوربین‌ها با یک یا چند واحد Edge. مناسب یک یا چند ساختمان با شبکه محلی، بدون نیاز به سرور مرکزی.' },
    { id: 'core', fa: 'مرکزی (Core)', softwareFactor: 1.0,
      short: 'ارسال تصاویر همه دوربین‌ها به یک سرور پردازش مرکزی. مناسب وقتی تصاویر از قبل در یک اتاق سرور یا مرکز کنترل جمع می‌شوند.' },
    { id: 'hybrid', fa: 'ترکیبی (Hybrid)', softwareFactor: 1.1,
      short: 'بخشی از دوربین‌ها در محل با Edge و بخشی در Core پردازش می‌شوند و پایش و گزارش‌گیری متمرکز است. مناسب چند سایت یا سایت‌های دور.' },
  ],

  // ---------------------------------------------------------------- Software licence (PROPOSED)
  // Perpetual licence, one-time. Per-channel rate = platform base + event charges.
  software: {
    licenceType: 'perpetual',
    baseRatePerChannel: 90,                                         // platform: stream ingest, event engine, alerts, reports
    complexityRates: { basic: 35, intermediate: 70, advanced: 120 }, // USD per channel per selected event
    fullPriceEvents: 3,            // the 3 most expensive selected events are charged in full …
    additionalEventFactor: 0.6,    // … each further event at 60% (shared inference pipeline)
    // Graduated (marginal) volume bands — like tax brackets, so the price never drops when a camera is added.
    volumeBands: [
      { upTo: 8, factor: 1.0 },
      { upTo: 16, factor: 0.9 },
      { upTo: 32, factor: 0.8 },
      { upTo: 48, factor: 0.7 },
    ],
    projectMinimum: 500,           // minimum software licence for any project
    rounding: 10,                  // round displayed USD to the nearest 10
  },

  // ---------------------------------------------------------------- Range (PROPOSED)
  range: {
    low: 0.9,                      // low  = 90% of the computed midpoint
    high: 1.2,                     // high = 120% of the midpoint …
    uncertaintyHighAdd: 0.15,      // … +15 points when any selected event is project-based or needs feasibility
  },

  // ---------------------------------------------------------------- Support (PROPOSED rate)
  support: {
    includedMonths: 6,
    annualRate: 0.12,              // 12% per year of the initial project value (hardware + software). Not compounded.
    basis: 'initial',
  },

  // ---------------------------------------------------------------- Detection events
  // status mirrors capabilities in site.mjs: core | project | feasibility
  // origin: 'site' = listed on the original cc-ai.ir; 'proposed' = new option added for this phase, needs owner confirmation
  categories: [
    { id: 'perimeter', fa: 'نفوذ و حفاظت محیطی' },
    { id: 'people', fa: 'رخدادهای مربوط به افراد' },
    { id: 'vehicle', fa: 'رخدادهای مربوط به خودرو' },
    { id: 'object', fa: 'اشیاء و بازرسی تصویری' },
    { id: 'safety', fa: 'ایمنی و انطباق' },
    { id: 'advanced', fa: 'تحلیل پیشرفته و سفارشی' },
  ],
  events: [
    { id: 'intrusion-detection', cat: 'perimeter', complexity: 'basic', status: 'core', origin: 'site', cap: 'intrusion-detection', fa: 'تشخیص ورود به محدوده', en: 'Intrusion & restricted-zone detection' },
    { id: 'line-crossing', cat: 'perimeter', complexity: 'basic', status: 'feasibility', origin: 'proposed', cap: 'intrusion-detection', fa: 'عبور از خط مجازی', en: 'Line crossing',
      note: 'قاعده‌ای بر پایه تشخیص ورود به محدوده؛ پیش از تأیید نهایی بررسی می‌شود.' },
    { id: 'loitering', cat: 'perimeter', complexity: 'intermediate', status: 'feasibility', origin: 'proposed', cap: 'intrusion-detection', fa: 'پرسه‌زدن و توقف طولانی در محدوده', en: 'Loitering',
      note: 'به ردیابی پیوسته افراد نیاز دارد؛ پس از امکان‌سنجی.' },
    { id: 'face-recognition', cat: 'people', complexity: 'advanced', status: 'core', origin: 'site', cap: 'face-recognition', fa: 'تشخیص و شناسایی چهره', en: 'Face detection & recognition',
      note: 'به جانمایی دوربین در ارتفاع و زاویه مناسب و تصویر کافی از چهره نیاز دارد.' },
    { id: 'pose-estimation', cat: 'people', complexity: 'advanced', status: 'core', origin: 'site', cap: 'pose-estimation', fa: 'تخمین حالت بدن و تشخیص سقوط', en: 'Pose estimation & fall detection' },
    { id: 'suspicious-behavior', cat: 'people', complexity: 'advanced', status: 'project', origin: 'site', cap: 'suspicious-behavior', fa: 'تشخیص رفتارهای مشخص و مشکوک', en: 'Defined / suspicious behaviour',
      note: 'هر سناریو جداگانه تعریف، داده‌گیری و آزموده می‌شود.' },
    { id: 'people-counting', cat: 'people', complexity: 'intermediate', status: 'feasibility', origin: 'site', cap: 'people-counting', fa: 'شمارش افراد و تحلیل صف', en: 'People counting & queues',
      note: 'جزو قابلیت‌های اعلام‌شده فعلی نیست؛ پس از امکان‌سنجی.' },
    { id: 'license-plate-recognition', cat: 'vehicle', complexity: 'intermediate', status: 'core', origin: 'site', cap: 'license-plate-recognition', fa: 'پلاک‌خوان هوشمند (ANPR/LPR)', en: 'License plate recognition',
      note: 'به دوربین مخصوص پلاک با زاویه و نور مناسب در ورودی نیاز دارد.' },
    { id: 'vehicle-analytics', cat: 'vehicle', complexity: 'intermediate', status: 'project', origin: 'site', cap: 'vehicle-analytics', fa: 'تحلیل ترافیک و رخدادهای خودرویی', en: 'Traffic & vehicle analytics' },
    { id: 'vehicle-counting', cat: 'vehicle', complexity: 'basic', status: 'feasibility', origin: 'site', cap: 'vehicle-counting', fa: 'شمارش خودرو', en: 'Vehicle counting',
      note: 'جزو قابلیت‌های اعلام‌شده فعلی نیست؛ پس از امکان‌سنجی.' },
    { id: 'object-detection', cat: 'object', complexity: 'basic', status: 'core', origin: 'site', cap: 'object-detection', fa: 'شناسایی و طبقه‌بندی اشیاء', en: 'Object detection & classification' },
    { id: 'image-segmentation', cat: 'object', complexity: 'advanced', status: 'core', origin: 'site', cap: 'image-segmentation', fa: 'ناحیه‌بندی تصویر', en: 'Image segmentation' },
    { id: 'abandoned-object', cat: 'object', complexity: 'advanced', status: 'feasibility', origin: 'proposed', cap: 'object-detection', fa: 'تشخیص شیء رهاشده یا برداشته‌شده', en: 'Abandoned / removed object',
      note: 'در محیط‌های شلوغ هشدار کاذب بیشتری دارد؛ پس از امکان‌سنجی.' },
    { id: 'defect-detection', cat: 'object', complexity: 'advanced', status: 'project', origin: 'site', cap: 'defect-detection', fa: 'تشخیص عیوب ظاهری محصول', en: 'Visual defect detection',
      note: 'به نمونه‌های معیوب واقعی و معمولاً دوربین و نور اختصاصی خط تولید نیاز دارد.' },
    { id: 'ppe-detection', cat: 'safety', complexity: 'intermediate', status: 'project', origin: 'site', cap: 'ppe-detection', fa: 'تشخیص تجهیزات ایمنی (کلاه ایمنی)', en: 'PPE / helmet detection' },
    { id: 'fire-smoke-detection', cat: 'safety', complexity: 'advanced', status: 'feasibility', origin: 'site', cap: 'fire-smoke-detection', fa: 'تشخیص آتش و دود', en: 'Fire & smoke detection',
      note: 'جایگزین سامانه اعلام حریق استاندارد نیست؛ پس از امکان‌سنجی.' },
    { id: 'historical-analysis', cat: 'advanced', complexity: 'intermediate', status: 'core', origin: 'site', cap: 'historical-analysis', fa: 'تحلیل ویدیوهای ضبط‌شده', en: 'Historical video analysis' },
    { id: 'anomaly-detection', cat: 'advanced', complexity: 'advanced', status: 'feasibility', origin: 'site', cap: 'anomaly-detection', fa: 'تشخیص ناهنجاری عمومی', en: 'Anomaly detection',
      note: 'نرخ هشدار کاذب بالاتری دارد و ارزیابی دقیق می‌خواهد.' },
    { id: 'custom-event', cat: 'advanced', complexity: 'advanced', status: 'project', origin: 'site', cap: null, fa: 'رخداد سفارشی (تعریف رخداد جدید)', en: 'Custom event',
      note: 'رخداد یا گزارشی که در این فهرست نیست؛ دامنه و امکان‌پذیری آن در ارزیابی فنی تعیین می‌شود.' },
  ],

  // ---------------------------------------------------------------- Included / excluded
  // "included" preserves every service line of the original pricing table (all configurations).
  included: [
    'نصب، راه‌اندازی و آموزش سامانه',
    'گزارش‌گیری روزانه',
    'هشدار لحظه‌ای (پیامک یا پیام‌رسان‌های رایج)',
    'امکان سفارشی‌سازی رخدادها و گزارش‌ها',
    'پشتیبانی ۶ ماه اول',
    'لایسنس دائمی نرم‌افزار برای تعداد کانال و رخدادهای انتخاب‌شده',
  ],
  excluded: [
    'دوربین، ضبط‌کننده (NVR/DVR)، کابل‌کشی و تجهیزات شبکه',
    'مالیات و عوارض لایسنس نرم‌افزار و خدمات (مالیات و گمرک سخت‌افزار در قیمت آن آمده است)',
    'هزینه سفر و اقامت برای پروژه‌های خارج از تهران',
    'یکپارچه‌سازی با سامانه‌های شخص ثالث (گیت، نرم‌افزار حضور و غیاب، VMS و …)',
    'جمع‌آوری داده و آموزش مدل برای رخدادهای پروژه‌محور، اگر در ارزیابی فنی لازم شود',
  ],
};

// What the browser may see: the same object without traceability data, reference costs or markup.
// The estimator needs only id/kind/name/channel range/price for hardware.
export function publicPricing(p = pricing) {
  const copy = JSON.parse(JSON.stringify(p));
  copy.hardware = copy.hardware.map(({ internal, referenceCost, ...pub }) => pub);
  return copy;
}
