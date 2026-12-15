// =====================================================================================
// CCAI PoC request backend — Cloudflare Worker (NOT deployed; needs owner approval).
//
// Routes (mount on the site's own domain, e.g. https://cc-ai.ir/api/poc*):
//   POST /api/poc                  submit a request (JSON)        -> { reference, upload? }
//   GET  /api/poc/upload/status    upload progress (Bearer token) -> { partsDone, complete }
//   PUT  /api/poc/upload?part=N    upload one chunk (Bearer token, body = bytes)
//   POST /api/poc/upload/complete  finish the upload (Bearer token)
//
// Bindings (wrangler.toml): POC_BUCKET (private R2 bucket), POC_KV (KV namespace).
// Secrets (wrangler secret put): UPLOAD_SECRET (required), TURNSTILE_SECRET, TELEGRAM_BOT_TOKEN,
//   RESEND_API_KEY. Vars: ALLOWED_ORIGINS, TELEGRAM_CHAT_ID, NOTIFY_EMAIL, MAIL_FROM,
//   SEND_APPLICANT_CONFIRMATION, RATE_LIMIT_PER_HOUR.
// Nothing secret is ever sent to the browser. Videos and requests are stored only in the
// private bucket; the bucket must NOT have public access or a public r2.dev URL enabled.
// =====================================================================================

import { pocLimits as L, pocIndustries, pocCurrentProcess, pocSources, pocTasks, pocUseCases, pocDeployment, pocVideoModes, ids } from '../../../_src/content/poc.mjs';
import { countries, checkMobile } from '../../../_src/content/countries.mjs';

const COUNTRIES = countries();
const CHUNK = L.chunkMB * 1024 * 1024;
const MAX_BYTES = L.maxVideoMB * 1024 * 1024;
const TOKEN_TTL_S = 6 * 3600;
const IDEMPOTENCY_TTL_S = 24 * 3600;
const enc = new TextEncoder();

// ---------------------------------------------------------------- helpers
const json = (data, status, cors) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors } });
const fail = (status, code, cors, fields) => json({ ok: false, error: code, ...(fields ? { fields } : {}) }, status, cors);

function corsHeaders(request, env) {
  const origin = request.headers.get('origin');
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return {};
  return { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST, PUT, OPTIONS', 'access-control-allow-headers': 'content-type, authorization', 'access-control-max-age': '600', vary: 'origin' };
}

const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
async function sha256(data) { return b64url(await crypto.subtle.digest('SHA-256', enc.encode(data))); }
function safeEqual(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

export async function makeToken(ref, secret, now = Date.now()) {
  const payload = `${ref}.${Math.floor(now / 1000) + TOKEN_TTL_S}`;
  return `${payload}.${await hmac(secret, payload)}`;
}
export async function readToken(header, secret, now = Date.now()) {
  const m = /^Bearer ([A-Z0-9-]+)\.(\d+)\.([A-Za-z0-9_-]+)$/.exec(header || '');
  if (!m) return null;
  const [, ref, exp, sig] = m;
  if (Number(exp) * 1000 < now) return null;
  if (!safeEqual(sig, await hmac(secret, `${ref}.${exp}`))) return null;
  return ref;
}

// Reference: POC-YYMMDD-XXXXXX (Crockford base32, no 0/O/1/I confusion).
export function newReference(now = new Date()) {
  const alphabet = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  const r = crypto.getRandomValues(new Uint8Array(6));
  const d = now.toISOString().slice(2, 10).replace(/-/g, '');
  return `POC-${d}-${[...r].map((x) => alphabet[x % alphabet.length]).join('')}`;
}

const str = (v, max) => (typeof v === 'string' ? v.normalize('NFC').replace(/\u0000/g, '').trim().slice(0, max + 1) : '');
const list = (v, allowed) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && allowed.includes(x)))] : []);
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

function httpsUrl(v, max) {
  const s = str(v, max);
  if (!s) return { value: '' };
  if (s.length > max) return { error: 'too_long' };
  let u; try { u = new URL(s); } catch { return { error: 'invalid' }; }
  if (u.protocol !== 'https:') return { error: 'https' };
  const h = u.hostname;
  if (h === 'localhost' || /^[\d.]+$/.test(h) || h.includes(':') || !h.includes('.') || u.username || u.password) return { error: 'host' };
  return { value: u.toString() };
}

// ---------------------------------------------------------------- validation (server-side, authoritative)
export function validateSubmission(body) {
  const errors = {};
  const T = L.text;
  const need = (k, v, max, min = 1) => { if (!v || v.length < min) errors[k] = 'required'; else if (v.length > max) errors[k] = 'too_long'; };

  const c = body.contact || {}, ch = body.challenge || {}, v = body.video || {}, t = body.technical || {}, cs = body.consent || {};
  const fullName = str(c.fullName, T.fullName); need('fullName', fullName, T.fullName, 2);
  const email = str(c.email, T.email).toLowerCase();
  if (!email) errors.email = 'required'; else if (email.length > T.email || !EMAIL_RE.test(email)) errors.email = 'invalid';
  const country = str(c.country, 2).toUpperCase();
  const phone = str(c.phone, 40);
  let e164 = '';
  if (!COUNTRIES.some((x) => x.iso === country)) errors.country = 'required';
  else if (!phone) errors.phone = 'required';
  else { const r = checkMobile(country, phone, COUNTRIES); if (r.ok) e164 = r.e164; else errors.phone = 'invalid'; }
  const company = str(c.company, T.company); need('company', company, T.company);
  const role = str(c.role, T.role); need('role', role, T.role);
  const site = httpsUrl(c.website && !/^https?:\/\//i.test(c.website) ? `https://${c.website}` : c.website, T.website);
  if (site.error) errors.website = site.error;
  const industry = list(c.industry, ids(pocIndustries));

  const challenge = str(ch.challenge, T.challenge); need('challenge', challenge, T.challenge, L.minChallenge);
  const outcome = str(ch.outcome, T.outcome); need('outcome', outcome, T.outcome, 3);
  const target = str(ch.target, T.target); if (target.length > T.target) errors.target = 'too_long';
  const process = list(ch.process, ids(pocCurrentProcess));
  const impact = str(ch.impact, T.impact); if (impact.length > T.impact) errors.impact = 'too_long';

  const mode = pocVideoModes.includes(v.mode) ? v.mode : '';
  if (!mode) errors.videoMode = 'required';
  let file = null, link = '';
  if (mode === 'upload') {
    const name = str(v.fileName, 200), size = Number(v.fileSize);
    const ext = (name.toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';
    if (!name || !L.videoExt.includes(ext)) errors.video = 'type';
    else if (!Number.isInteger(size) || size <= 0) errors.video = 'required';
    else if (size > MAX_BYTES) errors.video = 'too_large';
    else file = { name: name.replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(0, 120), size, ext };
  } else if (mode === 'link') {
    const u = httpsUrl(v.url, T.videoUrl);
    if (!u.value && !u.error) errors.videoUrl = 'required'; else if (u.error) errors.videoUrl = u.error; else link = u.value;
  }

  const technical = {
    sources: list(t.sources, ids(pocSources)),
    tasks: list(t.tasks, ids(pocTasks)),
    useCases: list(t.useCases, ids(pocUseCases)),
    deployment: ids(pocDeployment).includes(t.deployment) ? t.deployment : '',
    context: str(t.context, T.context),
  };
  if (technical.context.length > T.context) errors.context = 'too_long';

  if (cs.privacy !== true) errors.consentPrivacy = 'required';
  if (cs.rights !== true) errors.consentRights = 'required';

  if (Object.keys(errors).length) return { errors };
  return {
    data: {
      contact: { fullName, email, country, phone: e164, company, role, website: site.value || '', industry },
      challenge: { challenge, outcome, target, process, impact },
      video: { mode, ...(file ? { file } : {}), ...(link ? { link } : {}) },
      technical,
      consent: { privacy: true, rights: true },
    },
  };
}

// Container signatures for the allowed formats (first bytes of the first chunk).
export function looksLikeVideo(bytes, ext) {
  const b = new Uint8Array(bytes.slice(0, 16));
  const ascii = (from, to) => String.fromCharCode(...b.slice(from, to));
  if (['mp4', 'm4v', 'mov'].includes(ext)) return ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(ascii(4, 8));
  if (['mkv', 'webm'].includes(ext)) return b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3;
  if (ext === 'avi') return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'AVI ';
  return false;
}

// ---------------------------------------------------------------- anti-spam
async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true; // not configured: rely on honeypot, timing and rate limit
  if (!token) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET); form.append('response', token); if (ip) form.append('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    return (await r.json()).success === true;
  } catch { return false; }
}

async function rateLimited(env, ip) {
  const limit = Number(env.RATE_LIMIT_PER_HOUR || 5);
  const key = `rl:${await sha256(`${ip}|${env.UPLOAD_SECRET}`)}:${Math.floor(Date.now() / 3600000)}`; // IP is hashed, never stored
  const n = Number((await env.POC_KV.get(key)) || 0);
  if (n >= limit) return true;
  await env.POC_KV.put(key, String(n + 1), { expirationTtl: 3700 });
  return false;
}

// ---------------------------------------------------------------- notifications (optional; never block a stored request)
const label = (listDef, id) => (listDef.find((x) => x[0] === id) || [id, id])[1];
export function summaryText(rec, { includeLink = true } = {}) {
  const c = rec.contact, ch = rec.challenge, t = rec.technical, v = rec.video;
  const video = v.mode === 'upload' ? `فایل: ${v.file.name} (${(v.file.size / 1048576).toFixed(1)} MB) — ${v.file.status === 'complete' ? 'دریافت شد' : 'در حال بارگذاری'}`
    : v.mode === 'link' ? `لینک امن: ${includeLink ? v.link : new URL(v.link).hostname + ' (لینک کامل در پرونده)'}` : 'بعداً ارسال می‌شود';
  return [
    `درخواست PoC جدید — ${rec.reference}`,
    `زمان: ${rec.receivedAt}`,
    '',
    `نام: ${c.fullName}`, `ایمیل: ${c.email}`, `موبایل: ${c.phone} (${c.country})`, `شرکت: ${c.company}`, `سمت: ${c.role}`,
    c.website ? `وب‌سایت: ${c.website}` : '',
    c.industry.length ? `صنعت: ${c.industry.map((x) => label(pocIndustries, x)).join('، ')}` : '',
    '', `چالش: ${ch.challenge}`, `خروجی موردنظر: ${ch.outcome}`,
    ch.target ? `اشیاء/رخدادها: ${ch.target}` : '',
    ch.process.length ? `روش فعلی پایش: ${ch.process.map((x) => label(pocCurrentProcess, x)).join('، ')}` : '',
    ch.impact ? `اثر کسب‌وکاری: ${ch.impact}` : '',
    '', `ویدیو: ${video}`,
    t.tasks.length ? `وظایف هوش مصنوعی: ${t.tasks.map((x) => label(pocTasks, x)).join('، ')}` : '',
    t.useCases.length ? `کاربردها: ${t.useCases.map((x) => label(pocUseCases, x)).join('، ')}` : '',
    t.sources.length ? `منبع تصویر: ${t.sources.map((x) => label(pocSources, x)).join('، ')}` : '',
    t.deployment ? `معماری: ${label(pocDeployment, t.deployment)}` : '',
    t.context ? `توضیحات فنی: ${t.context}` : '',
  ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
}

async function notify(env, rec, kind = 'new') {
  const jobs = [];
  const text = kind === 'new' ? summaryText(rec, { includeLink: false }) : `ویدیوی درخواست ${rec.reference} کامل دریافت شد (${(rec.video.file.size / 1048576).toFixed(1)} MB).`;
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: text.slice(0, 4000), disable_web_page_preview: true }) }));
  }
  if (env.RESEND_API_KEY && env.MAIL_FROM && env.NOTIFY_EMAIL) {
    const send = (to, subject, body, replyTo) => fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text: body, ...(replyTo ? { reply_to: replyTo } : {}) }) });
    if (kind === 'new') {
      jobs.push(send(env.NOTIFY_EMAIL, `درخواست PoC ${rec.reference} — ${rec.contact.company}`, summaryText(rec, { includeLink: true }), rec.contact.email));
      if (env.SEND_APPLICANT_CONFIRMATION === 'true') {
        jobs.push(send(rec.contact.email, `درخواست PoC شما دریافت شد — ${rec.reference}`, `${rec.contact.fullName} گرامی،\n\nدرخواست اجرای پایلوت (PoC) شما با شماره پیگیری ${rec.reference} دریافت شد. تیم CCAI درخواست را از نظر امکان‌پذیری فنی بررسی می‌کند و با شما تماس می‌گیرد. ثبت درخواست به معنای پذیرش یا اجرای رایگان PoC نیست.\n\nCCAI — هوش مصنوعی مداربسته\nhttps://cc-ai.ir/`));
      }
    } else jobs.push(send(env.NOTIFY_EMAIL, `ویدیوی ${rec.reference} دریافت شد`, text));
  }
  const res = await Promise.allSettled(jobs);
  const failed = res.filter((r) => r.status === 'rejected' || !r.value.ok).length;
  if (failed) console.error(`notify: ${failed}/${jobs.length} channel(s) failed for ${rec.reference}`); // no personal data in logs
  return { sent: jobs.length - failed, failed };
}

// ---------------------------------------------------------------- storage
const recKey = (ref) => `requests/${ref}.json`;
async function loadRecord(env, ref) { const o = await env.POC_BUCKET.get(recKey(ref)); return o ? o.json() : null; }
async function saveRecord(env, rec) { await env.POC_BUCKET.put(recKey(rec.reference), JSON.stringify(rec, null, 1), { httpMetadata: { contentType: 'application/json' } }); }

// ---------------------------------------------------------------- handlers
async function submit(request, env, cors, ctx) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) return fail(415, 'content_type', cors);
  const raw = await request.text();
  if (raw.length > 64 * 1024) return fail(413, 'too_large', cors);
  let body; try { body = JSON.parse(raw); } catch { return fail(400, 'bad_json', cors); }

  // bots: honeypot filled or form submitted faster than a human could -> pretend nothing (no reference issued)
  if (body.hp) return fail(400, 'rejected', cors);
  if (!Number.isFinite(body.elapsedMs) || body.elapsedMs < L.minFillSeconds * 1000) return fail(400, 'too_fast', cors);

  const clientId = typeof body.clientId === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(body.clientId) ? body.clientId : null;
  if (!clientId) return fail(400, 'client_id', cors);
  const idemKey = `idem:${clientId}`;
  const prior = await env.POC_KV.get(idemKey);
  if (prior) { // duplicate click / retry: return the same reference (and a fresh upload token if still uploading)
    const rec = await loadRecord(env, prior);
    if (rec) return json({ ok: true, reference: rec.reference, duplicate: true, ...(await uploadInfo(env, rec, request)) }, 200, cors);
  }

  const ip = request.headers.get('cf-connecting-ip') || '';
  if (!(await verifyTurnstile(env, body.turnstile, ip))) return fail(403, 'verification', cors);
  if (await rateLimited(env, ip || 'unknown')) return fail(429, 'rate_limited', cors);

  const v = validateSubmission(body);
  if (v.errors) return fail(422, 'invalid', cors, v.errors);

  const reference = newReference();
  const rec = { reference, receivedAt: new Date().toISOString(), ...v.data, meta: { policy: env.POLICY_VERSION || 'unversioned', lang: 'fa' } };
  if (rec.video.mode === 'upload') {
    const key = `videos/${reference}/original.${rec.video.file.ext}`;
    const mp = await env.POC_BUCKET.createMultipartUpload(key, { httpMetadata: { contentType: 'application/octet-stream', contentDisposition: 'attachment' } });
    rec.video.file = { ...rec.video.file, key, uploadId: mp.uploadId, parts: [], status: 'uploading' };
  }
  await saveRecord(env, rec); // only after this succeeds does the visitor get a reference
  await env.POC_KV.put(idemKey, reference, { expirationTtl: IDEMPOTENCY_TTL_S });
  const n = notify(env, rec, 'new');
  if (ctx && ctx.waitUntil) ctx.waitUntil(n); else await n;
  return json({ ok: true, reference, ...(await uploadInfo(env, rec, request)) }, 201, cors);
}

async function uploadInfo(env, rec, request) {
  if (rec.video.mode !== 'upload' || rec.video.file.status === 'complete') return {};
  const base = new URL(request.url); base.search = '';
  base.pathname = base.pathname.replace(/\/?$/, '').replace(/\/upload.*$/, '') + '/upload';
  return { upload: { url: base.toString(), token: await makeToken(rec.reference, env.UPLOAD_SECRET), chunkSize: CHUNK, parts: Math.ceil(rec.video.file.size / CHUNK), partsDone: rec.video.file.parts.map((p) => p.partNumber) } };
}

async function authUpload(request, env, cors) {
  const ref = await readToken(request.headers.get('authorization'), env.UPLOAD_SECRET);
  if (!ref) return { error: fail(401, 'token', cors) };
  const rec = await loadRecord(env, ref);
  if (!rec || rec.video.mode !== 'upload') return { error: fail(404, 'not_found', cors) };
  return { rec };
}

async function uploadPart(request, env, cors) {
  const { rec, error } = await authUpload(request, env, cors); if (error) return error;
  const f = rec.video.file;
  if (f.status === 'complete') return json({ ok: true, complete: true }, 200, cors);
  const part = Number(new URL(request.url).searchParams.get('part'));
  const total = Math.ceil(f.size / CHUNK);
  if (!Number.isInteger(part) || part < 1 || part > total) return fail(400, 'part', cors);
  const expected = part < total ? CHUNK : f.size - CHUNK * (total - 1);
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength !== expected) return fail(400, 'part_size', cors);
  if (part === 1 && !looksLikeVideo(bytes, f.ext)) {
    await env.POC_BUCKET.resumeMultipartUpload(f.key, f.uploadId).abort().catch(() => {});
    rec.video.file = { ...f, status: 'rejected' }; await saveRecord(env, rec);
    return fail(415, 'not_video', cors);
  }
  const up = await env.POC_BUCKET.resumeMultipartUpload(f.key, f.uploadId).uploadPart(part, bytes);
  // Re-read before writing to keep parts from concurrent chunks (client sends sequentially; this is a safety net).
  const fresh = await loadRecord(env, rec.reference);
  const parts = fresh.video.file.parts.filter((p) => p.partNumber !== part).concat({ partNumber: part, etag: up.etag });
  fresh.video.file.parts = parts.sort((a, b) => a.partNumber - b.partNumber);
  await saveRecord(env, fresh);
  return json({ ok: true, partsDone: fresh.video.file.parts.map((p) => p.partNumber), parts: total }, 200, cors);
}

async function uploadStatus(request, env, cors) {
  const { rec, error } = await authUpload(request, env, cors); if (error) return error;
  const f = rec.video.file;
  return json({ ok: true, complete: f.status === 'complete', status: f.status, partsDone: f.parts.map((p) => p.partNumber), parts: Math.ceil(f.size / CHUNK) }, 200, cors);
}

async function uploadComplete(request, env, cors, ctx) {
  const { rec, error } = await authUpload(request, env, cors); if (error) return error;
  const f = rec.video.file;
  if (f.status === 'complete') return json({ ok: true, complete: true, reference: rec.reference }, 200, cors);
  const total = Math.ceil(f.size / CHUNK);
  if (f.parts.length !== total) return fail(409, 'incomplete', cors);
  const obj = await env.POC_BUCKET.resumeMultipartUpload(f.key, f.uploadId).complete(f.parts);
  if (obj.size !== f.size) { await env.POC_BUCKET.delete(f.key); return fail(409, 'size_mismatch', cors); }
  rec.video.file = { name: f.name, size: f.size, ext: f.ext, key: f.key, status: 'complete', completedAt: new Date().toISOString() };
  await saveRecord(env, rec);
  const n = notify(env, rec, 'video');
  if (ctx && ctx.waitUntil) ctx.waitUntil(n); else await n;
  return json({ ok: true, complete: true, reference: rec.reference }, 200, cors);
}

export default {
  async fetch(request, env, ctx) {
    const cors = corsHeaders(request, env);
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/poc')) return new Response('Not found', { status: 404 });
    if (request.method === 'OPTIONS') return new Response(null, { status: cors['access-control-allow-origin'] ? 204 : 403, headers: cors });
    if (!env.UPLOAD_SECRET || env.UPLOAD_SECRET.length < 32 || !env.POC_BUCKET || !env.POC_KV) return fail(503, 'not_configured', cors);
    try {
      if (pathname === '/api/poc' && request.method === 'POST') return await submit(request, env, cors, ctx);
      if (pathname === '/api/poc/upload' && request.method === 'PUT') return await uploadPart(request, env, cors);
      if (pathname === '/api/poc/upload/status' && request.method === 'GET') return await uploadStatus(request, env, cors);
      if (pathname === '/api/poc/upload/complete' && request.method === 'POST') return await uploadComplete(request, env, cors, ctx);
      return fail(405, 'method', cors);
    } catch (e) {
      console.error('poc error', e && e.message); // message only; no request data
      return fail(500, 'server', cors);
    }
  },
};
