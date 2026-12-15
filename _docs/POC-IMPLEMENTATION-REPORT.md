# PoC request experience: implementation report

Branch `feature/poc-request` (based on `feature/brand-campaign-cctv-ccai`, which is based on `redesign-seo-geo`). Local commit only: not pushed, not merged, not deployed. `main` and the live site are unchanged.

**State as committed:** the page, the form and the backend code are complete and tested. **Online submission is switched off** (empty endpoint) until the owner decisions in section 9 are made. In that state the form works as a guided checklist that ends with "copy request summary" (nothing is sent, no reference number is shown), and the page always offers phone and Telegram.

Related documents: `POC-REFERENCE-AUDIT.md` (reference page and field comparison), `POC-FORM-SPECIFICATION.md` (fields, validation, flow), `POC-PRIVACY-REQUIREMENTS.md` (privacy checklist and decisions), `_worker/poc/README.md` (deployment steps).

## 1. What was built

| Item | Where |
|---|---|
| Page `/request-a-poc/`: hero (H1 «چالش تصویری شما چیست؟ با یک ویدئو شروع کنیم.»), feasibility note, 7-step process (with "a successful PoC does not guarantee production performance"), why your own video, who should request, illustrative examples with capability status, PoC includes / does not include, scope and commercial terms, PoC to deployment, the form, FAQ (7) | `_src/content/poc-page.mjs` |
| 5-step form: progress indicator, per-step validation, error summary, searchable country and mobile with 245 countries, searchable multi-selects, three video modes, upload with progress and resume, two required consents, success panel with reference | `assets/js/poc-form.js`, `assets/css/site.css` |
| Shared option lists and limits (page and backend use the same file) | `_src/content/poc.mjs` |
| Country and mobile-number data (libphonenumber-js metadata, MIT) | `_src/content/countries.mjs` |
| Backend: Cloudflare Worker with a private R2 bucket and KV | `_worker/poc/src/index.mjs`, `_worker/poc/wrangler.toml` |
| Backend unit tests (75) | `_worker/poc/test/worker.test.mjs` (part of `npm test`) |
| Entry points: main nav «درخواست PoC», home hero link, capability pages (aside card and CTA, `?cap=`), use-case pages (CTA, `?useCase=`), calculator results and quote (`?cap=…&deployment=…`), contact page | `site.mjs`, `home.mjs`, `capabilities.mjs`, `use-cases.mjs`, `calculator.js`, `company.mjs` |
| SEO: title, meta description, canonical, one H1, breadcrumbs (BreadcrumbList), FAQPage, WebPage; sitemap, `llms.txt`, `llms-full.txt` | build output |
| Guard: `npm run check` fails if a non-production endpoint is baked into the page | `_src/check.mjs` |

The page states clearly that no existing AI system or complete specification is needed, that video helps but is optional, that every request gets a feasibility assessment, and that scope and terms are agreed individually. It never promises that a PoC will be run, or that it is free.

## 2. Field comparison (reference vs CCAI)

| Reference field | CCAI | Notes |
|---|---|---|
| Full name, email, country, mobile, company, role (required) | same, required | Country searchable in Persian/English/ISO/dial code; mobile normalised to E.164 |
| Company website (optional) | same | |
| Industry (38) | 13 options, searchable | Matches CCAI's industry pages plus "other" |
| Challenge, outcome (required) | same | |
| Objects / events | same (optional) | |
| — | Current monitoring process, business impact (optional) | Added per the brief |
| Video: upload / link / later | same | Upload is disabled while online submission is off |
| Source (18) | 10 | CCTV, IP and recorded video are verified; others are "to assess" |
| Task (21) | 20, with status pills | Status from CCAI's capability data |
| Use case (178) | 11 | CCAI's 8 use-case pages plus 3 problem types |
| Deployment: Edge-only / Edge + Cloud / Cloud-assisted / Not sure | Edge / Core / Hybrid / Not sure | CCAI's own architecture |
| Additional context | same | |
| Consent, rights (required) | same, own wording | |
| Turnstile | supported, off by default | Needs a privacy-policy change (D6) |
| Honeypot | yes (`fax`) | plus minimum fill time and rate limit |
| Management link by e-mail (30 days) | not implemented | No verified sending address or self-service policy |

## 3. Backend services

| Service | Use | Account needed |
|---|---|---|
| Cloudflare Workers | API at `cc-ai.ir/api/poc*` (same origin, so no extra domain and no CORS in production) | The Cloudflare account that already fronts `cc-ai.ir` |
| Cloudflare R2 (private bucket `ccai-poc-private`) | `requests/<ref>.json` (the request) and `videos/<ref>/original.<ext>` (the video) | same |
| Cloudflare KV (`POC_KV`) | hashed-IP hourly rate counters and 24 h idempotency keys | same |
| Telegram Bot API (optional) | new-request notification to a private chat; the video link shows its host only | A bot (BotFather) and a chat id |
| Resend or another e-mail API (optional) | notification to the official address; optional applicant confirmation | Account, verified sending domain, **official address (does not exist yet: A3)** |
| Cloudflare Turnstile (optional) | bot check | Site key and secret |

No secret is in the repo or the page. Secrets are set with `wrangler secret put`. The only public value is the optional Turnstile site key (public by design), passed at build time.

## 4. Upload architecture

1. The form is accepted first (`POST /api/poc`). The request record is stored in R2 and an R2 multipart upload is created. Only then are a reference and an upload token (HMAC, 6 h) returned.
2. The browser sends 8 MiB parts with `PUT /api/poc/upload?part=N` (sequential, with progress). Each part is checked for exact size. **Part 1 is checked for a real video signature** (MP4/MOV `ftyp`…, Matroska/WebM EBML, AVI `RIFF…AVI`). A renamed non-video is rejected (415), the multipart upload is aborted, and the request is kept and marked `rejected`.
3. Network errors are retried with back-off. After a failure the browser asks `GET /api/poc/upload/status` and sends only the missing parts.
4. `POST /api/poc/upload/complete` assembles the object and checks the final size. The record becomes `complete` and a "video received" notification is sent.
5. While uploading, a `beforeunload` guard warns before closing the tab.

The upload goes through the Worker, so there is no direct public write access to the bucket. Maximum 1 GB (128 parts). Videos are never e-mailed, never attached to Telegram, and never public.

## 5. Privacy and retention assumptions

See `POC-PRIVACY-REQUIREMENTS.md`. In short:

- The page states only facts already covered by the privacy policy.
- No retention period, storage location, encryption or training promise is published.
- The policy must be updated before go-live, because today it says forms use Google Forms.

## 6. Tests actually executed

All runs are local. Online tests used the Worker under `wrangler dev --local` (workerd, local R2/KV simulation) and a test build of the site with `POC_API=http://127.0.0.1:8787/api/poc`. The committed build was rebuilt without it.

| Suite | Result |
|---|---|
| `npm test`: estimate tests | 45 passed |
| `npm test`: Worker unit tests (validation, phone normalisation, tokens, signatures, honeypot, timing, idempotency, rate limit, upload parts / resume / complete / size mismatch, notifications (Telegram text carries only the video link's host), CORS, not-configured 503, error paths) | 75 passed, 0 failed |
| Browser end-to-end against the local Worker (Chrome headless) | **45 passed, 0 failed** (run twice; the second run after the last JS change) |
| Browser tests of the shipped build (submission off) | 7 passed, 0 failed |
| `npm run check` (links, HTML, SEO, schema, no-rial, no hardware brands, endpoint guard) | All checks passed |
| `npm run build` | 54 pages (53 indexable), deterministic |

The end-to-end suite covered:

- **A. Steps and validation:** required fields, error summary and focus, `aria-invalid`, invalid email, short mobile, country search by dial code and by Persian name, an Iranian number rejected for Germany, multi-select search and count, https-only link, `.exe` rejected, both consents required, back navigation keeps data, no console errors.
- **B. Real submission:**
  - a bot-speed submit (under 4 s) is rejected by the server and no success is shown;
  - after a human-speed submit, the reference is shown only after the record exists in the bucket;
  - the stored content is correct (E.164 phone, Persian text, consents);
  - no personal data appears in the URL.
- **C. Duplicates:** three rapid clicks store exactly one request.
- **D. Upload:** a 20 MB video in 3 parts, with the 2nd part's connection deliberately dropped; the upload resumes, the progress bar reaches 100% and the stored object has the exact size.
- **E. Fake video:** a renamed non-video file is rejected by the signature check; the request is kept and the visitor is told honestly.
- **F. Failures:** a network failure and an HTTP 500 both show an error and **no success**; data is preserved and the submit button is re-enabled.
- **G. Prefill:** `cap` / `useCase` / `deployment` / `industry` are pre-selected.
- **H. Keyboard:** Enter does not submit; logical tab order.
- **I. Layout:** no horizontal overflow at 1440 / 820 / 390 px.

**Off mode:** notice shown; upload disabled; no live submit; the copied summary contains the data (phone in E.164); no success panel or reference; no POST/PUT requests at all; no console errors.

**Lighthouse (local server, `/request-a-poc/`):**

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Desktop | 100 | 100 | 100 | 100 |
| Mobile | 87–92 (two runs; LCP 2.5 s, CLS 0, TBT 240–410 ms) | 100 | 100 | 100 |

Mobile performance is in line with the calculator page (87). The blocking time is mostly style and layout of a long page with about 1,170 DOM elements (245 country options plus the option lists).

### Issues found by testing and fixed

- With site-wide `content-visibility: auto`, the off-screen form section kept a 900 px placeholder height while the form inside was taller. On mobile the FAQ overlapped the form (Lighthouse target-size failure). The form section now always renders (`main > #poc-request`).
- The copied summary showed the mobile number as `+98 0912…`; it now uses the normalised number (`+989123456789`).
- With the 10th nav item, the desktop nav wrapped onto two lines at 1081–1280 px. Labels now never wrap, and spacing is tighter in that range (verified at 1100 / 1280 / 1440 px).
- The phone input stretched to the height of the two-row country column; it is aligned now.

### Not tested

- **Real Cloudflare production** (R2, KV, the route on `cc-ai.ir`): needs the account and owner approval. Local workerd simulates R2/KV with the same API, but limits, the plan's CPU time and request-size limits, and the route can only be confirmed after deployment.
- **Telegram and e-mail delivery:** only tested with mocks (no bot or address exists).
- **Turnstile:** tested only as "not configured"; the live widget needs keys.
- **Very large files** (near 1 GB) and slow mobile networks: the protocol is the same as the 20 MB test, but real-network timing was not measured.
- **Real devices** (iOS Safari file picker, Android Chrome): tested with Chrome device emulation only.

## 7. Screenshots

`_docs/screenshots/poc/`:

- desktop: `desktop-1-hero-process.png`, `desktop-2-why-examples.png`, `desktop-3-includes-scope.png`, `desktop-form-step3-video.png`, `desktop-form-step5-consent.png`, `desktop-nav-1100px.png`;
- success panel from the local test: `desktop-success-local-test.png` (test data and test reference);
- mobile (390 px): `mobile-1-hero.png`, `mobile-form-step3-video.png`, `mobile-form-step5-consent.png`.

The step 3 and step 5 shots were taken by showing that step directly, so the progress indicator in those shots still marks step 1.

## 8. Gaps

1. **No official e-mail address** (A3). E-mail notification cannot be enabled; Telegram or checking R2 directly are the only options until it exists.
2. **No management link** for applicants (edit or delete their own request), unlike the reference. Deletion is manual on request.
3. **The privacy policy still describes Google Forms**: it must be updated before go-live.
4. **No retention automation:** R2 lifecycle rules wait on decision D1.
5. **No admin UI:** staff read requests in the Cloudflare dashboard (R2 object browser) or with `wrangler r2 object get`. A small authenticated viewer (for example behind Cloudflare Access) is a possible next step.
6. **Free-mail addresses are accepted:** this is deliberate, because many Iranian businesses use personal mail. Change it if the owner wants business domains only.
7. **The English site** has no PoC page (the site is Persian-only).
8. **Repository visibility:** if the GitHub repository is public, `_docs/` (including this report and the reference audit) is publicly readable even though GitHub Pages does not publish it.

## 9. Owner decisions before enabling real submissions

None of these has been done. Each needs explicit approval.

1. **Infrastructure (approval required by the standing rules):**
   - create the R2 bucket and the KV namespace in the Cloudflare account that serves `cc-ai.ir`;
   - deploy the Worker;
   - add the route `cc-ai.ir/api/poc*`.

   This is a Cloudflare configuration change. It does not change hosting or DNS; the static site stays on GitHub Pages.
2. **Account eligibility:** confirm the Cloudflare account holder, terms of service and any sanctions or export rules allow using Workers and R2 (and Telegram / Resend) for this business. Legal or owner check.
3. **Notification channel:** Telegram bot and private chat, and/or an official e-mail address on a verified domain (A3).
4. **Privacy policy update** and its version date (`POLICY_VERSION`): see `POC-PRIVACY-REQUIREMENTS.md`, section 2.
5. **Retention and deletion** (D1–D3), then the text for `site.poc.retentionText`.
6. **Training use of videos** (D5).
7. **Turnstile on or off** (D6); if on, provide the site key and secret.
8. **Upload limit:** 1 GB (as on the page), or lower to reduce storage use.
9. **Free vs paid PoC wording:** the page says scope and terms are agreed individually and nothing is free by default; confirm.
10. **Who reviews requests** and the target response time (the page promises contact, not a time).
11. **Applicant confirmation e-mail** (D7), only once a sending domain exists.
12. **Rate limit:** 5 requests per IP per hour by default.

Then build the site with `POC_API=https://cc-ai.ir/api/poc` (and `POC_TURNSTILE_SITEKEY` if used), run `npm run check`, and publish through the normal review. Deployment steps are in `_worker/poc/README.md`.

## 10. Costs (Cloudflare free tiers, as published at the time of writing; verify on Cloudflare's pricing pages)

| Service | Free allowance | Expected use |
|---|---|---|
| Workers | 100,000 requests per day; limited CPU time per request | Fewer than 200 requests per PoC request, even with a 1 GB upload (128 parts) |
| R2 | 10 GB-month storage, 1 M Class A and 10 M Class B operations per month, no egress fees | Storage is the main cost driver: ten 1 GB videos fill the free storage. Beyond it the price is per GB-month. A retention rule (D1) keeps this flat |
| KV | 100,000 reads and 1,000 writes per day | 2 writes per submission |
| Telegram Bot API | Free | |
| E-mail API (e.g. Resend) | Has a free tier | Only if an address exists |

Risk to check after deployment: the **CPU time per request** on the Workers Free plan, for 8 MiB parts. If parts fail with CPU-limit errors, Workers Paid (a small monthly fee) removes the issue; alternatively, lower `chunkMB` to 5 (the R2 minimum part size).
