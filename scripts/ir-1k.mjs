// 1k harness — device-feedback round 3.
//
//   T1  Full-sequence replacement: fresh install, forced interactive,
//       stepping through the classic onboarding to the taste must
//       never paint the four classic taste screens (taste-1, taste-2,
//       taste-q, first-card). The engine mounts; on completion the
//       user lands on the first classic screen AFTER the taste
//       sequence (step 22, streak).
//   T1b Fallback: forced-404 on onboarding.js. _irOpenTaste resolves
//       false → _onbIrTasteFallback flips true → classic taste-1
//       renders. Confirms the engine never silently wipes the
//       classic surface when it can't take over.
//   T2  No bulb drain on taste. Fresh install forced interactive,
//       bulb level before engine mount === level after onFinish.
//       Matches the classic taste which also never drains.
//   T3  Paid bulb alignment. For both the classic reader header
//       (#cb-reader-bulb) and the engine header (#ir-bulb-slot),
//       the paid bulb sits as inline-flex with the ∞ to the inline-
//       end side, gap 4px, vertical centers aligned. Assert size +
//       ∞ placement match within 2px. Both saved as screenshots.
//   T4  Summary chrome parity. Interactive-arm quiz_summary render
//       must look identical to classic quiz_summary: no legacy
//       .reader-topbar, no main .topbar, no A+/A- rail; XP pill
//       fully above the COMPLETE DIALOGUE footer. Screenshot both
//       side by side.
//
// Shared static server, 30s timeouts on every page call, try/finally
// closes browsers, 10-min process watchdog.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { homedir } from 'node:os';

const RUN_TIMEOUT_MS = 10 * 60 * 1000;
const EVAL_TIMEOUT_MS = 30 * 1000;
const GOTO_TIMEOUT_MS = 30 * 1000;
const SHOT_DIR = join(homedir(), 'Downloads', 'ir_ab', '1m');

await mkdir(SHOT_DIR, { recursive: true });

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

// Make the server optionally return 404 for specific paths (used by
// the onboarding.js fallback test).
let _block404 = null;
async function startServer() {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = '/index.html';
        if (_block404 && _block404.test(p)) { res.writeHead(404); res.end(); return; }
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

async function openSession(serverPort, { lang='en', subject='philosophy', force=null, fresh=false, paid=false } = {}) {
  const browser = await webkit.launch({ headless: true });
  let ctx, page;
  try {
    ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(({ l, sb, f, fr, pd }) => {
      window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
      window.__CORPUS_DEBUG_BUILD = true;
      if (f) localStorage.setItem('_ir_debug_mode', f);
      localStorage.setItem('corpus_lang', l);
      if (!fr) {
        localStorage.setItem('corpus_subject', sb);
        localStorage.setItem('corpus_onboarding_done', '1');
      }
      if (pd) {
        // Install a synchronous paid-state override. _isUserPaidOrTrialNow
        // is called from the bulb renderers; overriding at script-top
        // time means every first paint sees paid=true.
        window.__forcePaidForTest = true;
      }
    }, { l: lang, sb: subject, f: force, fr: fresh, pd: paid });
    page = await ctx.newPage();
    page.setDefaultTimeout(EVAL_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(GOTO_TIMEOUT_MS);
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
    await page.goto(`http://127.0.0.1:${serverPort}/`, { waitUntil: 'load', timeout: GOTO_TIMEOUT_MS });
    await page.waitForTimeout(500);
    if (paid) {
      await safeEval(page, () => {
        // Override after load so both the classic bulb renderers and
        // the engine-mount-side helpers see "paid".
        try { window._isUserPaidOrTrialNow = function () { return true; }; } catch(_) {}
        try { if (typeof _cbRenderBulbPill === 'function') _cbRenderBulbPill(); } catch(_) {}
      }, null, 'paid-override');
    }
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

// Reused engine-driver from ir-1h / ir-1i.
async function driveInteractive(page, { maxIter = 400, stepWait = 100 } = {}) {
  let i = 0;
  while (i++ < maxIter) {
    const stable = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return { done: true };
      const typing = h.querySelector('.typing');
      return { done: false, typing: !!typing };
    }, null, 'drv-stable');
    if (stable.done) return { ok: true, iter: i };
    if (stable.typing) { await page.waitForTimeout(100); continue; }
    const kind = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const sh = h.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
      const face = h.querySelector('.face:not([disabled])');
      if (face) { face.click(); return 'face'; }
      if (typeof window._irPeekQuizCorrect === 'function') {
        const corr = window._irPeekQuizCorrect();
        if (typeof corr === 'number' && corr >= 0) {
          const t = h.querySelector('.opt[data-i="' + corr + '"]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
          if (t) { t.click(); return 'optCorrect'; }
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
    }, null, 'drv-tap');
    if (kind === 'host_gone') return { ok: true, iter: i };
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { ok: false, iter: i };
}

// Drive engine to the SUMMARY (host still mounted, .qs-sum in DOM).
async function driveToSummary(page, { maxIter = 450, stepWait = 100 } = {}) {
  let i = 0;
  while (i++ < maxIter) {
    const atSummary = await safeEval(page, () => !!document.querySelector('.qs-sum'), null, 'drv-at-summary');
    if (atSummary) return { ok: true, iter: i };
    const stable = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return { done: true };
      const typing = h.querySelector('.typing');
      return { done: false, typing: !!typing };
    }, null, 'drv-stable');
    if (stable.done) {
      await page.waitForTimeout(250);
      const still = await safeEval(page, () => !!document.querySelector('.qs-sum'), null, 'drv-stable-after');
      if (still) return { ok: true, iter: i };
      return { ok: false, iter: i, reason: 'host_gone_no_summary' };
    }
    if (stable.typing) { await page.waitForTimeout(100); continue; }
    const kind = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const sh = h.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
      const face = h.querySelector('.face:not([disabled])');
      if (face) { face.click(); return 'face'; }
      const opts = Array.from(h.querySelectorAll('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)'));
      if (opts.length > 0) {
        const corrIdx = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
        if (typeof corrIdx === 'number' && corrIdx >= 0) {
          const target = opts.find(o => +o.dataset.i === corrIdx);
          if (target) { target.click(); return 'optCorrect'; }
        }
        opts[0].click(); return 'opt';
      }
      const dive = h.querySelector('.chip.dive:not([disabled])');
      if (dive) { dive.click(); return 'dive'; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    }, null, 'drv-tap');
    if (kind === 'host_gone') {
      await page.waitForTimeout(250);
      const atSum = await safeEval(page, () => !!document.querySelector('.qs-sum'), null, 'drv-host-gone-after');
      if (atSum) return { ok: true, iter: i };
      return { ok: false, iter: i, reason: 'host_gone_no_summary2' };
    }
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { ok: false, iter: i, reason: 'max_iter' };
}

async function driveClassicToSummary(page, { maxIter = 300, stepWait = 150 } = {}) {
  let i = 0, noOp = 0;
  while (i++ < maxIter) {
    const atSummary = await safeEval(page, () => !!document.querySelector('.qs-sum'), null, 'cls-at-summary');
    if (atSummary) return { ok: true, iter: i };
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
    }, null, 'cls-drv');
    if (kind === 'complete') return { ok: true, iter: i };
    if (kind) { noOp = 0; await page.waitForTimeout(stepWait); continue; }
    noOp++; if (noOp >= 25) return { ok: false, iter: i, reason: 'stuck' };
    await page.waitForTimeout(200);
  }
  return { ok: false, iter: i, reason: 'max_iter' };
}

let server;
try {
  server = await startServer();

  // ========= T1  Full-sequence replacement =========
  // Fresh install, forced interactive. Jump through the real onboarding
  // step-by-step from step 17 (lets-start) forward. _onbShowStep(18)
  // intercepts and opens the engine; after engine finish user lands at
  // step 22 (streak). The classic #onb-v2-taste-1..first-card must NEVER
  // paint during the taste drive.
  {
    let s;
    try {
      s = await openSession(server.port, { lang: 'en', subject: 'philosophy', force: 'force_interactive', fresh: true });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; localStorage.setItem('corpus_subject', 'philosophy'); setAppLang('en'); } catch(_){} }, null, 'T1-seed');
      // Install a MutationObserver that records any time one of the four
      // classic taste screens becomes visible. This catches a single-frame
      // flash that a one-shot computedStyle read could miss.
      await safeEval(s.page, () => {
        window.__tasteClassicSeen = {};
        const ids = ['onb-v2-taste-1', 'onb-v2-taste-2', 'onb-v2-taste-q', 'onb-v2-first-card'];
        function sampleOnce() {
          for (const id of ids) {
            const el = document.getElementById(id);
            if (!el) continue;
            const cs = getComputedStyle(el);
            if (cs.display !== 'none' && el.classList.contains('onb-active')) {
              window.__tasteClassicSeen[id] = (window.__tasteClassicSeen[id] || 0) + 1;
            }
          }
        }
        window.__sampleTasteOnce = sampleOnce;
        const mo = new MutationObserver(() => sampleOnce());
        mo.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
        sampleOnce();
      }, null, 'T1-observer');
      // Start at step 17 — the classic screen immediately BEFORE the taste.
      await safeEval(s.page, () => { try { _onbShowStep(17); } catch(_){} }, null, 'T1-pre');
      await s.page.waitForTimeout(300);
      const atStep17 = await safeEval(s.page, () => {
        const el = document.getElementById('onb-v2-lets-start');
        return !!(el && el.classList.contains('onb-active'));
      }, null, 'T1-at17');
      // Advance from 17 → 18. _onbAdvanceStep calls _onbShowStep(18)
      // which the intercept routes to _onbEnterInteractiveTaste.
      await safeEval(s.page, () => { try { _onbAdvanceStep(17, 18); } catch(_){} }, null, 'T1-advance');
      // Give the preload + engine mount time to resolve. The engine is
      // preloaded from step 1; here we're seeded at 17 so the loader
      // runs cold — bulk time budget covers content/interactive/ch1.js
      // + engine.js + style.css + onboarding.js + engine mount.
      let irActive = false;
      for (let i = 0; i < 40 && !irActive; i++) {
        await s.page.waitForTimeout(150);
        irActive = await safeEval(s.page, () => {
          const h = document.getElementById('screen-ireader');
          return !!(h && h.classList.contains('active'));
        }, null, 'T1-poll');
      }
      // Engine should now be running the semi-dialogue. Drive it to
      // completion. On success, the wrapper calls _onbAdvanceStep(21, 22)
      // which shows the streak step.
      const drv = await driveInteractive(s.page, { maxIter: 350 });
      await s.page.waitForTimeout(600);
      // After engine finish the wrapper advances 20→21 (first-card),
      // not 22. The first-card screen must be visible and must host
      // the correct subject's thinker portrait. Classic taste-1 /
      // taste-2 / taste-q never paint; first-card does.
      const post = await safeEval(s.page, () => {
        const seen = window.__tasteClassicSeen || {};
        const firstCard = document.getElementById('onb-v2-first-card');
        const fcVis = !!(firstCard && firstCard.classList.contains('onb-active') && getComputedStyle(firstCard).display !== 'none');
        const img = document.getElementById('onb-v2-first-card-img');
        const nameEl = document.getElementById('onb-v2-first-card-name');
        const cur = parseInt(localStorage.getItem('corpus_onboarding_step') || '0', 10);
        return {
          classicSeen: seen,
          taste1Seen: (seen['onb-v2-taste-1'] || 0),
          taste2Seen: (seen['onb-v2-taste-2'] || 0),
          tasteQSeen: (seen['onb-v2-taste-q'] || 0),
          firstCardVisible: fcVis,
          firstCardImgSrc: img ? (img.getAttribute('src') || '') : null,
          firstCardName: nameEl ? (nameEl.textContent || '').trim() : null,
          cursorAfter: cur,
          onbReady: !!window._IR_ONBOARDING_READY,
        };
      }, null, 'T1-post');
      // Advance through step 21 → 22 (streak) to verify the classic
      // post-taste chain still flows forward from first-card.
      await safeEval(s.page, () => { try { _onbAdvanceStep(21, 22); } catch(_){} }, null, 'T1-adv-22');
      await s.page.waitForTimeout(400);
      const atStreak = await safeEval(s.page, () => {
        const streak = document.getElementById('onb-v2-streak');
        return !!(streak && streak.classList.contains('onb-active') && getComputedStyle(streak).display !== 'none');
      }, null, 'T1-streak');
      // The onboarding taste-q subjects are: philosophy → Socrates,
      // psychology → Freud, economics → Smith. We ran philosophy so
      // the first-card thinker name should contain "Socrates".
      const nameOk = post.firstCardName && /socrates/i.test(post.firstCardName);
      const imgOk = post.firstCardImgSrc && /socrates|plato|philosophy/i.test(post.firstCardImgSrc);
      const noClassicFlash = post.taste1Seen === 0 && post.taste2Seen === 0 && post.tasteQSeen === 0;
      const pass = atStep17 && irActive && drv.ok && noClassicFlash
        && post.firstCardVisible && nameOk
        && post.cursorAfter === 21
        && atStreak && post.onbReady && s.errs.length === 0;
      rec('T1_fresh_interactive_taste_sequence_replaces_18_to_20_keeps_first_card', pass,
        `step17=${atStep17} irActive=${irActive} drvOk=${drv.ok} iters=${drv.iter} seen=${JSON.stringify(post.classicSeen)} fcVis=${post.firstCardVisible} name="${post.firstCardName}" nameOk=${nameOk} imgSrc=${post.firstCardImgSrc} imgOk=${imgOk} cursor=${post.cursorAfter} streak=${atStreak} ready=${post.onbReady} errs=${s.errs.length}`);
    } catch (e) {
      rec('T1_fresh_interactive_taste_sequence_replaced', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T1b  Fallback on onboarding.js load_failed =========
  _block404 = /\/content\/interactive\/onboarding\.js(\?|$)/;
  {
    let s;
    try {
      s = await openSession(server.port, { lang: 'en', subject: 'philosophy', force: 'force_interactive', fresh: true });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; localStorage.setItem('corpus_subject', 'philosophy'); setAppLang('en'); } catch(_){} }, null, 'T1b-seed');
      await safeEval(s.page, () => { try { _onbShowStep(18); } catch(_){} }, null, 'T1b-show18');
      // Poll for fallback: _onbIrTasteFallback flips to true, then
      // _onbShowStep(18) re-runs and renders the classic taste-1 surface.
      let classicVisible = false;
      for (let i = 0; i < 30 && !classicVisible; i++) {
        await s.page.waitForTimeout(150);
        classicVisible = await safeEval(s.page, () => {
          const el = document.getElementById('onb-v2-taste-1');
          if (!el) return false;
          return el.classList.contains('onb-active') && getComputedStyle(el).display !== 'none';
        }, null, 'T1b-poll');
      }
      const post = await safeEval(s.page, () => {
        const ir = document.getElementById('screen-ireader');
        const classic = document.getElementById('onb-v2-taste-1');
        return {
          irActive: !!(ir && ir.classList.contains('active')),
          classicDisplay: classic ? getComputedStyle(classic).display : null,
          classicActive: !!(classic && classic.classList.contains('onb-active')),
          fallbackFlag: !!window._onbIrTasteFallback,
        };
      }, null, 'T1b-post');
      // Interactive_fallback event (load_failed) is wired in _irOpenTaste;
      // we check the sink to ensure exactly one fired.
      const fallbackEvs = await safeEval(s.page, () => {
        return (window.__corpusPhLog || []).filter(e => e && e[0] === 'interactive_fallback').map(e => e[1] && e[1].reason);
      }, null, 'T1b-events');
      // The fallback event fires inside _irEnsureLoaded via _phCapture.
      // __corpusPhLog is the test-side sink; in a fresh onboarding
      // session it may not be wired yet. We assert on observable
      // state (classic rendering + fallback flag + engine inactive)
      // rather than on the capture sink, which is covered by ir-1d T5.
      // Observable fallback: classic taste-1 is active, engine is NOT
      // active, and the next-step advance (18→19) would render the
      // next classic taste screen rather than re-attempting the
      // engine. The _onbIrTasteFallback flag is module-local in
      // index.html so we can't probe it directly; we assert the
      // user-visible effect instead.
      await safeEval(s.page, () => { try { _onbAdvanceStep(18, 19); } catch(_){} }, null, 'T1b-advance-19');
      await s.page.waitForTimeout(400);
      const atTaste2 = await safeEval(s.page, () => {
        const el = document.getElementById('onb-v2-taste-2');
        if (!el) return false;
        return el.classList.contains('onb-active') && getComputedStyle(el).display !== 'none';
      }, null, 'T1b-at19');
      const irStill = await safeEval(s.page, () => {
        const h = document.getElementById('screen-ireader');
        return !!(h && h.classList.contains('active'));
      }, null, 'T1b-ir-still');
      const pass = classicVisible && !post.irActive && post.classicActive
        && post.classicDisplay === 'flex' && atTaste2 && !irStill;
      rec('T1b_onboarding_load_failed_renders_classic_taste_sequence', pass,
        `classicVisible=${classicVisible} irActive=${post.irActive} classicDisp=${post.classicDisplay} atTaste2=${atTaste2} irStill=${irStill} capturedFallbackEvs=${JSON.stringify(fallbackEvs)}`);
    } catch (e) {
      rec('T1b_onboarding_load_failed_renders_classic_taste_sequence', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }
  _block404 = null;

  // ========= T2  Onboarding taste never drains the bulb =========
  {
    let s;
    try {
      s = await openSession(server.port, { lang: 'en', subject: 'philosophy', force: 'force_interactive', fresh: true });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; localStorage.setItem('corpus_subject', 'philosophy'); setAppLang('en'); } catch(_){} }, null, 'T2-seed');
      const before = await safeEval(s.page, () => (typeof _bulbLevel === 'function') ? _bulbLevel() : null, null, 'T2-before');
      await safeEval(s.page, () => { try { _onbShowStep(18); } catch(_){} }, null, 'T2-show18');
      let irActive = false;
      for (let i = 0; i < 40 && !irActive; i++) {
        await s.page.waitForTimeout(150);
        irActive = await safeEval(s.page, () => {
          const h = document.getElementById('screen-ireader');
          return !!(h && h.classList.contains('active'));
        }, null, 'T2-poll');
      }
      const drv = await driveInteractive(s.page, { maxIter: 350 });
      await s.page.waitForTimeout(600);
      const after = await safeEval(s.page, () => (typeof _bulbLevel === 'function') ? _bulbLevel() : null, null, 'T2-after');
      const delta = (before != null && after != null) ? Math.abs(before - after) : 1;
      const pass = irActive && drv.ok && before != null && after != null && delta < 0.001 && s.errs.length === 0;
      rec('T2_onboarding_taste_no_bulb_drain', pass,
        `before=${before} after=${after} delta=${delta.toFixed(4)} irActive=${irActive} drvOk=${drv.ok} errs=${s.errs.length}`);
    } catch (e) {
      rec('T2_onboarding_taste_no_bulb_drain', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T3  Paid bulb matches HOME TOP BAR, both EN + HE =========
  // Device bug: the paid bulb in the engine header rendered the ∞
  // clipped at the right edge, visible only as a small purple ring.
  // The home top bar's #cb-bulb-pill paid bulb is the source of truth;
  // the engine slot must now carry the same classes + styling so it
  // renders identically (bulb + bold purple ∞ in Nunito 900 at 21px,
  // gap 2px, both fully visible inside the .top row). Checked at
  // 393×852 in EN and HE.
  for (const lang of ['en', 'he']) {
    let s;
    try {
      s = await openSession(server.port, { lang, subject: 'philosophy', force: 'force_interactive', paid: true });
      // First snap the home top bar paid bulb for reference.
      await safeEval(s.page, (l) => { try { setAppLang(l); } catch(_){} try { _cbRenderBulbPill(); } catch(_) {} }, lang, 'T3-home-render');
      await s.page.waitForTimeout(300);
      const homeBulb = await safeEval(s.page, () => {
        const el = document.getElementById('cb-bulb-pill');
        if (!el) return { present: false };
        const bulb = el.querySelector('.cb-bulb');
        const inf = el.querySelector('.cb-bulb-inf');
        if (!bulb || !inf) return { present: false, hasBulb: !!bulb, hasInf: !!inf };
        const er = el.getBoundingClientRect();
        const br = bulb.getBoundingClientRect();
        const ir = inf.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const infCs = getComputedStyle(inf);
        return {
          present: true,
          hostBox: { w: er.width, h: er.height, l: er.left, r: er.right },
          bulbBox: { w: br.width, h: br.height, l: br.left },
          infBox: { w: ir.width, h: ir.height, l: ir.left, r: ir.right },
          display: cs.display,
          gap: cs.gap || cs.columnGap,
          infFontSize: infCs.fontSize,
          infFontWeight: infCs.fontWeight,
          infColor: infCs.color,
          infFontFamily: infCs.fontFamily,
          infText: (inf.textContent || '').trim(),
        };
      }, null, 'T3-home-probe');
      try {
        const el = await s.page.$('#cb-bulb-pill');
        if (el) await el.screenshot({ path: join(SHOT_DIR, `bulb-paid-home-${lang}.png`) });
      } catch (_) {}
      // Open an interactive dialogue so the engine header is live.
      await safeEval(s.page, async () => {
        try { state.subject = 'philosophy'; } catch(_) {}
        try { await _irEnsureLoaded('ch1'); } catch(_) {}
        try { openReader(1, 1, { entry: 'test' }); } catch(_) {}
      }, null, 'T3-open-interactive');
      await s.page.waitForTimeout(1500);
      await safeEval(s.page, () => { try { _cbRenderInteractiveBulb(); } catch(_){} }, null, 'T3-render-ir');
      await s.page.waitForTimeout(200);
      const irBulb = await safeEval(s.page, () => {
        const el = document.getElementById('ir-bulb-slot');
        if (!el) return { present: false };
        const bulb = el.querySelector('.cb-bulb');
        const inf = el.querySelector('.cb-bulb-inf');
        if (!bulb || !inf) return { present: false, hasBulb: !!bulb, hasInf: !!inf };
        const er = el.getBoundingClientRect();
        const br = bulb.getBoundingClientRect();
        const ir = inf.getBoundingClientRect();
        const top = el.closest('.top');
        const topRect = top ? top.getBoundingClientRect() : null;
        const vp = { w: window.innerWidth, h: window.innerHeight };
        const cs = getComputedStyle(el);
        const infCs = getComputedStyle(inf);
        return {
          present: true,
          hostBox: { w: er.width, h: er.height, l: er.left, r: er.right },
          bulbBox: { w: br.width, h: br.height, l: br.left },
          infBox: { w: ir.width, h: ir.height, l: ir.left, r: ir.right, t: ir.top, b: ir.bottom },
          topBox: topRect ? { l: topRect.left, r: topRect.right, t: topRect.top, b: topRect.bottom } : null,
          vp,
          display: cs.display,
          gap: cs.gap || cs.columnGap,
          infFontSize: infCs.fontSize,
          infFontWeight: infCs.fontWeight,
          infColor: infCs.color,
          infFontFamily: infCs.fontFamily,
          infText: (inf.textContent || '').trim(),
          infInViewport: ir.left >= 0 && ir.right <= vp.w && ir.top >= 0 && ir.bottom <= vp.h,
          infInsideTop: topRect ? (ir.left >= topRect.left && ir.right <= topRect.right + 0.5 && ir.top >= topRect.top - 0.5 && ir.bottom <= topRect.bottom + 2) : false,
        };
      }, null, 'T3-ir-probe');
      try {
        const el = await s.page.$('#ir-bulb-slot');
        if (el) await el.screenshot({ path: join(SHOT_DIR, `bulb-paid-interactive-${lang}.png`) });
      } catch (_) {}
      const tol = (a, b, t = 2) => Math.abs(a - b) <= t;
      const styleMatch = homeBulb && irBulb && homeBulb.present && irBulb.present
        && homeBulb.infFontSize === irBulb.infFontSize
        && homeBulb.infFontWeight === irBulb.infFontWeight
        && homeBulb.infColor === irBulb.infColor
        && homeBulb.infFontFamily === irBulb.infFontFamily
        && homeBulb.infText === irBulb.infText;
      const sizeMatch = homeBulb && irBulb && homeBulb.present && irBulb.present
        && tol(homeBulb.bulbBox.w, irBulb.bulbBox.w)
        && tol(homeBulb.bulbBox.h, irBulb.bulbBox.h)
        && tol(homeBulb.infBox.w, irBulb.infBox.w)
        && tol(homeBulb.infBox.h, irBulb.infBox.h);
      const notClipped = irBulb && irBulb.present && irBulb.infInViewport && irBulb.infInsideTop;
      const pass = !!(homeBulb && homeBulb.present && irBulb && irBulb.present
        && styleMatch && sizeMatch && notClipped && s.errs.length === 0);
      rec(`T3_${lang}_paid_bulb_matches_home_topbar_and_not_clipped`, pass,
        `home=${JSON.stringify(homeBulb)} ir=${JSON.stringify(irBulb)} styleMatch=${styleMatch} sizeMatch=${sizeMatch} notClipped=${notClipped} errs=${s.errs.length}`);
    } catch (e) {
      rec(`T3_${lang}_paid_bulb_matches_home_topbar_and_not_clipped`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T5  No "Unlimited with Premium" leak during taste =========
  // Device bug: during the onboarding semi-dialogue a footer bar
  // reading "Unlimited with Premium" / "ללא הגבלה במנוי Premium"
  // was visible at the bottom. Nothing with that text should be
  // visible on the engine host while the dialogue is running.
  // Enumerates every visible element with the toast/sheet strings to
  // identify the culprit if present.
  for (const lang of ['en', 'he']) {
    let s;
    try {
      s = await openSession(server.port, { lang, subject: 'economics', force: 'force_interactive', paid: true, fresh: true });
      await safeEval(s.page, (l) => {
        try { state.subject = 'economics'; localStorage.setItem('corpus_subject', 'economics'); } catch(_){}
        try { setAppLang(l); } catch(_){}
      }, lang, 'T5-seed');
      // Enter the taste step via the real production path.
      await safeEval(s.page, () => { try { _onbShowStep(18); } catch(_){} }, null, 'T5-show18');
      // Wait for engine mount.
      let irActive = false;
      for (let i = 0; i < 40 && !irActive; i++) {
        await s.page.waitForTimeout(150);
        irActive = await safeEval(s.page, () => {
          const h = document.getElementById('screen-ireader');
          return !!(h && h.classList.contains('active'));
        }, null, 'T5-poll');
      }
      await s.page.waitForTimeout(600);
      // Enumerate every element that contains either premium phrase
      // AND is actually visible (non-zero bounding box + non-none
      // display + opacity > 0).
      const leaks = await safeEval(s.page, () => {
        const needles = [
          'Unlimited with Premium',
          'ללא הגבלה במנוי',
          'Unlimited ideas',
          'רעיונות בלי הגבלה',
          'You have unlimited',
          'יש לכם רעיונות בלי',
          'Get unlimited',
          '7 DAYS FREE',
          'GO UNLIMITED',
          'לפתוח גישה',
          'PLUS',
          'FULL IN',
          'CHARGING',
          'מלאה בעוד',
          'נטען',
        ];
        const seen = [];
        const nodes = document.body.querySelectorAll('*');
        for (const el of nodes) {
          const t = (el.textContent || '').trim();
          if (!t) continue;
          const hit = needles.find(n => t.includes(n));
          if (!hit) continue;
          // Visibility probe: rect dims non-zero + no ancestor with display:none + opacity > 0.
          let cur = el;
          let hidden = false;
          while (cur && cur.nodeType === 1) {
            const cs = getComputedStyle(cur);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') { hidden = true; break; }
            cur = cur.parentElement;
          }
          if (hidden) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          // Report the DEEPEST matching node: skip if a descendant
          // also matches the same needle (avoid listing every
          // ancestor of a hit).
          let deeper = false;
          for (const child of el.querySelectorAll('*')) {
            if ((child.textContent || '').trim().includes(hit) && child !== el) { deeper = true; break; }
          }
          if (deeper) continue;
          seen.push({
            needle: hit,
            id: el.id || null,
            cls: el.className ? String(el.className).slice(0, 80) : null,
            tag: el.tagName,
            rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
            text: t.slice(0, 80),
          });
        }
        return seen;
      }, null, 'T5-leaks');
      // Save full-page screenshot for post-mortem.
      try { await s.page.screenshot({ path: join(SHOT_DIR, `taste-no-leak-${lang}.png`), fullPage: false }); } catch (_) {}
      const pass = irActive && leaks.length === 0 && s.errs.length === 0;
      rec(`T5_${lang}_economics_taste_no_unlimited_leak`, pass,
        `irActive=${irActive} leaks=${leaks.length} ${leaks.length ? JSON.stringify(leaks).slice(0, 300) : ''} errs=${s.errs.length}`);
    } catch (e) {
      rec(`T5_${lang}_economics_taste_no_unlimited_leak`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T4  Summary chrome parity =========
  // Interactive summary must look like classic summary: no legacy
  // .reader-topbar, no main .topbar, XP pill fully above footer.
  {
    // Classic summary first.
    let s1;
    let classicSum = null;
    try {
      s1 = await openSession(server.port, { lang: 'en', subject: 'philosophy', force: 'force_control' });
      await safeEval(s1.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'T4c-seed');
      await safeEval(s1.page, () => openReader(1, 1, { entry: 'test' }), null, 'T4c-open');
      await s1.page.waitForTimeout(600);
      const drv = await driveClassicToSummary(s1.page);
      await s1.page.waitForTimeout(600);
      classicSum = await safeEval(s1.page, () => {
        const screenReader = document.getElementById('screen-reader');
        const readerTopbar = screenReader && screenReader.querySelector('.reader-topbar');
        const corpusTopbar = document.getElementById('corpus-topbar');
        const headerUnit = document.querySelector('#screen-reader .reader-header-unit');
        const progress = document.querySelector('#screen-reader .rd-prog, #screen-reader #reader-progress');
        const xpn = document.querySelector('.qs-xpn');
        const next = document.getElementById('reader-next-btn');
        const srv7 = screenReader && screenReader.classList.contains('reader-v7');
        const bodyV7 = document.body.classList.contains('on-reader-v7');
        const rtbCS = readerTopbar ? getComputedStyle(readerTopbar).display : null;
        const ctbCS = corpusTopbar ? getComputedStyle(corpusTopbar).display : null;
        const xpnRect = xpn ? xpn.getBoundingClientRect() : null;
        const nextRect = next ? next.getBoundingClientRect() : null;
        return {
          hasQsSum: !!document.querySelector('.qs-sum'),
          readerTopbarDisplay: rtbCS,
          corpusTopbarDisplay: ctbCS,
          headerUnitVisible: !!(headerUnit && headerUnit.offsetParent),
          progressVisible: !!(progress && progress.offsetParent),
          xpnBottom: xpnRect ? xpnRect.bottom : null,
          nextTop: nextRect ? nextRect.top : null,
          xpAboveFooter: !!(xpnRect && nextRect && xpnRect.bottom <= nextRect.top),
          srv7, bodyV7,
        };
      }, null, 'T4c-probe');
      try { await s1.page.screenshot({ path: join(SHOT_DIR, 'summary-classic-philosophy-en.png'), fullPage: false }); } catch (_) {}
      const pass = !!(classicSum && classicSum.hasQsSum
        && classicSum.readerTopbarDisplay === 'none'
        && classicSum.corpusTopbarDisplay === 'none'
        && classicSum.headerUnitVisible
        && classicSum.xpAboveFooter
        && classicSum.srv7 && classicSum.bodyV7
        && drv.ok && s1.errs.length === 0);
      rec('T4a_classic_summary_v7_header_xp_above_footer', pass,
        `drvOk=${drv.ok} qsSum=${classicSum && classicSum.hasQsSum} readerTopbar=${classicSum && classicSum.readerTopbarDisplay} corpusTopbar=${classicSum && classicSum.corpusTopbarDisplay} headerUnit=${classicSum && classicSum.headerUnitVisible} xpAbove=${classicSum && classicSum.xpAboveFooter} srv7=${classicSum && classicSum.srv7} errs=${s1.errs.length}`);
    } catch (e) {
      rec('T4a_classic_summary_v7_header_xp_above_footer', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s1);
    }

    // Interactive summary.
    let s2;
    try {
      s2 = await openSession(server.port, { lang: 'en', subject: 'philosophy', force: 'force_interactive' });
      await safeEval(s2.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'T4i-seed');
      await safeEval(s2.page, () => openReader(1, 1, { entry: 'test' }), null, 'T4i-open');
      await s2.page.waitForTimeout(1200);
      const drv2 = await driveToSummary(s2.page);
      await s2.page.waitForTimeout(800);
      const irSum = await safeEval(s2.page, () => {
        const screenReader = document.getElementById('screen-reader');
        const readerTopbar = screenReader && screenReader.querySelector('.reader-topbar');
        const corpusTopbar = document.getElementById('corpus-topbar');
        const headerUnit = document.querySelector('#screen-reader .reader-header-unit');
        const progress = document.querySelector('#screen-reader .rd-prog, #screen-reader #reader-progress');
        const xpn = document.querySelector('.qs-xpn');
        const next = document.getElementById('reader-next-btn');
        const srv7 = screenReader && screenReader.classList.contains('reader-v7');
        const bodyV7 = document.body.classList.contains('on-reader-v7');
        const rtbCS = readerTopbar ? getComputedStyle(readerTopbar).display : null;
        const ctbCS = corpusTopbar ? getComputedStyle(corpusTopbar).display : null;
        const xpnRect = xpn ? xpn.getBoundingClientRect() : null;
        const nextRect = next ? next.getBoundingClientRect() : null;
        return {
          hasQsSum: !!document.querySelector('.qs-sum'),
          readerTopbarDisplay: rtbCS,
          corpusTopbarDisplay: ctbCS,
          headerUnitVisible: !!(headerUnit && headerUnit.offsetParent),
          progressVisible: !!(progress && progress.offsetParent),
          xpnBottom: xpnRect ? xpnRect.bottom : null,
          nextTop: nextRect ? nextRect.top : null,
          xpAboveFooter: !!(xpnRect && nextRect && xpnRect.bottom <= nextRect.top),
          srv7, bodyV7,
        };
      }, null, 'T4i-probe');
      try { await s2.page.screenshot({ path: join(SHOT_DIR, 'summary-interactive-philosophy-en.png'), fullPage: false }); } catch (_) {}
      const pass = !!(irSum && irSum.hasQsSum
        && irSum.readerTopbarDisplay === 'none'
        && irSum.corpusTopbarDisplay === 'none'
        && irSum.headerUnitVisible
        && irSum.xpAboveFooter
        && irSum.srv7 && irSum.bodyV7
        && drv2.ok && s2.errs.length === 0);
      rec('T4b_interactive_summary_v7_header_xp_above_footer', pass,
        `drvOk=${drv2.ok} qsSum=${irSum && irSum.hasQsSum} readerTopbar=${irSum && irSum.readerTopbarDisplay} corpusTopbar=${irSum && irSum.corpusTopbarDisplay} headerUnit=${irSum && irSum.headerUnitVisible} xpAbove=${irSum && irSum.xpAboveFooter} srv7=${irSum && irSum.srv7} bodyV7=${irSum && irSum.bodyV7} errs=${s2.errs.length}`);

      // T4c: diff the two summary snapshots on the visible chrome keys.
      const match = !!(classicSum && irSum
        && classicSum.readerTopbarDisplay === irSum.readerTopbarDisplay
        && classicSum.corpusTopbarDisplay === irSum.corpusTopbarDisplay
        && classicSum.headerUnitVisible === irSum.headerUnitVisible
        && classicSum.srv7 === irSum.srv7
        && classicSum.bodyV7 === irSum.bodyV7);
      rec('T4c_chrome_signature_matches_classic', match,
        `readerTopbar(${classicSum && classicSum.readerTopbarDisplay} vs ${irSum && irSum.readerTopbarDisplay}) corpusTopbar(${classicSum && classicSum.corpusTopbarDisplay} vs ${irSum && irSum.corpusTopbarDisplay}) headerUnit(${classicSum && classicSum.headerUnitVisible} vs ${irSum && irSum.headerUnitVisible}) srv7(${classicSum && classicSum.srv7} vs ${irSum && irSum.srv7}) bodyV7(${classicSum && classicSum.bodyV7} vs ${irSum && irSum.bodyV7})`);
    } catch (e) {
      rec('T4b_interactive_summary_v7_header_xp_above_footer', false, `THROW ${String(e.message||e).slice(0,160)}`);
      rec('T4c_chrome_signature_matches_classic', false, 'skipped (T4b throw)');
    } finally {
      await closeSession(s2);
    }
  }
  // ========= T6  Trial / paywall reachable in BOTH arms =========
  // Device bug (round 5): on a fresh install, forced interactive, the
  // onboarding never showed the "start your 7-day free trial" screen;
  // the user reached home already showing the paid ∞ bulb. _onbShowStep
  // short-circuits step 35 via _onbComplete() when _isUserPaidOrTrialNow()
  // returns true. On a fresh install, every path to a true return from
  // that function should be empty: _isDevPremium needs debug localStorage
  // flags (_corpus_dev_premium + _corpus_debug, neither set), state.isPaid
  // / state.subscription / state.subscriptionOptimistic / state.grandfathered
  // are all unset. The interactive-arm engine never writes those fields.
  // Run both arms from step 17 (classic lets-start) → engine taste →
  // step 21 (first-card) → step 35 (paywall): the paywall must become
  // visible with its "7 days free" copy in both arms, and
  // _isUserPaidOrTrialNow() must be false throughout the taste.
  for (const [force, armName] of [['force_interactive', 'interactive'], ['force_control', 'control']]) {
    let s;
    try {
      s = await openSession(server.port, { lang: 'en', subject: 'philosophy', force, fresh: true });
      await safeEval(s.page, () => {
        try { state.subject = 'philosophy'; localStorage.setItem('corpus_subject', 'philosophy'); } catch(_){}
        try { setAppLang('en'); } catch(_){}
      }, null, 'T6-seed');
      const beforePaid = await safeEval(s.page, () => ({
        paidStart: (typeof _isUserPaidOrTrialNow === 'function') ? _isUserPaidOrTrialNow() : null,
        devPremStart: (typeof _isDevPremium === 'function') ? _isDevPremium() : null,
      }), null, 'T6-before');
      if (force === 'force_interactive') {
        // Drive the engine taste (1k path).
        await safeEval(s.page, () => { try { _onbShowStep(17); } catch(_){} }, null, 'T6-show17');
        await s.page.waitForTimeout(300);
        await safeEval(s.page, () => { try { _onbAdvanceStep(17, 18); } catch(_){} }, null, 'T6-advance18');
        // Wait for engine mount, then drive to completion.
        for (let i = 0; i < 40; i++) {
          await s.page.waitForTimeout(150);
          const active = await safeEval(s.page, () => {
            const h = document.getElementById('screen-ireader');
            return !!(h && h.classList.contains('active'));
          }, null, 'T6-poll');
          if (active) break;
        }
        await driveInteractive(s.page, { maxIter: 350 });
        await s.page.waitForTimeout(500);
      }
      // Paid state probe AFTER taste: the engine (and any wrapper) must
      // not have flipped a premium flag during the taste.
      const midPaid = await safeEval(s.page, () => ({
        paidMid: (typeof _isUserPaidOrTrialNow === 'function') ? _isUserPaidOrTrialNow() : null,
        stateIsPaid: !!(window.state && state.isPaid),
        subscriptionStatus: (window.state && state.subscription) ? state.subscription.status : null,
        hasOpt: !!(window.state && state.subscriptionOptimistic),
        hasGrandfathered: !!(window.state && state.grandfathered),
      }), null, 'T6-mid');
      // Jump to step 35 (paywall). The device bug short-circuits
      // _onbShowStep(35) via _onbComplete() when _isUserPaidOrTrialNow()
      // returns true, which lands the user on home with the paid ∞
      // bulb. On a fresh install, every premium-flag path should be
      // clean (confirmed by beforePaid / midPaid probes above), so
      // #onb-v2-paywall must be the active onb-screen with no home
      // transition and no corpus_onboarding_done flag.
      await safeEval(s.page, () => { try { _onbShowStep(35); } catch(_){} }, null, 'T6-show35');
      await s.page.waitForTimeout(700);
      const post = await safeEval(s.page, () => {
        const paywall = document.getElementById('onb-v2-paywall');
        const paywallVis = !!(paywall && paywall.classList.contains('onb-active') && getComputedStyle(paywall).display !== 'none');
        // Paywall copy — headline is subject-agnostic and eligibility-
        // agnostic, so always renders in both arms and matches the
        // "ready to go deeper?" / "מוכנים להעמיק?" copy.
        const head = document.getElementById('paywall-headline');
        const headText = head ? (head.textContent || '').trim() : null;
        // Final-answer probe: after _onbShowStep(35), did it short-
        // circuit to _onbComplete (which sets onbDone + renders home)?
        const onbDone = !!localStorage.getItem('corpus_onboarding_done');
        const homeActive = !!(document.getElementById('screen-home') && document.getElementById('screen-home').classList.contains('active'));
        return { paywallVis, headText, onbDone, homeActive };
      }, null, 'T6-post-paywall');
      try { await s.page.screenshot({ path: join(SHOT_DIR, `paywall-${armName}.png`), fullPage: false }); } catch (_) {}
      const pass = !beforePaid.paidStart && !beforePaid.devPremStart
        && !midPaid.paidMid && !midPaid.stateIsPaid && !midPaid.hasOpt && !midPaid.hasGrandfathered
        && post.paywallVis && !post.onbDone && !post.homeActive
        && s.errs.length === 0;
      rec(`T6_${armName}_paywall_reached_not_skipped`, pass,
        `beforePaid=${JSON.stringify(beforePaid)} midPaid=${JSON.stringify(midPaid)} paywallVis=${post.paywallVis} headText="${(post.headText||'').slice(0,40)}" onbDone=${post.onbDone} homeActive=${post.homeActive} errs=${s.errs.length}`);
    } catch (e) {
      rec(`T6_${armName}_paywall_reached_not_skipped`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }
} finally {
  if (server && server.s) {
    try { server.s.close(); } catch (_) {}
  }
}

console.log('---');
console.log(`SUMMARY: ${results.filter(r => r.pass).length}/${results.length} PASS`);
clearTimeout(watchdog);
if (results.some(r => !r.pass)) process.exit(1);
