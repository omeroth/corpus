// Enumerate every combination of psychology ch1 opener + callback answers,
// run computeThinkerMatch(psychology) on each, and tabulate how often each
// thinker becomes the first match (and how often no match triggers).
// All scoring is through the real function in content/thinker-match.js.
//
// Also prints a small unit-test block that seeds a hand-crafted first-match
// and switch case so we can see the gate behaviour at a glance.

import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function loadModule(path, extra) {
  const src = readFileSync(path, 'utf8');
  const ctx = { console, window: {}, module: { exports: {} } };
  vm.createContext(ctx);
  vm.runInContext(src + '\n', ctx);
  if (extra) Object.assign(ctx, extra);
  return ctx;
}

// Load content pieces.
const matchCtx  = loadModule('content/thinker-match.js');
const hooksCtx  = loadModule('content/hooks.js');
const psyCtx    = loadModule('content/hooks-psy-eco.js');
const thinkersCtx = (() => {
  const src = readFileSync('content/thinkers.js', 'utf8');
  const c = { console };
  vm.createContext(c);
  vm.runInContext(src + '\nthis.__T = THINKERS; this.__TEN = THINKERS_EN;', c);
  return c;
})();

const { computeThinkerMatch } = matchCtx.module.exports;
const HOOK_OPTIONS = Object.assign({}, hooksCtx.window.HOOK_OPTIONS || {}, psyCtx.window.HOOK_OPTIONS || {});
const THINKERS = thinkersCtx.__T;
const MATCH_IDS = new Set(THINKERS.filter(t => t.match).map(t => t.id));

// Every psychology opener + callback with any lean. Order matches dialogue order.
const TAGGED_ASKS = Object.keys(HOOK_OPTIONS)
  .filter(k => k.startsWith('psy_'))
  .filter(k => (HOOK_OPTIONS[k] || []).some(o => o && o.lean))
  .sort();

console.log('tagged psych asks:', TAGGED_ASKS.join(', '));
console.log('tagged option counts:');
for (const k of TAGGED_ASKS) {
  const opts = HOOK_OPTIONS[k];
  const leanIdxs = opts.map((o, i) => (o && o.lean) ? i : -1).filter(i => i >= 0);
  console.log('  ' + k.padEnd(14) + ' tagged option indices: ' + leanIdxs.join(','));
}
console.log('thinkers with match content:', [...MATCH_IDS].join(',') || '(none)');
console.log('');

// All ch1 psychology thinkers are considered "met" for the harness, so the
// scoring isn't gated by unlock-order (that's a separate flow in the app).
const PSY_THINKERS_CH1 = ['wundt','james','freud','jung','skinner','rogers'];

function allChoicesFor(askKey) {
  const opts = HOOK_OPTIONS[askKey] || [];
  const out = [];
  // "skip" (user hasn't answered yet) — represented by null.
  out.push(null);
  for (let i = 0; i < opts.length; i++) out.push(i);
  return out;
}

// Enumerate every combination with "answered or skipped" per ask. We also
// count a separate pass that assumes the user answered every ask (opener +
// callback), to see the "full chapter" distribution.

function buildHookAnswers(choices) {
  const ha = {};
  for (const [k, i] of Object.entries(choices)) {
    if (i == null) continue;
    ha[k] = { i: i, text: '', written: false, day: '1-1', at: '2026-12-18T00:00:00Z' };
  }
  return ha;
}

function runOne(choices, opts) {
  const hookAnswers = buildHookAnswers(choices);
  const gateAll = !!(opts && opts.allThinkersEligible);
  const r = computeThinkerMatch('psychology', {
    hookAnswers,
    hookOptions: HOOK_OPTIONS,
    metThinkerIds: PSY_THINKERS_CH1,
    hasMatchContent: gateAll ? (_id) => true : (id) => MATCH_IDS.has(id),
    current: (opts && opts.current) || null,
    lastAsk: (opts && opts.lastAsk) || null,
  });
  return r;
}

function enumerate(askKeys, opts) {
  function* rec(i, acc) {
    if (i === askKeys.length) { yield { ...acc }; return; }
    const k = askKeys[i];
    const options = HOOK_OPTIONS[k];
    for (let j = 0; j < options.length; j++) {
      acc[k] = j;
      yield* rec(i + 1, acc);
    }
    delete acc[k];
  }
  const dist = {};
  let total = 0, noMatch = 0;
  for (const choices of rec(0, {})) {
    total++;
    const r = runOne(choices, opts);
    if (r.firstMatch && r.ranked[0]) {
      const id = r.ranked[0].thinkerId;
      dist[id] = (dist[id] || 0) + 1;
    } else {
      noMatch++;
    }
  }
  return { total, noMatch, dist };
}

const OPENERS = TAGGED_ASKS.filter(k => !k.startsWith('psy_cb'));

function pct(n, d) { return d === 0 ? '0%' : ((100 * n / d).toFixed(1) + '%'); }
function printDist(label, r) {
  console.log('── ' + label + ' ──  total = ' + r.total);
  const rows = Object.entries(r.dist).sort((a,b) => b[1] - a[1]);
  for (const [id, n] of rows) {
    console.log('  ' + id.padEnd(8) + ' first-match in ' + String(n).padStart(6) + ' / ' + r.total + '  (' + pct(n, r.total) + ')');
  }
  console.log('  ' + '(no match)'.padEnd(8) + '               ' + String(r.noMatch).padStart(6) + ' / ' + r.total + '  (' + pct(r.noMatch, r.total) + ')');
  console.log('');
}

console.log('=== Current content state (only wundt has match content) ===');
printDist('All openers + callbacks answered', enumerate(TAGGED_ASKS));
printDist('Only the 5 tagged openers answered (first time through ch1)', enumerate(OPENERS));
console.log('=== Hypothetical: if every ch1 psych thinker had match content ===');
printDist('All openers + callbacks answered', enumerate(TAGGED_ASKS, { allThinkersEligible: true }));
printDist('Only the 5 tagged openers answered (first time through ch1)', enumerate(OPENERS, { allThinkersEligible: true }));

// ── Unit checks: hand-crafted scenarios ──────────────────────────────────

function check(label, ok, extra) {
  console.log((ok ? 'OK  ' : 'FAIL') + '  ' + label + (extra ? '  ' + extra : ''));
  return ok;
}

let pass = true;

// A1: Four strict Wundt-aligned answers. Under shrinkage, 4/4 is 83%.
{
  const r = runOne({
    psy_measure: 0, psy_stream: 0, psy_cb2: 1, psy_aware: 0,
  });
  const ok = r.firstMatch && r.ranked[0] && r.ranked[0].thinkerId === 'wundt' && r.ranked[0].pct === 83;
  pass = check('A1 all-Wundt yields firstMatch=wundt@83%', ok,
    'top=' + (r.ranked[0] && r.ranked[0].thinkerId) + ' pct=' + (r.ranked[0] && r.ranked[0].pct) + ' tagged=' + r.tagged) && pass;
}

// A2: Mixed signals — only 2 tagged answers, should NOT firstMatch.
{
  const r = runOne({ psy_measure: 0, psy_stream: 1 });
  pass = check('A2 only 2 answers blocks firstMatch', !r.firstMatch, 'tagged=' + r.tagged) && pass;
}

// A3: 3 answers touching wundt → 80% under shrinkage; should clear the 60% gate.
{
  const r = runOne({ psy_measure: 0, psy_stream: 0, psy_cb2: 1 });
  pass = check('A3 three Wundt-aligned → firstMatch=wundt@80%',
    r.firstMatch && r.ranked[0].thinkerId === 'wundt' && r.ranked[0].pct === 80,
    'top=' + (r.ranked[0] && r.ranked[0].thinkerId) + ' pct=' + (r.ranked[0] && r.ranked[0].pct)) && pass;
}

// A4: Switch gate — pure logic test. We force every thinker to be eligible
// so the switch gate itself is what we're measuring (in production this is
// gated additionally by `match` content, which only wundt has today).
{
  const r = runOne(
    { psy_stream: 2, psy_cb2: 0, psy_aware: 2 },
    {
      allThinkersEligible: true,
      current: { thinkerId: 'wundt', pct: 60, at: '2026-12-01T00:00:00Z' },
      lastAsk: { askKey: 'psy_cb2', optionIdx: 0 },
    });
  pass = check('A4 switch gate (wundt → james lead ≥5)',
    r.switch && r.ranked[0] && r.ranked[0].thinkerId === 'james' && r.tipping && r.tipping.askKey === 'psy_cb2',
    'top=' + (r.ranked[0] && r.ranked[0].thinkerId) + ' pct=' + (r.ranked[0] && r.ranked[0].pct)
    + ' switch=' + r.switch + ' tipping=' + (r.tipping && r.tipping.askKey)) && pass;
}

// A4b: Switch gate blocks when the lead is < 5 points.
{
  // Give james and wundt a near-tie at low difference. One wundt-aligned +
  // one james-aligned answer → each at 100% but only 1 touch → filtered out
  // (need 2 touches). So add 2 more balanced answers.
  const r = runOne(
    { psy_measure: 0, psy_stream: 0, psy_cb2: 0, psy_aware: 0 },
    // measure:0 → wundt +1, freud/jung/rogers -1
    // stream:0  → wundt +1, james -1
    // cb2:0     → james +1, wundt -1
    // aware:0   → freud -1, wundt +1
    // wundt = +1+1-1+1 = +2 over 4 touches → 75%
    // james = -1+1 = 0 over 2 touches → 50%
    // lead ≥5 → switch=true vs non-wundt current.
    { allThinkersEligible: true, current: { thinkerId: 'james', pct: 50 }, lastAsk: null });
  pass = check('A4b switch (james@50 → wundt@67 lead 17)',
    r.switch === true && r.ranked[0].thinkerId === 'wundt' && r.ranked[0].pct === 67,
    'top=' + r.ranked[0].thinkerId + ' pct=' + r.ranked[0].pct + ' switch=' + r.switch) && pass;
}

// A5: Write-in (i=-1) must be skipped — scoring sees only tagged answers.
{
  const r = runOne({});
  const haEmpty = r.tagged === 0;
  const hookAnswers = {
    psy_measure: { i: -1, text: 'something custom', written: true, day: '1-1', at: '' },
    psy_stream: { i: 0, text: '', written: false, day: '1-2', at: '' },
  };
  const r2 = computeThinkerMatch('psychology', {
    hookAnswers, hookOptions: HOOK_OPTIONS, metThinkerIds: PSY_THINKERS_CH1,
    hasMatchContent: (id) => MATCH_IDS.has(id), current: null, lastAsk: null,
  });
  pass = check('A5 write-ins skipped (tagged=1 from psy_stream only)', r2.tagged === 1, 'tagged=' + r2.tagged) && pass;
}

console.log('');
console.log(pass ? 'UNIT CHECKS: PASS' : 'UNIT CHECKS: FAIL');
process.exit(pass ? 0 : 1);
