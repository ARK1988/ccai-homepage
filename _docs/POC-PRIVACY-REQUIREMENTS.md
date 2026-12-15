# PoC request: privacy requirements (owner checklist)

Status: **checklist for the owner, not published text.** Nothing on this list has been promised on the website. The live privacy policy (`/privacy/`) and the PoC page only state what is true today. Each "decision" below must be made, and where noted written into the privacy policy, **before** online submission is switched on (`POC_API`).

## 1. What the page says today (and why it is true)

The privacy box on step 5 of the form says:

| Statement on the page | Why it is true without further decisions |
|---|---|
| Videos may contain faces, licence plates and confidential business information | A general fact |
| Send only footage you own or are authorised to share | A request to the visitor (also a required checkbox) |
| Remove unnecessary personal/confidential content or use a shorter clip | A request to the visitor |
| Your information and video are used only to review this request and contact you about it | Matches section 4 of the current privacy policy («اگر در مرحله امکان‌سنجی تصاویر نمونه در اختیار ما قرار دهید، فقط برای همان بررسی استفاده می‌شوند») |
| For questions about keeping or deleting a video, contact us with the reference number | Promises contact only, not a retention period (the text can be replaced through `site.poc.retentionText` once a policy exists) |
| If an NDA is needed, we agree on it before more footage is exchanged | A process statement; confirm the owner is willing to sign NDAs |

The consent checkbox links to `/privacy/`. The page does **not** say where data is stored, for how long, who can access it, whether it is encrypted, or whether it is used for model training.

## 2. Gap: the current privacy policy does not cover the online form

Section 2 of `/privacy/` says forms are hosted on **Google Forms**. If the PoC Worker is switched on, that becomes incomplete. Before enabling, update the policy (owner and legal review) to cover:

- [ ] **Processor / storage location:** request data and videos stored in a private Cloudflare R2 bucket (choose the location hint or jurisdiction when creating the bucket, and state it).
- [ ] **Other processors**, only those actually enabled: Cloudflare (Worker, R2, KV; also Turnstile if enabled); Telegram (notification text: contact details and challenge summary, and only the host name of a video link); an e-mail provider such as Resend (full summary including the video link).
- [ ] **What is collected:** the fields in `POC-FORM-SPECIFICATION.md`, the policy version, and the time received. The IP address is **not** stored: it is hashed with a secret, only for hourly rate limiting, and the counter expires after about one hour.
- [ ] **Purpose:** feasibility review of the request and contacting the applicant.
- [ ] **Retention:** see the decisions below.
- [ ] **Access:** who at CCAI can open the bucket (Cloudflare account members with R2 access).
- [ ] **Model training:** a decision is needed (see D5). Until it is decided, say nothing.
- [ ] **Rights:** how to request access, correction or deletion (the current policy already says "contact us").
- [ ] **Policy version:** set `POLICY_VERSION` in `wrangler.toml` to the policy's date so each record shows which text the applicant agreed to.

## 3. Decisions for the owner

| # | Decision | Options / notes |
|---|---|---|
| D1 | **Retention period** for videos and for request records | e.g. delete videos N days after the feasibility review, and records after M months. Implement with an R2 lifecycle rule on `videos/` and `requests/`. Then set `site.poc.retentionText` and update the policy |
| D2 | **Deletion on request** | Who handles it and how fast. Deletion is manual (delete `requests/<ref>.json` and `videos/<ref>/` in R2) |
| D3 | **Unfinished uploads** | R2 can expire incomplete multipart uploads by lifecycle rule; confirm the bucket's rule (Cloudflare documents a default of 7 days; verify in the dashboard) |
| D4 | **Access control** | Limit R2 access to named staff. Videos are never public; there is no public bucket URL |
| D5 | **Use of videos for training or improving models** | Not stated anywhere today. If CCAI wants this, it needs explicit, separate consent (a new optional checkbox) and a policy change. If not, it may be stated as a promise only once it is enforced internally |
| D6 | **Turnstile** | It loads a Cloudflare script on the page and sends browser signals to Cloudflare. The policy currently says the site uses no tracking cookies or analytics tools, so describe Turnstile in the policy before enabling it |
| D7 | **Applicant confirmation e-mail** | Off (`SEND_APPLICANT_CONFIRMATION=false`). It needs a verified sending domain and address |
| D8 | **Telegram notifications** | They put names, phone numbers and challenge text into Telegram. Acceptable? If yes, use a private chat that only staff are in |
| D9 | **Face and licence-plate footage** | Is any legal basis or customer authorisation needed beyond the rights checkbox, for example for healthcare or public spaces? Legal review |
| D10 | **Encryption statement** | R2 encrypts at rest and the transfer is HTTPS. Only state this if the owner is comfortable that it is accurate for the chosen setup |
| D11 | **Children / sensitive locations** | Whether to ask visitors not to send footage of schools or hospitals without authorisation |

## 4. Technical privacy measures already in the code

- No video is ever attached to an e-mail or Telegram message. Notifications contain the reference and a text summary; Telegram shows only the host name of a video link.
- Logs contain error messages only, never request data, URLs or personal data (`console.error('poc error', e.message)`, notification-failure counts).
- Video objects are stored with `Content-Disposition: attachment` and as `application/octet-stream`, in a private bucket with no public access.
- Upload tokens are HMAC-signed, tied to one reference and valid for 6 hours.
- CORS allows only the site's own origin.
- No credentials in the browser or the repo: secrets (`UPLOAD_SECRET`, `TURNSTILE_SECRET`, `TELEGRAM_BOT_TOKEN`, `RESEND_API_KEY`) are Worker secrets, set with `wrangler secret put`. `.dev.vars` and `.wrangler/` are git-ignored.
- No personal data in URLs: prefill parameters carry options only.
- Nothing is stored in the visitor's browser (no localStorage, no cookies).
