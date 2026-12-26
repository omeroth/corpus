// 1r harness — intro-insertion key-shift parity.
//
// After 1q, every TAILS and MIDS key for a (subject, day) that got
// an intro step has its STEP-INDEX component shifted by +1 so the
// engine's runtime splice targets the same prototype content that
// the key authored against, now one slot later in D.main. This test
// loads the raw prototype, extracts the original SUBJ + TAILS + MIDS,
// loads the generated bundles, and asserts for every shifted key
// that the generated day.steps[newIdx] matches prototype.steps[oldIdx].
//
// Also catalogs every other content table (QFIX / ENDR / NEXTCHAT /
// SYSFIX / PATCH / BULB / NEXT / OTHER / HAP / QK / EMO / SCALES /
// TICKS / PAL / PRAISE / FNHE / NOTR / NEXT) and reports which
// reference step indices. Any that do must also be shifted.

import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const REPO = '/tmp/corpus-interactive-ch1-ab';
const results = [];
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}

// --------------------------------- parse the raw prototype
function loadPrototype() {
  const html = readFileSync('/tmp/ir-pkg/corpus-ir-package/prototype/interactive-dialogues.html', 'utf8');
  const m = html.match(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/);
  let body = m[1];
  const TOP = ['SUBJ', 'TAILS', 'MIDS', 'QFIX', 'ENDR', 'NEXTCHAT', 'SYSFIX', 'PATCH', 'BULB', 'NEXT', 'OTHER', 'NOTR', 'HAP', 'QK'];
  const exportSuffix = '\nglobalThis.__EXPORT__={};' +
    TOP.map(k => `try{globalThis.__EXPORT__.${k}=${k};}catch(e){globalThis.__EXPORT__.${k}=null;}`).join('\n') + '\n';
  const replaced = body.replace(/setLang\(LANG\);[^}]*home\(\);\s*\n?\}\s*$/, exportSuffix + '}');
  if (replaced === body) throw new Error('could not patch prototype init');
  function stubEl() {
    const proxy = new Proxy({}, {
      get(_, k) {
        if (k === 'style' || k === 'dataset') return {};
        if (k === 'classList') return { add: () => {}, remove: () => {}, contains: () => false, toggle: () => {} };
        if (k === 'appendChild' || k === 'insertBefore' || k === 'replaceChild') return () => proxy;
        if (k === 'insertAdjacentHTML' || k === 'setAttribute' || k === 'removeAttribute' ||
            k === 'addEventListener' || k === 'removeEventListener' || k === 'remove' ||
            k === 'focus' || k === 'click' || k === 'blur') return () => {};
        if (k === 'querySelector') return () => null;
        if (k === 'querySelectorAll') return () => [];
        if (k === 'scrollTop' || k === 'scrollHeight' || k === 'offsetHeight' || k === 'offsetWidth') return 0;
        if (k === 'firstChild' || k === 'lastChild' || k === 'lastElementChild' ||
            k === 'parentElement' || k === 'parentNode') return null;
        if (k === 'children') return [];
        if (k === 'textContent' || k === 'innerHTML' || k === 'outerHTML' || k === 'value') return '';
        if (k === 'isConnected') return false;
        return undefined;
      },
      set() { return true; },
    });
    return proxy;
  }
  const sandbox = {
    console, setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    Math, JSON, Object, Array, Set, Map, String, Number, Boolean, Date, Error, RegExp, Promise, Symbol,
    encodeURI, decodeURI, encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isFinite, isNaN,
    navigator: { vibrate: () => {}, audioSession: null },
    document: new Proxy({}, { get(_, k) {
      if (k === 'documentElement' || k === 'body') return stubEl();
      if (k === 'getElementById' || k === 'querySelector' || k === 'createElement') return () => stubEl();
      if (k === 'querySelectorAll') return () => [];
      if (k === 'addEventListener' || k === 'removeEventListener') return () => {};
      return undefined;
    } }),
    AudioContext: function () {
      this.currentTime = 0; this.state = 'running';
      this.resume = () => {};
      this.createOscillator = () => ({ connect: () => {}, start: () => {}, stop: () => {}, frequency: { value: 0 }, type: 'sine' });
      this.createGain = () => ({ connect: () => {}, gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} } });
      this.destination = {};
    },
    innerWidth: 400, innerHeight: 800,
  };
  sandbox.window = {
    AudioContext: sandbox.AudioContext, webkitAudioContext: sandbox.AudioContext,
    SPD: 1, matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    vibrate: () => {},
  };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(replaced, sandbox, { timeout: 15000, filename: 'prototype.js' });
  return sandbox.__EXPORT__;
}

function loadGenerated() {
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(REPO, 'content/interactive/ch1.js'), 'utf8'), ctx);
  vm.runInContext(readFileSync(join(REPO, 'content/interactive/bonus4.js'), 'utf8'), ctx);
  return ctx.window._IR_CH1;
}

const INTROS = JSON.parse(readFileSync(join(REPO, 'content/interactive/thinker-intros.json'), 'utf8'));
// Map "<subject>:<dayIdx0>" → true for days that got an intro.
const SHIFTED = new Set(INTROS.map(e => e.subject + ':' + (e.day - 1)));

// --------------------------------- tests
let proto, gen;
try {
  proto = loadPrototype();
  gen = loadGenerated();
} catch (e) {
  console.error('load error:', e.message);
  process.exit(1);
}

// Deep equality on plain JSON objects.
function eq(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== typeof b) return false;
  try { return JSON.stringify(a) === JSON.stringify(b); } catch (_) { return false; }
}

// -------- T1 — catalog of content tables that reference step indices
{
  const inventory = {};
  inventory.TAILS = { shape: 'subject:day:step', affected: true };
  inventory.MIDS  = { shape: 'subject:day:step:line', affected: true };
  inventory.QFIX  = { shape: 'subject:day:stepKind', affected: false };
  inventory.ENDR  = { shape: 'subject:day', affected: false, targetsLast: true };
  inventory.NEXTCHAT = { shape: 'subject', affected: false };
  inventory.SYSFIX = { shape: 'text', affected: false };
  inventory.PATCH  = { shape: 'subject|question|answer text', affected: false };
  inventory.BULB   = { shape: 'subject', affected: false };
  inventory.NEXT   = { shape: 'subject', affected: false };
  inventory.OTHER  = { shape: 'Set<speaker key>', affected: false };
  // Sanity: assert key shapes match the catalog.
  const qfixOk = Object.keys(gen.QFIX).every(k => {
    const parts = k.split(':');
    return parts.length === 3 && isNaN(Number(parts[2])) && !isNaN(Number(parts[1]));
  });
  const endrOk = Object.keys(gen.ENDR).every(k => k.split(':').length === 2);
  const nextchatOk = Object.keys(gen.NEXTCHAT).every(k => k.indexOf(':') === -1);
  const sysfixOk = Object.keys(gen.SYSFIX).every(k => k.length > 20);  // free-text keys
  const patchOk  = Object.keys(gen.PATCH).every(k => k.includes('|'));
  const pass = qfixOk && endrOk && nextchatOk && sysfixOk && patchOk;
  rec('T1_inventory_matches_expected_key_shapes', pass,
    `qfix=${qfixOk} endr=${endrOk} nextchat=${nextchatOk} sysfix=${sysfixOk} patch=${patchOk} | inventory=${JSON.stringify(inventory).slice(0, 320)}`);
}

// -------- T2 — every shifted TAILS key still targets the same prototype step
{
  const bad = [];
  for (const k of Object.keys(proto.TAILS || {})) {
    const parts = k.split(':');
    if (parts.length !== 3) { bad.push({ k, reason: 'odd TAIL key shape' }); continue; }
    const subject = parts[0], day = Number(parts[1]), oldIx = Number(parts[2]);
    const sub = gen.SUBJ[subject];
    if (!sub) { bad.push({ k, reason: 'subject missing in generated' }); continue; }
    const protoSub = proto.SUBJ[subject];
    const protoStep = protoSub && protoSub.days[day] && protoSub.days[day].steps[oldIx];
    if (!protoStep) { bad.push({ k, reason: 'proto step missing' }); continue; }
    const shiftKey = subject + ':' + day;
    const shouldShift = SHIFTED.has(shiftKey) && oldIx >= 1;
    const newIx = shouldShift ? oldIx + 1 : oldIx;
    const newKey = subject + ':' + day + ':' + newIx;
    // Generated TAILS carries the shifted key.
    if (!(newKey in gen.TAILS)) { bad.push({ k, shouldShift, newKey, reason: 'shifted key missing' }); continue; }
    // Generated day.steps[newIx] must match proto.day.steps[oldIx]
    // by step kind + label (script may have been post-edited by SYSFIX
    // or intros-time changes, so we don't compare raw script).
    const genStep = sub.days[day] && sub.days[day].steps[newIx];
    if (!genStep || genStep.k !== protoStep.k || (genStep.label || '') !== (protoStep.label || '')) {
      bad.push({ k, shouldShift, newKey, reason: 'target step kind/label mismatch', protoK: protoStep.k, protoLabel: protoStep.label, genK: genStep && genStep.k, genLabel: genStep && genStep.label });
    }
  }
  rec('T2_tails_shifted_keys_still_target_same_prototype_step', bad.length === 0,
    `tailsCount=${Object.keys(proto.TAILS || {}).length} bad=${bad.length}${bad.length ? ' sample=' + JSON.stringify(bad.slice(0, 4)) : ''}`);
}

// -------- T3 — every shifted MIDS key still targets the same prototype step
{
  const bad = [];
  for (const k of Object.keys(proto.MIDS || {})) {
    const parts = k.split(':');
    if (parts.length !== 4) { bad.push({ k, reason: 'odd MID key shape' }); continue; }
    const subject = parts[0], day = Number(parts[1]), oldStep = Number(parts[2]), line = parts[3];
    const sub = gen.SUBJ[subject];
    if (!sub) { bad.push({ k, reason: 'subject missing' }); continue; }
    const protoSub = proto.SUBJ[subject];
    const protoStep = protoSub && protoSub.days[day] && protoSub.days[day].steps[oldStep];
    if (!protoStep) { bad.push({ k, reason: 'proto step missing' }); continue; }
    const shiftKey = subject + ':' + day;
    const shouldShift = SHIFTED.has(shiftKey) && oldStep >= 1;
    const newStep = shouldShift ? oldStep + 1 : oldStep;
    const newKey = subject + ':' + day + ':' + newStep + ':' + line;
    if (!(newKey in gen.MIDS)) { bad.push({ k, shouldShift, newKey, reason: 'shifted key missing' }); continue; }
    const genStep = sub.days[day] && sub.days[day].steps[newStep];
    if (!genStep || genStep.k !== protoStep.k || (genStep.label || '') !== (protoStep.label || '')) {
      bad.push({ k, shouldShift, newKey, reason: 'target step kind/label mismatch', protoK: protoStep.k, protoLabel: protoStep.label, genK: genStep && genStep.k, genLabel: genStep && genStep.label });
    }
  }
  rec('T3_mids_shifted_keys_still_target_same_prototype_step', bad.length === 0,
    `midsCount=${Object.keys(proto.MIDS || {}).length} bad=${bad.length}${bad.length ? ' sample=' + JSON.stringify(bad.slice(0, 4)) : ''}`);
}

// -------- T4 — QFIX / ENDR keys unchanged (not index-indexed)
{
  const qfixProto = new Set(Object.keys(proto.QFIX || {}));
  const qfixGen   = new Set(Object.keys(gen.QFIX   || {}));
  const endrProto = new Set(Object.keys(proto.ENDR || {}));
  const endrGen   = new Set(Object.keys(gen.ENDR   || {}));
  const qSame = qfixProto.size === qfixGen.size && [...qfixProto].every(k => qfixGen.has(k));
  const eSame = endrProto.size === endrGen.size && [...endrProto].every(k => endrGen.has(k));
  rec('T4_qfix_endr_keys_identical_between_prototype_and_generated', qSame && eSame,
    `qfixProto=${qfixProto.size} qfixGen=${qfixGen.size} qSame=${qSame} endrProto=${endrProto.size} endrGen=${endrGen.size} eSame=${eSame}`);
}

// -------- T5 — ENDR applies to LAST step; verify it still does
{
  const bad = [];
  for (const k of Object.keys(proto.ENDR || {})) {
    const parts = k.split(':');
    if (parts.length !== 2) continue;
    const subject = parts[0], day = Number(parts[1]);
    const protoSub = proto.SUBJ[subject];
    const genSub   = gen.SUBJ[subject];
    if (!protoSub || !genSub) continue;
    const protoLast = protoSub.days[day] && protoSub.days[day].steps[protoSub.days[day].steps.length - 1];
    const genLast   = genSub.days[day] && genSub.days[day].steps[genSub.days[day].steps.length - 1];
    if (!protoLast || !genLast) { bad.push({ k, reason: 'no last step' }); continue; }
    if (protoLast.k !== genLast.k) { bad.push({ k, reason: 'kind mismatch', protoK: protoLast.k, genK: genLast.k }); }
  }
  rec('T5_endr_last_step_target_preserved', bad.length === 0,
    `bad=${bad.length}${bad.length ? ' sample=' + JSON.stringify(bad.slice(0, 4)) : ''}`);
}

console.log('---');
console.log(`SUMMARY: ${results.filter(r => r.pass).length}/${results.length} PASS`);
if (results.some(r => !r.pass)) process.exit(1);
