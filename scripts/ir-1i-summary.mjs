// 1i harness — in-reader SUMMARY page for interactive-arm dialogues.
//
// After the engine's last page, the classic quiz_summary section must
// render inside the classic reader with the engine's real numbers:
//   - .qs-sum present, N stars = D.qn, gold count = D.score
//   - headline reflects correct count (0/1/2/3+), .qs-xpn animates to
//     +meta.xp_earned, Try Again visible only when correct < total
//   - element ids/classes match a classic quiz_summary render
// Then COMPLETE DIALOGUE → v7 dc-stats (accuracy = round(correct/total*100))
// → thinker card. state.xp increases by exactly xp_earned.
// TRY AGAIN restarts at engine step 0; state.xp follows classic's retry
// rule (never award xp twice; completedDays not double-counted).
// Onboarding taste runs show no summary.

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
    // Apply language via the real user path (setAppLang writes state.lang,
    // flips documentElement.dir, re-renders).
    await safeEval(page, (l) => { try { if (typeof setAppLang === 'function') setAppLang(l); } catch (_) {} }, lang, 'openSession-lang');
    await page.waitForTimeout(300);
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

// Drive the engine to its final page. Stops AT the summary (does not tap
// Complete Dialogue). `wrongFirst` makes the first scored quiz miss on
// attempt #1 so D.score < D.qn and the Try Again button renders.
async function driveToSummary(page, { maxIter = 450, stepWait = 100, wrongFirst = false } = {}) {
  let i = 0;
  let firstQuizSeen = false;
  while (i++ < maxIter) {
    // Summary reached?
    const atSummary = await safeEval(page, () => !!document.querySelector('.qs-sum'), null, 'drv-at-summary');
    if (atSummary) return { ok: true, iter: i };

    const stable = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return { done: true };
      const typing = h.querySelector('.typing');
      return { done: false, typing: !!typing };
    }, null, 'drv-stable');
    if (stable.done) {
      // host gone but no summary yet — give it a beat.
      await page.waitForTimeout(200);
      const still = await safeEval(page, () => !!document.querySelector('.qs-sum'), null, 'drv-stable-after');
      if (still) return { ok: true, iter: i };
      return { ok: false, iter: i, reason: 'host_gone_no_summary' };
    }
    if (stable.typing) { await page.waitForTimeout(100); continue; }

    const kind = await safeEval(page, (arg) => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const sh = h.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
      const face = h.querySelector('.face:not([disabled])');
      if (face) { face.click(); return 'face'; }
      // Quiz option handling.
      const options = Array.from(h.querySelectorAll('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)'));
      if (options.length > 0) {
        const corrIdx = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
        if (arg.wrongFirstPending && typeof corrIdx === 'number' && options.length >= 3) {
          // Pick the first option whose data-i !== correct index.
          const wrong = options.find(o => +o.dataset.i !== corrIdx);
          if (wrong) { wrong.click(); return 'optWrongFirst'; }
        }
        if (typeof corrIdx === 'number' && corrIdx >= 0) {
          const target = options.find(o => +o.dataset.i === corrIdx);
          if (target) { target.click(); return 'optCorrect'; }
        }
        options[0].click(); return 'opt';
      }
      const dive = h.querySelector('.chip.dive:not([disabled])');
      if (dive) { dive.click(); return 'dive'; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    }, { wrongFirstPending: wrongFirst && !firstQuizSeen }, 'drv-tap');

    if (kind === 'optWrongFirst') { firstQuizSeen = true; await page.waitForTimeout(stepWait); continue; }
    if (kind === 'optCorrect' || kind === 'opt') { firstQuizSeen = true; await page.waitForTimeout(stepWait); continue; }
    if (kind === 'host_gone') {
      await page.waitForTimeout(200);
      const atSum = await safeEval(page, () => !!document.querySelector('.qs-sum'), null, 'drv-host-gone-after');
      if (atSum) return { ok: true, iter: i };
      return { ok: false, iter: i, reason: 'host_gone_no_summary2' };
    }
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { ok: false, iter: i, reason: 'max_iter' };
}

// Drive the classic reader through quiz + landing on quiz_summary, then
// stop. Mirrors ir-1g's driveClassic but without the modal-complete exit.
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

async function snapshotSummary(page) {
  return await safeEval(page, () => {
    const qs = document.querySelector('.qs-sum');
    if (!qs) return { ok: false };
    const stage = qs.querySelector('.qs-stage');
    const rays = qs.querySelector('.qs-rays');
    const cel = qs.querySelector('.qs-cel');
    const meds = qs.querySelectorAll('.qs-med');
    const medsOn = qs.querySelectorAll('.qs-med.qs-on');
    const hl = qs.querySelector('.qs-hl');
    const sl = qs.querySelector('.qs-sl');
    const xp = qs.querySelector('.qs-xp');
    const xpn = qs.querySelector('.qs-xpn');
    const retry = qs.querySelector('.qs-retry');
    const conf = qs.parentNode && qs.parentNode.querySelector('.qs-conf');
    const screenReader = document.getElementById('screen-reader');
    const nextBtn = document.getElementById('reader-next-btn');
    const headerUnit = document.querySelector('#screen-reader .reader-header-unit');
    const progress = document.querySelector('#screen-reader .rd-prog, #screen-reader #reader-progress');
    return {
      ok: true,
      hasQsSum: true,
      hasQsFull: qs.classList.contains('qs-full'),
      stagePresent: !!stage,
      raysPresent: !!rays,
      celPresent: !!cel,
      celSrc: cel ? cel.getAttribute('src') : null,
      medsCount: meds.length,
      medsOnCount: medsOn.length,
      hlHtml: hl ? hl.innerHTML : null,
      hlText: hl ? hl.textContent : null,
      slText: sl ? sl.textContent : null,
      xpPresent: !!xp,
      xpnText: xpn ? xpn.textContent : null,
      retryPresent: !!retry,
      retryVisible: !!(retry && retry.offsetParent),
      confPresent: !!conf,
      screenReaderActive: !!(screenReader && screenReader.classList.contains('active')),
      nextBtnLabel: nextBtn ? nextBtn.textContent : null,
      nextBtnFinish: nextBtn ? nextBtn.dataset.finish : null,
      headerUnitPresent: !!headerUnit,
      progressPresent: !!progress,
      bodyV7: document.body.classList.contains('on-reader-v7'),
      bodyEditorial: document.body.classList.contains('reader-editorial'),
      htmlDir: document.documentElement.getAttribute('dir'),
    };
  }, null, 'snap-summary');
}

async function waitForXpSettle(page, timeoutMs = 3000) {
  const start = Date.now();
  let last = null, stable = 0;
  while (Date.now() - start < timeoutMs) {
    const v = await safeEval(page, () => {
      const el = document.querySelector('.qs-xpn');
      return el ? el.textContent : null;
    }, null, 'xp-settle');
    if (v === last) { stable++; if (stable >= 3) return v; }
    else { stable = 0; last = v; }
    await page.waitForTimeout(100);
  }
  return last;
}

let server;
try {
  server = await startServer();

  // ---- A) Interactive philosophy EN: summary appears with real data ----
  let interSnapEn = null, interMetaEn = null;
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'A-setup');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'A-open');
      await s.page.waitForTimeout(500);
      const drv = await driveToSummary(s.page, { wrongFirst: true });
      await s.page.waitForTimeout(400);
      interSnapEn = await snapshotSummary(s.page);
      // Read engine's run meta for xp_earned / qn / score.
      interMetaEn = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        return {
          dqResults: (state.dayQuizResults || {})[key] || null,
          dqFirstTry: (state.dayQuizFirstTry || {})[key] || null,
          irSummary: state._irSummary && state._irSummary[key] || null,
        };
      }, null, 'A-meta');

      const ft = interMetaEn.dqFirstTry || {};
      const ftVals = Object.values(ft);
      const total = ftVals.length;
      const correct = ftVals.filter(Boolean).length;
      const xpEarned = interMetaEn.irSummary && interMetaEn.irSummary.xp;
      // Wait for the pill animation to settle to a stable value.
      const xpSettled = await waitForXpSettle(s.page);
      const xpNum = xpSettled ? Number(String(xpSettled).replace(/\D/g,'')) : null;

      const starsOk = interSnapEn.medsCount === total && interSnapEn.medsOnCount === correct;
      const hlOk = (correct === 1 && /One|correct/.test(interSnapEn.hlText || ''))
                || (correct === 2 && /Two/.test(interSnapEn.hlText || ''))
                || (correct >= 3 && /Perfect/.test(interSnapEn.hlText || ''))
                || (correct === 0 && /complete/i.test(interSnapEn.hlText || ''));
      const xpPillOk = Number.isFinite(xpNum) && xpNum === xpEarned;
      const retryOk = (correct < total) ? (interSnapEn.retryPresent && interSnapEn.retryVisible) : !interSnapEn.retryPresent;

      const pass = drv.ok && interSnapEn.ok && interSnapEn.hasQsSum
        && interSnapEn.screenReaderActive
        && starsOk && hlOk && xpPillOk && retryOk
        && interSnapEn.nextBtnFinish === '1'
        && interSnapEn.headerUnitPresent;
      rec('A_philosophy_en_summary_renders_with_engine_data', pass,
        `drvOk=${drv.ok} qsSum=${interSnapEn.hasQsSum} meds=${interSnapEn.medsCount}/${interSnapEn.medsOnCount} (want ${total}/${correct}) hl="${(interSnapEn.hlText||'').slice(0,40)}" xp=${xpNum} want=${xpEarned} retry=${retryOk} finish=${interSnapEn.nextBtnFinish}`);
    } catch (e) {
      rec('A_philosophy_en_summary_renders_with_engine_data', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---- B) Interactive psychology HE: summary RTL + same markup ----
  let interSnapHe = null, interMetaHe = null;
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'psychology', lang: 'he' });
      await safeEval(s.page, () => { try { state.subject = 'psychology'; } catch(_){} }, null, 'B-setup');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'B-open');
      await s.page.waitForTimeout(500);
      const drv = await driveToSummary(s.page, { wrongFirst: true });
      await s.page.waitForTimeout(400);
      interSnapHe = await snapshotSummary(s.page);
      interMetaHe = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        return {
          dqFirstTry: (state.dayQuizFirstTry || {})[key] || null,
          irSummary: state._irSummary && state._irSummary[key] || null,
        };
      }, null, 'B-meta');
      const ft = interMetaHe.dqFirstTry || {};
      const ftVals = Object.values(ft);
      const total = ftVals.length;
      const correct = ftVals.filter(Boolean).length;
      const xpEarned = interMetaHe.irSummary && interMetaHe.irSummary.xp;
      const xpSettled = await waitForXpSettle(s.page);
      const xpNum = xpSettled ? Number(String(xpSettled).replace(/\D/g,'')) : null;

      const starsOk = interSnapHe.medsCount === total && interSnapHe.medsOnCount === correct;
      const xpPillOk = Number.isFinite(xpNum) && xpNum === xpEarned;
      const rtlOk = interSnapHe.htmlDir === 'rtl';
      const hlHe = interSnapHe.hlText || '';
      const hlOk = (correct === 1 && /נכונה|אחת/.test(hlHe))
                || (correct === 2 && /שתי|תשובות/.test(hlHe))
                || (correct >= 3 && /מושלם/.test(hlHe))
                || (correct === 0 && /הושלם/.test(hlHe));
      const pass = drv.ok && interSnapHe.ok && interSnapHe.hasQsSum && rtlOk
        && starsOk && hlOk && xpPillOk
        && interSnapHe.nextBtnFinish === '1';
      rec('B_psychology_he_summary_renders_rtl', pass,
        `drvOk=${drv.ok} qsSum=${interSnapHe.hasQsSum} dir=${interSnapHe.htmlDir} meds=${interSnapHe.medsCount}/${interSnapHe.medsOnCount} (want ${total}/${correct}) hl="${hlHe.slice(0,40)}" xp=${xpNum} want=${xpEarned}`);
    } catch (e) {
      rec('B_psychology_he_summary_renders_rtl', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---- C) Classic reference summary — markup signature parity ----
  let classicSnap = null;
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en', force: 'force_control' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'C-setup');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'C-open');
      await s.page.waitForTimeout(500);
      const drv = await driveClassicToSummary(s.page);
      await s.page.waitForTimeout(400);
      classicSnap = await snapshotSummary(s.page);
      const sigKeys = ['hasQsSum','stagePresent','raysPresent','celPresent','xpPresent','screenReaderActive','headerUnitPresent','progressPresent','nextBtnFinish','bodyV7','bodyEditorial'];
      const mism = [];
      if (classicSnap && interSnapEn) {
        for (const k of sigKeys) {
          if (classicSnap[k] !== interSnapEn[k]) mism.push(`${k}:C=${classicSnap[k]} I=${interSnapEn[k]}`);
        }
      } else {
        mism.push('missing snapshot');
      }
      const pass = drv.ok && mism.length === 0;
      rec('C_signature_matches_classic', pass, mism.length ? mism.join(' | ') : 'all keys match');
    } catch (e) {
      rec('C_signature_matches_classic', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---- D) Complete Dialogue → dc-stats, accuracy, exact xp delta ----
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'D-setup');
      const prevXp = await safeEval(s.page, () => state.xp || 0, null, 'D-prevxp');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'D-open');
      await s.page.waitForTimeout(500);
      const drv = await driveToSummary(s.page, { wrongFirst: true });
      await s.page.waitForTimeout(300);
      const pre = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        return {
          irSummary: state._irSummary && state._irSummary[key] || null,
          dqFirstTry: (state.dayQuizFirstTry || {})[key] || null,
        };
      }, null, 'D-pre');
      const xpEarned = pre.irSummary && pre.irSummary.xp;
      const ftVals = Object.values(pre.dqFirstTry || {});
      const total = ftVals.length;
      const correct = ftVals.filter(Boolean).length;
      const expectedAcc = total > 0 ? Math.round(correct/total*100) : null;
      // Tap Complete Dialogue.
      await safeEval(s.page, () => {
        const n = document.getElementById('reader-next-btn');
        if (n) n.click();
      }, null, 'D-tap-cd');
      await s.page.waitForTimeout(800);
      const post = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        const mc = document.getElementById('modal-complete');
        const stats = document.getElementById('dc-stats-screen');
        const acc = document.getElementById('dc-v7-acc');
        return {
          mcActive: !!(mc && mc.classList.contains('active')),
          statsDisplay: stats ? getComputedStyle(stats).display : 'missing',
          accText: acc ? acc.textContent : null,
          xp: state.xp || 0,
          dayDone: !!(state.completedDays && state.completedDays[key]),
        };
      }, null, 'D-post');
      // dc-v7-acc animates; poll for the settled value.
      let accNum = Number(post.accText);
      if (!Number.isFinite(accNum) || accNum === 0 && expectedAcc > 0) {
        await s.page.waitForTimeout(2200);
        const again = await safeEval(s.page, () => document.getElementById('dc-v7-acc')?.textContent || null, null, 'D-acc-retry');
        accNum = Number(again);
      }
      const accOk = expectedAcc !== null && Math.abs(accNum - expectedAcc) <= 1;
      const xpDelta = post.xp - prevXp;
      const xpDeltaOk = xpDelta === xpEarned;
      const pass = drv.ok && post.mcActive && post.statsDisplay === 'flex' && post.dayDone && accOk && xpDeltaOk;
      rec('D_complete_dialogue_to_dc_stats_exact_xp', pass,
        `drvOk=${drv.ok} mcActive=${post.mcActive} stats=${post.statsDisplay} dayDone=${post.dayDone} acc=${accNum}(exp=${expectedAcc}) xpDelta=${xpDelta} xpEarned=${xpEarned}`);
    } catch (e) {
      rec('D_complete_dialogue_to_dc_stats_exact_xp', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---- E) Try Again restarts engine; no double-award, no double-complete ----
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'E-setup');
      const prevXp = await safeEval(s.page, () => state.xp || 0, null, 'E-prevxp');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 'E-open');
      await s.page.waitForTimeout(500);
      const drv1 = await driveToSummary(s.page, { wrongFirst: true });
      await s.page.waitForTimeout(300);
      const first = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        return {
          irSummary: state._irSummary && state._irSummary[key] || null,
          dqFirstTry: (state.dayQuizFirstTry || {})[key] || null,
          dayDone: !!(state.completedDays && state.completedDays[key]),
          retryVisible: !!document.querySelector('.qs-retry'),
        };
      }, null, 'E-first');
      const firstXp = first.irSummary && first.irSummary.xp;
      // Tap Try Again.
      await safeEval(s.page, () => {
        const r = document.querySelector('.qs-retry');
        if (r) r.click();
      }, null, 'E-tap-retry');
      await s.page.waitForTimeout(600);
      const inEngine = await safeEval(s.page, () => {
        const h = document.getElementById('screen-ireader');
        const stepIdx = (typeof window._irRunMeta === 'function') ? window._irRunMeta().step_index : null;
        return {
          hostActive: !!(h && h.classList.contains('active')),
          stepIndex: stepIdx,
          hasSummary: !!document.querySelector('.qs-sum'),
        };
      }, null, 'E-inengine');
      // Drive through again, this time all correct.
      const drv2 = await driveToSummary(s.page);
      await s.page.waitForTimeout(400);
      const second = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        return {
          irSummary: state._irSummary && state._irSummary[key] || null,
          dqFirstTry: (state.dayQuizFirstTry || {})[key] || null,
          dqResults: (state.dayQuizResults || {})[key] || null,
          hasSummary: !!document.querySelector('.qs-sum'),
        };
      }, null, 'E-second');
      // Complete dialogue.
      await safeEval(s.page, () => {
        const n = document.getElementById('reader-next-btn');
        if (n) n.click();
      }, null, 'E-tap-cd');
      await s.page.waitForTimeout(800);
      const final = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        return {
          xp: state.xp || 0,
          dayDone: !!(state.completedDays && state.completedDays[key]),
        };
      }, null, 'E-final');
      // Retry rules we're mirroring:
      //  - XP awarded is first-attempt XP (never double).
      //  - completedDays marked exactly once (mid-retry has dayDone=false).
      //  - _irSummary preserves first-attempt xp across retry.
      //  - dayQuizFirstTry unchanged by retry.
      const firstAttemptFt = JSON.stringify(first.dqFirstTry || {});
      const secondAttemptFt = JSON.stringify(second.dqFirstTry || {});
      const ftPreserved = firstAttemptFt === secondAttemptFt;
      const xpDelta = final.xp - prevXp;
      const xpDeltaOk = xpDelta === firstXp; // first-attempt earn, not retry's
      const passEngine = inEngine.hostActive && !inEngine.hasSummary;
      const pass = drv1.ok && first.retryVisible && !first.dayDone
        && passEngine
        && drv2.ok && second.hasSummary
        && final.dayDone && xpDeltaOk && ftPreserved
        && (second.irSummary && second.irSummary.xp === firstXp);
      rec('E_try_again_restarts_no_double_award', pass,
        `drv1=${drv1.ok} retryVis=${first.retryVisible} inEngineAfterRetry=host=${inEngine.hostActive}/summary=${inEngine.hasSummary} drv2=${drv2.ok} ftPreserved=${ftPreserved} xpDelta=${xpDelta} firstXp=${firstXp} dayDone=${final.dayDone}`);
    } catch (e) {
      rec('E_try_again_restarts_no_double_award', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---- F) Onboarding taste: no quiz_summary ----
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 'F-setup');
      // Watch for .qs-sum ever appearing.
      await safeEval(s.page, () => {
        window.__fQsSumSeen = false;
        new MutationObserver(() => {
          if (document.querySelector('.qs-sum')) window.__fQsSumSeen = true;
        }).observe(document.body, { childList: true, subtree: true });
      }, null, 'F-watch');
      await safeEval(s.page, () => window._irOpenTaste('philosophy', { entry: 'test' }), null, 'F-open');
      await s.page.waitForTimeout(500);
      // Drive through the taste.
      let iters = 0;
      while (iters++ < 300) {
        const alive = await safeEval(s.page, () => {
          const h = document.getElementById('screen-ireader');
          return !!(h && h.classList.contains('active'));
        }, null, 'F-alive');
        if (!alive) break;
        const typing = await safeEval(s.page, () => !!document.querySelector('#screen-ireader .typing'), null, 'F-typing');
        if (typing) { await s.page.waitForTimeout(100); continue; }
        await safeEval(s.page, () => {
          const h = document.getElementById('screen-ireader');
          if (!h) return;
          const sh = h.querySelector('.sheet .btn');
          if (sh && !sh.disabled) return sh.click();
          const face = h.querySelector('.face:not([disabled])');
          if (face) return face.click();
          const corrIdx = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
          if (typeof corrIdx === 'number' && corrIdx >= 0) {
            const t = h.querySelector('.opt[data-i="' + corrIdx + '"]:not([disabled])');
            if (t) return t.click();
          }
          const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
          if (opt) return opt.click();
          const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
          if (chip) return chip.click();
          const go = h.querySelector('#ir-go:not([disabled])');
          if (go) return go.click();
        }, null, 'F-tap');
        await s.page.waitForTimeout(100);
      }
      await s.page.waitForTimeout(400);
      const sumSeen = await safeEval(s.page, () => !!window.__fQsSumSeen, null, 'F-audit');
      const pass = !sumSeen;
      rec('F_onboarding_taste_no_summary', pass, `qsSumSeen=${sumSeen} iters=${iters}`);
    } catch (e) {
      rec('F_onboarding_taste_no_summary', false, `THROW ${String(e.message||e).slice(0,160)}`);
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
