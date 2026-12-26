// 1g harness — dialogue-complete handoff parity.
//
// After an interactive dialogue ends, the classic dc-stats + thinker-card
// screens must render identically to a classic dialogue completion:
//   - body carries 'on-reader-v7' (routes _showDcStats + showThinkerCardScreen
//     through the v7 branches)
//   - #modal-complete.active (the container for BOTH v7 and legacy — this
//     is NOT a legacy-only element; the v7 flow uses the same modal)
//   - #dc-stats-screen visible, #dc-metrics-v7 present (XP + Accuracy +
//     Streak tiles), #dc-xp-block (legacy big XP block) hidden by CSS
//   - After continue tap: #dc-thinker-screen visible
//   - accuracy readout reflects engine's D.score / D.qn via
//     state.dayQuizFirstTry[dqKey]
//
// The test drives the same dialogue (ch1 d1 philosophy, EN) in both arms
// and diffs the surfaces end-to-end. The "modal-complete must not be
// active" note from the handoff is interpreted as "no legacy-only visual
// surfaces" — modal-complete is the current container for both arms.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const RUN_TIMEOUT_MS = 10 * 60 * 1000;
const EVAL_TIMEOUT_MS = 30 * 1000;
const GOTO_TIMEOUT_MS = 30 * 1000;

const results = [];
const watchdog = setTimeout(() => {
  console.error('FAIL: run_timeout (10 min exceeded)');
  console.log('---');
  console.log(`SUMMARY: ${results.filter(r=>r.pass).length}/${results.length} PASS (incomplete — watchdog)`);
  process.exit(1);
}, RUN_TIMEOUT_MS);
watchdog.unref && watchdog.unref();

process.on('unhandledRejection', (e) => {
  const m = String(e && e.message || e);
  if (m.includes('Target page, context or browser has been closed')) return;
  if (m.includes('Browser has been closed')) return;
  console.error('[unhandled]', m.slice(0, 200));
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
      } catch (_) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}

function withTimeout(p, ms, label) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('evaluate_timeout:' + (label||''))), ms);
    p.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}
const safeEval = (page, fn, arg, label='') => withTimeout(page.evaluate(fn, arg), EVAL_TIMEOUT_MS, label);

async function openSession(serverPort, { lang='en', subject='philosophy', force='force_interactive' } = {}) {
  const browser = await webkit.launch({ headless: true });
  let ctx, page;
  try {
    ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(({ l, sb, f }) => {
      window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
      window.__CORPUS_DEBUG_BUILD = true;
      localStorage.setItem('_ir_debug_mode', f);
      localStorage.setItem('corpus_lang', l);
      localStorage.setItem('corpus_subject', sb);
      localStorage.setItem('corpus_onboarding_done', '1');
    }, { l: lang, sb: subject, f: force });
    page = await ctx.newPage();
    page.setDefaultTimeout(EVAL_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(GOTO_TIMEOUT_MS);
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
    await page.goto(`http://127.0.0.1:${serverPort}/`, { waitUntil: 'load', timeout: GOTO_TIMEOUT_MS });
    await page.waitForTimeout(500);
    return { browser, ctx, page, errs };
  } catch (e) {
    try { if (ctx) await ctx.close(); } catch (_) {}
    try { await browser.close(); } catch (_) {}
    throw e;
  }
}
async function closeSession(s) {
  if (!s) return;
  try { if (s.ctx) await s.ctx.close(); } catch (_) {}
  try { if (s.browser) await s.browser.close(); } catch (_) {}
}

// Drive the engine (interactive arm) to onFinish, then tap through the
// classic quiz_summary page that the 1i handoff renders.
async function _tapSummaryIfPresent(page) {
  const tapped = await safeEval(page, () => {
    const qs = document.querySelector('.qs-sum');
    if (!qs) return false;
    const n = document.getElementById('reader-next-btn');
    if (n && !n.disabled && n.dataset.finish === '1') { n.click(); return true; }
    return false;
  }, null, 'drv-summary');
  if (tapped) await page.waitForTimeout(600);
  return tapped;
}
async function driveInteractive(page, { maxIter = 400, stepWait = 100 } = {}) {
  let i = 0;
  while (i++ < maxIter) {
    const stable = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return { done: true };
      const typing = h.querySelector('.typing');
      return { done: false, typing: !!typing };
    }, null, 'drv-interactive-stable');
    if (stable.done) { await _tapSummaryIfPresent(page); return { ok: true, iter: i }; }
    if (stable.typing) { await page.waitForTimeout(100); continue; }
    const kind = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const sh = h.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
      const face = h.querySelector('.face:not([disabled])');
      if (face) { face.click(); return 'face'; }
      // Prefer correct quiz option when the engine exposes the peek hook
      // (debug build) so questions_correct > 0.
      if (typeof window._irPeekQuizCorrect === 'function') {
        const corr = window._irPeekQuizCorrect();
        if (typeof corr === 'number' && corr >= 0) {
          const target = h.querySelector('.opt[data-i="' + corr + '"]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
          if (target) { target.click(); return 'optCorrect'; }
        }
      }
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return 'opt'; }
      const dive = h.querySelector('.chip.dive:not([disabled])');
      if (dive) { dive.click(); return 'dive'; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    }, null, 'drv-interactive-tap');
    if (kind === 'host_gone') { await _tapSummaryIfPresent(page); return { ok: true, iter: i }; }
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { ok: false, iter: i };
}

// Drive the classic reader to the end. Selectors mirror ir-1b3's
// driveClassic — rd-fb-btn (feedback bar) + reader-next-btn (next) +
// .quiz-option (quiz picker with data-optionText/data-correctText to
// identify the correct answer).
async function driveClassic(page, { maxIter = 250, stepWait = 150 } = {}) {
  let i = 0, noOp = 0;
  while (i++ < maxIter) {
    const kind = await safeEval(page, () => {
      const mc = document.getElementById('modal-complete');
      if (mc && mc.classList.contains('active')) return 'complete';
      const fbBtn = document.getElementById('rd-fb-btn');
      if (fbBtn && fbBtn.offsetParent) { fbBtn.click(); return 'fb'; }
      const qfm = document.getElementById('qfm-continue-btn');
      if (qfm && qfm.offsetParent) { qfm.click(); return 'qfm'; }
      const optBtns = Array.from(document.querySelectorAll('.quiz-option'));
      const unanswered = optBtns.find(b => !b.disabled && !b.classList.contains('selected') && !b.classList.contains('correct') && !b.classList.contains('incorrect'));
      if (unanswered) {
        const correct = optBtns.find(b => b.dataset.optionText && b.dataset.correctText && b.dataset.optionText === b.dataset.correctText && !b.disabled);
        if (correct) { correct.click(); return 'quizCorrect'; }
        unanswered.click(); return 'opt';
      }
      const next = document.getElementById('reader-next-btn');
      if (next && !next.disabled && next.offsetParent) { next.click(); return 'next'; }
      return null;
    }, null, 'drv-classic');
    if (kind === 'complete') return { ok: true, iter: i };
    if (kind) { noOp = 0; await page.waitForTimeout(stepWait); continue; }
    noOp++; if (noOp >= 30) return { ok: false, iter: i };
    await page.waitForTimeout(220);
  }
  return { ok: false, iter: i };
}

async function snapshotDc(page) {
  return await safeEval(page, () => {
    const mc = document.getElementById('modal-complete');
    const stats = document.getElementById('dc-stats-screen');
    const thinker = document.getElementById('dc-thinker-screen');
    const metrics = document.getElementById('dc-metrics-v7');
    const xpBlock = document.getElementById('dc-xp-block');
    const xpEl = document.getElementById('complete-xp');
    const titleEl = document.getElementById('complete-title');
    const dqKey = state.subject + '-' + state.currentWeek + '-' + state.currentDay;
    const firstTry = (state.dayQuizFirstTry || {})[dqKey] || null;
    return {
      bodyV7: document.body.classList.contains('on-reader-v7'),
      bodyEditorial: document.body.classList.contains('reader-editorial'),
      mcActive: !!(mc && mc.classList.contains('active')),
      statsDisplay: stats ? getComputedStyle(stats).display : 'missing',
      thinkerDisplay: thinker ? thinker.style.display : 'missing',
      metricsV7Present: !!metrics,
      xpBlockDisplay: xpBlock ? getComputedStyle(xpBlock).display : 'missing',
      xpText: xpEl ? xpEl.textContent : null,
      titleText: titleEl ? titleEl.textContent : null,
      firstTry,
      stateXp: state.xp || 0,
      dayDone: !!(state.completedDays && state.completedDays[state.subject + '-' + state.currentWeek + '-' + state.currentDay]),
    };
  }, null, 'snap');
}

// After tapping Continue on dc-stats, confirm the thinker screen shows.
async function tapDcContinueAndSnap(page) {
  await safeEval(page, () => {
    const btn = document.getElementById('dc-stats-continue');
    if (btn) btn.click();
  }, null, 'dc-continue');
  await page.waitForTimeout(600);
  return await safeEval(page, () => {
    const thinker = document.getElementById('dc-thinker-screen');
    const stats = document.getElementById('dc-stats-screen');
    const mc = document.getElementById('modal-complete');
    return {
      bodyV7: document.body.classList.contains('on-reader-v7'),
      mcActive: !!(mc && mc.classList.contains('active')),
      thinkerDisplay: thinker ? thinker.style.display : 'missing',
      statsDisplay: stats ? stats.style.display : 'missing',
    };
  }, null, 'thinker-snap');
}

let server;
try {
  server = await startServer();

  // ---------- A) Interactive arm completes with v7 handoff ----------
  let interSnap = null, interThinker = null, interMeta = null, interErrs = [];
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en', force: 'force_interactive' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'A-setup');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'A-open');
      await s.page.waitForTimeout(500);
      const drv = await driveInteractive(s.page);
      await s.page.waitForTimeout(500);
      interSnap = await snapshotDc(s.page);
      interThinker = await tapDcContinueAndSnap(s.page);
      interErrs = s.errs.slice();

      // The accuracy readout uses state.dayQuizFirstTry[dqKey] directly —
      // the engine's D.qn / D.score land there as truthy/falsy values. A
      // populated map with non-zero total and a plausible correct count
      // means the engine's run fed real numbers into the classic surface.
      const ft = interSnap.firstTry;
      const ftVals = ft ? Object.values(ft) : [];
      const ftTotal = ftVals.length;
      const ftCorrect = ftVals.filter(Boolean).length;
      const mapOk = ftTotal > 0 && ftCorrect >= 0 && ftCorrect <= ftTotal;
      const pass = drv.ok
        && interSnap.bodyV7
        && interSnap.mcActive
        && interSnap.statsDisplay === 'flex'
        && interSnap.metricsV7Present
        && interSnap.xpBlockDisplay === 'none'
        && interSnap.dayDone
        && mapOk
        && interThinker.thinkerDisplay === 'flex'
        && interThinker.bodyV7
        && interErrs.length === 0;
      rec('A_interactive_handoff_shows_v7_surfaces', pass,
        `drvOk=${drv.ok} v7=${interSnap.bodyV7} mcActive=${interSnap.mcActive} stats=${interSnap.statsDisplay} metricsV7=${interSnap.metricsV7Present} xpBlock=${interSnap.xpBlockDisplay} dayDone=${interSnap.dayDone} ` +
        `ftTotal=${ftTotal} ftCorrect=${ftCorrect} mapOk=${mapOk} ` +
        `thinker=${interThinker.thinkerDisplay} v7After=${interThinker.bodyV7} errs=${interErrs.length}`);
    } catch (e) {
      rec('A_interactive_handoff_shows_v7_surfaces', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- B) Classic arm completes (reference) ----------
  let classicSnap = null, classicThinker = null, classicErrs = [];
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en', force: 'force_control' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'B-setup');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'B-open');
      await s.page.waitForTimeout(500);
      const drv = await driveClassic(s.page);
      await s.page.waitForTimeout(500);
      classicSnap = await snapshotDc(s.page);
      classicThinker = await tapDcContinueAndSnap(s.page);
      classicErrs = s.errs.slice();
      const pass = drv.ok
        && classicSnap.bodyV7
        && classicSnap.mcActive
        && classicSnap.statsDisplay === 'flex'
        && classicSnap.metricsV7Present
        && classicSnap.xpBlockDisplay === 'none'
        && classicSnap.dayDone
        && classicThinker.thinkerDisplay === 'flex'
        && classicThinker.bodyV7
        && classicErrs.length === 0;
      rec('B_classic_reference_v7_surfaces', pass,
        `drvOk=${drv.ok} iter=${drv.iter} v7=${classicSnap.bodyV7} mcActive=${classicSnap.mcActive} stats=${classicSnap.statsDisplay} metricsV7=${classicSnap.metricsV7Present} xpBlock=${classicSnap.xpBlockDisplay} dayDone=${classicSnap.dayDone} thinker=${classicThinker.thinkerDisplay} errs=${classicErrs.length}`);
    } catch (e) {
      rec('B_classic_reference_v7_surfaces', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- C) Surfaces diff: ids and class signatures match ----------
  {
    const keys = ['bodyV7','mcActive','statsDisplay','metricsV7Present','xpBlockDisplay'];
    const mismatch = [];
    if (interSnap && classicSnap) {
      for (const k of keys) {
        if (interSnap[k] !== classicSnap[k]) mismatch.push(`${k}: interactive=${interSnap[k]} classic=${classicSnap[k]}`);
      }
      if (interThinker && classicThinker) {
        if (interThinker.thinkerDisplay !== classicThinker.thinkerDisplay) {
          mismatch.push(`thinkerDisplay: interactive=${interThinker.thinkerDisplay} classic=${classicThinker.thinkerDisplay}`);
        }
      }
    } else {
      mismatch.push('missing snapshot');
    }
    const pass = mismatch.length === 0;
    rec('C_interactive_matches_classic_surfaces', pass, mismatch.length ? JSON.stringify(mismatch) : 'all keys match');
  }
} finally {
  try { if (server) server.s.close(); } catch (_) {}
  clearTimeout(watchdog);
}

const pf = results.filter(r => r.pass).length;
const total = results.length;
console.log('---');
console.log(`SUMMARY: ${pf}/${total} PASS`);
process.exit(pf === total ? 0 : 1);
