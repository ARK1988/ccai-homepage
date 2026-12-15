// CCAI PoC request form. Talks only to the CCAI backend set in data-endpoint (see _worker/poc).
// No secrets here. A success message is shown ONLY after the backend has stored the request and
// returned a reference; upload progress reflects real bytes acknowledged by the server.
const form = document.getElementById('poc-form');
if (form) {
  const $ = (s, r = form) => r.querySelector(s);
  const $$ = (s, r = form) => [...r.querySelectorAll(s)];
  const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const toLatin = (s) => String(s).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const endpoint = form.dataset.endpoint;
  const MAX = Number(form.dataset.maxMb) * 1024 * 1024;
  const EXT = form.dataset.ext.split(',');
  const MIN_CHALLENGE = Number(form.dataset.minChallenge);
  const started = Date.now();
  const steps = $$('.poc-step');
  const tabs = $$('[data-step-tab]');
  const errBox = $('#poc-errors');
  const status = $('#poc-status');
  let current = 1;
  let clientId = null;   // stable per submission attempt -> backend de-duplicates double clicks/retries
  let pending = null;    // { reference, upload, file } when a video upload still has to finish

  // ---------------------------------------------------------------- messages
  const MSG = {
    fullName: 'نام و نام خانوادگی را وارد کنید.',
    email: 'یک ایمیل معتبر وارد کنید.',
    country: 'کشور یا منطقه شماره موبایل را انتخاب کنید.',
    phone: 'شماره موبایل معتبر وارد کنید (بدون کد بین‌المللی).',
    company: 'نام شرکت یا سازمان را وارد کنید.',
    role: 'سمت یا نقش خود را وارد کنید.',
    website: 'نشانی وب‌سایت معتبر نیست (با https:// شروع شود).',
    challenge: `چالش را دست‌کم در ${fa(MIN_CHALLENGE)} نویسه توضیح دهید.`,
    outcome: 'نتیجه موردنظر را بنویسید.',
    videoMode: 'روش اشتراک ویدئو را انتخاب کنید.',
    video: 'یک فایل ویدئو انتخاب کنید یا روش دیگری برگزینید.',
    videoType: 'قالب فایل پشتیبانی نمی‌شود. MP4، MOV، WebM، MKV یا AVI انتخاب کنید.',
    videoSize: `حجم فایل بیش از حد مجاز است. برای فایل‌های بزرگ‌تر گزینه «اشتراک لینک امن» را انتخاب کنید.`,
    videoUrl: 'یک لینک امن معتبر که با https:// شروع می‌شود وارد کنید.',
    consentPrivacy: 'برای ارسال، موافقت با سیاست حریم خصوصی لازم است.',
    consentRights: 'برای ارسال، تأیید مجوز اشتراک ویدئو و اطلاعات لازم است.',
    target: 'متن طولانی‌تر از حد مجاز است.', impact: 'متن طولانی‌تر از حد مجاز است.', context: 'متن طولانی‌تر از حد مجاز است.',
  };
  const FIELD_STEP = { fullName: 1, email: 1, country: 1, phone: 1, company: 1, role: 1, website: 1, challenge: 2, outcome: 2, target: 2, impact: 2, videoMode: 3, video: 3, videoUrl: 3, context: 4, consentPrivacy: 5, consentRights: 5 };
  const FIELD_INPUT = { fullName: '#f-name', email: '#f-email', country: '#f-country', phone: '#f-phone', company: '#f-company', role: '#f-role', website: '#f-website', challenge: '#f-challenge', outcome: '#f-outcome', target: '#f-target', impact: '#f-impact', videoMode: 'input[name="videoMode"]', video: '#f-video', videoUrl: '#f-url', context: '#f-context', consentPrivacy: '#f-consent', consentRights: '#f-rights' };

  // ---------------------------------------------------------------- country + phone
  const sel = $('#f-country'), q = $('#f-country-q'), phone = $('#f-phone');
  const allOpts = [...sel.options].map((o) => o.cloneNode(true));
  const cur = () => allOpts.find((o) => o.value === sel.value);
  const syncDial = () => {
    const o = cur(); if (!o) return;
    $('#f-dial').textContent = '+' + o.dataset.dial;
    $('#f-phone-ex').textContent = o.dataset.ex.replace(/(\d{3})(?=\d{3,})/g, '$1 ').trim() || '—';
  };
  q.addEventListener('input', () => {
    const t = toLatin(q.value.trim().toLowerCase()).replace(/^\+/, '');
    const keep = sel.value;
    const match = allOpts.filter((o) => !t || o.dataset.s.includes(t) || o.dataset.dial === t);
    sel.replaceChildren(...(match.length ? match : allOpts).map((o) => o.cloneNode(true)));
    sel.value = match.some((o) => o.value === keep) ? keep : (match[0] || allOpts[0]).value;
    syncDial();
  });
  sel.addEventListener('change', syncDial);
  syncDial();
  // Returns the national significant number (truthy) when valid, '' otherwise.
  const checkPhone = () => {
    const o = cur(); if (!o) return '';
    let d = toLatin(phone.value).replace(/[\s().-]/g, '');
    if (d.startsWith('+')) { if (!d.startsWith('+' + o.dataset.dial)) return ''; d = d.slice(1 + o.dataset.dial.length); }
    else if (d.startsWith('00' + o.dataset.dial)) d = d.slice(2 + o.dataset.dial.length);
    if (!/^\d+$/.test(d)) return '';
    const lens = o.dataset.len.split('.').map(Number);
    if (o.dataset.trunk && d.startsWith(o.dataset.trunk) && !lens.includes(d.length)) d = d.slice(o.dataset.trunk.length);
    return lens.includes(d.length) ? d : '';
  };

  // ---------------------------------------------------------------- searchable multi-selects
  for (const box of $$('[data-msel]')) {
    const search = $('.msel-search', box), opts = $$('.msel-opt', box), empty = $('.msel-empty', box), count = $('.msel-count', box);
    search.addEventListener('input', () => {
      const t = search.value.trim().toLowerCase(); let n = 0;
      for (const o of opts) { const show = !t || o.dataset.s.includes(t); o.hidden = !show; n += show; }
      empty.hidden = n > 0;
    });
    search.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    const upd = () => { const n = opts.filter((o) => o.querySelector('input').checked).length; count.textContent = n ? `${fa(n)} مورد انتخاب شده است.` : 'موردی انتخاب نشده است.'; };
    box.addEventListener('change', upd); box._upd = upd; upd();
  }

  // ---------------------------------------------------------------- prefill from links (?cap=, ?useCase=, ?industry=, ?task=, ?deployment=)
  const params = new URLSearchParams(location.search);
  const many = (k) => params.getAll(k).flatMap((v) => v.split(',')).map((v) => v.trim()).filter(Boolean);
  for (const c of many('cap')) $$(`input[name="tasks"][data-cap="${CSS.escape(c)}"]`).slice(0, 1).forEach((i) => { i.checked = true; });
  for (const [p, n] of [['task', 'tasks'], ['useCase', 'useCases'], ['industry', 'industry']]) for (const v of many(p)) { const i = $(`input[name="${n}"][value="${CSS.escape(v)}"]`); if (i) i.checked = true; }
  const dep = params.get('deployment'); if (dep) { const i = $(`input[name="deployment"][value="${CSS.escape(dep)}"]`); if (i) i.checked = true; }
  $$('[data-msel]').forEach((b) => b._upd && b._upd());

  // ---------------------------------------------------------------- video modes + file checks
  const mode = () => ($('input[name="videoMode"]:checked') || {}).value || '';
  const syncMode = () => {
    $$('.vpanel').forEach((p) => { p.hidden = p.dataset.mode !== mode(); });
    $$('.vmode').forEach((l) => { const i = l.querySelector('input'); l.classList.toggle('is-checked', i.checked); l.classList.toggle('is-disabled', i.disabled); });
  };
  $$('input[name="videoMode"]').forEach((r) => r.addEventListener('change', () => { syncMode(); setErr('video', ''); setErr('videoUrl', ''); }));
  syncMode();
  const fileIn = $('#f-video');
  const fileErr = () => {
    const f = fileIn && fileIn.files[0];
    if (!f) return 'video';
    const ext = (f.name.toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';
    if (!EXT.includes(ext)) return 'videoType';
    if (f.size > MAX) return 'videoSize';
    if (f.size === 0) return 'video';
    return '';
  };
  if (fileIn) fileIn.addEventListener('change', () => {
    const f = fileIn.files[0], info = $('#f-video-info');
    info.textContent = f ? `${f.name} — ${fa((f.size / 1048576).toFixed(1))} مگابایت` : '';
    const e = f ? fileErr() : ''; setErr('video', e ? MSG[e] : '');
    pending = null; // a new file means a new upload
  });

  // ---------------------------------------------------------------- validation
  function setErr(key, msg) {
    const el = document.getElementById('e-' + key);
    if (el) el.textContent = msg || '';
    const inp = FIELD_INPUT[key] && $(FIELD_INPUT[key]);
    if (inp && inp.type !== 'radio') inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  const val = (s) => ($(s).value || '').trim();
  const httpsOk = (v) => { try { const u = new URL(v); return u.protocol === 'https:' && u.hostname.includes('.'); } catch { return false; } };
  function checkStep(n) {
    const e = {};
    if (n === 1) {
      if (val('#f-name').length < 2) e.fullName = MSG.fullName;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('#f-email'))) e.email = MSG.email;
      if (!sel.value) e.country = MSG.country;
      else if (!checkPhone()) e.phone = MSG.phone;
      if (!val('#f-company')) e.company = MSG.company;
      if (!val('#f-role')) e.role = MSG.role;
      const w = val('#f-website'); if (w && !httpsOk(/^https?:\/\//i.test(w) ? w : 'https://' + w)) e.website = MSG.website;
    }
    if (n === 2) {
      if (val('#f-challenge').length < MIN_CHALLENGE) e.challenge = MSG.challenge;
      if (val('#f-outcome').length < 3) e.outcome = MSG.outcome;
    }
    if (n === 3) {
      const m = mode();
      if (!m) e.videoMode = MSG.videoMode;
      if (m === 'upload') { const fe = fileErr(); if (fe) e.video = MSG[fe]; }
      if (m === 'link' && !httpsOk(val('#f-url'))) e.videoUrl = MSG.videoUrl;
    }
    if (n === 5) {
      if (!$('#f-consent').checked) e.consentPrivacy = MSG.consentPrivacy;
      if (!$('#f-rights').checked) e.consentRights = MSG.consentRights;
    }
    for (const k of Object.keys(FIELD_STEP)) if (FIELD_STEP[k] === n) setErr(k, e[k] || '');
    return e;
  }
  function showErrors(e) {
    const keys = Object.keys(e);
    if (!keys.length) { errBox.hidden = true; errBox.replaceChildren(); return; }
    const h = document.createElement('p'); h.textContent = keys.length === 1 ? 'لطفاً این مورد را اصلاح کنید:' : `لطفاً ${fa(keys.length)} مورد را اصلاح کنید:`;
    const ul = document.createElement('ul');
    for (const k of keys) { const li = document.createElement('li'); const a = document.createElement('a'); a.href = '#'; a.textContent = e[k]; a.addEventListener('click', (ev) => { ev.preventDefault(); go(FIELD_STEP[k], false); const i = $(FIELD_INPUT[k]); if (i) i.focus(); }); li.append(a); ul.append(li); }
    errBox.replaceChildren(h, ul); errBox.hidden = false; errBox.focus();
  }

  // ---------------------------------------------------------------- steps
  function go(n, focusLegend = true) {
    current = n;
    steps.forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
    tabs.forEach((t) => { const k = Number(t.dataset.stepTab); if (k === n) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); t.classList.toggle('done', k < n); });
    if (focusLegend) { const lg = $('.poc-legend', steps[n - 1]); lg.setAttribute('tabindex', '-1'); lg.focus({ preventScroll: true }); }
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  form.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-next]')) { const e = checkStep(current); showErrors(e); if (!Object.keys(e).length) go(current + 1); }
    if (ev.target.closest('[data-prev]')) { showErrors({}); go(current - 1); }
  });
  form.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && ev.target.type !== 'submit') ev.preventDefault(); });
  function checkAll() {
    const all = {};
    for (const n of [1, 2, 3, 4, 5]) Object.assign(all, checkStep(n));
    return all;
  }

  // ---------------------------------------------------------------- payload
  const checked = (name) => $$(`input[name="${name}"]:checked`).map((i) => i.value);
  function payload() {
    const f = fileIn && fileIn.files[0];
    return {
      clientId, elapsedMs: Date.now() - started, hp: ($('input[name="fax"]').value || ''),
      turnstile: ($('input[name="cf-turnstile-response"]') || {}).value || '',
      contact: { fullName: val('#f-name'), email: val('#f-email'), country: sel.value, phone: toLatin(val('#f-phone')), company: val('#f-company'), role: val('#f-role'), website: val('#f-website'), industry: checked('industry') },
      challenge: { challenge: val('#f-challenge'), outcome: val('#f-outcome'), target: val('#f-target'), process: checked('process'), impact: val('#f-impact') },
      video: mode() === 'upload' ? { mode: 'upload', fileName: f.name, fileSize: f.size } : mode() === 'link' ? { mode: 'link', url: val('#f-url') } : { mode: 'later' },
      technical: { sources: checked('sources'), tasks: checked('tasks'), useCases: checked('useCases'), deployment: ($('input[name="deployment"]:checked') || {}).value || '', context: val('#f-context') },
      consent: { privacy: $('#f-consent').checked, rights: $('#f-rights').checked },
    };
  }
  const labelsOf = (name) => $$(`input[name="${name}"]:checked`).map((i) => i.closest('label').textContent.replace(/\s+/g, ' ').trim());
  function summary() {
    const p = payload(), o = cur();
    return [
      'درخواست PoC — CCAI', '',
      `نام: ${p.contact.fullName}`, `ایمیل: ${p.contact.email}`, `موبایل: ${checkPhone() ? '+' + o.dataset.dial + checkPhone() : p.contact.phone}`, `شرکت: ${p.contact.company}`, `سمت: ${p.contact.role}`,
      p.contact.website && `وب‌سایت: ${p.contact.website}`, labelsOf('industry').length && `صنعت: ${labelsOf('industry').join('، ')}`, '',
      `چالش: ${p.challenge.challenge}`, `نتیجه موردنظر: ${p.challenge.outcome}`, p.challenge.target && `اشیاء/رخدادها: ${p.challenge.target}`,
      labelsOf('process').length && `روش فعلی پایش: ${labelsOf('process').join('، ')}`, p.challenge.impact && `اثر کسب‌وکاری: ${p.challenge.impact}`, '',
      `ویدئو: ${p.video.mode === 'link' ? 'لینک امن: ' + p.video.url : p.video.mode === 'upload' ? 'فایل (پس از هماهنگی ارسال می‌شود)' : 'بعداً ارسال می‌شود'}`,
      labelsOf('sources').length && `منبع تصویر: ${labelsOf('sources').join('، ')}`, labelsOf('tasks').length && `نوع تحلیل: ${labelsOf('tasks').join('، ')}`,
      labelsOf('useCases').length && `کاربرد: ${labelsOf('useCases').join('، ')}`, labelsOf('deployment').length && `معماری: ${labelsOf('deployment').join('، ')}`,
      p.technical.context && `توضیحات فنی: ${p.technical.context}`,
    ].filter((x) => typeof x === 'string' && (x !== '' || true)).filter((x, i, a) => x !== '' || (i > 0 && a[i - 1] !== '')).join('\n').trim();
  }

  // ---------------------------------------------------------------- UI state
  const btn = $('#poc-submit');
  const bar = $('#poc-bar'), prog = $('#poc-progress');
  const busy = (on, msg = '') => { if (btn) { btn.disabled = on; btn.setAttribute('aria-busy', String(on)); } status.textContent = msg; };
  const leaveGuard = (e) => { e.preventDefault(); e.returnValue = ''; };
  const ERR = {
    rate_limited: 'تعداد درخواست‌های ارسالی از این اتصال زیاد است. لطفاً کمی بعد دوباره تلاش کنید.',
    verification: 'بررسی امنیتی تأیید نشد. لطفاً دوباره تلاش کنید.',
    too_fast: 'ارسال خیلی سریع بود. لطفاً چند ثانیه بعد دوباره «ارسال» را بزنید.',
    not_configured: 'سرویس دریافت درخواست در دسترس نیست. اطلاعات شما در فرم حفظ شده است؛ لطفاً بعداً تلاش کنید یا تماس بگیرید.',
  };

  function success(reference, note) {
    window.removeEventListener('beforeunload', leaveGuard);
    const box = document.getElementById('poc-success');
    document.getElementById('poc-ref').textContent = reference;
    if (note) { const p = document.createElement('p'); p.className = 'note-box'; p.textContent = note; box.append(p); }
    form.hidden = true; box.hidden = false; box.focus();
    box.scrollIntoView({ block: 'start' });
  }

  // chunked upload: each PUT carries one fixed-size part; resume asks the server which parts it already has
  function putPart(up, file, n) {
    return new Promise((resolve, reject) => {
      const x = new XMLHttpRequest();
      const start = (n - 1) * up.chunkSize, end = Math.min(start + up.chunkSize, file.size);
      x.open('PUT', `${up.url}?part=${n}`);
      x.setRequestHeader('authorization', 'Bearer ' + up.token);
      x.upload.onprogress = (e) => { if (e.lengthComputable) progress(start + e.loaded, file.size); };
      x.onload = () => (x.status >= 200 && x.status < 300 ? resolve() : reject(Object.assign(new Error('http'), { status: x.status })));
      x.onerror = () => reject(Object.assign(new Error('network'), { status: 0 }));
      x.send(file.slice(start, end));
    });
  }
  function progress(done, total) {
    const pct = total ? Math.min(100, Math.floor((done / total) * 100)) : 0;
    bar.style.width = pct + '%';
    status.textContent = `در حال بارگذاری ویدئو… ${fa(pct)}٪ (${fa((done / 1048576).toFixed(1))} از ${fa((total / 1048576).toFixed(1))} مگابایت). لطفاً این صفحه را باز نگه دارید.`;
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function api(path, opts) { const r = await fetch(endpoint + path, opts); let b = {}; try { b = await r.json(); } catch { /* non-JSON */ } return { r, b }; }
  async function uploadVideo({ reference, upload, file }) {
    const auth = { authorization: 'Bearer ' + upload.token };
    let done = new Set(upload.partsDone || []);
    prog.hidden = false; window.addEventListener('beforeunload', leaveGuard);
    for (let n = 1; n <= upload.parts; n++) {
      if (done.has(n)) continue;
      let tries = 0;
      for (;;) {
        try { await putPart(upload, file, n); break; } catch (e) {
          if (e.status === 401 || e.status === 415 || e.status === 400 || ++tries > 5) throw e;
          status.textContent = 'اتصال قطع شد؛ بارگذاری از ادامه از سر گرفته می‌شود…';
          await wait(Math.min(2000 * tries, 15000));
          const s = await api('/upload/status', { headers: auth }).catch(() => null);
          if (s && s.r.ok) { if (s.b.complete) return; done = new Set(s.b.partsDone); if (done.has(n)) break; }
        }
      }
      progress(Math.min(n * upload.chunkSize, file.size), file.size);
    }
    const c = await api('/upload/complete', { method: 'POST', headers: auth });
    if (!c.r.ok) throw Object.assign(new Error('complete'), { status: c.r.status });
    bar.style.width = '100%';
  }

  async function submit() {
    const e = checkAll();
    if (Object.keys(e).length) { const first = Math.min(...Object.keys(e).map((k) => FIELD_STEP[k])); go(first, false); showErrors(e); return; }
    showErrors({});
    if (pending) return resumeUpload();
    clientId = clientId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
    busy(true, 'در حال ارسال درخواست…');
    let res;
    try {
      res = await api('', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload()) });
    } catch {
      busy(false, 'ارسال به دلیل خطای شبکه انجام نشد. اطلاعات شما در فرم حفظ شده است؛ دوباره «ارسال» را بزنید.');
      return;
    }
    const { r, b } = res;
    if (r.status === 422 && b.fields) {
      const fe = {}; for (const [k, v] of Object.entries(b.fields)) fe[k] = (k === 'video' && v === 'too_large') ? MSG.videoSize : (k === 'video' && v === 'type') ? MSG.videoType : (MSG[k] || 'مقدار واردشده معتبر نیست.');
      for (const [k, m] of Object.entries(fe)) setErr(k, m);
      busy(false, ''); const first = Math.min(...Object.keys(fe).map((k) => FIELD_STEP[k] || 5)); go(first, false); showErrors(fe); return;
    }
    if (!r.ok || !b.reference) {
      busy(false, (ERR[b.error] || 'درخواست ثبت نشد. اطلاعات شما در فرم حفظ شده است؛ لطفاً دوباره تلاش کنید یا تماس بگیرید.') + (r.status ? ` (کد ${fa(r.status)})` : ''));
      if (window.turnstile) window.turnstile.reset();
      return;
    }
    if (b.upload && mode() === 'upload') {
      pending = { reference: b.reference, upload: b.upload, file: fileIn.files[0] };
      return resumeUpload();
    }
    busy(false, ''); success(b.reference);
  }
  async function resumeUpload() {
    busy(true, 'در حال بارگذاری ویدئو…');
    try {
      await uploadVideo(pending);
      const ref = pending.reference; pending = null; busy(false, ''); success(ref);
    } catch (e) {
      window.removeEventListener('beforeunload', leaveGuard);
      const ref = pending.reference;
      if (e.status === 415) {
        pending = null; busy(false, '');
        success(ref, 'درخواست شما ثبت شد، اما فایل انتخاب‌شده ویدئوی معتبر تشخیص داده نشد و ذخیره نشد. لطفاً ویدئو را از طریق لینک امن یا پس از تماس ما ارسال کنید.');
        return;
      }
      if (e.status === 401) {
        pending = null; busy(false, '');
        success(ref, 'درخواست شما ثبت شد، اما مهلت بارگذاری ویدئو تمام شد. لطفاً ویدئو را پس از تماس ما یا از طریق لینک امن ارسال کنید.');
        return;
      }
      busy(false, `درخواست شما با شماره پیگیری ${ref} ثبت شده است، اما بارگذاری ویدئو کامل نشد. صفحه را نبندید و برای ادامه بارگذاری دوباره «ارسال» را بزنید، یا روش دیگری برای ویدئو انتخاب کنید و با ذکر شماره پیگیری با ما تماس بگیرید.`);
    }
  }

  form.addEventListener('submit', (ev) => { ev.preventDefault(); if (endpoint) submit(); });

  // Online submission switched off: offer an honest manual route (no data leaves the browser).
  const copyBtn = $('#poc-copy');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const e = checkAll();
    if (Object.keys(e).length) { const first = Math.min(...Object.keys(e).map((k) => FIELD_STEP[k])); go(first, false); showErrors(e); return; }
    showErrors({});
    try { await navigator.clipboard.writeText(summary()); status.textContent = 'خلاصه درخواست کپی شد. هنوز چیزی ارسال نشده است: آن را از طریق تلگرام یا پیام‌رسان برای شماره CCAI بفرستید یا تماس بگیرید.'; }
    catch { status.textContent = 'کپی خودکار ممکن نشد. لطفاً اطلاعات فرم را از طریق تلفن یا تلگرام برای ما بفرستید.'; }
  });

  const refCopy = document.getElementById('poc-ref-copy');
  if (refCopy) refCopy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(document.getElementById('poc-ref').textContent); refCopy.textContent = 'کپی شد'; } catch { /* ignore */ } });

  // Cloudflare Turnstile: loaded only when a site key is configured on the page.
  if ($('.cf-turnstile')) { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; s.async = true; s.defer = true; document.head.append(s); }
}
