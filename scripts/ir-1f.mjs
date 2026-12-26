// 1f harness — covers the three post-device-feedback fixes:
//
//   #3  no auto-scroll: no scrollIntoView / scrollTop mutation on new
//       content. The engine's #ir-feed scrollTop must stay 0 across a
//       whole drive (initial top-of-page is fine — anything more is
//       the engine yanking the viewport).
//   #5  end-of-dialogue handoff: the engine no longer paints its own
//       .appsum / .appcard surfaces. On the last-page Continue tap,
//       onFinish fires once, _irClose unmounts the host, and (for ch1)
//       finishDay opens the classic dialogue-complete path. For
//       onboarding tastes, onboarding_taste_completed fires + the
//       engine host unmounts.
//   #6  same-speaker grouping: consecutive messages from the same
//       speaker show the <.who> name once; only the latest .ln of a
//       group has an <img> — earlier ones carry an <.av-sp> spacer.
//
// Matrix: three subjects × {en,he} for ch1 d1 (via openReader) + the
// three subjects × {en} for the onboarding taste (via _irOpenTaste).
//
// Each test records a single PASS/FAIL line with the observed numbers.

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
      } catch (_) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

async function session(app, { lang = 'en', subject = 'philosophy' } = {}) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(({ l, sb }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', 'force_interactive');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_subject', sb);
    localStorage.setItem('corpus_onboarding_done', '1');
  }, { l: lang, sb: subject });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(500);
  return { browser, ctx, page, errs };
}

async function safeClose(s) { try { await s.browser.close(); } catch (_) {} }

const results = [];
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}

// Click-driver that loops until the engine host loses .active (which is
// what onFinish does via _irClose). Caps at `maxIter` taps.
async function drive(page, { maxIter = 300, stepWait = 160 } = {}) {
  let i = 0;
  while (i++ < maxIter) {
    const kind = await page.evaluate(() => {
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
    });
    if (kind === 'host_gone') return { ok: true, iter: i };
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

// --- T1  no-auto-scroll during a full drive  (fix #3) --------------
for (const [subject, lang] of MATRIX) {
  const app = await startServer();
  const s = await session(app, { subject, lang });
  await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
  // Record every scrollTop change. We tolerate the engine mounting at
  // scrollTop=0; any later positive value counts as a scroll event.
  await s.page.evaluate(() => {
    window.__t1Scrolls = [];
    const obs = new MutationObserver(() => {
      const f = document.getElementById('ir-feed');
      if (f && f.scrollTop > 0) window.__t1Scrolls.push(f.scrollTop);
    });
    document.addEventListener('scroll', (e) => {
      const t = e.target;
      if (t && t.id === 'ir-feed') window.__t1Scrolls.push(t.scrollTop);
    }, true);
    // Also poll every 100ms.
    window.__t1Poll = setInterval(() => {
      const f = document.getElementById('ir-feed');
      if (f && f.scrollTop > 0) window.__t1Scrolls.push({ poll: f.scrollTop });
    }, 100);
  });
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(400);
  const drv = await drive(s.page, { maxIter: 350 });
  const post = await s.page.evaluate(() => {
    try { clearInterval(window.__t1Poll); } catch(_){}
    return { scrolls: window.__t1Scrolls || [], maxST: Math.max(0, ...((window.__t1Scrolls||[]).map(x => typeof x === 'number' ? x : (x.poll||0)))) };
  });
  await safeClose(s); try { app.s.close(); } catch(_){}
  const pass = drv.ok && post.scrolls.length === 0 && post.maxST === 0 && s.errs.length === 0;
  rec(`T1_${subject}_${lang}_no_autoscroll`, pass,
    `scrolls=${post.scrolls.length} maxST=${post.maxST} drvOk=${drv.ok} iters=${drv.iter} errs=${s.errs.length}`);
  if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
}

// --- T2  end-of-dialogue handoff: no .appsum/.appcard, finishDay (fix #5)
for (const [subject, lang] of MATRIX) {
  const app = await startServer();
  const s = await session(app, { subject, lang });
  await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
  await s.page.evaluate(() => {
    window.__t2Appsum = false;
    const mo = new MutationObserver(() => {
      const h = document.getElementById('screen-ireader');
      if (h && (h.querySelector('.appsum') || h.querySelector('.appcard'))) window.__t2Appsum = true;
    });
    const root = document.getElementById('screen-ireader') || document.body;
    mo.observe(root, { childList: true, subtree: true });
  });
  const prevXp = await s.page.evaluate(() => (state.xp || 0));
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(500);
  const drv = await drive(s.page, { maxIter: 350 });
  await s.page.waitForTimeout(400);
  const post = await s.page.evaluate(() => {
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
  });
  await safeClose(s); try { app.s.close(); } catch(_){}
  const xpDeltaOk = typeof post.xpEarned === 'number' && post.stateXp === prevXp + post.xpEarned;
  const pass = drv.ok && !post.appsumSeen && post.completedCount === 1 && xpDeltaOk
    && !post.irActive && post.dayDone && s.errs.length === 0;
  rec(`T2_${subject}_${lang}_end_handoff_no_summary`, pass,
    `appsum=${post.appsumSeen} completed=${post.completedCount} xpEarned=${post.xpEarned} xpDeltaOk=${xpDeltaOk} dayDone=${post.dayDone} irActive=${post.irActive} currentScreen=${post.currentScreen} errs=${s.errs.length}`);
  if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
}

// --- T3  taste handoff: no engine summary, no delayed card (fix #5 taste) -
for (const subject of ['philosophy','psychology','economics']) {
  const app = await startServer();
  const s = await session(app, { subject, lang: 'en' });
  await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
  await s.page.evaluate(() => {
    window.__t3Appsum = false;
    const mo = new MutationObserver(() => {
      const h = document.getElementById('screen-ireader');
      if (h && (h.querySelector('.appsum') || h.querySelector('.appcard'))) window.__t3Appsum = true;
    });
    mo.observe(document.body, { childList: true, subtree: true });
  });
  await s.page.evaluate((sb) => window._irOpenTaste(sb, { entry: 'test' }), subject);
  await s.page.waitForTimeout(500);
  const drv = await drive(s.page, { maxIter: 300 });
  await s.page.waitForTimeout(300);
  const post = await s.page.evaluate(() => {
    const log = window.__corpusPhLog || [];
    const taste = log.filter(e => e.event === 'onboarding_taste_completed');
    const h = document.getElementById('screen-ireader');
    return {
      appsumSeen: !!window.__t3Appsum,
      tasteCount: taste.length,
      irActive: !!(h && h.classList.contains('active')),
    };
  });
  await safeClose(s); try { app.s.close(); } catch(_){}
  const pass = drv.ok && !post.appsumSeen && post.tasteCount === 1 && !post.irActive && s.errs.length === 0;
  rec(`T3_${subject}_taste_no_engine_summary`, pass,
    `appsum=${post.appsumSeen} taste_completed=${post.tasteCount} irActive=${post.irActive} drvOk=${drv.ok} errs=${s.errs.length}`);
}

// --- T4  same-speaker grouping: one who-header, latest-only avatar (fix #6)
// Across a full drive (feed clears each page), observe every group-of-2+
// that forms inside the feed. For each such group assert:
//   - the final .ln in the group has an <img> (the avatar follows the
//     latest bubble),
//   - every earlier .ln in the group has an <.av-sp> spacer and NO
//     <img> (the previous avatar was stripped when the next bubble of
//     the same speaker landed).
// Also assert at least one multi-ln group was ever observed (otherwise
// the test doesn't prove anything).
{
  const app = await startServer();
  const s = await session(app, { subject: 'philosophy', lang: 'en' });
  await s.page.evaluate(() => { try { state.subject = 'philosophy'; } catch(_){} });
  await s.page.evaluate(() => {
    // Hook: every time the feed changes AND an .ln is the second (or
    // later) non-.me sibling after a .who header, snapshot that group.
    // Record (groupSize, idxOfBubbleWithImg, prevHaveImg[]).
    window.__t4Groups = [];
    const scan = () => {
      const feed = document.getElementById('ir-feed');
      if (!feed) return;
      const kids = Array.from(feed.children);
      let cur = null;
      for (const el of kids) {
        if (el.classList.contains && el.classList.contains('who')) {
          if (cur && cur.lns.length >= 2) {
            const imgs = cur.lns.map(l => !!l.querySelector('img'));
            window.__t4Groups.push({ size: cur.lns.length, imgs });
          }
          cur = { lns: [] };
        } else if (cur && el.classList && el.classList.contains('ln') && !el.classList.contains('me')) {
          cur.lns.push(el);
        } else if (el.classList && el.classList.contains('ln') && el.classList.contains('me')) {
          if (cur && cur.lns.length >= 2) {
            const imgs = cur.lns.map(l => !!l.querySelector('img'));
            window.__t4Groups.push({ size: cur.lns.length, imgs });
          }
          cur = null;
        }
      }
      if (cur && cur.lns.length >= 2) {
        const imgs = cur.lns.map(l => !!l.querySelector('img'));
        window.__t4Groups.push({ size: cur.lns.length, imgs });
      }
    };
    const root = document.getElementById('screen-ireader') || document.body;
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
  });
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(500);
  await drive(s.page, { maxIter: 350 });
  const audit = await s.page.evaluate(() => {
    const seen = window.__t4Groups || [];
    // Keep only the FINAL snapshot per group size pattern — multiple
    // observations fire as the group grows; we only care about each
    // group's eventual state. Dedupe by (size, imgsString).
    const dedupe = new Map();
    for (const g of seen) dedupe.set(g.size + '|' + g.imgs.join(','), g);
    const groups = [...dedupe.values()];
    let bad = 0; const badDetail = [];
    for (const g of groups) {
      // Latest (last) must have img=true; all earlier must have img=false.
      const n = g.size;
      if (!g.imgs[n - 1]) { bad++; badDetail.push(g); continue; }
      if (g.imgs.slice(0, n - 1).some(x => x)) { bad++; badDetail.push(g); }
    }
    return { total: groups.length, bad, badDetail };
  });
  await safeClose(s); try { app.s.close(); } catch(_){}
  const pass = audit.total > 0 && audit.bad === 0 && s.errs.length === 0;
  rec(`T4_same_speaker_single_avatar_grouping`, pass,
    `multiGroupsObserved=${audit.total} bad=${audit.bad} badDetail=${JSON.stringify(audit.badDetail || [])} errs=${s.errs.length}`);
  if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
}

// --- T5  every engine <img> loads with naturalWidth > 0 (fix #2) ---
// For each subject × lang in ch1 d1..d5 AND every onboarding taste,
// drive to end and record every <img> ever mounted inside
// #screen-ireader (via MutationObserver + settled check on each). An
// image whose naturalWidth stays 0 after a load deadline means the
// file didn't resolve — the empty-white-box bug.
async function imgCoverage(s, maxIter = 300) {
  await s.page.evaluate(() => {
    window.__t5Imgs = [];
    window.__t5Watchers = new WeakSet();
    const watch = (img) => {
      if (window.__t5Watchers.has(img)) return;
      window.__t5Watchers.add(img);
      window.__t5Imgs.push({ src: img.getAttribute('src') || '', img: img });
    };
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
  });
  await drive(s.page, { maxIter });
  await s.page.waitForTimeout(600);
  return await s.page.evaluate(async () => {
    // Give any in-flight image loads a moment, then audit.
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
  });
}
{
  const combos = [];
  for (const subject of ['philosophy','psychology','economics']) {
    for (const lang of ['en','he']) {
      for (const dayId of [1,2,3,4,5]) combos.push({ subject, lang, dayId });
    }
  }
  let failures = [];
  for (const c of combos) {
    const app = await startServer();
    const s = await session(app, { subject: c.subject, lang: c.lang });
    await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, c.subject);
    await s.page.evaluate((d) => openReader(1, d, { entry: 'test' }), c.dayId);
    await s.page.waitForTimeout(500);
    const cov = await imgCoverage(s);
    await safeClose(s); try { app.s.close(); } catch(_){}
    if (cov.failed.length) failures.push({ ...c, failed: cov.failed });
  }
  const pass = failures.length === 0;
  rec(`T5_all_imgs_load_ch1`, pass, `combos=${combos.length} failures=${failures.length}`);
  if (!pass) failures.slice(0, 10).forEach(f => console.log('  ', f.subject, f.lang, 'd'+f.dayId, '→', f.failed.slice(0,4)));
}

// --- Summary --------------------------------------------------------
const pf = results.filter(r => r.pass).length;
const total = results.length;
console.log('---');
console.log(`SUMMARY: ${pf}/${total} PASS`);
process.exit(pf === total ? 0 : 1);
