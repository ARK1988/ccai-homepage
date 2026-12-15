// Arithmetic tests for the project estimator. Run: npm test
import assert from 'node:assert/strict';
import { pricing as cfg } from './content/pricing.mjs';
import { estimate, edgeUnits, effectiveChannels, perChannelRate } from '../assets/js/estimate.js';

let passed = 0;
const t = (name, fn) => { try { fn(); passed++; console.log('  ok  ' + name); } catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; } };
const units = (r) => r.hardware.lines.filter((l) => !l.optional).map((l) => `${l.count}x${l.name}`).join(' + ');
const BASIC = ['intrusion-detection'];

console.log('Hardware — Edge');
for (const [n, exp, cost] of [
  [1, '1xEdge S', 650], [4, '1xEdge S', 650], [5, '1xEdge M', 1800], [8, '1xEdge M', 1800],
  [9, '1xEdge L', 3500], [16, '1xEdge L', 3500], [17, '1xEdge L + 1xEdge S', 4150],
  [24, '1xEdge L + 1xEdge M', 5300], [32, '2xEdge L', 7000], [33, '2xEdge L + 1xEdge S', 7650], [48, '3xEdge L', 10500],
]) t(`Edge ${n} cameras -> ${exp} = $${cost}`, () => {
  const r = estimate({ channels: n, architecture: 'edge', events: BASIC }, cfg);
  assert.equal(r.status, 'ok'); assert.equal(units(r), exp); assert.equal(r.hardware.low, cost); assert.equal(r.hardware.high, cost);
});
t('No edge unit ever exceeds its capacity (1..48)', () => {
  for (let n = 1; n <= 48; n++) {
    const p = edgeUnits(n, cfg);
    assert.ok(p.capacity >= n, `capacity ${p.capacity} < ${n}`);
    const tiers = cfg.hardware.filter((h) => h.kind === 'edge');
    for (const l of p.lines) assert.ok(tiers.find((h) => h.id === l.id).maxChannels === l.capacity);
  }
});

console.log('Hardware — Core');
for (const n of [1, 16, 30, 48]) t(`Core ${n} cameras -> 1xCore = $7,500`, () => {
  const r = estimate({ channels: n, architecture: 'core', events: BASIC }, cfg);
  assert.equal(units(r), '1xCore'); assert.equal(r.hardware.low, 7500); assert.equal(r.hardware.high, 7500);
  assert.equal(r.notes.includes('core-small'), n <= 16);
});

console.log('Hardware — Hybrid');
t('Hybrid 20 cams, 12 at edge + 8 central -> Edge L + Core', () => {
  const r = estimate({ channels: 20, architecture: 'hybrid', edgeChannels: 12, events: BASIC }, cfg);
  assert.equal(units(r), '1xEdge L + 1xCore'); assert.equal(r.hardware.low, 11000); assert.equal(r.hardware.high, 11000);
});
t('Hybrid 10 cams all at edge -> Edge L, Core optional (range)', () => {
  const r = estimate({ channels: 10, architecture: 'hybrid', edgeChannels: 10, events: BASIC }, cfg);
  assert.equal(units(r), '1xEdge L'); assert.equal(r.hardware.low, 3500); assert.equal(r.hardware.high, 11000); assert.ok(r.hardware.coreOptional);
});
t('Hybrid 40 cams, 20 at edge -> Edge L + Edge S + Core', () => {
  const r = estimate({ channels: 40, architecture: 'hybrid', edgeChannels: 20, events: BASIC }, cfg);
  assert.equal(units(r), '1xEdge L + 1xEdge S + 1xCore'); assert.equal(r.hardware.low, 3500 + 650 + 7500);
});
t('Hybrid licence carries the 1.1 architecture factor', () => {
  const a = estimate({ channels: 12, architecture: 'edge', events: BASIC }, cfg);
  const b = estimate({ channels: 12, architecture: 'hybrid', edgeChannels: 6, events: BASIC }, cfg);
  assert.ok(Math.abs(b.software.mid / a.software.mid - 1.1) < 0.01);
});

console.log('Software licence');
t('Graduated volume bands: 8->8, 16->15.2, 17->16, 32->28, 48->39.2', () => {
  for (const [n, e] of [[8, 8], [16, 15.2], [17, 16], [32, 28], [48, 39.2]]) assert.ok(Math.abs(effectiveChannels(n, cfg) - e) < 1e-9, `${n}`);
});
t('Licence never decreases when a camera is added (1..48, all architectures)', () => {
  for (const arch of ['edge', 'core']) {
    let prev = 0;
    for (let n = 1; n <= 48; n++) {
      const r = estimate({ channels: n, architecture: arch, events: ['face-recognition', 'license-plate-recognition'] }, cfg);
      assert.ok(r.software.mid >= prev, `${arch} ${n}`); prev = r.software.mid;
    }
  }
});
t('Per-channel rate: base 90 + face(120) + LPR(70) + intrusion(35) = 315', () => {
  assert.equal(perChannelRate(['face-recognition', 'license-plate-recognition', 'intrusion-detection'], cfg).rate, 315);
});
t('4th+ events charged at 60%: +object-detection(35*0.6=21) -> 336', () => {
  assert.equal(perChannelRate(['face-recognition', 'license-plate-recognition', 'intrusion-detection', 'object-detection'], cfg).rate, 336);
});
t('More complex events cost more than basic ones', () => {
  const a = estimate({ channels: 8, architecture: 'edge', events: ['object-detection'] }, cfg);
  const b = estimate({ channels: 8, architecture: 'edge', events: ['face-recognition'] }, cfg);
  assert.ok(b.software.low > a.software.low);
});
t('Each extra event raises the price', () => {
  let prev = 0;
  for (let k = 1; k <= cfg.events.length; k++) {
    const r = estimate({ channels: 8, architecture: 'edge', events: cfg.events.slice(0, k).map((e) => e.id) }, cfg);
    assert.ok(r.software.mid > prev); prev = r.software.mid;
  }
});
t('Worked example: 8 cams Edge, face+LPR+intrusion -> low $2,270 / high $3,020', () => {
  const r = estimate({ channels: 8, architecture: 'edge', events: ['face-recognition', 'license-plate-recognition', 'intrusion-detection'] }, cfg);
  // mid = 315 * 8 * 1.0 = 2520; low = 2268 -> 2270; high = 3024 -> 3020 (all core events: no uncertainty add)
  assert.equal(r.software.low, 2270); assert.equal(r.software.high, 3020);
  assert.equal(r.initial.low, 1800 + 2270); assert.equal(r.initial.high, 1800 + 3020);
});
t('Uncertain (project/feasibility) event widens only the high end (+15 points)', () => {
  const r = estimate({ channels: 8, architecture: 'edge', events: ['ppe-detection'] }, cfg);
  // mid = (90+70)*8 = 1280; low = 1152 -> 1150; high = 1280*1.35 = 1728 -> 1730
  assert.equal(r.software.low, 1150); assert.equal(r.software.high, 1730); assert.ok(r.notes.includes('uncertain-events'));
});
t('Project minimum $500 applies to tiny projects', () => {
  const r = estimate({ channels: 1, architecture: 'edge', events: ['object-detection'] }, cfg);
  // (90+35)*1 = 125 < 500
  assert.equal(r.software.low, 500); assert.equal(r.software.high, 600); assert.ok(r.notes.includes('project-minimum'));
});

console.log('Support');
t('Support = 12% of initial (hardware + software), low and high, not compounded', () => {
  const r = estimate({ channels: 8, architecture: 'edge', events: ['face-recognition', 'license-plate-recognition', 'intrusion-detection'] }, cfg);
  assert.equal(r.support.rate, 0.12); assert.equal(r.support.includedMonths, 6);
  assert.equal(r.support.low, Math.round(4070 * 0.12 / 10) * 10); // 488.4 -> 490
  assert.equal(r.support.high, Math.round(4820 * 0.12 / 10) * 10); // 578.4 -> 580
});

console.log('Validation');
t('49 cameras -> custom quotation, no price', () => { const r = estimate({ channels: 49, architecture: 'edge', events: BASIC }, cfg); assert.equal(r.status, 'quote'); assert.equal(r.hardware, undefined); });
t('500 cameras -> custom quotation', () => assert.equal(estimate({ channels: 500, architecture: 'core', events: BASIC }, cfg).status, 'quote'));
for (const [label, input, field] of [
  ['0 cameras', { channels: 0, architecture: 'edge', events: BASIC }, 'channels'],
  ['-3 cameras', { channels: -3, architecture: 'edge', events: BASIC }, 'channels'],
  ['2.5 cameras', { channels: 2.5, architecture: 'edge', events: BASIC }, 'channels'],
  ['empty cameras', { channels: '', architecture: 'edge', events: BASIC }, 'channels'],
  ['text cameras', { channels: 'abc', architecture: 'edge', events: BASIC }, 'channels'],
  ['no architecture', { channels: 4, architecture: '', events: BASIC }, 'architecture'],
  ['unknown architecture', { channels: 4, architecture: 'cloud', events: BASIC }, 'architecture'],
  ['no events', { channels: 4, architecture: 'edge', events: [] }, 'events'],
  ['unknown event only', { channels: 4, architecture: 'edge', events: ['teleport'] }, 'events'],
  ['hybrid edge channels > total', { channels: 10, architecture: 'hybrid', edgeChannels: 11, events: BASIC }, 'edgeChannels'],
  ['hybrid edge channels 0', { channels: 10, architecture: 'hybrid', edgeChannels: 0, events: BASIC }, 'edgeChannels'],
]) t(`Invalid: ${label}`, () => { const r = estimate(input, cfg); assert.equal(r.status, 'invalid'); assert.ok(r.errors.some((e) => e.field === field)); });

console.log('Config integrity');
t('Every event has a known category, complexity and status', () => {
  for (const e of cfg.events) {
    assert.ok(cfg.categories.some((c) => c.id === e.cat), e.id);
    assert.ok(e.complexity in cfg.software.complexityRates, e.id);
    assert.ok(['core', 'project', 'feasibility'].includes(e.status), e.id);
  }
});
t('Hardware tiers are contiguous 1-4, 5-8, 9-16 and Core up to 48', () => {
  const [s, m, l, c] = cfg.hardware;
  assert.deepEqual([s.minChannels, s.maxChannels, m.minChannels, m.maxChannels, l.minChannels, l.maxChannels, c.maxChannels], [1, 4, 5, 8, 9, 16, 48]);
  assert.deepEqual(cfg.hardware.map((h) => h.price), [650, 1800, 3500, 7500]);
});

console.log(`\n${passed} passed${process.exitCode ? ', some FAILED' : ''}`);
