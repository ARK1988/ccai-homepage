# SEO, AEO & GEO strategy — cc-ai.ir

Language: Persian (fa-IR), RTL. English terms are used inline (e.g. *AI Video Analytics*, *ANPR/LPR*, *Edge AI*) because Iranian searchers and AI models both use them.

## 1. Keyword universe

### Head terms (commercial + informational)
| Persian | English equivalent | Intent | Target page |
|---|---|---|---|
| هوش مصنوعی دوربین مداربسته / هوش مصنوعی مداربسته | AI CCTV, AI-powered CCTV | mixed | `/` |
| تحلیل ویدیو با هوش مصنوعی / تحلیل ویدیویی هوشمند | AI video analytics, intelligent video analytics | informational → commercial | `/`, `/blog/what-is-ai-cctv-analytics/` |
| دوربین مداربسته هوشمند / سیستم نظارت تصویری هوشمند | smart CCTV, AI video surveillance | mixed | `/`, `/blog/traditional-cctv-vs-ai-video-analytics/` |
| پردازش تصاویر دوربین مداربسته | CCTV image processing | informational | `/technology/` |
| نرم‌افزار تحلیل تصاویر دوربین مداربسته | video analytics software, AI security camera software | commercial | `/`, `/pricing/` |
| بینایی ماشین در نظارت تصویری | computer vision surveillance | informational | `/blog/what-is-ai-cctv-analytics/` |
| پردازش در محل / هوش مصنوعی لبه | Edge AI surveillance, on-premise video analytics | informational | `/technology/`, `/blog/edge-vs-cloud-video-analytics/` |
| تحلیل لحظه‌ای ویدیو / هشدار لحظه‌ای | real-time video analytics | commercial | `/technology/#realtime` |

### Capability & industry terms (one page each)
| Query cluster | Page |
|---|---|
| تشخیص اشیاء در تصویر دوربین، object detection | `/capabilities/object-detection/` |
| تشخیص چهره با دوربین مداربسته، شناسایی چهره، حضور و غیاب با تشخیص چهره | `/capabilities/face-recognition/` |
| پلاک خوان، پلاک خوان هوشمند، ANPR، LPR، پلاک خوان پارکینگ | `/capabilities/license-plate-recognition/` |
| تشخیص سقوط سالمند، تشخیص زمین خوردن با دوربین، pose estimation | `/capabilities/pose-estimation/`, `/industries/healthcare/` |
| ناحیه بندی تصویر، image segmentation | `/capabilities/image-segmentation/` |
| تشخیص ورود به محدوده، تشخیص نفوذ با دوربین، intrusion detection | `/capabilities/intrusion-detection/` |
| کنترل تردد هوشمند، کنترل تردد با تشخیص چهره | `/industries/corporate-buildings/` |
| هوش مصنوعی در فروشگاه، تحلیل رفتار مشتری با دوربین | `/industries/retail/` |
| ایمنی کارگاه ساختمانی، تشخیص کلاه ایمنی | `/industries/construction/` |
| بینایی ماشین در کارخانه، تشخیص عیب محصول | `/industries/manufacturing/` |
| تشخیص تصادف با دوربین، مدیریت پارکینگ هوشمند، شهر هوشمند | `/industries/transportation/` |

### Long-tail / conversational (AEO) — answered verbatim on the site
- آیا می‌توان هوش مصنوعی را به دوربین‌های مداربسته موجود اضافه کرد؟ → `/faq/`, home FAQ
- آیا برای تحلیل ویدیو پردازش ابری لازم است؟ → `/faq/`, edge article
- آیا هوش مصنوعی رفتار غیرعادی را تشخیص می‌دهد؟ → `/faq/`
- آیا ویدیوهای ضبط‌شده قبلی قابل تحلیل‌اند؟ → `/faq/`, `/technology/#historical`
- تفاوت دوربین مداربسته سنتی و هوشمند؟ → article + home table
- چند دوربین را می‌توان به یک سامانه وصل کرد؟ → `/faq/`, `/pricing/`
- هزینه هوش مصنوعی مداربسته چقدر است؟ → `/pricing/`, `/faq/`
- تفاوت Edge AI و پردازش ابری؟ → article
- برای تشخیص چهره چه دوربینی لازم است؟ → face-recognition page
- دقت تحلیل ویدیو به چه عواملی بستگی دارد؟ → limitations article

### Persian-specific notes
- Both spellings/forms are covered naturally: «مداربسته» / «مدار بسته», «پلاک‌خوان» / «پلاک خوان», «تشخیص» / «شناسایی».
- ZWNJ (نیم‌فاصله) is used correctly in the copy; search engines normalise it, so both forms match.
- Persian digits in visible copy; Latin digits in structured data.

## 2. Page specifications (primary pages)

| URL | Primary keyword | Secondary | Intent | H1 | Key internal links |
|---|---|---|---|---|---|
| `/` | هوش مصنوعی مداربسته | تحلیل ویدیو با هوش مصنوعی، دوربین مداربسته هوشمند، AI video analytics | commercial | دوربین‌های مداربسته فعلی‌تان را با هوش مصنوعی هوشمند کنید | all hubs, 6 capability + 6 industry pages, pricing, FAQ, articles |
| `/capabilities/` | قابلیت‌های هوش مصنوعی دوربین مداربسته | تشخیص چهره، پلاک‌خوان، تشخیص سقوط | commercial investigation | قابلیت‌های هوش مصنوعی CCAI برای تحلیل تصاویر دوربین مداربسته | capability pages, industry pages (matrix table) |
| `/capabilities/face-recognition/` | تشخیص چهره با دوربین مداربسته | شناسایی چهره، حضور و غیاب، face recognition | commercial + info | تشخیص و شناسایی چهره با دوربین مداربسته | corporate-buildings, retail, healthcare, object-detection |
| `/capabilities/license-plate-recognition/` | پلاک‌خوان هوشمند | ANPR، LPR، کنترل تردد خودرو | commercial | پلاک‌خوان هوشمند (ANPR/LPR) با دوربین مداربسته | corporate-buildings, transportation |
| `/capabilities/pose-estimation/` | تشخیص سقوط با دوربین | تخمین حالت بدن، pose estimation | commercial + info | تخمین حالت بدن و تشخیص سقوط با هوش مصنوعی | healthcare, construction |
| `/industries/healthcare/` | تشخیص سقوط سالمندان | پایش بیمار، هوش مصنوعی بیمارستان | commercial | تشخیص سقوط بیماران و سالمندان با دوربین مداربسته و هوش مصنوعی | pose-estimation |
| `/technology/` | پردازش تصاویر دوربین مداربسته | Edge AI، پردازش در محل، تحلیل لحظه‌ای | informational | فناوری و معماری CCAI | edge article, capabilities, pricing |
| `/pricing/` | قیمت هوش مصنوعی مداربسته | قیمت نرم‌افزار تحلیل ویدیو | transactional | بسته‌ها و قیمت هوش مصنوعی مداربسته CCAI | demo, order form |
| `/faq/` | پرسش‌های متداول هوش مصنوعی مداربسته | — | informational | پرسش‌های متداول درباره هوش مصنوعی مداربسته | articles, pricing, demo |

Every page's `<title>` and meta description are unique (enforced by `npm run check`). Full titles/descriptions live in `_src/content/*.mjs`.

## 3. GEO principles applied

1. **Entity definition, repeated consistently:** "CCAI (Close Circuit Artificial Intelligence، هوش مصنوعی مداربسته) سامانه تحلیل هوشمند تصاویر دوربین‌های مداربسته است …" appears on home (answer box), footer, Organization schema, llms.txt.
2. **Quotable answer boxes** at the top of each capability page ("X چیست؟") and a *key takeaways* box on each article — short, self-contained, extractable passages.
3. **Explicit relationships:** capability ↔ industry matrix on `/capabilities/`, event tables on every industry page (event → base capability → status), cross-links everywhere.
4. **Honest scope:** three-level status (core / project-based / feasibility) shown visually and in llms.txt. Answer engines prefer and reuse precise, hedged statements.
5. **Original expertise:** DORI pixel-density table (IEC 62676-4), precision/recall trade-offs, camera placement guidance, edge vs cloud bandwidth reasoning, peer-reviewed references (YOLO, COCO, FaceNet, OpenPose, Mask R-CNN; arXiv IDs verified).
6. **Dates & authorship:** published/updated dates on articles and specialist pages; author = "تیم فنی CCAI" (no individual names invented — add real authors when approved).
7. **Transparent business info:** address, phone/Telegram, founding year, packages and prices on dedicated pages and in schema.
8. **Machine-readable mirrors:** `llms.txt` (bilingual summary + key facts + page index) and `llms-full.txt` (full plain text of every page).

## 4. Structured data

One `@graph` per page: `Organization` (+ logo), `WebSite`, `WebPage` (or `AboutPage`/`ContactPage`/`CollectionPage`/`FAQPage`), `BreadcrumbList`, plus:
- Home: `SoftwareApplication` with `AggregateOffer` (IRR; toman × 10) and `featureList` of core capabilities only.
- Pricing: `SoftwareApplication.offers[]` with `PriceSpecification` min/max per package.
- Capability & industry pages: `Service` (provider = Organization, areaServed = Iran).
- Articles: `TechArticle` (+ `Blog` on the hub).
- `/faq/` only: `FAQPage.mainEntity` (Google limits FAQ rich results to certain sites, but the markup remains valid and is used by other engines). Q&A on other pages is visible HTML only.
- Not used: ratings, reviews, `Product` — nothing to support them.

Validate after deploy with https://validator.schema.org and Google's Rich Results Test.

## 5. Crawler policy

`robots.txt`: `User-agent: * / Allow: /` + Sitemap. **No crawler is restricted**, matching the pre-existing behaviour. This includes training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot). Blocking or allowing *training* specifically is a business decision for the owner; search/answer crawlers (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, PerplexityBot, Googlebot, Bingbot) should stay allowed for GEO.

Cloudflare: the zone has "Managed robots.txt" enabled (it prepends a content-signals comment block). If someone enables **Cloudflare "Block AI bots" / AI Crawl Control**, AI search crawlers would be blocked at the edge regardless of this file — check this setting after deploy (see `IMPLEMENTATION-REPORT.md`).

## 6. Competitive landscape & content gaps

Persian SERPs for the head terms (checked 2026-12-15) are dominated by camera-shop blog posts, translated vendor whitepapers (e.g. Axis), news items, and single-purpose Iranian vendors (e.g. LPR products such as Shahab's I-Plate; image enhancement/LPR such as Nahan Nama; face-identification products). Camera manufacturers (Hikvision, Dahua etc.) bundle on-camera analytics.

Gaps CCAI can own:
- Vendor-neutral, technically accurate Persian explanations of *AI analytics on existing cameras* (most Persian content is about buying new "smart cameras").
- Edge/on-premise processing in the Iranian connectivity context.
- Honest "limitations & how to evaluate" content (rare in Persian).
- Industry-specific Persian pages (healthcare fall detection, construction safety) — almost absent.

Genuine CCAI differentiators (from verified site content): works with existing cameras/NVRs of various brands, on-premise processing, real-time **and** historical analysis, perpetual licence with published price ranges, customisable events/reports, Iranian team since 1397.

Next content (see roadmap): case studies (once approved), camera-placement guide, fall-detection guide for care homes, ANPR for Iranian plates, buyer's checklist.
