# Request a Demo (درخواست دمو): Google Form specification

This is the exact content of the Google Form the owner creates for the `/demo/` page. Setup steps (settings, theme, embedding, testing) are in `DEMO-FORM-SETUP.md`.

- **The form has no file-upload question.** A video is shared only as an optional link.
- Option lists come from what the website already states: capability statuses, use-case pages and the architecture page. **Do not add capabilities that are not on the site.**
- Question text is Persian, as visitors will see it; the English is for reference only.
- Required questions are marked **R**; all others are optional.

## Form title and description

- **Title:** `CCAI — درخواست دمو` (Request a Demo)
- **Description:**
  > این اطلاعات به ما کمک می‌کند نیاز شما را بهتر بشناسیم و دمویی متناسب با محیط و رخدادهای موردنظرتان از تحلیل هوشمند تصاویر دوربین مداربسته آماده کنیم. پرسش‌های ستاره‌دار الزامی‌اند. در این فرم فایل ویدیو بارگذاری نمی‌شود.

## Section 1: درباره شما (About you)

| # | Question (fa) | English | Type | R | Settings |
|---|---|---|---|---|---|
| 1 | نام و نام خانوادگی | Full name | Short answer | R | |
| 2 | ایمیل کاری | Business email | Short answer | R | Response validation: Text → **Email address**; error «ایمیل معتبر وارد کنید.» |
| 3 | کشور / منطقه | Country / Region | Dropdown | R | Paste the 244 lines of `_docs/demo-form-countries-fa.txt` (Iran first, «سایر» last) |
| 4 | شماره موبایل | Mobile phone number | Short answer | R | Help text: «همراه با کد کشور اگر خارج از ایران هستید، مثلاً ‎+49 151 2345 6789». Response validation: Regular expression → **Matches** → `^[+0-9۰-۹ ()-]{7,20}$`; error «شماره موبایل معتبر وارد کنید.» |
| 5 | نام سازمان یا شرکت | Company name | Short answer | R | |
| 6 | سمت شغلی | Job title | Short answer | R | |
| 7 | وب‌سایت سازمان | Company website | Short answer | | Response validation: Text → **URL** |
| 8 | صنعت | Industry | Checkboxes | | Options below |

Industry options:

| Persian option | English |
|---|---|
| تولید و صنایع | Manufacturing |
| لجستیک و انبارداری | Logistics and Warehousing |
| فروشگاه‌ها و خرده‌فروشی | Retail |
| بهداشت و درمان | Healthcare |
| حمل‌ونقل | Transportation |
| ساخت‌وساز | Construction |
| انرژی و تأسیسات | Energy and Utilities |
| نفت، گاز و پتروشیمی | Oil, Gas and Petrochemicals (one of the site's industry pages; added to the suggested list) |
| بانک و خدمات مالی | Banking and Financial Services |
| دولت و بخش عمومی | Government and Public Sector |
| آموزش | Education |
| هتلداری و گردشگری | Hospitality |

Also turn on **"Other"** for this question (Google Forms adds a free-text «سایر» option).

## Section 2: چالش شما (Your challenge)

| # | Question (fa) | English | Type | R |
|---|---|---|---|---|
| 9 | می‌خواهید CCAI در پایش یا تحلیل چه چیزی به شما کمک کند؟ | What would you like CCAI to help you monitor or analyze? | Paragraph | R |
| 10 | انتظار دارید به چه نتیجه‌ای برسید؟ | What outcome are you hoping to achieve? | Paragraph | R |
| 11 | چه اشیاء، افراد، فعالیت‌ها یا رخدادهایی در این کاربرد مهم‌اند؟ | Which objects, people, activities or events are relevant? | Paragraph | |

Help text for 9: «به زبان ساده بنویسید؛ مثلاً «می‌خواهیم ورود افراد بدون کلاه ایمنی به سالن تولید را بدانیم».»

## Section 3: لینک ویدیوی نمونه (اختیاری) (Video reference, optional)

| # | Question (fa) | English | Type | R | Settings |
|---|---|---|---|---|---|
| 12 | لینک ویدیوی نمونه (اختیاری) | Sample video link (optional) | Short answer | **No** | Response validation: Text → **URL** |

Help text (shown under the question):

> اگر ویدیوی نمونه‌ای از محیط خود دارید، می‌توانید لینک آن را اینجا وارد کنید. مطمئن شوید لینک برای بررسی‌کنندگان CCAI قابل دسترسی است. تصاویر محرمانه یا حساس را فقط در صورتی به اشتراک بگذارید که مجاز به این کار هستید. این پرسش اختیاری است و می‌توانید آن را خالی بگذارید.

(English: "If you have a relevant sample video, you may share a link to it. Please make sure the link is accessible to the intended CCAI reviewers. Do not share confidential or sensitive footage unless you are authorized to do so.")

**Do not** add a "File upload" question. It would require visitors to sign in to Google and would store files in the owner's Google Drive.

## Section 4: زمینه فنی (اختیاری) (Technical context, optional)

| # | Question (fa) | English | Type | R |
|---|---|---|---|---|
| 13 | منبع تصویر فعلی شما چیست؟ | Current video source | Checkboxes (+ Other) | |
| 14 | به کدام قابلیت‌های تحلیل هوشمند علاقه دارید؟ | AI analytics capabilities of interest | Checkboxes | |
| 15 | کدام کاربرد به نیاز شما نزدیک‌تر است؟ | Use case | Checkboxes (+ Other) | |
| 16 | معماری پردازش ترجیحی | Preferred deployment approach | Multiple choice | |
| 17 | توضیحات فنی بیشتر | Additional technical information | Paragraph | |

**13. Video source:**
- دوربین‌های مداربسته یا IP موجود (Existing CCTV / IP cameras)
- دستگاه ضبط NVR / DVR
- نرم‌افزار مدیریت ویدیو (VMS)
- فایل‌های ویدیویی و تصاویر ضبط‌شده (Video files / recorded footage)
- جریان زنده ویدیو (Live video streams)
- هنوز مطمئن نیستم (Not sure yet)
- Other (Google Forms' «سایر»)

**14. Capabilities.** These are exactly the 15 capability pages on the site. The bracketed note repeats the status the site shows, so the form never promises more than the site does. Update this list if the capability statuses in `_src/content/site.mjs` change.
- شناسایی و طبقه‌بندی اشیاء
- تشخیص و شناسایی چهره
- پلاک‌خوان هوشمند (ANPR/LPR)
- تخمین حالت بدن و تشخیص سقوط
- ناحیه‌بندی تصویر
- تشخیص ورود به محدوده
- تحلیل ویدیوهای ضبط‌شده
- تشخیص تجهیزات ایمنی (کلاه ایمنی) — پروژه‌محور
- تشخیص رفتارهای مشخص و مشکوک — پروژه‌محور
- تحلیل ترافیک و رخدادهای خودرویی — پروژه‌محور
- تشخیص عیوب ظاهری محصول — پروژه‌محور
- تشخیص آتش و دود — پس از امکان‌سنجی
- شمارش افراد و تحلیل صف — پس از امکان‌سنجی
- شمارش خودرو — پس از امکان‌سنجی
- تشخیص ناهنجاری عمومی — پس از امکان‌سنجی
- هنوز مطمئن نیستم

**15. Use case.** These are the 8 use-case pages on the site:
- حفاظت هوشمند محیطی و محدوده‌های ممنوعه
- کنترل تردد و جلوگیری از ورود غیرمجاز
- ایمنی کارکنان و انطباق با تجهیزات ایمنی
- مدیریت پارکینگ و ورود و خروج خودرو
- امنیت و پایش عملیات انبار
- پایش جریان ترافیک و رخدادهای جاده‌ای
- تشخیص سقوط و مراقبت از بیماران و سالمندان
- پایش متمرکز چند سایت و سایت‌های دور
- Other (Google Forms' «سایر»)

**16. Deployment:**
- پردازش لبه (Edge) در کنار دوربین‌ها
- پردازش متمرکز (Core) روی سرور مرکزی
- معماری ترکیبی (Hybrid)
- مطمئن نیستم؛ معماری مناسب را پیشنهاد دهید

## Section 5: تأیید (Consent)

Both questions are **Checkboxes** questions with a **single** option, marked **Required**.

| # | Question title | The single option | R |
|---|---|---|---|
| 18 | مجوز اشتراک اطلاعات | تأیید می‌کنم مجاز به اشتراک اطلاعات و لینک ویدیوی اختیاری‌ای هستم که در این فرم وارد کرده‌ام. | R |
| 19 | حریم خصوصی | سیاست حریم خصوصی CCAI را خوانده‌ام و موافقم CCAI از اطلاعات این فرم برای بررسی درخواست و تماس با من درباره دمو استفاده کند. | R |

For question 19, put the policy link in the question description: `https://cc-ai.ir/privacy/`. **This page exists only in the redesign and returns 404 on the live site today.** Publish the form link only together with the redesign (see `DEMO-FORM-SETUP.md`).

The wording matches what the current privacy policy says (data used to respond to requests; forms hosted on Google Forms). It does **not** promise any retention period, deletion timeline, encryption or restricted access, because none of those are documented.

## Confirmation message (after submit)

> درخواست دمو شما ثبت شد. کارشناسان CCAI پس از بررسی، برای هماهنگی با شما تماس می‌گیرند. ثبت این فرم به معنای تعیین خودکار زمان دمو نیست. اگر ویدیو یا اطلاعات بیشتری دارید، با ۰۹۳۳ ۵۲۶ ۲۵۲۳ (تلفن و تلگرام) در ارتباط باشید.

No response-time promise, no promise of a free PoC or free demo, and no claim that a demo is scheduled automatically.

## Questions deliberately not included

Video file upload, number of cameras and camera brands. The brand/model is asked about elsewhere on the page as optional preparation, and the site never names hardware brands. Also excluded: budget, and anything that needs Google sign-in.
