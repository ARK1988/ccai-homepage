# Request a Demo (درخواست دمو) via Google Forms: implementation report

Date: 2026-12-15.

**Status:**
- The PoC request workflow has been removed.
- `/demo/` is ready to embed the demo Google Form.
- **The Google Form has not been created.** There is no access to the owner's Google account, so it is an owner action (`DEMO-FORM-SETUP.md`).
- Until the form exists, `/demo/` links to the existing CCAI order form, which works today.

Nothing is deployed and `main` is unchanged.

## 1. Where the change lives (branch and PR)

The PoC work was in a single commit, `d73baf3`, on branch `feature/poc-request` (open PR **#4**). It was **not** on `redesign-seo-geo` (PR #1), nor in PRs #2 or #3. The branches are stacked:

`redesign-seo-geo` (#1) → `feature/content-expansion-usd-pricing` (#2) → `feature/brand-campaign-cctv-ccai` (#3) → `feature/poc-request` (#4)

To update the PR that contains the PoC without rewriting history, the replacement was committed on `feature/poc-request`. Pushing it to `redesign-seo-geo` would have added the unrelated phase 2–4 work to PR #1. PRs #1–#3 are untouched.

## 2. What was removed (revert of `d73baf3`)

A normal `git revert` commit; no reset and no force-push. The whole commit was PoC-specific:

- the page `/request-a-poc/` (generated HTML and `_src/content/poc-page.mjs`), the 5-step form script `assets/js/poc-form.js`, the option lists `_src/content/poc.mjs` and the country data `_src/content/countries.mjs`;
- the video-upload flow and the backend: the Cloudflare Worker `_worker/poc/` (code, tests and `wrangler.toml`), and the `npm test` entry for it;
- the «درخواست PoC» nav item, the PoC links and CTAs on the home hero, capability pages, use-case pages, calculator results and the contact page, the PoC line in `llms.txt` and `llms-full.txt`, and the sitemap entry;
- PoC CSS, the PoC endpoint rule in `check.mjs`, and the `.gitignore` entries for Wrangler;
- the PoC docs (`POC-REFERENCE-AUDIT.md`, `POC-FORM-SPECIFICATION.md`, `POC-PRIVACY-REQUIREMENTS.md`, `POC-IMPLEMENTATION-REPORT.md`, `screenshots/poc/`) and the PoC sections of `README.md` and `VERIFICATION-NEEDED.md`.

After the revert, the tree was **identical** to `e441b0a` (phase 3), so no redesign, pricing, brand, SEO or GEO work was lost.

## 3. What was added or changed

| File | Change |
|---|---|
| `_src/content/site.mjs` | `demoForm`: **the single setting** for the Google Form link (empty by default) |
| `_src/content/company.mjs` | `/demo/` page: new title and metadata, H1 «درخواست دمو», hero CTA, and a new section `#demo-form` (see below). The link is validated at build time |
| `assets/css/site.css` | Styles for the demo form section and the embedded form (responsive iframe height; the section always renders) |
| `_src/check.mjs` | New rules. Errors if:<br>• any iframe other than a public Google Forms embed;<br>• a demo embed that points at the order form (catches preview builds);<br>• any `<input type="file">` in generated pages;<br>• leftover placeholder text |
| `_src/build.mjs` | Footer label «درخواست دمو». Asset hashes ignore line endings, so Windows and Linux checkouts build identical HTML (this was the only diff found after the revert) |
| `_src/lib.mjs`, `home.mjs`, `industries.mjs`, `capabilities.mjs`, `company.mjs` | Every «درخواست دمو و مشاوره» link label became «درخواست دمو» |
| `_docs/DEMO-FORM-SPECIFICATION.md` | All questions, types, required settings, options and validation |
| `_docs/DEMO-FORM-SETUP.md` | Owner steps: create, configure, connect, test |
| `_docs/demo-form-countries-fa.txt` | 244 country names in Persian (Iran first) to paste into the form's dropdown |
| `_docs/screenshots/demo/` | The default state and an embed preview, desktop and mobile |
| `_docs/VERIFICATION-NEEDED.md`, `README.md` | Section F (demo form) and the `demoForm` setting |

**The `/demo/` page now has:**

- **Hero:** «درخواست دمو»; the primary button goes to the embedded form once it is connected, otherwise to the existing order form.
- **Section «فرم درخواست دمو»:**
  - the five parts of the form (shown once connected);
  - a note that **no video file is uploaded** and a video link is **optional**, with the authorization reminder;
  - the embedded Google Form (`?embedded=true&hl=fa`, which gives a Persian right-to-left interface), with an "open in a new tab" link and phone/Telegram as fallbacks;
  - a factual privacy line: Google Forms is used, with a link to `/privacy/`, and submitting does not schedule a demo automatically.
- The existing content (steps, what to prepare, who it is for, guides) is kept.

**Not added:** no backend, API, database, serverless function, Apps Script, upload infrastructure or third-party form processor. The only external dependency is Google Forms, which the site already used.

## 4. Google Form status

| Item | Status |
|---|---|
| The Google Form | **Not created** (needs the owner's Google account). It has not been simulated, and no URL was invented |
| Specification | Done: `DEMO-FORM-SPECIFICATION.md` (5 sections, 19 questions, no file-upload question, video link optional) |
| Website integration | Done; switched on by setting `site.demoForm` |
| Embed mechanics | Tested with a local preview build that used the **existing** CCAI order form as a stand-in. Results: Persian right-to-left interface, no horizontal scrolling, readable on 1440 px and 390 px. The preview build was not committed, and `npm run check` rejects it |

## 5. Tests actually executed

| Check | Result |
|---|---|
| `npm run build` | 53 pages (52 indexable); deterministic (two builds byte-identical) |
| `npm test` | 45 passed |
| `npm run check` (links, anchors, titles, descriptions, canonicals, JSON-LD, sitemap, no hardware brands, no rial prices, new iframe/file-input rules) | All checks passed |
| Guard: malformed link (`https://forms.gle/PLACEHOLDER`) | The build stops with a clear error |
| Guard: preview build that points at the order form | `npm run check` fails as intended |
| No PoC leftovers in published files (`request-a-poc`, `PoC`, `/api/poc`, `poc-form`) | None found |
| No `type="file"` in generated pages | None. A pre-existing legacy file is noted in section 6 |
| Sitemap | `/demo/` present, `/request-a-poc/` absent |
| `/demo/` metadata | Title «درخواست دمو CCAI \| دمو تحلیل هوشمند ویدیوی دوربین مداربسته», new description, canonical `https://cc-ai.ir/demo/`, BreadcrumbList / WebPage / Organization |
| Layout, default state | 1440 px and 390 px: no horizontal overflow, no console errors |
| Layout, embed preview | 1440 px: iframe 818 × 1900; 390 px: iframe 348 × 2300; no overflow; the Google Form loads in Persian |
| Lighthouse `/demo/` desktop | 100 / 100 / 100 / 100 |
| Lighthouse `/demo/` mobile | Performance 98, accessibility 100, best practices 100, SEO 100 (two runs) |

The first mobile run scored accessibility 96. It reported low contrast because `content-visibility: auto` skipped rendering the off-screen section. The real background is white (contrast about 5.6:1). Exempting the form section fixed the measurement.

**Not tested:** a real submission through the new form, because the form does not exist yet. The checklist is in `DEMO-FORM-SETUP.md`, section 4.

## 6. Notes and outstanding owner actions

1. **Create the Google Form and paste its link** into `demoForm` (`DEMO-FORM-SETUP.md`), then run `npm run build` and `npm run check`, and commit.
2. **Approve the form wording:**
   - the consents;
   - the video-link help text;
   - the confirmation message, which promises no response time, no free demo or PoC, and no automatic scheduling.
3. **Privacy policy:** it already says forms are hosted on Google Forms and the data is used to respond to requests, so the form makes no new promises. Legal review is still open (D1). `/privacy/` and `/demo/` return 404 on the live site until the redesign is published, so do not share the form link publicly before then.
4. **Rename PR #4.** Its title is still "Feature/poc request". This tool cannot edit PR titles (no GitHub CLI or token is used). Suggested title: "Replace PoC request flow with Google Forms demo request".
5. **Pre-existing, outside this change:** `facedetection.html` (an old `noindex` WebSocket face-detection test page, already on `main` and the live site) has a video file input. It is not linked from the redesign and was not created or changed here. Decide whether to keep it.
6. The calculator's "send quote" pre-fill and the contact page still use the existing order form, as before. This is intentional; that form has different questions.
