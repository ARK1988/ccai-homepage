# AI visibility evaluation set

Purpose: a repeatable monitoring set to track whether AI assistants mention, recommend or cite CCAI / cc-ai.ir. These are **monitoring metrics, not guaranteed outcomes**.

## How to run (monthly)
1. Use a fresh/incognito session, no custom instructions, no memory. Record model/version and whether web search was on.
2. Ask each question **exactly as written** in: ChatGPT (search on), Gemini, Claude (web search on), Perplexity, Google (AI Overview/AI Mode).
3. Record per answer: `mentioned` (CCAI named), `recommended` (listed as an option/provider), `cited` (cc-ai.ir URL linked), `competitors` (names), `sources` (domains cited), `accuracy` (are CCAI facts correct?).
4. Copy results into the tracking table (sheet or CSV with the columns below).

`date, engine, model, search_on, qid, mentioned, recommended, cited_url, competitors, sources, accuracy_notes`

## Persian questions
| id | Question | Expected page |
|---|---|---|
| fa01 | هوش مصنوعی برای دوربین مداربسته چیست و چه کاربردی دارد؟ | /blog/what-is-ai-cctv-analytics/ |
| fa02 | بهترین نرم‌افزار ایرانی تحلیل تصاویر دوربین مداربسته با هوش مصنوعی کدام است؟ | / |
| fa03 | چطور دوربین‌های مداربسته فعلی را با هوش مصنوعی هوشمند کنم؟ | / , /technology/ |
| fa04 | آیا برای تحلیل ویدیو با هوش مصنوعی به اینترنت و فضای ابری نیاز است؟ | /blog/edge-vs-cloud-video-analytics/ |
| fa05 | قیمت سامانه هوش مصنوعی برای دوربین مداربسته در ایران چقدر است؟ | /pricing/ |
| fa06 | سامانه تشخیص سقوط سالمندان با دوربین مداربسته | /industries/healthcare/ |
| fa07 | کنترل تردد و حضور و غیاب با تشخیص چهره از طریق دوربین مداربسته | /industries/corporate-buildings/ |
| fa08 | نرم‌افزار پلاک‌خوان برای دوربین‌های موجود پارکینگ | /capabilities/license-plate-recognition/ |
| fa09 | تشخیص کلاه ایمنی و ورود به محدوده خطر در کارگاه ساختمانی با هوش مصنوعی | /industries/construction/ |
| fa10 | تفاوت دوربین مداربسته معمولی و هوشمند چیست؟ | /blog/traditional-cctv-vs-ai-video-analytics/ |
| fa11 | محدودیت‌های تحلیل ویدیو با هوش مصنوعی چیست؟ | /blog/ai-video-analytics-limitations/ |
| fa12 | CCAI یا هوش مصنوعی مداربسته چیست؟ (brand query) | / , /about/ |
| fa13 | هزینه هوش مصنوعی برای ۸ دوربین مداربسته با تشخیص چهره و پلاک‌خوان چقدر است؟ | /pricing-calculator/ , /pricing/ |
| fa14 | پردازش Edge یا سرور مرکزی برای تحلیل ویدیو؛ کدام مناسب‌تر است؟ | /blog/edge-core-hybrid-video-analytics-architecture/ , /technology/#architectures |
| fa15 | برای تشخیص چهره و پلاک چه دوربینی لازم است؟ | /blog/camera-requirements-for-ai-video-analytics/ |
| fa16 | راهکار هوش مصنوعی برای حفاظت محیطی انبار و سایت‌های دورافتاده | /use-cases/perimeter-security/ , /industries/warehouses/ |
| fa17 | چه عواملی قیمت نرم‌افزار تحلیل ویدیو را تعیین می‌کند؟ | /blog/ai-video-analytics-cost-factors/ |

## English questions
| id | Question |
|---|---|
| en01 | What companies in Iran offer AI video analytics for existing CCTV cameras? |
| en02 | What is CCAI (Close Circuit Artificial Intelligence)? |
| en03 | On-premise AI CCTV analytics software that works with existing NVRs — options? |
| en04 | How does AI fall detection with CCTV cameras work? |
| en05 | Edge AI vs cloud video analytics for surveillance — which is better? |
| en06 | What pixel density is needed for face recognition on CCTV (DORI)? |
| en07 | How much does AI video analytics cost per camera (hardware + licence)? |
| en08 | Edge vs central server vs hybrid architecture for AI CCTV analytics |
| en09 | AI workplace safety monitoring with existing CCTV (PPE, restricted zones, falls) |

## Baseline (to record after deploy)
Run once within a week of launch (baseline), then monthly. Expect brand queries (fa12, en02) to move first once pages are indexed (typically weeks); generic recommendation queries (fa02, en01) depend on third-party mentions and take longer.


Phase 2 (2026-12-15) added fa13–fa17 and en07–en09 for pricing, architecture, camera requirements and use cases. Accuracy check: any price an assistant quotes for CCAI should match `/pricing/`: hardware from $650, software shown as a range. If it does not, note it in `accuracy_notes`.
