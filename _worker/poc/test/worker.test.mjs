// Unit tests for the PoC Worker with in-memory R2/KV mocks and a mocked fetch.
// Run: node _worker/poc/test/worker.test.mjs   (also part of `npm test`)
import worker, { validateSubmission, looksLikeVideo, makeToken, readToken, newReference, summaryText } from '../src/index.mjs';

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.error('FAIL', msg); } };

// ---------------------------------------------------------------- mocks
function mockR2({ failPut = false } = {}) {
  const objects = new Map(), uploads = new Map();
  return {
    objects, uploads,
    async put(key, value) { if (failPut) throw new Error('r2 down'); objects.set(key, typeof value === 'string' ? value : new Uint8Array(value)); return { key }; },
    async get(key) { if (!objects.has(key)) return null; const v = objects.get(key); return { json: async () => JSON.parse(v), size: v.length }; },
    async delete(key) { objects.delete(key); },
    async createMultipartUpload(key) { const uploadId = 'u' + uploads.size; uploads.set(uploadId, { key, parts: new Map(), aborted: false }); return { uploadId, key }; },
    resumeMultipartUpload(key, uploadId) {
      const u = uploads.get(uploadId);
      return {
        async uploadPart(n, bytes) { u.parts.set(n, new Uint8Array(bytes)); return { partNumber: n, etag: 'e' + n }; },
        async abort() { u.aborted = true; },
        async complete(parts) { const buf = parts.map((p) => u.parts.get(p.partNumber)); const size = buf.reduce((s, b) => s + b.length, 0); objects.set(key, new Uint8Array(size)); return { key, size }; },
      };
    },
  };
}
function mockKV() { const m = new Map(); return { m, async get(k) { return m.has(k) ? m.get(k) : null; }, async put(k, v) { m.set(k, v); } }; }

const calls = [];
globalThis.fetch = async (url, init) => {
  calls.push(String(url));
  if (String(url).includes('turnstile')) { const tok = init.body.get('response'); return new Response(JSON.stringify({ success: tok === 'good' })); }
  return new Response('{}', { status: 200 });
};

const SECRET = 'x'.repeat(40);
const env = (o = {}) => ({ UPLOAD_SECRET: SECRET, POC_BUCKET: mockR2(), POC_KV: mockKV(), ALLOWED_ORIGINS: 'https://cc-ai.ir', ...o });
const API = 'https://cc-ai.ir/api/poc';
let seq = 0;
const valid = (over = {}) => ({
  clientId: 'client-' + String(++seq).padStart(12, '0'), elapsedMs: 60000, hp: '',
  contact: { fullName: 'سارا محمدی', email: 'sara@example.com', country: 'IR', phone: '0912 123 4567', company: 'شرکت نمونه', role: 'مدیر فنی', website: 'example.com', industry: ['manufacturing', 'bogus'] },
  challenge: { challenge: 'کارگران بدون کلاه ایمنی وارد سالن تولید می‌شوند.', outcome: 'هشدار لحظه‌ای', target: '', process: ['human-monitoring'], impact: '' },
  video: { mode: 'later' },
  technical: { sources: ['cctv'], tasks: ['ppe', 'nope'], useCases: ['workplace-safety'], deployment: 'edge', context: '' },
  consent: { privacy: true, rights: true },
  ...over,
});
const post = (e, body, path = '', headers = {}) => worker.fetch(new Request(API + path, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://cc-ai.ir', 'cf-connecting-ip': '203.0.113.' + (seq % 200), ...headers }, body: JSON.stringify(body) }), e);
const rd = async (r) => ({ status: r.status, body: await r.json(), headers: r.headers });

// ---------------------------------------------------------------- validation
{
  const v = validateSubmission(valid());
  ok(!v.errors, 'valid submission accepted: ' + JSON.stringify(v.errors));
  ok(v.data.contact.phone === '+989121234567', 'phone normalised to E.164');
  ok(v.data.contact.website === 'https://example.com/', 'website gets https://');
  ok(JSON.stringify(v.data.contact.industry) === '["manufacturing"]', 'unknown industry dropped');
  ok(JSON.stringify(v.data.technical.tasks) === '["ppe"]', 'unknown task dropped');
}
{
  const e = validateSubmission({}).errors;
  for (const k of ['fullName', 'email', 'country', 'company', 'role', 'challenge', 'outcome', 'videoMode', 'consentPrivacy', 'consentRights']) ok(e[k], `missing ${k} rejected`);
}
ok(validateSubmission(valid({ contact: { ...valid().contact, email: 'not-an-email' } })).errors.email === 'invalid', 'bad email rejected');
ok(validateSubmission(valid({ contact: { ...valid().contact, phone: '0912' } })).errors.phone === 'invalid', 'short phone rejected');
ok(!validateSubmission(valid({ contact: { ...valid().contact, country: 'DE', phone: '01512 3456789' } })).errors, 'German mobile accepted');
ok(validateSubmission(valid({ challenge: { ...valid().challenge, challenge: 'کوتاه' } })).errors.challenge, 'too-short challenge rejected');
ok(validateSubmission(valid({ consent: { privacy: true, rights: false } })).errors.consentRights, 'rights consent required');
ok(validateSubmission(valid({ consent: { privacy: 'true', rights: true } })).errors.consentPrivacy, 'consent must be boolean true');
ok(validateSubmission(valid({ video: { mode: 'link', url: 'http://drive.example.com/x' } })).errors.videoUrl === 'https', 'http link rejected');
ok(validateSubmission(valid({ video: { mode: 'link', url: 'https://127.0.0.1/x' } })).errors.videoUrl === 'host', 'IP link rejected');
ok(validateSubmission(valid({ video: { mode: 'link', url: 'javascript:alert(1)' } })).errors.videoUrl, 'javascript: link rejected');
ok(!validateSubmission(valid({ video: { mode: 'link', url: 'https://drive.google.com/file/d/abc/view' } })).errors, 'https share link accepted');
ok(validateSubmission(valid({ video: { mode: 'upload', fileName: 'a.exe', fileSize: 10 } })).errors.video === 'type', 'exe rejected');
ok(validateSubmission(valid({ video: { mode: 'upload', fileName: 'a.mp4', fileSize: 1024 * 1024 * 1024 + 1 } })).errors.video === 'too_large', '>1 GB rejected');
ok(!validateSubmission(valid({ video: { mode: 'upload', fileName: 'گیت ۱.MP4', fileSize: 5000 } })).errors, 'Persian file name / upper-case extension accepted');

// ---------------------------------------------------------------- helpers
ok(/^POC-\d{6}-[2-9A-HJKMNP-TV-Z]{6}$/.test(newReference()), 'reference format');
{
  const t = await makeToken('POC-261215-ABCDEF', SECRET);
  ok(await readToken('Bearer ' + t, SECRET) === 'POC-261215-ABCDEF', 'token round-trip');
  ok(await readToken('Bearer ' + t.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')), SECRET) === null, 'tampered token rejected');
  ok(await readToken('Bearer ' + t, 'y'.repeat(40)) === null, 'token with other secret rejected');
  ok(await readToken('Bearer ' + t, SECRET, Date.now() + 7 * 3600 * 1000) === null, 'expired token rejected');
}
{
  const mp4 = new Uint8Array(32); mp4.set([0, 0, 0, 24, ...new TextEncoder().encode('ftypisom')]);
  const mkv = new Uint8Array(32); mkv.set([0x1a, 0x45, 0xdf, 0xa3]);
  const avi = new Uint8Array(32); avi.set(new TextEncoder().encode('RIFF\0\0\0\0AVI '));
  ok(looksLikeVideo(mp4.buffer, 'mp4') && looksLikeVideo(mp4.buffer, 'mov'), 'mp4/mov signature');
  ok(looksLikeVideo(mkv.buffer, 'mkv') && looksLikeVideo(mkv.buffer, 'webm'), 'mkv/webm signature');
  ok(looksLikeVideo(avi.buffer, 'avi'), 'avi signature');
  ok(!looksLikeVideo(new TextEncoder().encode('<html>hello world!').buffer, 'mp4'), 'html renamed to mp4 rejected');
}

// ---------------------------------------------------------------- HTTP flow
{
  const e = env();
  const r = await rd(await post(e, valid()));
  ok(r.status === 201 && /^POC-/.test(r.body.reference), 'submit -> 201 + reference');
  ok(e.POC_BUCKET.objects.has(`requests/${r.body.reference}.json`), 'record stored in private bucket');
  ok(r.headers.get('access-control-allow-origin') === 'https://cc-ai.ir', 'CORS for allowed origin');
  ok(!r.body.upload, 'no upload info for "later"');
  const stored = JSON.parse(e.POC_BUCKET.objects.get(`requests/${r.body.reference}.json`));
  ok(stored.contact.phone === '+989121234567' && stored.consent.rights === true, 'stored record normalised');
  ok(![...e.POC_KV.m.keys()].some((k) => k.includes('203.0.113')), 'raw IP not stored in KV');
}
{
  const e = env(); const b = valid();
  const a = await rd(await post(e, b)); const d = await rd(await post(e, b));
  ok(a.body.reference === d.body.reference && d.body.duplicate === true, 'duplicate submit returns same reference');
  ok([...e.POC_BUCKET.objects.keys()].filter((k) => k.startsWith('requests/')).length === 1, 'duplicate creates no second record');
}
{
  const e = env();
  ok((await post(e, { ...valid(), hp: 'http://spam' })).status === 400, 'honeypot rejected');
  ok((await post(e, { ...valid(), elapsedMs: 900 })).status === 400, 'too-fast submit rejected');
  ok((await post(e, { ...valid(), clientId: 'x' })).status === 400, 'missing client id rejected');
  const bad = await rd(await post(e, valid({ contact: { ...valid().contact, email: 'x' } })));
  ok(bad.status === 422 && bad.body.fields.email === 'invalid', 'invalid -> 422 with field errors');
  ok([...e.POC_BUCKET.objects.keys()].length === 0, 'nothing stored for rejected submissions');
}
{
  const e = env({ TURNSTILE_SECRET: 'ts' });
  ok((await post(e, { ...valid(), turnstile: 'bad' })).status === 403, 'Turnstile failure -> 403');
  ok((await post(e, { ...valid(), turnstile: 'good' })).status === 201, 'Turnstile success -> 201');
}
{
  const e = env({ RATE_LIMIT_PER_HOUR: '2' });
  const ipH = { 'cf-connecting-ip': '198.51.100.7' };
  const s = [];
  for (let i = 0; i < 3; i++) s.push((await post(e, valid(), '', ipH)).status);
  ok(s.join() === '201,201,429', 'rate limit per IP: ' + s.join());
}
{
  const e = env({ POC_BUCKET: mockR2({ failPut: true }) });
  const r = await rd(await post(e, valid()));
  ok(r.status === 500 && !r.body.reference, 'storage failure -> 500 and NO reference');
}
{
  const e = env({ UPLOAD_SECRET: '' });
  ok((await post(e, valid())).status === 503, 'unconfigured backend -> 503');
}
{
  const r = await worker.fetch(new Request(API, { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }), env());
  ok(r.status === 403 && !r.headers.get('access-control-allow-origin'), 'preflight from other origin refused');
}

// ---------------------------------------------------------------- notifications
{
  calls.length = 0;
  const e = env({ TELEGRAM_BOT_TOKEN: 'tg', TELEGRAM_CHAT_ID: '1', RESEND_API_KEY: 're', MAIL_FROM: 'CCAI <poc@example.com>', NOTIFY_EMAIL: 'team@example.com' });
  await post(e, valid({ video: { mode: 'link', url: 'https://drive.google.com/file/d/secret123/view' } }));
  ok(calls.filter((u) => u.includes('api.telegram.org')).length === 1, 'telegram notified once');
  ok(calls.filter((u) => u.includes('api.resend.com')).length === 1, 'internal email only (applicant confirmation off by default)');
  calls.length = 0;
  await post(env(), valid());
  ok(calls.length === 0, 'no notifications when not configured');
  const rec = { reference: 'POC-1', receivedAt: 'now', ...validateSubmission(valid({ video: { mode: 'link', url: 'https://drive.google.com/file/d/secret123/view' } })).data };
  ok(!summaryText(rec, { includeLink: false }).includes('secret123') && summaryText(rec, { includeLink: false }).includes('drive.google.com'), 'Telegram text shows link host only');
  ok(summaryText(rec, { includeLink: true }).includes('secret123'), 'internal email carries full link');
}

// ---------------------------------------------------------------- chunked upload
{
  const e = env();
  const CH = 8 * 1024 * 1024, size = CH * 2 + 1234;
  const file = new Uint8Array(size); file.set([0, 0, 0, 24, ...new TextEncoder().encode('ftypmp42')]);
  const r = await rd(await post(e, valid({ video: { mode: 'upload', fileName: 'gate.mp4', fileSize: size } })));
  ok(r.status === 201 && r.body.upload && r.body.upload.parts === 3 && r.body.upload.chunkSize === CH, 'upload session issued (3 parts)');
  const auth = { authorization: 'Bearer ' + r.body.upload.token, origin: 'https://cc-ai.ir' };
  const put = (n, bytes, h = auth) => worker.fetch(new Request(`${API}/upload?part=${n}`, { method: 'PUT', headers: h, body: bytes }), e);
  ok((await put(1, file.slice(0, CH), { origin: 'https://cc-ai.ir' })).status === 401, 'chunk without token -> 401');
  ok((await put(1, file.slice(0, 100))).status === 400, 'wrong chunk size -> 400');
  ok((await put(1, file.slice(0, CH))).status === 200, 'part 1 ok');
  const early = await worker.fetch(new Request(`${API}/upload/complete`, { method: 'POST', headers: auth }), e);
  ok(early.status === 409, 'complete before all parts -> 409');
  ok((await put(2, file.slice(CH, 2 * CH))).status === 200, 'part 2 ok');
  const st = await rd(await worker.fetch(new Request(`${API}/upload/status`, { headers: auth }), e));
  ok(JSON.stringify(st.body.partsDone) === '[1,2]' && st.body.complete === false, 'status reports parts for resume');
  ok((await put(3, file.slice(2 * CH))).status === 200, 'last part ok');
  const done = await rd(await worker.fetch(new Request(`${API}/upload/complete`, { method: 'POST', headers: auth }), e));
  ok(done.status === 200 && done.body.complete === true, 'upload completed');
  const rec = JSON.parse(e.POC_BUCKET.objects.get(`requests/${r.body.reference}.json`));
  ok(rec.video.file.status === 'complete' && !rec.video.file.uploadId && e.POC_BUCKET.objects.get(rec.video.file.key).length === size, 'record marks video complete; object size matches');
  ok(rec.video.file.key === `videos/${r.body.reference}/original.mp4`, 'video key derived from reference, not user file name');
}
{
  const e = env();
  const CH = 8 * 1024 * 1024;
  const r = await rd(await post(e, valid({ video: { mode: 'upload', fileName: 'fake.mp4', fileSize: 1000 } })));
  const res = await worker.fetch(new Request(`${API}/upload?part=1`, { method: 'PUT', headers: { authorization: 'Bearer ' + r.body.upload.token }, body: new TextEncoder().encode('<html>'.padEnd(1000, 'x')) }), e);
  ok(res.status === 415, 'non-video content rejected on first chunk');
  const rec = JSON.parse(e.POC_BUCKET.objects.get(`requests/${r.body.reference}.json`));
  ok(rec.video.file.status === 'rejected' && [...e.POC_BUCKET.uploads.values()][0].aborted, 'multipart aborted, record marked rejected');
  ok(CH > 0, 'noop');
}

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
