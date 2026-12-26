// 1h harness — device-feedback round 2.
//
//   T1  Debug 7-tap on the first onboarding screen cycles _ir_debug_mode
//       (auto → force_interactive → force_control → auto) with a toast.
//   T2  Fresh install forced to interactive: the onboarding taste step
//       (classic #onb-v2-taste-q at slot 20) opens the engine taste via
//       _irOpenTaste — #screen-ireader active, lang matches state, engine
//       mounted.
//   T3  Interactive-reader header bulb reflects _bulbLevel(). The .bulb
//       slot inside #screen-ireader must now be a .cb-bulb SVG whose
//       `.light` rect `y` attribute moves as the shared bulb drains;
//       opening the reader at 50% must NOT read as full.
//   T4  Interactive completion's dc-stats Accuracy tile text matches the
//       engine's D.qn / D.score. (The classic flow has NO "X of Y
//       correct" surface — only a % Accuracy tile — so interactive
//       matches by also showing the same %.)
//
// Shared static server, 30s timeouts on every page call, try/finally
// closes browsers, 10-min process watchdog. Matches the ir-1f /
// ir-1g-dc-handoff hardening pattern.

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

async function openSession(serverPort, { lang='en', subject='philosophy', force=null, fresh=false } = {}) {
  const browser = await webkit.launch({ headless: true });
  let ctx, page;
  try {
    ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(({ l, sb, f, fr }) => {
      window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
      window.__CORPUS_DEBUG_BUILD = true;
      if (f) localStorage.setItem('_ir_debug_mode', f);
      localStorage.setItem('corpus_lang', l);
      if (!fr) {
        localStorage.setItem('corpus_subject', sb);
        localStorage.setItem('corpus_onboarding_done', '1');
      }
    }, { l: lang, sb: subject, f: force, fr: fresh });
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
    }, null, 'drv-stable');
    if (stable.done) { await _tapSummaryIfPresent(page); return { ok: true, iter: i }; }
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
    if (kind === 'host_gone') { await _tapSummaryIfPresent(page); return { ok: true, iter: i }; }
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { ok: false, iter: i };
}

let server;
try {
  server = await startServer();

  // ---------- T1  7-tap on welcome wordmark cycles _ir_debug_mode ----------
  {
    let s;
    try {
      s = await openSession(server.port, { lang: 'en', subject: 'philosophy', fresh: true });
      // Show onboarding opener (slot 1 == #onb-v7-welcome).
      await safeEval(s.page, () => {
        try { _onbShowStep(1); } catch (_) {}
      }, null, 'T1-show');
      await s.page.waitForTimeout(300);
      const welcomeActive = await safeEval(s.page, () => {
        const w = document.getElementById('onb-v7-welcome');
        return !!(w && w.style.display !== 'none' && getComputedStyle(w).display !== 'none');
      }, null, 'T1-active');
      // Tap the wordmark 7 times inside the 2s window.
      const tapped = await safeEval(s.page, () => {
        const wmk = document.querySelector('#onb-v7-welcome .onb-v7-wmk');
        if (!wmk) return { ok: false, reason: 'wmk missing' };
        for (let i = 0; i < 7; i++) wmk.click();
        return { ok: true };
      }, null, 'T1-tap');
      await s.page.waitForTimeout(200);
      const after = await safeEval(s.page, () => localStorage.getItem('_ir_debug_mode'), null, 'T1-after1');
      // Second burst → force_control.
      await safeEval(s.page, () => {
        const wmk = document.querySelector('#onb-v7-welcome .onb-v7-wmk');
        for (let i = 0; i < 7; i++) wmk.click();
      }, null, 'T1-tap2');
      await s.page.waitForTimeout(200);
      const after2 = await safeEval(s.page, () => localStorage.getItem('_ir_debug_mode'), null, 'T1-after2');
      // Third burst → auto (null or 'auto').
      await safeEval(s.page, () => {
        const wmk = document.querySelector('#onb-v7-welcome .onb-v7-wmk');
        for (let i = 0; i < 7; i++) wmk.click();
      }, null, 'T1-tap3');
      await s.page.waitForTimeout(200);
      const after3 = await safeEval(s.page, () => localStorage.getItem('_ir_debug_mode'), null, 'T1-after3');
      const pass = welcomeActive && tapped.ok && after === 'force_interactive' && after2 === 'force_control' && after3 === 'auto' && s.errs.length === 0;
      rec('T1_welcome_7tap_cycles_ab_force_mode', pass,
        `welcomeActive=${welcomeActive} tap1=${after} tap2=${after2} tap3=${after3} errs=${s.errs.length}`);
    } catch (e) {
      rec('T1_welcome_7tap_cycles_ab_force_mode', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- T2  onboarding taste under force_interactive mounts the engine ----------
  // _onbV2PrepareTasteQ is the entry; interactive arm must call
  // _irOpenTaste(state.subject) → #screen-ireader active with lang
  // matching state.lang. Classic taste surface #onb-v2-taste-q may mount
  // underneath (fallback target); the pass condition is that the engine
  // host is active with the right subject and lang.
  for (const [subject, lang] of [['philosophy','en'], ['philosophy','he']]) {
    let s;
    try {
      s = await openSession(server.port, { subject, lang, force: 'force_interactive' });
      await safeEval(s.page, (sb) => { try { state.subject = sb; } catch(_){} }, subject, 'T2-setup');
      await safeEval(s.page, (l) => { try { setAppLang(l); } catch(_){} }, lang, 'T2-lang');
      await safeEval(s.page, () => { try { _onbV2PrepareTasteQ(); } catch(_){} }, null, 'T2-prep');
      await s.page.waitForTimeout(800);
      const post = await safeEval(s.page, () => {
        const h = document.getElementById('screen-ireader');
        const first = h ? h.querySelector('.ln .msg') : null;
        const hasHe = first ? /[֐-׿]/.test(first.textContent || '') : null;
        return {
          irActive: !!(h && h.classList.contains('active')),
          stateLang: state.lang,
          dir: document.documentElement.dir,
          firstMsgHasHe: hasHe,
          onbReady: !!window._IR_ONBOARDING_READY,
        };
      }, null, 'T2-post');
      const langOk = (lang === 'en') ? (post.firstMsgHasHe === false) : (post.firstMsgHasHe === true);
      const pass = post.irActive && post.stateLang === lang && post.onbReady && langOk && s.errs.length === 0;
      rec(`T2_${subject}_${lang}_taste_opens_engine_in_interactive_arm`, pass,
        `irActive=${post.irActive} stateLang=${post.stateLang} dir=${post.dir} firstMsgHe=${post.firstMsgHasHe} onbReady=${post.onbReady} errs=${s.errs.length}`);
    } catch (e) {
      rec(`T2_${subject}_${lang}_taste_opens_engine_in_interactive_arm`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- T3  interactive reader header bulb reflects _bulbLevel() ----------
  // Fresh interactive session, _debugBulb(0.5), openReader(1,1).
  // After mount, #ir-bulb-slot must contain a .cb-bulb SVG whose
  // `.light` rect `y` corresponds to 0.5 — i.e. strictly higher than
  // full-level y and strictly lower than empty-level y. A static full
  // bulb (the bug) would render y at the full-level value.
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en', force: 'force_interactive' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'T3-setup');
      // Drive the bulb to 50% via the debug accessor so we can see a
      // mid-level render without waiting for a drain.
      const dbg = await safeEval(s.page, () => (typeof _debugBulb === 'function') ? _debugBulb(0.5) : null, null, 'T3-dbg');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'T3-open');
      await s.page.waitForTimeout(500);
      const probe = await safeEval(s.page, () => {
        const slot = document.getElementById('ir-bulb-slot');
        if (!slot) return { exists: false };
        const bulb = slot.querySelector('.cb-bulb');
        const lights = slot.querySelectorAll('.light');
        const ys = [...lights].map(r => Number(r.getAttribute('y')));
        // We also need the full/empty baselines to assert "between".
        // Mount a throwaway slot at level 1 and level 0 to read endpoints.
        const tmp = document.createElement('span');
        document.body.appendChild(tmp);
        _cbMountBulbInto(tmp);
        _cbSetLevel(tmp, 1);
        const yFull = Number(tmp.querySelector('.light').getAttribute('y'));
        _cbSetLevel(tmp, 0);
        const yEmpty = Number(tmp.querySelector('.light').getAttribute('y'));
        document.body.removeChild(tmp);
        // Live bulb level state after _debugBulb.
        const live = (typeof _bulbLevel === 'function') ? _bulbLevel() : null;
        return {
          exists: true,
          hasBulb: !!bulb,
          lightCount: lights.length,
          ys, yFull, yEmpty, live,
          isImg: slot.tagName === 'IMG',
        };
      }, null, 'T3-probe');
      const midY = probe.ys && probe.ys.length ? probe.ys[0] : null;
      const liveOk = probe.live != null && Math.abs(probe.live - 0.5) < 0.01;
      // y strictly between full (small y) and empty (large y) when level=0.5.
      const yBetween = midY !== null && midY > probe.yFull && midY < probe.yEmpty;
      const pass = probe.exists && !probe.isImg && probe.hasBulb && probe.lightCount > 0 && yBetween && liveOk && s.errs.length === 0;
      rec('T3_interactive_header_bulb_reflects_level', pass,
        `exists=${probe.exists} hasBulb=${probe.hasBulb} lights=${probe.lightCount} y=${midY} yFull=${probe.yFull} yEmpty=${probe.yEmpty} live=${probe.live} yBetween=${yBetween} isImg=${probe.isImg} dbg=${dbg} errs=${s.errs.length}`);
    } catch (e) {
      rec('T3_interactive_header_bulb_reflects_level', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- T4  interactive completion Accuracy tile matches engine run ----------
  // Confirms the classic flow's one-and-only correct-questions readout
  // (Accuracy %) actually paints after an interactive completion and
  // its number is derived from the engine's D.qn / D.score (via
  // state.dayQuizFirstTry[dqKey]). This is the only surface classic
  // exposes for correct-count; no "X of Y correct" screen exists in
  // 2.1.4.
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en', force: 'force_interactive' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'T4-setup');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'T4-open');
      await s.page.waitForTimeout(500);
      const drv = await driveInteractive(s.page);
      await s.page.waitForTimeout(600);
      const post = await safeEval(s.page, () => {
        const dqKey = state.subject + '-' + state.currentWeek + '-' + state.currentDay;
        const ft = (state.dayQuizFirstTry || {})[dqKey] || {};
        const vals = Object.values(ft);
        const total = vals.length;
        const correct = vals.filter(Boolean).length;
        const accTile = document.querySelector('.dc-metric-acc');
        const accText = document.getElementById('dc-v7-acc')?.textContent || null;
        const accTileText = accTile ? accTile.textContent.trim() : null;
        return { total, correct, accTileText, accText, hasAccTile: !!accTile };
      }, null, 'T4-post');
      const expectedPct = post.total > 0 ? Math.round(post.correct / post.total * 100) : null;
      // dc-v7-acc counts up asynchronously (~900ms animation). Wait a beat and retry if still 0.
      let accNum = Number(post.accText);
      if (!Number.isFinite(accNum) || accNum === 0) {
        await s.page.waitForTimeout(2200);
        const again = await safeEval(s.page, () => document.getElementById('dc-v7-acc')?.textContent || null, null, 'T4-retry');
        accNum = Number(again);
      }
      const matches = expectedPct !== null && Number.isFinite(accNum) && Math.abs(accNum - expectedPct) <= 1;
      const pass = drv.ok && post.total > 0 && post.hasAccTile && matches && s.errs.length === 0;
      rec('T4_accuracy_tile_matches_engine_results', pass,
        `drvOk=${drv.ok} total=${post.total} correct=${post.correct} expectedPct=${expectedPct} tileNum=${accNum} tileText=${post.accTileText} hasTile=${post.hasAccTile} errs=${s.errs.length}`);
    } catch (e) {
      rec('T4_accuracy_tile_matches_engine_results', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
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
