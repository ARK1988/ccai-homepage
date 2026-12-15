// CCAI pricing calculator UI. Engine: /assets/js/estimate.js (same file the Node tests run).
// Config is embedded in the page as JSON (generated from _src/content/pricing.mjs).
// Lead hand-off: opens the CCAI demo request form (Google Forms) pre-filled in a new tab; nothing is
// sent from this page and no success is claimed — the visitor submits on Google's page.
(async () => {
  const root = document.getElementById('calc');
  const cfgEl = document.getElementById('pricing-config');
  if (!root || !cfgEl) return;
  const { pricing: P, form: FORM, phone } = JSON.parse(cfgEl.textContent);
  const { estimate } = await import(root.dataset.engine);

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const money = (x) => '$' + Math.round(x).toLocaleString('en-US');
  const usd = (x) => `<bdi class="usd">${money(x)}</bdi>`;
  const range = (lo, hi) => lo === hi ? usd(lo) : `${usd(lo)} تا ${usd(hi)}`;
  const HW = P.hardwareFa || {};
  const refBasis = P.hardwarePriceBasis === 'reference';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const archName = (id) => P.architectures.find((a) => a.id === id)?.fa || '';
  const evName = (id) => P.events.find((e) => e.id === id)?.fa || id;

  const form = $('#calc-form'), result = $('#result'), lead = $('#lead');
  const ch = $('#channels'), chRange = $('#channels-range'), edge = $('#edgeChannels'), hybridRow = $('#hybrid-row');
  let last = null;
  // Mobile: compact estimate bar fixed at the bottom (hidden on wide screens via CSS)
  const mini = document.createElement('a');
  mini.className = 'calc-mini'; mini.href = '#result';
  document.body.appendChild(mini);
  document.body.classList.add('has-calc-mini');
  const setMini = (html) => { if (mini.innerHTML !== html) mini.innerHTML = html; mini.hidden = !html; };

  const NOTES = {
    'multi-edge': `برای بیش از ${fa(16)} کانال، چند واحد Edge در نظر گرفته شده است؛ هیچ واحدی بیش از ظرفیت خودش بار نمی‌گیرد. تقسیم دوربین‌ها بین واحدها در ارزیابی فنی تأیید می‌شود.`,
    'core-small': `برای ${fa(16)} دوربین یا کمتر، معماری Edge معمولاً اقتصادی‌تر از Core است.`,
    'hybrid-core-optional': 'همه کانال‌ها در Edge پردازش می‌شوند. پایش متمرکز ممکن است روی سرور موجود شما یا یک Core اجرا شود.',
    'core-project': 'سخت‌افزار Core وابسته به پروژه است (یک سرور یا چند واحد پردازشی، بسته به تعداد جریان‌ها، رخدادها و افزونگی) و پس از ارزیابی فنی قیمت‌گذاری می‌شود؛ جمع برآورد، سخت‌افزار Core را ندارد.',
    'core-optional-project': 'اگر پایش متمرکز به Core نیاز داشته باشد، سخت‌افزار آن پس از ارزیابی فنی قیمت‌گذاری می‌شود و در این جمع نیست.',
    'advanced-load': 'رخدادهای پیشرفته بار پردازشی بیشتری دارند؛ ممکن است واحد بزرگ‌تر یا واحد بیشتری لازم شود. این موضوع در ارزیابی فنی بررسی می‌شود و در قیمت بالا لحاظ نشده است.',
    'uncertain-events': 'برخی رخدادهای انتخابی پروژه‌محور یا نیازمند امکان‌سنجی‌اند؛ سقف بازه بالاتر رفته و امکان‌پذیری آن‌ها پیش از قرارداد بررسی می‌شود.',
    'project-minimum': `حداقل لایسنس نرم‌افزار هر پروژه (${money(P.software.projectMinimum)}) اعمال شده است.`,
  };

  function readInput() {
    const raw = ch.value.trim();
    return {
      channels: raw === '' ? NaN : Number(raw),
      architecture: ($('input[name="architecture"]:checked', form) || {}).value,
      events: $$('input[name="events"]:checked', form).map((i) => i.value),
      edgeChannels: Number(edge.value),
    };
  }

  function showErrors(errs) {
    const msg = { channels: { integer: 'تعداد دوربین را به‌صورت عدد صحیح وارد کنید.', min: `حداقل ${fa(P.minChannels)} دوربین.` },
      events: { required: 'دست‌کم یک رخداد انتخاب کنید.' }, edgeChannels: { range: 'تعداد کانال‌های Edge باید بین ۱ و تعداد کل دوربین‌ها باشد.' }, architecture: { required: 'یک معماری انتخاب کنید.' } };
    const by = Object.fromEntries((errs || []).map((e) => [e.field, msg[e.field]?.[e.code] || '']));
    $('#channels-err').textContent = by.channels || '';
    $('#events-err').textContent = by.events || '';
    $('#edge-err').textContent = by.edgeChannels || '';
    ch.setAttribute('aria-invalid', by.channels ? 'true' : 'false');
    edge.setAttribute('aria-invalid', by.edgeChannels ? 'true' : 'false');
  }

  function render() {
    const input = readInput();
    const isHybrid = input.architecture === 'hybrid';
    hybridRow.hidden = !isHybrid;
    $$('.arch-opt', form).forEach((l) => l.classList.toggle('is-checked', l.querySelector('input').checked));
    if (Number.isInteger(input.channels) && input.channels >= 1) {
      edge.max = String(Math.min(input.channels, P.maxChannels));
      chRange.value = String(Math.min(input.channels, P.maxChannels));
    }
    const r = estimate(input, P);
    last = { input, r };
    if (r.status === 'invalid') {
      showErrors(r.errors);
      result.innerHTML = `<h2 id="res-title">برآورد شما</h2><p class="help">برای دیدن برآورد، خطاهای فرم را برطرف کنید.</p>`;
      setMini('<span>برای دیدن برآورد، خطاهای فرم را برطرف کنید</span>');
      lead.hidden = true;
      return;
    }
    showErrors([]);
    if (r.status === 'quote') {
      setMini('<span>بیش از ۴۸ کانال: ارزیابی فنی اختصاصی</span><span class="mini-go">جزئیات</span>');
      result.innerHTML = `<h2 id="res-title">ارزیابی فنی اختصاصی لازم است</h2>
        <p>برآورد خودکار تا ${fa(P.maxChannels)} کانال دوربین انجام می‌شود. برای ${fa(r.channels)} کانال، طراحی سخت‌افزار و قیمت در ارزیابی فنی اختصاصی تعیین می‌شود.</p>
        <div class="btn-row"><button type="button" class="btn btn-primary" data-open-lead>درخواست پیش‌فاکتور دقیق</button><a class="btn btn-outline" href="tel:${phone}">تماس تلفنی</a></div>`;
      return;
    }
    const exCore = r.initial.excludesProjectHardware;
    setMini(`<span>برآورد اولیه${exCore ? ' (بدون Core)' : ''}: <strong>${range(r.initial.low, r.initial.high)}</strong></span><span class="mini-go">جزئیات</span>`);
    const hwLines = r.hardware.lines.map((l) => `<li>${fa(l.count)} × <bdi>${l.name}</bdi> ${l.optional ? '<small>(اختیاری)</small>' : l.projectBased ? '' : `<small>(تا ${fa(l.capacity)} کانال در هر واحد، برآورد مهندسی)</small>`} <span>${l.projectBased ? HW.coreProject : usd(l.total)}</span></li>`).join('');
    const hwTotal = r.hardware.lines.some((l) => !l.projectBased) ? `<strong>${range(r.hardware.low, r.hardware.high)}</strong>${exCore ? ' <small>+ سخت‌افزار Core</small>' : ''}` : '';
    const pc = r.software.perChannel;
    result.innerHTML = `
      <h2 id="res-title">برآورد اولیه پروژه</h2>
      <p class="big-range">${range(r.initial.low, r.initial.high)}</p>
      <p class="help">${exCore ? 'لایسنس دائمی نرم‌افزار' + (r.hardware.low ? ' + سخت‌افزار Edge' : '') + '؛ <strong>سخت‌افزار Core در این جمع نیست</strong> و پس از ارزیابی فنی تعیین می‌شود' : 'سخت‌افزار + لایسنس دائمی نرم‌افزار'}، ${fa(P.support.includedMonths)} ماه پشتیبانی رایگان</p>
      <dl class="res-list">
        <div><dt>الف. پیکربندی</dt><dd>${fa(r.input.channels)} کانال، ${archName(r.input.architecture)}${r.input.architecture === 'hybrid' ? ` (${fa(r.input.edgeChannels)} در Edge، ${fa(r.input.coreChannels)} در Core)` : ''}، ${fa(r.input.events.length)} رخداد</dd></div>
        <div><dt>ب. سخت‌افزار${refBasis ? ' (قیمت مرجع)' : ''}</dt><dd><ul class="hw-lines">${hwLines}</ul>${hwTotal}<br><small>${HW.basisNote || ''}</small></dd></div>
        <div><dt>ج. لایسنس نرم‌افزار (دائمی)</dt><dd><strong>${range(r.software.low, r.software.high)}</strong>
          <details class="why"><summary>این عدد از کجا آمده؟</summary>
            <ul>
              <li>هزینه پایه پلتفرم برای هر کانال به‌علاوه ${fa(pc.events.length)} رخداد انتخابی بر اساس پیچیدگی${pc.events.length > P.software.fullPriceEvents ? `؛ از رخداد ${fa(P.software.fullPriceEvents + 1)} به بعد با ضریب ${fa(Math.round(P.software.additionalEventFactor * 100))}٪` : ''}</li>
              <li>${fa(r.input.channels)} کانال، با تخفیف حجمی پلکانی معادل ${fa(+r.software.effectiveChannels.toFixed(1))} کانال</li>
              ${r.software.architectureFactor !== 1 ? `<li>ضریب معماری ترکیبی: ${fa(r.software.architectureFactor)}</li>` : ''}
              <li>بازه: ${fa(Math.round(r.software.lowFactor * 100))}٪ تا ${fa(Math.round(r.software.highFactor * 100))}٪ مقدار محاسبه‌شده</li>
            </ul></details></dd></div>
        <div><dt>د. برآورد اولیه پروژه</dt><dd><strong>${range(r.initial.low, r.initial.high)}</strong>${exCore ? '<br><small>بدون سخت‌افزار Core</small>' : ''}</dd></div>
        <div><dt>هـ. پشتیبانی</dt><dd>${fa(P.support.includedMonths)} ماه اول: <strong>رایگان</strong><br>پس از آن: <strong>${range(r.support.low, r.support.high)}</strong> در سال<br><small>${fa(Math.round(r.support.rate * 100))}٪ برآورد اولیه پروژه (سخت‌افزار + لایسنس) در سال؛ غیرمرکب.${exCore ? ' سهم سخت‌افزار Core پس از قیمت‌گذاری آن اضافه می‌شود.' : ''}${P.approval && P.approval.support !== 'owner-approved' ? ' ' + P.supportProposedFa.note : ''} دامنه نهایی تابع قرارداد است.</small></dd></div>
      </dl>
      ${r.notes.length ? `<ul class="res-notes">${r.notes.map((n) => `<li>${NOTES[n]}</li>`).join('')}</ul>` : ''}
      <p class="res-assume">${HW.capacityNote ? HW.capacityNote + ' ' : ''}فرض: دوربین‌ها در یک محل‌اند و تصویرشان از طریق شبکه در دسترس است. هزینه دوربین، کابل‌کشی، مالیات، سفر و یکپارچه‌سازی با سامانه‌های دیگر در این برآورد نیست.</p>
      <p class="res-disclaimer">این یک برآورد تقریبی است، نه پیش‌فاکتور نهایی.</p>
      <button type="button" class="btn btn-primary btn-block" data-open-lead>درخواست پیش‌فاکتور دقیق</button>`;
  }

  function summaryText() {
    if (!last) return '';
    const { input, r } = last;
    const lines = [
      'برآورد از محاسبه‌گر cc-ai.ir',
      `تعداد دوربین: ${input.channels}`,
      `معماری: ${archName(input.architecture)}${input.architecture === 'hybrid' && r.status === 'ok' ? ` (${input.edgeChannels} در Edge)` : ''}`,
      `رخدادها: ${input.events.map(evName).join('، ')}`,
    ];
    if (r.status === 'ok') {
      const ex = r.initial.excludesProjectHardware;
      lines.push(`سخت‌افزار${refBasis ? ' (قیمت مرجع)' : ''}: ${r.hardware.lines.map((l) => `${l.count}x ${l.name}${l.optional ? ' (اختیاری)' : ''}${l.projectBased ? ` (${HW.coreProject})` : ''}`).join(' + ')}${r.hardware.low ? ` = ${money(r.hardware.low)}${r.hardware.high !== r.hardware.low ? ` تا ${money(r.hardware.high)}` : ''}` : ''}`);
      lines.push(`لایسنس نرم‌افزار: ${money(r.software.low)} تا ${money(r.software.high)}`);
      lines.push(`برآورد اولیه پروژه${ex ? ' (بدون سخت‌افزار Core)' : ''}: ${money(r.initial.low)} تا ${money(r.initial.high)}`);
      lines.push(`پشتیبانی سالانه پس از ${P.support.includedMonths} ماه: ${money(r.support.low)} تا ${money(r.support.high)}${P.approval && P.approval.support !== 'owner-approved' ? ` (نرخ ${P.supportProposedFa.short})` : ''}`);
    } else if (r.status === 'quote') lines.push('بیش از ۴۸ کانال: نیازمند ارزیابی فنی اختصاصی');
    const proj = $('#project').value.trim();
    if (proj) lines.push(`توضیح پروژه: ${proj}`);
    return lines.join('\n');
  }

  // ---------- events
  form.addEventListener('input', (e) => {
    if (e.target === chRange) ch.value = chRange.value;
    render();
  });
  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-select],[data-clear]');
    if (!b) return;
    const cat = b.dataset.select || b.dataset.clear;
    const boxes = $$(cat === '*' ? 'input[name="events"]' : `fieldset[data-cat="${cat}"] input[name="events"]`, form);
    boxes.forEach((i) => { i.checked = !!b.dataset.select; });
    render();
  });
  result.addEventListener('click', (e) => {
    if (!e.target.closest('[data-open-lead]')) return;
    lead.hidden = false;
    lead.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#l-name').focus({ preventScroll: true });
  });

  $('#copy-summary').addEventListener('click', async () => {
    const st = $('#lead-status');
    try { await navigator.clipboard.writeText(summaryText()); st.textContent = 'خلاصه برآورد کپی شد.'; }
    catch { st.textContent = 'کپی خودکار ممکن نشد؛ خلاصه را از بخش برآورد یادداشت کنید.'; }
  });

  $('#lead-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#l-name'), email = $('#l-email'), err = $('#lead-err'), st = $('#lead-status');
    const problems = [];
    name.setAttribute('aria-invalid', 'false'); email.setAttribute('aria-invalid', 'false');
    if (!name.value.trim()) { problems.push('نام را وارد کنید.'); name.setAttribute('aria-invalid', 'true'); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { problems.push('ایمیل معتبر وارد کنید.'); email.setAttribute('aria-invalid', 'true'); }
    err.textContent = problems.join(' ');
    if (problems.length) { (name.getAttribute('aria-invalid') === 'true' ? name : email).focus(); return; }
    const f = FORM.fields, q = new URLSearchParams({ usp: 'pp_url' });
    q.set(f.name, name.value.trim());
    if ($('#l-phone').value.trim()) q.set(f.phone, $('#l-phone').value.trim().replace(/[^\d+]/g, ''));
    if ($('#l-company').value.trim()) q.set(f.company, $('#l-company').value.trim());
    q.set(f.email, email.value.trim());
    if (last && last.input.events.length) q.set(f.events, last.input.events.map(evName).join('، '));
    q.set(f.notes, summaryText());
    const url = `${FORM.base}?${q.toString()}`;
    const w = window.open(url, '_blank'); // no 'noopener' feature: it makes open() return null even on success
    if (w) w.opener = null;
    st.innerHTML = `${w === null ? 'مرورگر باز شدن زبانه جدید را مسدود کرد. ' : 'فرم درخواست CCAI در زبانه جدید باز شد. '}
      <strong>درخواست شما هنوز ارسال نشده است:</strong> در آن فرم اطلاعات را بررسی کنید، پرسش‌های باقی‌مانده (از جمله شماره موبایل، اگر خالی است) را کامل کنید و دکمه «ارسال» را بزنید.
      ${w === null ? `<a href="${esc(url)}" target="_blank" rel="noopener">باز کردن فرم درخواست</a>` : ''}`;
  });

  render();
})();
