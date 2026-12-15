# PoC request: reference audit (edgetec.ai/request-a-poc/)

Inspected on 2026-12-15 with a headless browser (desktop 1440 px and mobile 390 px), by reading the rendered DOM, the page's form scripts and the network requests made on load. **No request was submitted to the reference site** (submitting would create a fake lead on a third party's system), so the backend's behaviour after submission is described only from what the page and its scripts state.

The reference was used for **structure and field coverage only**. Its wording, design, privacy promises, storage, retention and data-use statements were **not** copied (see "What we deliberately did not copy").

## 1. Stack and form mechanics

| Aspect | Reference |
|---|---|
| Site | Static site (Astro), one page with a long explanatory part followed by the form |
| Form | `form#poc-form`, `data-api="/api/poc-request"` (same-origin API), JSON POST |
| Upload limit | `data-max-mb=1024` (1 GB), shown in the UI |
| Accepted video | mp4, m4v, mov, webm, mkv, avi (extension + MIME type list) |
| Upload | Chunked `XHR` upload after the form is accepted: `Authorization: Bearer <token>`, `X-Upload-Offset` header, a `statusUrl` to resume, up to 6 retries with back-off, progress text, `beforeunload` guard while uploading |
| Anti-spam | Cloudflare Turnstile (third-party script loaded on page load), hidden honeypot field `website` |
| Prefill | Query parameters `industry`, `useCase`, `task`, `source`, `deployment` |
| Success | "Thank you — your request has been received", a reference number, and a statement that a management link valid for 30 days is e-mailed |
| Submit button | Disabled in HTML, enabled by JavaScript (no-JS visitors cannot submit) |

## 2. Page structure (in order)

1. Hero: headline, short explanation, primary CTA to the form
2. Seven-step process
3. Why use your own video
4. Who should request a PoC
5. Illustrative examples
6. What kind of video helps
7. What a PoC includes / does not include
8. Scope and commercial terms
9. From PoC to deployment
10. Data handling statement
11. The form, in 5 numbered sections
12. FAQ (6 questions)
13. Final CTA

## 3. Fields

| # | Field (name) | Type | Required | Limits / notes |
|---|---|---|---|---|
| 1 | Full name (`fullName`) | text | yes | max 120 |
| 2 | Business email (`email`) | email | yes | max 200. Whether free-mail domains are rejected was **not tested** (it needs a submission) |
| 3 | Country of mobile number (`phoneCountry`) | 245 radio buttons in a searchable list | yes | Search box "Search 245 countries by name or code" |
| 4 | Mobile number (`phoneNational`) | tel | yes | max 40; placeholder shows a national example for the chosen country |
| 5 | Company (`company`) | text | yes | max 160 |
| 6 | Role (`role`) | text | yes | max 100 |
| 7 | Company website (`companyWebsite`) | url | no | max 2048 |
| 8 | Industry (`industry`) | checkboxes | no | 38 options |
| 9 | Challenge (`challenge`) | textarea | yes | max 3000 |
| 10 | Desired outcome (`outcome`) | textarea | yes | max 2000 |
| 11 | Objects / events (`target`) | textarea | no | max 1500 |
| 12 | Video mode (`videoMode`) | radio | yes | upload / secure link / later |
| 13 | Video file (`video`) | file | if upload | formats above, 1 GB |
| 14 | Video link (`videoUrl`) | url | if link | max 1000, must start with `https://` |
| 15 | Visual source (`source`) | checkboxes | no | 18 options |
| 16 | AI task (`task`) | checkboxes | no | 21 options |
| 17 | Use case (`useCase`) | checkboxes | no | 178 options |
| 18 | Deployment (`deployment`) | select | no | Edge-only, Edge + Cloud, Cloud-assisted, Not sure |
| 19 | Additional context (`context`) | textarea | no | max 2000 |
| 20 | Privacy / communication consent (`consent`) | checkbox | yes | |
| 21 | Rights confirmation (`rightsConfirmed`) | checkbox | yes | owner of the video or authorised to share it |
| — | `topic` | hidden | — | |
| — | `website` | hidden text | — | honeypot |
| — | `cf-turnstile-response` | hidden | — | Turnstile token |

There are no conditional fields other than the video-mode panels (file or link input shown for the selected mode).

## 4. Validation (observed on an empty submit)

Inline messages per field plus a focusable summary:
"Full name is required." · "Enter a valid business email address." · "Select the country or region of your mobile number." · "Your mobile phone number is required." · "Company name is required." · "Your role in the company is required." · "The challenge description is required." · "The desired outcome is required." · "Enter a secure link starting with https://." (link mode) · consent and rights messages · "Please complete the verification check." (Turnstile).

## 5. Mobile

No horizontal overflow at 390 px. Sections stack into one column; checkbox lists become long scrolling lists (178 use-case options are hard to scan on a phone).

## 6. Observations used in the CCAI design

| Reference | CCAI decision |
|---|---|
| One very long form | Same 5 sections, but shown as **5 steps** with a progress indicator; data kept between steps |
| 38 / 18 / 21 / 178 option lists | Short lists built from CCAI's own content: 13 industries, 10 sources, 20 tasks, 11 use cases, each searchable. Task options show CCAI's **verified status** (available / project-based / after feasibility) taken from the same data as the capability pages |
| Deployment: Edge-only / Edge + Cloud / Cloud-assisted | CCAI's own architecture terms: Edge / Core / Hybrid / Not sure |
| Turnstile loaded on every page view | Supported but **off by default**: it is a third-party script and would need a privacy-policy update first. Honeypot, a minimum fill time and per-IP rate limiting are on |
| Chunked upload with resume | Implemented independently (R2 multipart, 8 MiB parts, HMAC upload token, resume via a status endpoint) |
| E-mailed management link, 30 days | **Not implemented**: CCAI has no verified sending address and no policy for self-service edits/deletion |
| Submit disabled without JS | Same (the form needs JS to validate and upload); a phone/Telegram route is always shown |

## 7. What we deliberately did not copy

The reference page makes its own promises about where videos are stored, who can access them, that videos are not used to train general-purpose models, a one-request-per-email limit, and how to ask for deletion by e-mail. These describe **that company's** infrastructure and policies. None of them is true for CCAI by default, so none were copied. CCAI's page only states what is true today (see `POC-PRIVACY-REQUIREMENTS.md`).
