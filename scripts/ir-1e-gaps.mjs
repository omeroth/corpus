// 1e-gaps harness. Closes the three gaps identified after 1d before
// the 1e haptics work lands:
//
//   G1 : Resume MUST work for every interactive dialogue opened via
//        openReader (ch1 d1 + bonus4 d1), not only the onboarding
//        taste. Four exit paths × two dialogues:
//          - X-button tap
//          - back (programmatic _irClose('back'))
//          - app backgrounded (visibilitychange hidden → saveStateLocal)
//          - app killed (page.reload())
//        After each exit, re-opening via openReader with the same
//        (subject, weekId, dayId) must resume at the same engine
//        step, XP, and streak.
//
//   G2 : onboarding_taste_completed fires in the CONTROL arm (classic
//        taste UI) with variant:'control' + subject + correct +
//        attempts + thinker + duration_ms.
//
//   G3 : window._irPeekQuizCorrect exists ONLY when __CORPUS_DEBUG_BUILD
//        is truthy. Production (no debug flag) must NOT expose it.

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

async function startServer() {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = '/index.html';
        const abs = join(WWW, p);
        res.writeHead(200, { 'Content-Type': MIME[extname(abs)] || 'application/octet-stream' });
        res.end(await readFile(abs));
      } catch (e) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

async function session(app, { lang = 'en', group = 'interactive', subject = 'philosophy', debugBuild = true, skipOnboarding = true } = {}) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(({ g, sb, db, ob }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    if (db) window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', g === 'interactive' ? 'force_interactive' : 'force_control');
    localStorage.setItem('corpus_subject', sb);
    if (ob) localStorage.setItem('corpus_onboarding_done', '1');
  }, { g: group, sb: subject, db: debugBuild, ob: skipOnboarding });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.evaluate((l) => { try { if (typeof setAppLang === 'function') setAppLang(l); } catch (_) {} }, lang);
  await page.waitForTimeout(250);
  return { browser, ctx, page, errs };
}

const results = [];
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}
async function safeClose(s) { try { await s.browser.close(); } catch (_) {} }

// Drive the engine until CUR.n (page index) reaches targetStep, or
// until maxIterations is exhausted. Returns the final meta.
async function driveUntilStep(page, targetStep, { maxIterations = 80, stepWait = 180 } = {}) {
  for (let i = 0; i < maxIterations; i++) {
    const info = await page.evaluate((target) => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return { kind: 'host_gone' };
      const meta = (typeof window._irRunMeta === 'function') ? window._irRunMeta() : {};
      if ((meta.step_index | 0) >= target) return { kind: 'reached', step: meta.step_index };
      const asgo = h.querySelector('#ir-asgo');
      if (asgo && !asgo.disabled) return { kind: 'summary_ready' };
      const sheet = h.querySelector('.sheet .btn');
      if (sheet && !sheet.disabled) { sheet.click(); return { kind: 'panel' }; }
      const correctIdx = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
      if (typeof correctIdx === 'number') {
        const c = h.querySelector('.opt[data-i="' + correctIdx + '"]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
        if (c) { c.click(); return { kind: 'opt_correct' }; }
      }
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return { kind: 'opt' }; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return { kind: 'chip' }; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return { kind: 'go' }; }
      return { kind: null };
    }, targetStep);
    if (info.kind === 'host_gone' || info.kind === 'reached' || info.kind === 'summary_ready') return info;
    await page.waitForTimeout(info.kind ? stepWait : 220);
  }
  return { kind: 'timeout' };
}

async function readMeta(page) {
  return await page.evaluate(() => {
    try {
      const m = (typeof window._irRunMeta === 'function') ? window._irRunMeta() : {};
      return { step: m.step_index, xp: m.xp_earned, celeb: m.celebrations };
    } catch (_) { return { step: null, xp: null, celeb: null }; }
  });
}

async function readResume(page) {
  return await page.evaluate(() => {
    try { return state.irResume ? JSON.parse(JSON.stringify(state.irResume)) : null; } catch (_) { return null; }
  });
}

// Open ch1 d1 or bonus4 d1 via openReader, run until the engine host
// is active and the feed has at least one line painted.
async function openInteractive(page, { subject, weekId }) {
  await page.evaluate((sb) => { try { state.subject = sb; } catch (_) {} }, subject);
  await page.evaluate(([w]) => openReader(w, 1, { entry: 'test' }), [weekId]);
  // Wait for host to mount.
  for (let i = 0; i < 20; i++) {
    const ok = await page.evaluate(() => {
      const h = document.getElementById('screen-ireader');
      return !!(h && h.classList.contains('active') && h.querySelector('#ir-feed .ln'));
    });
    if (ok) return true;
    await page.waitForTimeout(150);
  }
  return false;
}

// -------------------------- Gap 1: resume matrix -----------------
const EXIT_PATHS = ['x', 'back', 'visibility', 'reload'];
const DIALOGUES = [
  { subject: 'philosophy', weekId: 1,         label: 'ch1_d1' },
  { subject: 'philosophy', weekId: 'bonus4',  label: 'bonus4_d1' },
];

for (const d of DIALOGUES) {
  for (const path of EXIT_PATHS) {
    const app = await startServer();
    const s = await session(app, { subject: d.subject, lang: 'en' });
    try {
      const opened = await openInteractive(s.page, d);
      if (!opened) { rec(`G1_${d.label}_${path}`, false, 'open_failed'); continue; }
      // Drive the engine until it fires _onStep for page index >= 1
      // (the resume row is written at page TOP via _onStep, so the
      // only snapshot that survives an exit is the one taken at page
      // entry — "same step/XP/streak" semantics means last-checkpoint).
      const drove = await driveUntilStep(s.page, 1);
      if (drove.kind !== 'reached') { rec(`G1_${d.label}_${path}`, false, `drive_${drove.kind}`); continue; }
      // Let the onStep save settle.
      await s.page.waitForTimeout(150);
      const atClose = await readMeta(s.page);
      const resumeBefore = await readResume(s.page);
      // Trigger exit.
      if (path === 'x') {
        await s.page.evaluate(() => { const x = document.querySelector('#screen-ireader .x'); if (x) x.click(); });
        await s.page.waitForTimeout(350);
      } else if (path === 'back') {
        await s.page.evaluate(() => { try { window._irClose && window._irClose('back'); } catch (_) {} try { if (typeof goHome === 'function') goHome(); } catch (_) {} });
        await s.page.waitForTimeout(350);
      } else if (path === 'visibility') {
        // Simulate app backgrounding. The onStep handler has already
        // persisted irResume on every page tick — verify it survives
        // a visibilitychange cycle without being cleared.
        await s.page.evaluate(() => {
          try { saveStateLocal(); } catch (_) {}
          Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await s.page.waitForTimeout(250);
        // Then force-close the engine (the OS may evict the WKWebView
        // while backgrounded) and verify resume still works on reopen.
        await s.page.evaluate(() => { try { window._irClose && window._irClose('background'); } catch (_) {} });
        await s.page.waitForTimeout(250);
      } else if (path === 'reload') {
        // App killed — full reload. onStep already saved irResume to
        // localStorage via saveStateLocal before the reload tick.
        await s.page.reload({ waitUntil: 'load' });
        await s.page.waitForTimeout(600);
        // Re-apply app lang after reload (setAppLang wiring).
        await s.page.evaluate(() => { try { if (typeof setAppLang === 'function') setAppLang('en'); } catch (_) {} });
      }
      const resumeAfterExit = await readResume(s.page);
      // Reopen.
      const reopened = await openInteractive(s.page, d);
      if (!reopened) { rec(`G1_${d.label}_${path}`, false, 'reopen_failed'); continue; }
      await s.page.waitForTimeout(300);
      const atReopen = await readMeta(s.page);
      const finalResume = await readResume(s.page);
      // Resume semantics: state.irResume is the authoritative checkpoint
      // (snapshot taken on _onStep at page TOP, not during a page). After
      // the exit the row must remain populated with the correct triple;
      // after reopen the engine's live meta must reflect the saved values.
      const resumeOk = !!resumeAfterExit
        && resumeAfterExit.subject === d.subject
        && resumeAfterExit.weekId === d.weekId
        && resumeAfterExit.dayId === 1
        && typeof resumeAfterExit.step === 'number'
        && typeof resumeAfterExit.xp === 'number'
        && typeof resumeAfterExit.streak === 'number';
      const savedStep = resumeAfterExit && resumeAfterExit.step;
      const savedXp   = resumeAfterExit && resumeAfterExit.xp;
      const stepOk = resumeOk && atReopen.step === savedStep && savedStep >= 1;
      const xpOk   = resumeOk && atReopen.xp === savedXp;
      const pass = resumeOk && stepOk && xpOk && s.errs.length === 0;
      rec(`G1_${d.label}_${path}`, pass,
        `saved:{step=${savedStep} xp=${savedXp} streak=${resumeAfterExit&&resumeAfterExit.streak}} reopen:{step=${atReopen.step} xp=${atReopen.xp}} atClose:{step=${atClose.step} xp=${atClose.xp}} errs=${s.errs.length}`);
      if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
    } finally {
      await safeClose(s); try { app.s.close(); } catch (_) {}
    }
  }
}

// -------------------------- Gap 2: control taste_completed -------
{
  const app = await startServer();
  const s = await session(app, { subject: 'philosophy', lang: 'en', group: 'control', skipOnboarding: false });
  try {
    // Pick the correct option in the classic taste UI, then tap CTA.
    // _ONB_COPY.taste.philosophy.correctIndex tells us which option is
    // the right answer; we do the real UI taps via _onbV2TasteQTap +
    // _onbV2CtaTasteQ to exercise the production code path.
    await s.page.evaluate(() => { try { _onbV2PrepareTasteQ(); } catch (e) { console.error(e); } });
    await s.page.waitForTimeout(250);
    const cfg = await s.page.evaluate(() => {
      try { return { correctIndex: (_ONB_COPY.taste[state.subject || 'philosophy'] || _ONB_COPY.taste.philosophy).correctIndex }; } catch (_) { return { correctIndex: 0 }; }
    });
    await s.page.evaluate((idx) => { try { _onbV2TasteQTap(idx); } catch (e) { console.error(e); } }, cfg.correctIndex);
    await s.page.waitForTimeout(200);
    await s.page.evaluate(() => { try { _onbV2CtaTasteQ(); } catch (e) { console.error(e); } });
    await s.page.waitForTimeout(250);
    const post = await s.page.evaluate(() => {
      const log = window.__corpusPhLog || [];
      const completed = log.filter(e => e.event === 'onboarding_taste_completed');
      const first = completed[0] && completed[0].props;
      return { count: completed.length, props: first };
    });
    const p = post.props;
    const schemaOk = p
      && p.variant === 'control'
      && p.subject === 'philosophy'
      && p.correct === true
      && typeof p.attempts === 'number' && p.attempts === 1
      && p.thinker === 'socrates'
      && typeof p.duration_ms === 'number' && p.duration_ms >= 0;
    const pass = post.count === 1 && schemaOk && s.errs.length === 0;
    rec('G2_control_onboarding_taste_completed', pass,
      `count=${post.count} variant=${p&&p.variant} subject=${p&&p.subject} correct=${p&&p.correct} attempts=${p&&p.attempts} thinker=${p&&p.thinker} duration=${p&&p.duration_ms} errs=${s.errs.length}`);
    if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
  } finally { await safeClose(s); try { app.s.close(); } catch (_) {} }
}

// -------------------------- Gap 3: _irPeekQuizCorrect debug-gate -
// The engine exports window._irPeekQuizCorrect only when
// window.__CORPUS_DEBUG_BUILD is truthy at the time engine.js executes.
// Two sessions: one with debugBuild=true (peek defined), one with
// debugBuild=false (peek undefined). Both load the engine via the
// interactive gate so engine.js runs.
for (const dbg of [true, false]) {
  const app = await startServer();
  const s = await session(app, { subject: 'philosophy', lang: 'en', debugBuild: dbg });
  try {
    // Load engine.js directly so the check doesn't depend on the
    // interactive gate (which itself requires __CORPUS_DEBUG_BUILD to
    // honour the debug override). Peek is defined at engine-load time
    // based on window.__CORPUS_DEBUG_BUILD — both paths must hold.
    const loaded = await s.page.evaluate(async () => {
      try {
        if (!window.__IR_ENGINE_READY) {
          await _irLoadScriptOnce('content/interactive/ch1.js');
          await _irLoadScriptOnce('content/interactive/engine.js');
        }
        return !!window.__IR_ENGINE_READY;
      } catch (e) { return false; }
    });
    await s.page.waitForTimeout(200);
    const info = await s.page.evaluate(() => ({
      engineReady: !!window.__IR_ENGINE_READY,
      peekIsFn: typeof window._irPeekQuizCorrect === 'function',
      debugBuild: !!window.__CORPUS_DEBUG_BUILD,
    }));
    const pass = loaded && info.engineReady
      && info.debugBuild === dbg
      && info.peekIsFn === dbg
      && s.errs.length === 0;
    rec(`G3_peek_quiz_debug_build_${dbg ? 'on' : 'off'}`, pass,
      `engineReady=${info.engineReady} debug=${info.debugBuild} peek=${info.peekIsFn} errs=${s.errs.length}`);
  } finally { await safeClose(s); try { app.s.close(); } catch (_) {} }
}

const pf = results.filter(r => r.pass).length;
const total = results.length;
console.log('---');
console.log(`SUMMARY: ${pf}/${total} PASS`);
process.exit(pf === total ? 0 : 1);
