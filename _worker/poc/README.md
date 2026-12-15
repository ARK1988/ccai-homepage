# CCAI PoC request backend (Cloudflare Worker)

Receives PoC requests from `/request-a-poc/`, stores them in a **private** R2 bucket, accepts chunked video uploads, and optionally notifies the team by Telegram and/or e-mail.

**Status: not deployed.** Deploying it is an infrastructure change that needs the owner's approval (see `_docs/POC-IMPLEMENTATION-REPORT.md`, section 9). The website's form stays in offline mode (copy summary, nothing sent) until the site is built with `POC_API`.

## API

| Method and path | Purpose |
|---|---|
| `POST /api/poc` | Validate and store a request; returns `{ ok, reference, upload? }` only after the record is saved |
| `PUT /api/poc/upload?part=N` | One 8 MiB part (`Authorization: Bearer <upload token>`) |
| `GET /api/poc/upload/status` | Which parts have arrived (for resuming) |
| `POST /api/poc/upload/complete` | Assemble the video and check its size |

Storage: `requests/<reference>.json` and `videos/<reference>/original.<ext>` in R2. KV holds hashed-IP rate counters (about 1 h) and idempotency keys (24 h).

## Test locally

```sh
npm test                       # includes the Worker unit tests (no Cloudflare account needed)
```

For a full local run, use wrangler 4.x (not a dependency of this repo; install it outside the repo or use `npx`). Create `_worker/poc/.dev.vars` (git-ignored) with:

```
UPLOAD_SECRET=<64 random hex characters>
ALLOWED_ORIGINS=http://localhost:4000
```

Then run `npx wrangler dev --local` in `_worker/poc`, build the site with `POC_API=http://127.0.0.1:8787/api/poc npm run build`, and serve it on port 4000. **Rebuild with plain `npm run build` before committing.** `npm run check` refuses a local endpoint.

## Deploy (owner-approved only)

```sh
cd _worker/poc
npx wrangler r2 bucket create ccai-poc-private
npx wrangler kv namespace create POC_KV          # put the returned id in wrangler.toml
npx wrangler secret put UPLOAD_SECRET            # 32+ random characters
# optional:
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put TELEGRAM_BOT_TOKEN       # and set TELEGRAM_CHAT_ID in wrangler.toml
npx wrangler secret put RESEND_API_KEY           # and set MAIL_FROM / NOTIFY_EMAIL (verified addresses only)
```

1. In `wrangler.toml`:
   - set `ALLOWED_ORIGINS = "https://cc-ai.ir,https://www.cc-ai.ir"`;
   - set `POLICY_VERSION` to the privacy policy's date;
   - uncomment the route `cc-ai.ir/api/poc*`.
2. Run `npx wrangler deploy`.
3. Test with a real request, then delete the test objects from R2.
4. Build the site with `POC_API=https://cc-ai.ir/api/poc` (plus `POC_TURNSTILE_SITEKEY` if used), then `npm run check`, then review and publish.

Recommended right after deployment:

- R2 lifecycle rules for the retention period the owner decides, and for incomplete multipart uploads;
- R2 access limited to the staff who review requests.

## Reading requests

Cloudflare dashboard → R2 → `ccai-poc-private` → `requests/`. Or:

```sh
npx wrangler r2 object get ccai-poc-private/requests/<reference>.json --remote
```

Videos are under `videos/<reference>/`. Delete both on a deletion request.

## Rules

- Never commit secrets. `.dev.vars` and `.wrangler/` are git-ignored.
- Never log request data or video URLs (the code logs error messages and counts only).
- Never send a video as an attachment.
- Never return a reference before the record is saved.
