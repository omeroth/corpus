// 1f harness — covers the post-device-feedback engine fixes.
//
//   T1  #3 no auto-scroll
//   T2  #5 end-of-dialogue handoff: no .appsum/.appcard, finishDay
//   T3  #5 taste handoff
//   T4  #6 same-speaker: one who-header, latest-only avatar
//   T5  #2 every engine <img> loads with naturalWidth > 0
//
// Hang guarantees:
//   - One shared static server for the whole run (started once, closed in
//     finally). Never one-server-per-session (prior runs leaked webkit
//     resources this way).
//   - Every page.goto and every evaluate() has a 30s timeout.
//   - Every session is wrapped in try/finally that ALWAYS closes the
//     browser context + browser, even on throw/timeout.
//   - Process-level watchdog: after 10 minutes the whole run prints
//     FAIL: run_timeout and exits 1.
//   - page.setDefaultTimeout + setDefaultNavigationTimeout = 30s.
//
// Runs sessions sequentially; no parallelism.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const RUN_TIMEOUT_MS = 10 * 60 * 1000;
const EVAL_TIMEOUT_MS = 30 * 1000;
const GOTO_TIMEOUT_MS = 30 * 1000;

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

const results = [];
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}

// Wrap page.evaluate with an explicit 30s timeout. Playwright's evaluate
// has no default timeout — a hung in-page script will block forever.
function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('evaluate_timeout:' + (label||''))), ms);
    promise.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}
async function safeEval(page, fn, arg, label='') {
  return withTimeout(page.evaluate(fn, arg), EVAL_TIMEOUT_MS, label);
}

async function openSession(serverPort, { lang='en', subject='philosophy' } = {}) {
  const browser = await webkit.launch({ headless: true });
  let ctx, page;
  try {
    ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(({ l, sb }) => {
      window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
      window.__CORPUS_DEBUG_BUILD = true;
      localStorage.setItem('_ir_debug_mode', 'force_interactive');
      localStorage.setItem('corpus_lang', l);
      localStorage.setItem('corpus_subject', sb);
      localStorage.setItem('corpus_onboarding_done', '1');
    }, { l: lang, sb: subject });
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

// Drive loop. Taps every real control until the host loses .active, with
// a hard cap on iters. Between taps we wait for `.typing` to clear so the
// DOM is stable when the next scan hook runs.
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
async function drive(page, { maxIter = 300, stepWait = 100, onStable } = {}) {
  let i = 0;
  while (i++ < maxIter) {
    const stable = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return { done: true };
      const f = document.getElementById('ir-feed');
      const typing = f && f.querySelector('.typing');
      return { done: false, typing: !!typing };
    }, null, 'drive-stable');
    if (stable.done) { await _tapSummaryIfPresent(page); return { ok: true, iter: i }; }
    if (stable.typing) { await page.waitForTimeout(100); continue; }
    if (onStable) { try { await onStable(); } catch(_){} }
    const kind = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const sh = h.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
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
    }, null, 'drive-tap');
    if (kind === 'host_gone') { await _tapSummaryIfPresent(page); return { ok: true, iter: i }; }
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { ok: false, iter: i };
}

const MATRIX = [
  ['philosophy','en'], ['philosophy','he'],
  ['psychology','en'], ['psychology','he'],
  ['economics', 'en'], ['economics', 'he'],
];

let server;
try {
  server = await startServer();

  // ---------- T1  no-auto-scroll ----------
  for (const [subject, lang] of MATRIX) {
    let s;
    try {
      s = await openSession(server.port, { subject, lang });
      await safeEval(s.page, (sb) => { try { state.subject = sb; } catch(_){} }, subject, 't1-setup');
      await safeEval(s.page, () => {
        window.__t1Scrolls = [];
        document.addEventListener('scroll', (e) => {
          const t = e.target;
          if (t && t.id === 'ir-feed') window.__t1Scrolls.push(t.scrollTop);
        }, true);
        window.__t1Poll = setInterval(() => {
          const f = document.getElementById('ir-feed');
          if (f && f.scrollTop > 0) window.__t1Scrolls.push({ poll: f.scrollTop });
        }, 100);
      }, null, 't1-install');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 't1-open');
      await s.page.waitForTimeout(400);
      const drv = await drive(s.page, { maxIter: 350 });
      const post = await safeEval(s.page, () => {
        try { clearInterval(window.__t1Poll); } catch(_){}
        const arr = window.__t1Scrolls || [];
        return { scrolls: arr, maxST: Math.max(0, ...arr.map(x => typeof x === 'number' ? x : (x.poll||0))) };
      }, null, 't1-audit');
      const pass = drv.ok && post.scrolls.length === 0 && post.maxST === 0 && s.errs.length === 0;
      rec(`T1_${subject}_${lang}_no_autoscroll`, pass,
        `scrolls=${post.scrolls.length} maxST=${post.maxST} drvOk=${drv.ok} iters=${drv.iter} errs=${s.errs.length}`);
      if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0,3));
    } catch (e) {
      rec(`T1_${subject}_${lang}_no_autoscroll`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- T2  end-handoff, no engine summary ----------
  for (const [subject, lang] of MATRIX) {
    let s;
    try {
      s = await openSession(server.port, { subject, lang });
      await safeEval(s.page, (sb) => { try { state.subject = sb; } catch(_){} }, subject, 't2-setup');
      await safeEval(s.page, () => {
        window.__t2Appsum = false;
        const mo = new MutationObserver(() => {
          const h = document.getElementById('screen-ireader');
          if (h && (h.querySelector('.appsum') || h.querySelector('.appcard'))) window.__t2Appsum = true;
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }, null, 't2-install');
      const prevXp = await safeEval(s.page, () => (state.xp || 0), null, 't2-prevxp');
      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 't2-open');
      await s.page.waitForTimeout(500);
      const drv = await drive(s.page, { maxIter: 350 });
      await s.page.waitForTimeout(500);
      const post = await safeEval(s.page, () => {
        const key = state.subject + '-1-1';
        const log = window.__corpusPhLog || [];
        const completed = log.filter(e => e.event === 'interactive_dialogue_completed');
        const h = document.getElementById('screen-ireader');
        return {
          appsumSeen: !!window.__t2Appsum,
          completedCount: completed.length,
          xpEarned: completed[0] && completed[0].props && completed[0].props.xp_earned,
          stateXp: state.xp || 0,
          irActive: !!(h && h.classList.contains('active')),
          dayDone: !!(state.completedDays && state.completedDays[key]),
          currentScreen: state.currentScreen,
        };
      }, null, 't2-audit');
      const xpDeltaOk = typeof post.xpEarned === 'number' && post.stateXp === prevXp + post.xpEarned;
      const pass = drv.ok && !post.appsumSeen && post.completedCount === 1 && xpDeltaOk
        && !post.irActive && post.dayDone && s.errs.length === 0;
      rec(`T2_${subject}_${lang}_end_handoff_no_summary`, pass,
        `appsum=${post.appsumSeen} completed=${post.completedCount} xpEarned=${post.xpEarned} xpDeltaOk=${xpDeltaOk} dayDone=${post.dayDone} irActive=${post.irActive} screen=${post.currentScreen} errs=${s.errs.length}`);
      if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0,3));
    } catch (e) {
      rec(`T2_${subject}_${lang}_end_handoff_no_summary`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- T3  taste handoff ----------
  for (const subject of ['philosophy','psychology','economics']) {
    let s;
    try {
      s = await openSession(server.port, { subject, lang: 'en' });
      await safeEval(s.page, (sb) => { try { state.subject = sb; } catch(_){} }, subject, 't3-setup');
      await safeEval(s.page, () => {
        window.__t3Appsum = false;
        const mo = new MutationObserver(() => {
          const h = document.getElementById('screen-ireader');
          if (h && (h.querySelector('.appsum') || h.querySelector('.appcard'))) window.__t3Appsum = true;
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }, null, 't3-install');
      await safeEval(s.page, (sb) => window._irOpenTaste(sb, { entry: 'test' }), subject, 't3-open');
      await s.page.waitForTimeout(500);
      const drv = await drive(s.page, { maxIter: 300 });
      await s.page.waitForTimeout(300);
      const post = await safeEval(s.page, () => {
        const log = window.__corpusPhLog || [];
        const taste = log.filter(e => e.event === 'onboarding_taste_completed');
        const h = document.getElementById('screen-ireader');
        return {
          appsumSeen: !!window.__t3Appsum,
          tasteCount: taste.length,
          irActive: !!(h && h.classList.contains('active')),
        };
      }, null, 't3-audit');
      const pass = drv.ok && !post.appsumSeen && post.tasteCount === 1 && !post.irActive && s.errs.length === 0;
      rec(`T3_${subject}_taste_no_engine_summary`, pass,
        `appsum=${post.appsumSeen} taste_completed=${post.tasteCount} irActive=${post.irActive} drvOk=${drv.ok} errs=${s.errs.length}`);
    } catch (e) {
      rec(`T3_${subject}_taste_no_engine_summary`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- T4  same-speaker avatar: settle-then-sample ----------
  // Previous MO-driven approach captured intermediate DOM states (the new
  // .ln was appended with its <img> BEFORE the engine replaced the prior
  // bubble's img with <.av-sp>). Fix: scan the feed only when it is
  // stable (no .typing + a quiet window after the last mutation), then
  // record each group's final state. Dedupe by a content-hash so each
  // group contributes exactly one observation.
  {
    let s;
    try {
      s = await openSession(server.port, { subject: 'philosophy', lang: 'en' });
      await safeEval(s.page, () => { try { state.subject = 'philosophy'; } catch(_){} }, null, 't4-setup');
      await safeEval(s.page, () => {
        window.__t4Groups = new Map(); // hash -> {size, imgs, spacers}
        const scanIfStable = () => {
          const feed = document.getElementById('ir-feed');
          if (!feed) return;
          if (feed.querySelector('.typing')) return; // not stable yet
          const kids = Array.from(feed.children);
          let cur = null;
          const commit = (c) => {
            if (!c || c.lns.length < 2) return;
            const imgs = c.lns.map(l => !!l.querySelector('img'));
            const spacers = c.lns.map(l => !!l.querySelector('.av-sp'));
            const texts = c.lns.map(l => (l.querySelector('.msg')?.textContent || '').slice(0,40));
            const hash = texts.join('|') + '#' + c.lns.length;
            window.__t4Groups.set(hash, { size: c.lns.length, imgs, spacers });
          };
          for (const el of kids) {
            if (el.classList && el.classList.contains('who')) {
              commit(cur); cur = { lns: [] };
            } else if (cur && el.classList && el.classList.contains('ln') && !el.classList.contains('me')) {
              cur.lns.push(el);
            } else if (el.classList && el.classList.contains('ln') && el.classList.contains('me')) {
              commit(cur); cur = null;
            }
          }
          commit(cur);
        };
        window.__t4Scan = scanIfStable;
      }, null, 't4-install');

      await safeEval(s.page, () => openReader(1, 1, { entry: 'test' }), null, 't4-open');
      await s.page.waitForTimeout(500);

      // Scan between every drive tap AFTER a settle window: wait for no
      // `.typing` + a quiet-mutations window, then sample.
      const scanHook = async () => {
        // Extra settle for the just-finished typing animation and the
        // potential img→.av-sp swap that fires on the NEXT say1 call.
        await s.page.waitForTimeout(260);
        await safeEval(s.page, () => window.__t4Scan && window.__t4Scan(), null, 't4-scan');
      };
      await drive(s.page, { maxIter: 350, onStable: scanHook });
      // Final scan after the drive ends (in case the host hasn't torn
      // down yet and a final group remains visible).
      await s.page.waitForTimeout(400);
      try { await safeEval(s.page, () => window.__t4Scan && window.__t4Scan(), null, 't4-finalscan'); } catch (_) {}

      const audit = await safeEval(s.page, () => {
        const groups = [...(window.__t4Groups || new Map()).values()];
        let bad = 0; const badDetail = [];
        for (const g of groups) {
          const n = g.size;
          // Latest (last) must have img; every earlier bubble must have
          // a spacer and no img.
          if (!g.imgs[n - 1]) { bad++; badDetail.push({ ...g, why: 'last_no_img' }); continue; }
          if (g.imgs.slice(0, n - 1).some(x => x)) { bad++; badDetail.push({ ...g, why: 'earlier_has_img' }); continue; }
          if (!g.spacers.slice(0, n - 1).every(x => x)) { bad++; badDetail.push({ ...g, why: 'earlier_missing_spacer' }); }
        }
        return { total: groups.length, bad, badDetail: badDetail.slice(0, 6) };
      }, null, 't4-audit');
      const pass = audit.total > 0 && audit.bad === 0 && s.errs.length === 0;
      rec(`T4_same_speaker_single_avatar_grouping`, pass,
        `groups=${audit.total} bad=${audit.bad} badDetail=${JSON.stringify(audit.badDetail)} errs=${s.errs.length}`);
      if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0,3));
    } catch (e) {
      rec(`T4_same_speaker_single_avatar_grouping`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ---------- T5  every engine <img> loads ----------
  {
    const combos = [];
    for (const subject of ['philosophy','psychology','economics']) {
      for (const lang of ['en','he']) {
        combos.push({ subject, lang, dayId: 1 });
      }
    }
    let failures = [];
    for (const c of combos) {
      let s;
      try {
        s = await openSession(server.port, { subject: c.subject, lang: c.lang });
        await safeEval(s.page, (sb) => { try { state.subject = sb; } catch(_){} }, c.subject, 't5-setup');
        await safeEval(s.page, () => {
          window.__t5Imgs = [];
          const watch = (img) => { window.__t5Imgs.push({ src: img.getAttribute('src') || '', img }); };
          document.querySelectorAll('#screen-ireader img').forEach(watch);
          const mo = new MutationObserver(muts => {
            for (const m of muts) m.addedNodes.forEach(n => {
              if (n.nodeType !== 1) return;
              if (n.tagName === 'IMG') watch(n);
              n.querySelectorAll && n.querySelectorAll('img').forEach(watch);
            });
          });
          const root = document.getElementById('screen-ireader') || document.body;
          mo.observe(root, { childList: true, subtree: true });
        }, null, 't5-install');
        await safeEval(s.page, (d) => openReader(1, d, { entry: 'test' }), c.dayId, 't5-open');
        await s.page.waitForTimeout(500);
        await drive(s.page, { maxIter: 300 });
        await s.page.waitForTimeout(600);
        const cov = await safeEval(s.page, async () => {
          await new Promise(r => setTimeout(r, 300));
          const out = { total: 0, failed: [] };
          const seen = new Set();
          for (const rec of window.__t5Imgs) {
            const key = rec.src || '';
            if (!key || seen.has(key)) continue;
            seen.add(key);
            out.total++;
            const img = rec.img;
            if (!img.complete || img.naturalWidth === 0) out.failed.push({ src: key, nw: img.naturalWidth, complete: img.complete });
          }
          return out;
        }, null, 't5-audit');
        if (cov.failed.length) failures.push({ ...c, failed: cov.failed });
      } catch (e) {
        failures.push({ ...c, failed: [{ src: '(throw)', err: String(e.message||e).slice(0,160) }] });
      } finally {
        await closeSession(s);
      }
    }
    const pass = failures.length === 0;
    rec(`T5_all_imgs_load_ch1`, pass, `combos=${combos.length} failures=${failures.length}`);
    if (!pass) failures.slice(0, 10).forEach(f => console.log('  ', f.subject, f.lang, 'd'+f.dayId, '→', f.failed.slice(0,4)));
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
