# PoC request form: specification

Page: `/request-a-poc/` (source `_src/content/poc-page.mjs`, script `assets/js/poc-form.js`, styles in `assets/css/site.css`).
Shared option lists and limits: `_src/content/poc.mjs`. The page and the backend (`_worker/poc`) import the **same** file, so an option the page offers is always one the backend accepts.

## 1. Flow

5 steps, one `<fieldset>` each, with a progress indicator (display only; navigation is by the Next / Previous buttons). Moving forward validates the current step only. Moving back never loses data. Errors appear inline under the field and in a focusable summary at the top of the form. `aria-invalid` is set on invalid fields and focus moves to the summary.

| Step | Title | Required content |
|---|---|---|
| 1 | درباره شما (About you) | name, business email, country, mobile, company, role |
| 2 | چالش شما (Your challenge) | challenge, desired outcome |
| 3 | ویدئو (Video) | a video mode; the file or link if that mode is chosen |
| 4 | زمینه فنی (Technical context) | nothing (all optional) |
| 5 | حریم خصوصی و ارسال (Privacy and submit) | both consents |

## 2. Fields

| Field | id / name | Required | Validation (browser and server) |
|---|---|---|---|
| Full name | `f-name` / fullName | yes | 2–120 chars |
| Business email | `f-email` / email | yes | e-mail pattern, ≤ 200. Free-mail domains are **accepted** (owner decision, see report) |
| Country | `f-country` (+ search `f-country-q`) | yes | one of 245 countries; search by Persian name, English name, ISO code or dial code; Iran first |
| Mobile | `f-phone` | yes | normalises Persian/Arabic digits, spaces, `+`/`00` prefix and the trunk `0`; length must match the country's mobile lengths; stored as E.164 (e.g. `+989121234567`) |
| Company | `f-company` | yes | ≤ 160 |
| Role | `f-role` | yes | ≤ 100 |
| Website | `f-website` | no | `https://` added if missing; must be a public host |
| Industry | `industry` (searchable multi-select) | no | 13 options |
| Challenge | `f-challenge` | yes | 15–3000 chars |
| Desired outcome | `f-outcome` | yes | 3–2000 chars |
| Objects / events | `f-target` | no | ≤ 1500 |
| Current monitoring process | `process` | no | 5 options (checkboxes) |
| Business impact | `f-impact` | no | ≤ 1500 |
| Video mode | `videoMode` | yes | `upload` / `link` / `later` (mutually exclusive radios) |
| Video file | `f-video` | if upload | mp4, m4v, mov, webm, mkv, avi; ≤ 1024 MB; the server checks the file signature of the first chunk |
| Video link | `f-url` | if link | `https://` only, ≤ 1000, no IP/localhost hosts, no credentials in the URL |
| Visual sources | `sources` | no | 10 options |
| AI tasks | `tasks` | no | 20 options with status pills |
| Use cases | `useCases` | no | 11 options |
| Deployment | `deployment` | no | edge / core / hybrid / not-sure |
| Additional context | `f-context` | no | ≤ 2000 |
| Privacy / communication consent | `f-consent` | yes | must be ticked |
| Rights confirmation | `f-rights` | yes | must be ticked |
| Honeypot | `fax` | — | hidden from people and assistive tech; any value = rejected |

The mobile country data is generated from libphonenumber-js metadata (MIT licence) into `_src/content/countries.mjs` by a one-off script. Persian country names come from `Intl.DisplayNames('fa')` at build time.

## 3. AI task options and status

Status is read from the capability data in `site.mjs`, so the form never shows a task as more available than the capability pages do.

| Task option | Status shown |
|---|---|
| Object detection, object classification, face, LPR, intrusion, pose, fall, segmentation, historical video | در دسترس (available) |
| PPE, behaviour/activity, visual defects, vehicle/traffic analytics, custom need | پروژه‌محور (project-based) |
| People counting, vehicle counting, fire and smoke, visual anomaly, object tracking | پس از امکان‌سنجی (after feasibility) |
| Not sure | — |

Visual sources: CCTV/existing surveillance, IP cameras and recorded video are stated on the site. The others (PTZ, thermal, machine vision, mobile, drone, other) are offered as inputs **to assess**, with no claim of support.

## 4. Context prefill

Links from other pages pre-select options with query parameters. They carry configuration only, never personal data.

| Parameter | Used by |
|---|---|
| `?cap=<capability-slug>` | capability pages (aside card and CTA), calculator results |
| `?useCase=<slug>` | use-case pages |
| `?deployment=edge\|core\|hybrid` | calculator results |
| `?industry=`, `?task=` | available for future links |

Entry points: main navigation (درخواست PoC), home hero link, capability pages, use-case pages, the calculator result and quote views, and the contact page.

## 5. Submission (online mode)

1. `POST /api/poc` with JSON: contact, challenge, video (mode, file name/size or link), technical, consent, `clientId` (random per page view, used as an idempotency key), `elapsedMs`, honeypot, optional Turnstile token.
2. The server validates everything again, stores the record in private storage, and **only then** returns `{ ok, reference }` (format `POC-YYMMDD-XXXXXX`).
3. If a file was chosen, the response includes an upload token (6 h). The browser sends the file in 8 MiB parts (`PUT /api/poc/upload?part=N`) with a progress bar. A failed part is retried with back-off. After a dropped connection the browser asks `GET /api/poc/upload/status` which parts arrived and continues. Finally it calls `POST /api/poc/upload/complete`.
4. The success panel shows the reference with a copy button. It appears only after a successful response from the server.

| Situation | What the visitor sees |
|---|---|
| Field errors from the server (422) | Errors mapped back to the fields; the form returns to the step of the first invalid field |
| Too fast (< 4 s), honeypot | "Submission was too fast, try again in a few seconds"; no reference |
| Rate limit (429) | Too many requests from this connection; try again a little later |
| Network failure or 5xx | Error message; all data stays in the form; the submit button is enabled again |
| Upload fails after the request was stored | The reference is shown, with a clear note that the video was **not** received and how to continue |
| File is not really a video (415) | The request is kept; the note says the video was not accepted |
| Double click | Same `clientId`, so the same reference is returned and one record is stored |

## 6. Offline mode (the shipped default)

`site.poc.endpoint` comes from the build environment variable `POC_API` and is **empty** in the committed build. In that mode:

- the form shows a notice that online submission is not active yet;
- file upload is disabled (secure link is the default);
- the final button is «کپی خلاصه درخواست» (copy request summary). It validates the form and copies a text summary to the clipboard so the visitor can send it by Telegram or phone. **Nothing is sent and no reference is shown.**

`npm run check` fails the build if `data-endpoint` is anything other than empty, `/api/…` or `https://cc-ai.ir/api/…`, so a local test endpoint cannot be committed by mistake.

## 7. Accessibility

Labels on every input, `aria-describedby` for help text and errors, an `aria-live` status, keyboard-operable buttons and multi-selects, a logical tab order (tested), Enter in a text field does not submit, visible focus, and reduced-motion support for the progress bar. Status pills are text, not only colour.
