// CCAI project estimator — pure functions, no DOM. Used by the calculator page and by
// _src/test-estimate.mjs. All numbers come from the config object (_src/content/pricing.mjs).

const roundTo = (x, step) => Math.round(x / step) * step;

// Edge units for n channels. One unit never exceeds its own capacity.
// <= 16: the single tier whose range contains n (Edge S / M / L).
// >  16: as many of the largest tier as needed, the remainder on the tier that fits it.
export function edgeUnits(n, cfg) {
  const tiers = cfg.hardware.filter((t) => t.kind === 'edge').sort((a, b) => a.maxChannels - b.maxChannels);
  const largest = tiers[tiers.length - 1];
  const units = [];
  let rest = n;
  while (rest > largest.maxChannels) { units.push(largest); rest -= largest.maxChannels; }
  if (rest > 0) units.push(tiers.find((t) => rest <= t.maxChannels));
  return group(units, n);
}

// A unit whose price is null is project-dependent: it is listed, but contributes no number.
const priced = (u) => typeof u.price === 'number';
function group(units, channels) {
  const map = new Map();
  for (const u of units) map.set(u.id, { id: u.id, name: u.name, kind: u.kind, unitPrice: priced(u) ? u.price : null, projectBased: !priced(u), capacity: u.maxChannels, count: (map.get(u.id)?.count || 0) + 1 });
  const lines = [...map.values()].map((l) => ({ ...l, total: l.projectBased ? null : l.unitPrice * l.count }));
  return { lines, cost: lines.reduce((s, l) => s + (l.total || 0), 0), capacity: lines.reduce((s, l) => s + l.capacity * l.count, 0), channels };
}

const coreUnit = (cfg) => cfg.hardware.find((t) => t.kind === 'core');
const LARGEST_EDGE = (cfg) => Math.max(...cfg.hardware.filter((t) => t.kind === 'edge').map((t) => t.maxChannels));

// Graduated volume bands: channels 1..8 at factor 1.0, 9..16 at 0.9, etc.
export function effectiveChannels(n, cfg) {
  let prev = 0, eff = 0;
  for (const b of cfg.software.volumeBands) {
    const inBand = Math.max(0, Math.min(n, b.upTo) - prev);
    eff += inBand * b.factor;
    prev = b.upTo;
    if (n <= b.upTo) break;
  }
  return eff;
}

// Per-channel rate: platform base + selected events (most expensive first; events after the
// first `fullPriceEvents` are charged at `additionalEventFactor`).
export function perChannelRate(eventIds, cfg) {
  const s = cfg.software;
  const evs = eventIds.map((id) => cfg.events.find((e) => e.id === id)).filter(Boolean)
    .map((e) => ({ id: e.id, fa: e.fa, complexity: e.complexity, status: e.status, rate: s.complexityRates[e.complexity] }))
    .sort((a, b) => b.rate - a.rate || a.id.localeCompare(b.id));
  evs.forEach((e, i) => { e.factor = i < s.fullPriceEvents ? 1 : s.additionalEventFactor; e.charge = e.rate * e.factor; });
  return { base: s.baseRatePerChannel, events: evs, rate: s.baseRatePerChannel + evs.reduce((t, e) => t + e.charge, 0) };
}

export function validate(input, cfg) {
  const errors = [];
  const n = Number(input.channels);
  if (!Number.isFinite(n) || !Number.isInteger(n)) errors.push({ field: 'channels', code: 'integer' });
  else if (n < cfg.minChannels) errors.push({ field: 'channels', code: 'min' });
  const arch = cfg.architectures.find((a) => a.id === input.architecture);
  if (!arch) errors.push({ field: 'architecture', code: 'required' });
  const evs = (input.events || []).filter((id) => cfg.events.some((e) => e.id === id));
  if (!evs.length) errors.push({ field: 'events', code: 'required' });
  if (arch && arch.id === 'hybrid' && Number.isInteger(n) && n <= cfg.maxChannels && n >= cfg.minChannels) {
    const e = Number(input.edgeChannels);
    if (!Number.isInteger(e) || e < 1 || e > n) errors.push({ field: 'edgeChannels', code: 'range' });
  }
  return errors;
}

export function estimate(input, cfg) {
  const n = Number(input.channels);
  if (Number.isInteger(n) && n > cfg.maxChannels) return { status: 'quote', channels: n, maxChannels: cfg.maxChannels };
  const errors = validate(input, cfg);
  if (errors.length) return { status: 'invalid', errors };

  const arch = cfg.architectures.find((a) => a.id === input.architecture);
  const eventIds = [...new Set(input.events)].filter((id) => cfg.events.some((e) => e.id === id));
  const notes = [];

  // ---------- Hardware
  // Core without a standard price (price null) is project-dependent: it is listed but never priced,
  // and the totals say they exclude it (hardware.projectBased). Nothing is guessed in its place.
  let hwLow, hwHigh, hwLines, coreOptional = false, edgeCh = 0, coreCh = 0;
  const c = coreUnit(cfg);
  const corePriced = priced(c);
  const big = LARGEST_EDGE(cfg);
  if (arch.id === 'edge') {
    const p = edgeUnits(n, cfg);
    hwLines = p.lines; hwLow = hwHigh = p.cost; edgeCh = n;
    if (n > big) notes.push('multi-edge');
  } else if (arch.id === 'core') {
    hwLines = group([c], n).lines; hwLow = hwHigh = corePriced ? c.price : 0; coreCh = n;
    if (n <= big) notes.push('core-small');
  } else {
    edgeCh = Number(input.edgeChannels); coreCh = n - edgeCh;
    const p = edgeUnits(edgeCh, cfg);
    hwLines = [...p.lines];
    if (coreCh > 0) {
      hwLines.push(...group([c], coreCh).lines);
      hwLow = hwHigh = p.cost + (corePriced ? c.price : 0);
    } else {
      // All channels at the edge: central monitoring may run on an existing customer server
      // or need Core. With a priced Core this is a range (without / with); never silently assumed.
      coreOptional = true;
      hwLines.push({ ...group([c], 0).lines[0], optional: true });
      hwLow = p.cost; hwHigh = p.cost + (corePriced ? c.price : 0);
      notes.push('hybrid-core-optional');
    }
    if (edgeCh > big) notes.push('multi-edge');
  }
  // Core counted in the configuration but without a price -> totals exclude it.
  const projectBased = !corePriced && (coreCh > 0 || coreOptional);
  if (projectBased) notes.push(coreOptional ? 'core-optional-project' : 'core-project');
  // Heavy events lower the channels a unit can carry; the hardware price is NOT adjusted for it
  // (no hidden factor) — the estimate flags it for engineering review instead.
  const advanced = eventIds.some((id) => cfg.events.find((e) => e.id === id).complexity === 'advanced');
  if (advanced && edgeCh > 0) notes.push('advanced-load');

  // ---------- Software
  const pc = perChannelRate(eventIds, cfg);
  const eff = effectiveChannels(n, cfg);
  const s = cfg.software, r = cfg.range;
  const mid = Math.max(s.projectMinimum, pc.rate * eff * arch.softwareFactor);
  const uncertain = pc.events.some((e) => e.status !== 'core');
  const highFactor = r.high + (uncertain ? r.uncertaintyHighAdd : 0);
  const swLow = roundTo(Math.max(s.projectMinimum, mid * r.low), s.rounding);
  const swHigh = roundTo(Math.max(s.projectMinimum, mid * highFactor), s.rounding);
  if (uncertain) notes.push('uncertain-events');
  if (pc.rate * eff * arch.softwareFactor < s.projectMinimum) notes.push('project-minimum');

  // ---------- Totals and support (support basis = initial project value; not compounded)
  const initialLow = hwLow + swLow, initialHigh = hwHigh + swHigh;
  const rate = cfg.support.annualRate;
  return {
    status: 'ok',
    input: { channels: n, architecture: arch.id, events: eventIds, edgeChannels: edgeCh, coreChannels: coreCh },
    hardware: { lines: hwLines, low: hwLow, high: hwHigh, coreOptional, projectBased, priceBasis: cfg.hardwarePriceBasis || 'ccai' },
    software: { low: swLow, high: swHigh, mid: roundTo(mid, s.rounding), perChannel: pc, effectiveChannels: eff, architectureFactor: arch.softwareFactor, highFactor, lowFactor: r.low },
    initial: { low: initialLow, high: initialHigh, excludesProjectHardware: projectBased },
    support: { includedMonths: cfg.support.includedMonths, rate, basis: cfg.support.basis, low: roundTo(initialLow * rate, s.rounding), high: roundTo(initialHigh * rate, s.rounding) },
    notes,
  };
}

export const usd = (x) => '$' + Math.round(x).toLocaleString('en-US');
