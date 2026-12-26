// 1c harness. Covers the three bonus4 chapters (bonus4 / bonusPsy4 /
// bonusEcon4) in the interactive arm + bulb/paywall parity against the
// control arm for both ch1 d1 and bonus4 d1 as a free user.
//
// Matrix:
//   T1a..T1f : 6 bonus4 drive-to-end (3 bonus weeks × en/he). Real taps.
//   T2       : bonus4 content_missing fallback (no _IR_BONUS4_READY)
//   T3       : bulb drain parity, ch1 d1   (interactive vs control)
//   T4       : bulb drain parity, bonus4 d1 (interactive vs control)
//
// Every case opens via openReader() — no state.completedDays shortcut.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

process.on('unhandledRejection', (e) => {
  if (String(e && e.message || e).includes('Target page, context or browser has been closed')) return;
  console.error('[unhandled]', e);
});

const WWW = '/tmp/corpus-interactive-ch1-ab/www';
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };

async function startServer({ fourOhFour = [] } = {}) {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = '/index.html';
        if (fourOhFour.some(f => p.endsWith(f))) { res.writeHead(404); res.end('forced 404'); return; }
        const abs = join(WWW, p);
        res.writeHead(200, { 'Content-Type': MIME[extname(abs)] || 'application/octet-stream' });
        res.end(await readFile(abs));
      } catch (e) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

async function session(app, { lang = 'en', group = 'interactive', subject = 'philosophy' } = {}) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(({ g, l, sb }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', g === 'interactive' ? 'force_interactive' : 'force_control');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_subject', sb);
    localStorage.setItem('corpus_onboarding_done', '1');
  }, { g: group, l: lang, sb: subject });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  return { browser, ctx, page, errs };
}

const results = [];
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}
async function safeClose(s) { try { await s.browser.close(); } catch (_) {} }

async function driveInteractiveToEnd(page, { maxIterations = 500, stepWait = 180 } = {}) {
  let iterations = 0;
  while (iterations++ < maxIterations) {
    const kind = await page.evaluate(() => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const asgo = h.querySelector('#ir-asgo');
      if (asgo && !asgo.disabled) { asgo.click(); return 'asgo'; }
      const acgo = h.querySelector('#ir-acgo');
      if (acgo && !acgo.disabled) { acgo.click(); return 'acgo'; }
      const sheetBtn = h.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return 'panel'; }
      const face = h.querySelector('.face:not([disabled])');
      if (face) { face.click(); return 'face'; }
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return 'opt'; }
      const dive = h.querySelector('.chip.dive:not([disabled])');
      if (dive) { dive.click(); return 'dive'; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    });
    if (kind === 'host_gone') return { completed: true, iterations, note: 'host_unmounted' };
    if (kind === 'asgo') return { completed: true, iterations };
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { completed: false, iterations };
}

async function driveClassicToEnd(page, { maxIterations = 500, stepWait = 150 } = {}) {
  // Classic reader: pick correct quiz options (matched by
  // dataset.correctText === dataset.optionText), tap the feedback bar's
  // primary CTA (.rd-fb-btn), advance via .btn-reader-next, and end on
  // #modal-complete's primary CTA which fires finishDay→commit.
  let iterations = 0;
  while (iterations++ < maxIterations) {
    const r = await page.evaluate(() => {
      const mc = document.getElementById('modal-complete');
      if (mc && mc.classList.contains('active')) {
        // Dialogue reached the summary. Any _commitDialogueCompletion
        // call on finishDay() has already run — we stop here.
        return 'summary';
      }
      // Quiz feedback modal (older path) or the overlay inline feedback.
      const qfm = document.getElementById('modal-quiz-feedback');
      if (qfm && qfm.classList.contains('active')) {
        const b = qfm.querySelector('.cc-a:not([disabled]), button:not([disabled])');
        if (b) { b.click(); return 'qfm'; }
      }
      // Feedback bar (round 20+) — tap its primary button.
      const fbBtn = document.querySelector('.rd-fb .rd-fb-btn:not([disabled])');
      if (fbBtn) { fbBtn.click(); return 'fb'; }
      // Quiz: pick a correct option when a quiz is currently rendered.
      const opts = Array.from(document.querySelectorAll('#screen-reader .quiz-option:not(:disabled)'));
      if (opts.length) {
        const correct = opts.find(b => b.dataset.correctText && b.dataset.optionText === b.dataset.correctText);
        const b = correct || opts[0];
        b.click();
        return 'opt';
      }
      // Primary reader CTA (Continue / Finish).
      const next = document.querySelector('#reader-btn-bar .btn-reader-next:not([disabled])');
      if (next) { next.click(); return 'next'; }
      const anyCta = document.querySelector('#screen-reader .cc-a:not([disabled])');
      if (anyCta) { anyCta.click(); return 'cta'; }
      return null;
    });
    if (r === 'summary') return { completed: true, iterations };
    if (r) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { completed: false, iterations };
}

// Snapshot bulb level by reading the single source of truth helper.
async function readBulb(page) {
  return await page.evaluate(() => {
    try { return typeof _bulbLevel === 'function' ? _bulbLevel() : null; } catch (_) { return null; }
  });
}

// Weekly → subject bindings for bonus4.
const BONUS = [
  { subject: 'philosophy', weekId: 'bonus4' },
  { subject: 'psychology', weekId: 'bonusPsy4' },
  { subject: 'economics',  weekId: 'bonusEcon4' },
];

// ---- T1: 6 bonus4 drive-to-end (interactive) --------------------
for (const { subject, weekId } of BONUS) {
  for (const lang of ['en', 'he']) {
    const app = await startServer();
    const s = await session(app, { subject, lang });
    await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
    const prevXp = await s.page.evaluate(() => (state.xp || 0));
    await s.page.evaluate(([w]) => openReader(w, 1, { entry: 'test' }), [weekId]);
    await s.page.waitForTimeout(700);
    const drive = await driveInteractiveToEnd(s.page);
    const post = await s.page.evaluate(([sb, w]) => {
      // dayKey format: bonus* chapters are `<weekId>-<dayId>` (globally
      // unique), regular integer weeks are `<subject>-<weekId>-<dayId>`.
      const key = String(w).startsWith('bonus') ? (w + '-1') : (sb + '-' + w + '-1');
      const log = window.__corpusPhLog || [];
      const started = log.filter(e => e.event === 'interactive_dialogue_started');
      const completed = log.filter(e => e.event === 'interactive_dialogue_completed');
      const abandoned = log.filter(e => e.event === 'interactive_dialogue_abandoned');
      const firstCompleted = completed[0] && completed[0].props;
      return {
        completedKey: !!(state.completedDays && state.completedDays[key]),
        startedCount: started.length,
        completedCount: completed.length,
        abandonedCount: abandoned.length,
        completedProps: firstCompleted,
        stateXp: state.xp || 0,
        bonus4Loaded: !!window._IR_BONUS4_READY,
      };
    }, [subject, weekId]);
    await safeClose(s); try { app.s.close(); } catch (_) {}
    const xpEarned = post.completedProps && post.completedProps.xp_earned;
    const xpDeltaOk = typeof xpEarned === 'number' && post.stateXp === prevXp + xpEarned;
    const schemaOk = post.completedProps
      && post.completedProps.ab_group === 'interactive'
      && post.completedProps.subject === subject
      && post.completedProps.week_id === weekId
      && post.completedProps.day_id === 1
      && typeof post.completedProps.xp_earned === 'number'
      && typeof post.completedProps.celebrations === 'number'
      && typeof post.completedProps.steps_total === 'number'
      && typeof post.completedProps.duration_ms === 'number';
    const pass = drive.completed && post.completedKey && post.startedCount === 1
      && post.completedCount === 1 && post.abandonedCount === 0 && schemaOk
      && xpDeltaOk && post.bonus4Loaded && s.errs.length === 0;
    rec(`T1_${subject}_${weekId}_${lang}_bonus4_drive`, pass,
      `completed=${drive.completed} iters=${drive.iterations} key=${post.completedKey} started=${post.startedCount} completed=${post.completedCount} xp=${xpEarned} bonus4=${post.bonus4Loaded} xpDeltaOk=${xpDeltaOk} errs=${s.errs.length}`);
    if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
  }
}

// ---- T2: bonus4.js 404 → load_failed → classic fallback ---------
{
  // Force the bonus4 script URL to 404. The lazy loader's _irLoadScriptOnce
  // rejects, _irEnsureLoaded catches and emits interactive_fallback with
  // reason='load_failed'; the gate falls through to classic.
  const app = await startServer({ fourOhFour: ['/content/interactive/bonus4.js'] });
  const s = await session(app, { subject: 'philosophy', lang: 'en' });
  await s.page.evaluate(() => { try { state.subject = 'philosophy'; } catch(_){} });
  await s.page.evaluate(() => openReader('bonus4', 1, { entry: 'test' }));
  await s.page.waitForTimeout(1000);
  const post = await s.page.evaluate(() => {
    const log = window.__corpusPhLog || [];
    const sr = document.getElementById('screen-reader');
    const ir = document.getElementById('screen-ireader');
    const fb = log.filter(e => e.event === 'interactive_fallback');
    return {
      interactiveStartedCount: log.filter(e => e.event === 'interactive_dialogue_started').length,
      classicActive: !!(sr && sr.classList.contains('active')),
      irActive: !!(ir && ir.classList.contains('active')),
      fallbackCount: fb.length,
      fallbackReason: fb[0] && fb[0].props && fb[0].props.reason,
    };
  });
  await safeClose(s); try { app.s.close(); } catch (_) {}
  // The forced 404 produces one expected console error from the browser
  // ("Failed to load resource"). Filter it so unrelated errors still fail.
  const unexpectedErrs = s.errs.filter(e => !/bonus4\.js|404|Failed to load resource|script load failed/i.test(e));
  const pass = post.interactiveStartedCount === 0
    && post.classicActive && !post.irActive
    && post.fallbackCount >= 1 && post.fallbackReason === 'load_failed'
    && unexpectedErrs.length === 0;
  rec('T2_bonus4_load_failed_routes_classic', pass,
    `interactiveStarted=${post.interactiveStartedCount} classicActive=${post.classicActive} irActive=${post.irActive} fallbacks=${post.fallbackCount} reason=${post.fallbackReason} errs=${s.errs.length} unexpected=${unexpectedErrs.length}`);
}

// ---- T3: bulb parity for ch1 d1 (free user) ----------------------
async function bulbAfterRun({ group, subject, weekId, drive }) {
  const app = await startServer();
  const s = await session(app, { subject, lang: 'en', group });
  await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
  const before = await readBulb(s.page);
  await s.page.evaluate(([w]) => openReader(w, 1, { entry: 'test' }), [weekId]);
  await s.page.waitForTimeout(700);
  const r = await drive(s.page);
  await s.page.waitForTimeout(400);
  const after = await readBulb(s.page);
  const completedKey = await s.page.evaluate(([sb, w]) => {
    const key = String(w).startsWith('bonus') ? (w + '-1') : (sb + '-' + w + '-1');
    return !!(state.completedDays && state.completedDays[key]);
  }, [subject, weekId]);
  await safeClose(s); try { app.s.close(); } catch (_) {}
  return { before, after, completedKey, driveCompleted: r.completed, errs: s.errs };
}
{
  const inter = await bulbAfterRun({ group: 'interactive', subject: 'philosophy', weekId: 1, drive: driveInteractiveToEnd });
  const ctrl  = await bulbAfterRun({ group: 'control',     subject: 'philosophy', weekId: 1, drive: driveClassicToEnd });
  const delta = Math.abs((inter.after ?? 0) - (ctrl.after ?? 0));
  // Expect both land at 1 - BULB_COST_PER_DIALOGUE ≈ 0.57, within 0.01.
  const pass = inter.completedKey && ctrl.completedKey
    && inter.driveCompleted && ctrl.driveCompleted
    && typeof inter.after === 'number' && typeof ctrl.after === 'number'
    && delta <= 0.01
    && inter.after < inter.before && ctrl.after < ctrl.before
    && inter.errs.length === 0 && ctrl.errs.length === 0;
  rec('T3_bulb_parity_ch1_d1_free_user', pass,
    `interBefore=${inter.before} interAfter=${inter.after} ctrlBefore=${ctrl.before} ctrlAfter=${ctrl.after} delta=${delta.toFixed(4)} interKey=${inter.completedKey} ctrlKey=${ctrl.completedKey}`);
}

// ---- T4: bulb parity for bonus4 d1 (free user) -------------------
{
  const inter = await bulbAfterRun({ group: 'interactive', subject: 'philosophy', weekId: 'bonus4', drive: driveInteractiveToEnd });
  const ctrl  = await bulbAfterRun({ group: 'control',     subject: 'philosophy', weekId: 'bonus4', drive: driveClassicToEnd });
  const delta = Math.abs((inter.after ?? 0) - (ctrl.after ?? 0));
  const pass = inter.completedKey && ctrl.completedKey
    && inter.driveCompleted && ctrl.driveCompleted
    && typeof inter.after === 'number' && typeof ctrl.after === 'number'
    && delta <= 0.01
    && inter.after < inter.before && ctrl.after < ctrl.before
    && inter.errs.length === 0 && ctrl.errs.length === 0;
  rec('T4_bulb_parity_bonus4_d1_free_user', pass,
    `interBefore=${inter.before} interAfter=${inter.after} ctrlBefore=${ctrl.before} ctrlAfter=${ctrl.after} delta=${delta.toFixed(4)} interKey=${inter.completedKey} ctrlKey=${ctrl.completedKey}`);
}

const pf = results.filter(r => r.pass).length;
const total = results.length;
console.log('---');
console.log(`SUMMARY: ${pf}/${total} PASS`);
process.exit(pf === total ? 0 : 1);
