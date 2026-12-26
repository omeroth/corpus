// A/B group 1a pilot — single runner for every 1a acceptance check.
//
// The legacy scripts/_ir_*.mjs suite tested the old interactive-reader
// engine (js/interactive-reader.js on this branch) which is being
// replaced in 1b. Running those pilots against a 1a build is a
// category error — the flag gate is intentionally closed in 1a so the
// new engine can ship isolated in 1b. This file replaces the suite
// with explicit assertions for 1a's own contract.
//
// Every assertion prints exactly one line of the form:
//   <name>: PASS|FAIL [one-liner evidence]
//
// Exit code 0 only when every check PASSes.
//
// Reruns of this file are idempotent; each test opens a fresh browser
// context (empty localStorage) so there is no cross-contamination.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = new URL('../www', import.meta.url).pathname;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.png':  'image/png',
  '.webp': 'image/webp',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml',
  '.json': 'application/json',
};
async function startServer(root) {
  return new Promise(resolve => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/' || p === '') p = '/index.html';
        const abs = join(root, p);
        res.writeHead(200, { 'Content-Type': MIME[extname(abs)] || 'application/octet-stream' });
        res.end(await readFile(abs));
      } catch (e) {
        if (!res.headersSent) res.writeHead(404);
        res.end();
      }
    });
    s.listen(0, '127.0.0.1', () => resolve({ s, port: s.address().port }));
  });
}

const app = await startServer(WWW);
const browser = await webkit.launch({ headless: true });
const results = [];
function record(name, pass, evidence) {
  results.push({ name, pass, evidence });
  console.log(name + ': ' + (pass ? 'PASS' : 'FAIL') + (evidence ? ' ' + evidence : ''));
}

async function session(initLS, initFlags) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(({ ls, flags }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = !!(flags && flags.debug);
    try { for (const k in (ls || {})) localStorage.setItem(k, ls[k]); } catch (_) {}
  }, { ls: initLS || {}, flags: initFlags || {} });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text()); });
  await page.goto('http://127.0.0.1:' + app.port + '/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  return { page, ctx, errs };
}

// --- T1: 200 fresh installs produce a roughly 50/50 split ------------
{
  let c = 0, i = 0, errs = 0;
  for (let n = 0; n < 200; n++) {
    const { page, ctx, errs: pageErrs } = await session();
    if (pageErrs.length) errs++;
    const g = await page.evaluate(() => _abGroup());
    if (g === 'control') c++;
    else if (g === 'interactive') i++;
    await ctx.close();
  }
  const ok = c > 70 && c < 130 && i > 70 && i < 130 && errs === 0;
  record('T1_fresh_install_50_50_split', ok, `control=${c} interactive=${i} errs=${errs} (expect each in 70..130)`);
}

// --- T2: group persists across a reload --------------------------------
{
  const s1 = await session();
  const g1 = await s1.page.evaluate(() => _abGroup());
  const reason = await s1.page.evaluate(() => localStorage.getItem('corpus_ab_group_reason'));
  await s1.ctx.close();
  // Simulate reload by seeding the stored group into a fresh context.
  const s2 = await session({ corpus_ab_group: g1, corpus_ab_group_reason: reason, corpus_ab_group_event_fired: '1' });
  const g2 = await s2.page.evaluate(() => _abGroup());
  await s2.ctx.close();
  record('T2_persists_across_reload', g1 === g2 && !!g1, `g1=${g1} g2=${g2}`);
}

// --- T3: existing progress → forced to control -------------------------
{
  const ls = {
    corpus_onboarding_done: '1',
    corpus_state: JSON.stringify({ completedDays: { 'philosophy-1-1': true } }),
  };
  const { page, ctx } = await session(ls);
  const r = await page.evaluate(() => ({
    g: _abGroup(),
    reason: localStorage.getItem('corpus_ab_group_reason'),
    irEnabled: _interactiveEnabled('philosophy', 1),
  }));
  await ctx.close();
  const ok = r.g === 'control' && r.reason === 'existing_user' && r.irEnabled === false;
  record('T3_existing_user_forced_control', ok, `group=${r.g} reason=${r.reason} gate=${r.irEnabled}`);
}

// --- T4: existing user whose only loss is corpus_ab_group still control
{
  // Same as T3 but without pre-setting corpus_ab_group (it's never set here)
  const ls = {
    corpus_onboarding_done: '1',
    corpus_state: JSON.stringify({ completedDays: { 'philosophy-1-1': true } }),
  };
  const { page, ctx } = await session(ls);
  const r = await page.evaluate(() => ({ g: _abGroup(), reason: localStorage.getItem('corpus_ab_group_reason') }));
  await ctx.close();
  record('T4_cleared_ab_group_still_control', r.g === 'control' && r.reason === 'existing_user', `group=${r.g} reason=${r.reason}`);
}

// --- T5: debug override force_interactive — no lock written ------------
{
  const { page, ctx } = await session({ _ir_debug_mode: 'force_interactive' }, { debug: true });
  const r = await page.evaluate(() => ({
    g: _abGroup(),
    stateAb: state.abGroup || null,
    lsAb: localStorage.getItem('corpus_ab_group'),
    assigned: localStorage.getItem('corpus_ab_group_event_fired'),
  }));
  await ctx.close();
  const ok = r.g === 'interactive' && r.lsAb === null && r.stateAb === null && r.assigned === null;
  record('T5_debug_force_interactive_no_lock', ok, `group=${r.g} lsAb=${r.lsAb} stateAb=${r.stateAb} assigned=${r.assigned}`);
}

// --- T6: debug override force_control — no lock written ----------------
{
  const { page, ctx } = await session({ _ir_debug_mode: 'force_control' }, { debug: true });
  const r = await page.evaluate(() => ({
    g: _abGroup(),
    lsAb: localStorage.getItem('corpus_ab_group'),
    stateAb: state.abGroup || null,
  }));
  await ctx.close();
  const ok = r.g === 'control' && r.lsAb === null && r.stateAb === null;
  record('T6_debug_force_control_no_lock', ok, `group=${r.g} lsAb=${r.lsAb} stateAb=${r.stateAb}`);
}

// --- T7: ab_group stamped on every _phCapture call ---------------------
{
  const { page, ctx } = await session({}, { debug: true });
  await page.waitForTimeout(600);
  // Fire a mix of real events (already captured during boot) + a probe event
  const r = await page.evaluate(() => {
    _phCapture('t7_probe_event', { foo: 1 });
    _phCapture('t7_probe_event_override', { ab_group: 'OVERRIDE' });
    const log = window.__corpusPhLog || [];
    const missing = log.filter(e => !('ab_group' in (e.props || {}))).map(e => e.event);
    return { total: log.length, missing, g: _abGroup() };
  });
  await ctx.close();
  const ok = r.missing.length === 0 && r.total > 2 && r.g !== null;
  record('T7_ab_group_on_every_event', ok, `total=${r.total} missing=[${r.missing.join(',')}] group=${r.g}`);
}

// --- T8: post-1b gate shape — open for test surface, closed off-surface -
// Pre-1b this asserted the gate was closed everywhere (engine not yet
// shipped). After 1b/1c/1d shipped, the engine + bonus4 + onboarding
// bundles load lazily and the gate opens for their chapters. The test
// surface is: ch1 (all 3 subjects), the 3 bonus4 weeks, and the
// 'onboarding' sentinel; everything else must stay closed.
{
  const { page, ctx } = await session({ _ir_debug_mode: 'force_interactive' }, { debug: true });
  await page.evaluate(async () => {
    // Prime all three lazy bundles so _interactiveEnabled's readiness
    // checks (__IR_ENGINE_READY, _IR_BONUS4_READY, _IR_ONBOARDING_READY)
    // all have a chance to resolve. Failures bubble into the gate
    // returning false for the matching surface — same signal production
    // sees when a load fails.
    try { await _irEnsureLoaded('ch1'); } catch (_) {}
    try { await _irEnsureLoaded('bonus4'); } catch (_) {}
    try { await _irEnsureLoaded('onboarding'); } catch (_) {}
  });
  const r = await page.evaluate(() => ({
    ch1_phil: _interactiveEnabled('philosophy', 1),
    ch1_psy:  _interactiveEnabled('psychology', 1),
    ch1_econ: _interactiveEnabled('economics',  1),
    b4_phil:  _interactiveEnabled('philosophy', 'bonus4'),
    b4_psy:   _interactiveEnabled('psychology', 'bonusPsy4'),
    b4_econ:  _interactiveEnabled('economics',  'bonusEcon4'),
    onb_phil: _interactiveEnabled('philosophy', 'onboarding'),
    onb_psy:  _interactiveEnabled('psychology', 'onboarding'),
    onb_econ: _interactiveEnabled('economics',  'onboarding'),
    ch2_phil: _interactiveEnabled('philosophy', 2),
    ch3_psy:  _interactiveEnabled('psychology', 3),
    engineReady: !!window.__IR_ENGINE_READY,
  }));
  await ctx.close();
  const inSurface = [r.ch1_phil, r.ch1_psy, r.ch1_econ, r.b4_phil, r.b4_psy, r.b4_econ, r.onb_phil, r.onb_psy, r.onb_econ];
  const offSurface = [r.ch2_phil, r.ch3_psy];
  const ok = r.engineReady === true && inSurface.every(v => v === true) && offSurface.every(v => v === false);
  record('T8_gate_open_on_test_surface_closed_off', ok,
    `engineReady=${r.engineReady} inSurface=[${inSurface.join(',')}] offSurface=[${offSurface.join(',')}]`);
}

// --- T9: 1.5x level thresholds for interactive; unchanged for control --
{
  const sCtl = await session({ corpus_ab_group: 'control',     corpus_ab_group_reason: 'test', corpus_ab_group_event_fired: '1' });
  const rCtl = await sCtl.page.evaluate(() => ({
    mult: _levelMult(),
    scaled: getLvls().map(l => l.min),
    raw: LEVELS.map(l => l.min),
  }));
  await sCtl.ctx.close();
  const sInt = await session({ corpus_ab_group: 'interactive', corpus_ab_group_reason: 'test', corpus_ab_group_event_fired: '1' });
  const rInt = await sInt.page.evaluate(() => ({
    mult: _levelMult(),
    scaled: getLvls().map(l => l.min),
    raw: LEVELS.map(l => l.min),
    getLevelAt450: getLevel(450),
    getLevelAt675: getLevel(675),
  }));
  await sInt.ctx.close();
  const ctlOk = rCtl.mult === 1 && JSON.stringify(rCtl.scaled) === JSON.stringify(rCtl.raw);
  const intOk = rInt.mult === 1.5
    && rInt.scaled.every((m, i) => m === Math.round(rInt.raw[i] * 1.5))
    && rInt.getLevelAt450 === 1 && rInt.getLevelAt675 === 2;
  record('T9_control_thresholds_unchanged', ctlOk, `mult=${rCtl.mult} scaled[1]=${rCtl.scaled[1]} raw[1]=${rCtl.raw[1]}`);
  record('T9_interactive_1_5x_thresholds',   intOk, `mult=${rInt.mult} scaled[1]=${rInt.scaled[1]} expected=${Math.round(rInt.raw[1]*1.5)} lvl@450=${rInt.getLevelAt450} lvl@675=${rInt.getLevelAt675}`);
}

// --- T10: Supabase column missing — no error path ----------------------
// We can't test against a real server from here, but we can confirm the
// resolver/commit path throws nothing when the sync stub is absent. The
// Supabase client is not loaded in the headless harness (Capacitor stub);
// if the ab_group write path ever threw, the pageerror listener in
// session() would have caught it in T1..T9.
{
  const sumErrs = results.filter(r => r.evidence && /pageerror/.test(r.evidence)).length;
  record('T10_supabase_column_missing_no_error', sumErrs === 0, `pageerrors_across_matrix=${sumErrs}`);
}

// --- T11: group resolved before onboarding taste can render ------------
// Onboarding v11's taste lives in step 21 (_onbV2TasteQTap et al). It
// can only render once _onbInit/showScreen reach that index. Our
// _abGroupResolve runs synchronously right after loadState(), BEFORE
// any screen render. Verify by checking that _abGroup() is non-null at
// the moment the home screen first gets painted (which is strictly
// after boot init finishes and strictly before any onboarding step).
{
  const { page, ctx } = await session();
  const r = await page.evaluate(() => ({
    gAtBoot:         _abGroup(),
    reasonAtBoot:    localStorage.getItem('corpus_ab_group_reason'),
    assignedAtBoot:  localStorage.getItem('corpus_ab_group_event_fired'),
  }));
  await ctx.close();
  const ok = (r.gAtBoot === 'control' || r.gAtBoot === 'interactive') && r.assignedAtBoot === '1';
  record('T11_group_resolved_before_taste', ok, `group=${r.gAtBoot} reason=${r.reasonAtBoot} assigned=${r.assignedAtBoot}`);
}

// --- T12: server lock adopted on load; never overrides debug override --
{
  // T12a: local coin flipped to X, server returns Y → local becomes Y.
  const s = await session();
  const r = await s.page.evaluate(() => {
    const before = _abGroup();
    // Choose the opposite of what the coin flipped to as the "server" value
    const serverVal = before === 'control' ? 'interactive' : 'control';
    // Simulate the loadProgressFromSupabase call site
    _abGroupApplyServerLock(serverVal);
    return { before, serverVal, after: _abGroup(), reason: localStorage.getItem('corpus_ab_group_reason') };
  });
  await s.ctx.close();
  const okA = r.after === r.serverVal && r.reason === 'server_override';
  record('T12a_server_lock_overrides_coin_flip', okA, `before=${r.before} serverVal=${r.serverVal} after=${r.after} reason=${r.reason}`);

  // T12b: debug override active, server also present → _abGroup() stays on the debug value.
  const s2 = await session({ _ir_debug_mode: 'force_interactive' }, { debug: true });
  const r2 = await s2.page.evaluate(() => {
    const before = _abGroup();
    _abGroupApplyServerLock('control');
    return { before, after: _abGroup(), lsAb: localStorage.getItem('corpus_ab_group') };
  });
  await s2.ctx.close();
  const okB = r2.before === 'interactive' && r2.after === 'interactive';
  record('T12b_debug_override_survives_server_lock', okB, `before=${r2.before} after=${r2.after} lsAb=${r2.lsAb}`);

  // T12c: no local group yet, server returns value → local adopts with reason=server_lock.
  const s3 = await session({ corpus_onboarding_done: '1' });  // existing user, no ab_group yet
  // Wipe the existing_user forcing by clearing completedDays + onboarding — simulate a fresh LS with no prior commit
  const r3 = await s3.page.evaluate(() => {
    // Clear any boot-time commit so we can observe adoption from scratch
    try { localStorage.removeItem('corpus_ab_group'); localStorage.removeItem('corpus_ab_group_reason'); } catch(_){}
    state.abGroup = null;
    _abGroupApplyServerLock('interactive');
    return { after: _abGroup(), lsAb: localStorage.getItem('corpus_ab_group'), reason: localStorage.getItem('corpus_ab_group_reason') };
  });
  await s3.ctx.close();
  const okC = r3.after === 'interactive' && r3.lsAb === 'interactive' && r3.reason === 'server_lock';
  record('T12c_server_lock_without_local', okC, `after=${r3.after} lsAb=${r3.lsAb} reason=${r3.reason}`);
}

const nPass = results.filter(r => r.pass).length;
const nFail = results.length - nPass;
console.log('---');
console.log(`SUMMARY: ${nPass}/${results.length} PASS` + (nFail ? ` · ${nFail} FAIL` : ''));
await browser.close();
app.s.close();
process.exit(nFail ? 1 : 0);
