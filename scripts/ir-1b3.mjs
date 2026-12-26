// 1b.3 harness.
//
// Two jobs:
//   A) Drive every control case (ch1 d1 × {philosophy, psychology, economics}
//      × {en, he}) end-to-end on the classic reader: click through every
//      section with real taps, submit the correct answer on every quiz,
//      reach the summary modal, assert state.completedDays set, zero
//      interactive_* events, zero pageerrors.
//   B) For every interactive case (same 6-cell matrix) screenshot the app
//      at three steps (first page / a quiz with its feedback panel /
//      NEXTCHAT "next-chapter chat" page) and the package prototype at
//      the matching three steps. 36 PNGs under ~/Downloads/ir_ab/1b/.
//
// The NEXTCHAT page only renders inside the finale day (idx 6 in ch1
// weeks = openReader(1,7)). First-page + quiz-feedback are captured on
// d1. For the prototype side we serve `prototype/interactive-dialogues.html`
// on its own port and drive it via the exposed `__dbg()` helper.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdir, writeFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { homedir } from 'node:os';

process.on('unhandledRejection', (e) => {
  if (String(e && e.message || e).includes('Target page, context or browser has been closed')) return;
  console.error('[unhandled]', e);
});

const WWW = '/tmp/corpus-interactive-ch1-ab/www';
const PKG = '/tmp/ir-pkg/corpus-ir-package/prototype';
const OUT = join(homedir(), 'Downloads/ir_ab/1b');
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };

await mkdir(OUT, { recursive: true });

function serve(root, name = 'app') {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = name === 'proto' ? '/interactive-dialogues.html' : '/index.html';
        const abs = join(root, p);
        res.writeHead(200, { 'Content-Type': MIME[extname(abs)] || 'application/octet-stream' });
        res.end(await readFile(abs));
      } catch (_) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

const app   = await serve(WWW, 'app');
const proto = await serve(PKG, 'proto');

const browser = await webkit.launch({ headless: true });

async function newCtx() {
  return browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
}

const results = [];
function rec(name, pass, ev) { results.push({ name, pass, ev }); process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n'); }

const matrix = [
  ['philosophy', 'en'], ['philosophy', 'he'],
  ['psychology', 'en'], ['psychology', 'he'],
  ['economics',  'en'], ['economics',  'he'],
];

const ONLY = process.env.ONLY || 'both';

// ============================================================
// A) CONTROL DRIVE-TO-COMPLETION
// ============================================================
async function openApp({ group, subject, lang }) {
  const ctx = await newCtx();
  await ctx.addInitScript(({ g, l, sb }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', g === 'interactive' ? 'force_interactive' : 'force_control');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_subject', sb);
    localStorage.setItem('corpus_onboarding_done', '1');
    window.posthog = { __loaded:true, init:()=>{}, register:()=>{}, capture:()=>{}, identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{},set_once:()=>{}}, opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, onFeatureFlags:(cb)=>setTimeout(cb,10), getFeatureFlag:()=>undefined, isFeatureEnabled:()=>false, setPersonProperties:()=>{} };
  }, { g: group, l: lang, sb: subject });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 200)); });
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.evaluate((l) => {
    try { state.subject = localStorage.getItem('corpus_subject') || 'philosophy'; } catch(_){}
    try { state.isPaid = true; } catch(_){}
    // setAppLang mutates state.lang + document.documentElement.{lang,dir}
    // + re-renders the active screen. corpus_lang alone isn't a trigger —
    // some screens cache isEn from state.lang at render time.
    try { if (typeof setAppLang === 'function') setAppLang(l); else { state.lang = l; } } catch(_){}
  }, lang);
  return { ctx, page, errs };
}

async function driveClassic(page, { maxIter = 220, waitMs = 160 } = {}) {
  let iter = 0, lastKind = null, noOpStreak = 0;
  while (iter++ < maxIter) {
    const kind = await page.evaluate(() => {
      const mc = document.getElementById('modal-complete');
      if (mc && mc.classList.contains('active')) return 'complete';
      // Feedback bar (reader-v7 flow).
      const fbBtn = document.getElementById('rd-fb-btn');
      if (fbBtn && fbBtn.offsetParent) { fbBtn.click(); return 'fb'; }
      // Legacy feedback modal.
      const qfm = document.getElementById('qfm-continue-btn');
      if (qfm && qfm.offsetParent) { qfm.click(); return 'qfm'; }
      // Quiz option — pick the correct one. Skip already-answered blocks.
      const optBtns = Array.from(document.querySelectorAll('.quiz-option'));
      const unanswered = optBtns.find(b => !b.disabled && !b.classList.contains('selected') && !b.classList.contains('correct') && !b.classList.contains('incorrect'));
      if (unanswered) {
        const correct = optBtns.find(b => b.dataset.optionText && b.dataset.correctText && b.dataset.optionText === b.dataset.correctText && !b.disabled);
        if (correct) { correct.click(); return 'quiz'; }
        unanswered.click(); return 'opt';
      }
      const next = document.getElementById('reader-next-btn');
      if (next && !next.disabled && next.offsetParent) { next.click(); return next.dataset.finish === '1' ? 'finish' : 'next'; }
      return null;
    });
    if (kind === 'complete') return { completed: true, iter };
    if (!kind) { noOpStreak++; await page.waitForTimeout(200); if (noOpStreak >= 30) return { completed: false, iter, lastKind, reason: 'no_op_stalled' }; }
    else { lastKind = kind; noOpStreak = 0; await page.waitForTimeout(waitMs); }
  }
  return { completed: false, iter, lastKind };
}

if (ONLY === 'both' || ONLY === 'A') for (const [subject, lang] of matrix) {
  const s = await openApp({ group: 'control', subject, lang });
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(500);
  const drive = await driveClassic(s.page);
  const post = await s.page.evaluate(() => {
    const key = state.subject + '-1-1';
    const log = window.__corpusPhLog || [];
    const interactiveEvs = log.filter(e => /^interactive_/.test(e.event || ''));
    return {
      completedKey: !!(state.completedDays && state.completedDays[key]),
      interactiveEvs: interactiveEvs.map(e => e.event),
      ab: typeof _abGroup === 'function' ? _abGroup() : null,
    };
  });
  await s.ctx.close();
  const pass = drive.completed && post.completedKey && post.interactiveEvs.length === 0 && post.ab === 'control' && s.errs.length === 0;
  rec(`A_${subject}_${lang}_control_drive_to_completion`, pass,
    `completed=${drive.completed} iter=${drive.iter} key=${post.completedKey} ab=${post.ab} interactiveEvs=${JSON.stringify(post.interactiveEvs)} errs=${s.errs.length}`);
  if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
}

// ============================================================
// B) 36 SCREENSHOTS (app + proto × 6 cases × 3 steps)
// ============================================================

async function shot(page, path) {
  // Wait for a stable DOM: no .typing indicator AND the feed's line count
  // + text length has not changed for a continuous 1200ms window. Covers
  // the next-chapter page where nextCh() queues multiple say()s and each
  // one inserts its own .typing before the previous line finishes.
  const start = Date.now();
  let lastSig = '';
  let stableSince = 0;
  const TIMEOUT_MS = 12000;
  const STABLE_MS = 1200;
  while (Date.now() - start < TIMEOUT_MS) {
    const sig = await page.evaluate(() => {
      const h = document.querySelector('#screen-ireader.active, #app');
      if (!h) return 'nohost';
      const typing = h.querySelector('.typing');
      const feed = h.querySelector('#ir-feed, #feed') || h;
      const text = feed.innerText || '';
      return (typing && typing.offsetParent ? 'TYPE|' : 'OK|') + text.length + '|' + feed.children.length;
    });
    if (sig.startsWith('TYPE')) { stableSince = 0; lastSig = sig; await page.waitForTimeout(150); continue; }
    if (sig === lastSig) {
      if (!stableSince) stableSince = Date.now();
      if (Date.now() - stableSince >= STABLE_MS) break;
    } else {
      lastSig = sig; stableSince = Date.now();
    }
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path, fullPage: false });
}

async function openProto({ subject, lang }) {
  const ctx = await newCtx();
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('proto: ' + e.message));
  await page.goto(`http://127.0.0.1:${proto.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.evaluate(({ sb, l }) => {
    const d = window.__dbg && window.__dbg();
    if (!d) return;
    d.setLang(l);
    d.setS(sb);
    // __dbg startDay refers to the module-top startDay — call it.
    d.startDay(0);  // d1 by default.
  }, { sb: subject, l: lang });
  await page.waitForTimeout(500);
  return { ctx, page, errs };
}

// Drive the app's engine toward a condition. Returns when `done(page)` → true.
async function driveAppUntil(page, done, { maxIter = 200, waitMs = 180 } = {}) {
  let iter = 0;
  while (iter++ < maxIter) {
    if (await done(page)) return true;
    await page.evaluate(() => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return;
      // DO NOT dismiss feedback panel (we want to screenshot it when it's up).
      // But if there are no quiz options waiting, dismiss pending panels.
      // Caller controls what "done" means — if it wants the panel up, done
      // returns true before we dismiss.
      const face = h.querySelector('.face:not([disabled])'); if (face) { face.click(); return; }
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return; }
      const dive = h.querySelector('.chip.dive:not([disabled])'); if (dive) { dive.click(); return; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)'); if (chip) { chip.click(); return; }
      const sheetBtn = h.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return; }
      const go = h.querySelector('#ir-go:not([disabled])'); if (go) { go.click(); return; }
    });
    await page.waitForTimeout(waitMs);
  }
  return false;
}

async function driveProtoUntil(page, done, { maxIter = 200, waitMs = 180 } = {}) {
  let iter = 0;
  while (iter++ < maxIter) {
    if (await done(page)) return true;
    await page.evaluate(() => {
      const app = document.getElementById('app');
      if (!app) return;
      const face = app.querySelector('.face:not([disabled])'); if (face) { face.click(); return; }
      const opt = app.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return; }
      const dive = app.querySelector('.chip.dive:not([disabled])'); if (dive) { dive.click(); return; }
      const chip = app.querySelector('.chip:not([disabled]):not(.on):not(.dive)'); if (chip) { chip.click(); return; }
      const sheetBtn = app.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return; }
      const go = app.querySelector('#go:not([disabled])'); if (go) { go.click(); return; }
    });
    await page.waitForTimeout(waitMs);
  }
  return false;
}

// Done-conditions.
const hasSheet = (sel) => async (page) => await page.evaluate((s) => {
  const h = document.querySelector(s);
  if (!h) return false;
  const sheet = h.querySelector('.sheet');
  return !!(sheet && sheet.offsetParent);
}, sel);

const hasNextChapter = (sel) => async (page) => await page.evaluate((s) => {
  const h = document.querySelector(s);
  if (!h) return false;
  const feed = h.querySelector('#feed, #ir-feed');
  if (!feed) return false;
  // Look for the next-chapter card from nextCh(). It uses .ctx + link or L('NEXT · CHAPTER 2') in content.
  const html = feed.innerHTML.toLowerCase();
  return /next\s*·\s*chapter\s*2|הפרק\s*הבא|chapter\s*2|פרק\s*2/i.test(html)
      || /next chapter/i.test(html)
      || !!feed.querySelector('.as-tmr, .tmr');
}, sel);

const firstPageSettled = (sel) => async (page) => await page.evaluate((s) => {
  const h = document.querySelector(s);
  if (!h) return false;
  const feed = h.querySelector('#feed, #ir-feed');
  if (!feed) return false;
  const lines = feed.querySelectorAll('.ln, .ctx, h2');
  const typing = feed.querySelector('.typing');
  return lines.length >= 2 && !typing;
}, sel);

const diffs = [];  // collected visible-difference notes

if (ONLY === 'both' || ONLY === 'B') for (const [subject, lang] of matrix) {
  // ----- APP side -----
  const appSess = await openApp({ group: 'interactive', subject, lang });
  await appSess.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await appSess.page.waitForTimeout(900);
  // Step 1 — first page (opening page).
  await driveAppUntil(appSess.page, firstPageSettled('#screen-ireader'), { maxIter: 20, waitMs: 180 });
  // Chrome-hidden invariant: the engine owns the viewport. Topbar +
  // stats-subheader + bottom-nav must have display:none; engine's X and
  // #ir-pb must be present and tappable.
  const chromeAudit = await appSess.page.evaluate(() => {
    const vis = (el) => el && getComputedStyle(el).display !== 'none' && el.offsetParent !== null;
    const topbar = document.querySelector('.topbar');
    const stats = document.querySelector('.stats-subheader, .stats-subheader-legacy');
    const nav = document.querySelector('.bottom-nav');
    const x = document.querySelector('#screen-ireader.active .x');
    const prog = document.querySelector('#screen-ireader.active #ir-pb');
    const r = x && x.getBoundingClientRect();
    return {
      topbarHidden: !vis(topbar),
      statsHidden:  !vis(stats),
      navHidden:    !vis(nav),
      xVisible:     !!(x && vis(x) && r && r.width > 0 && r.height > 0),
      progVisible:  !!(prog && vis(prog)),
    };
  });
  const chromeOk = chromeAudit.topbarHidden && chromeAudit.statsHidden && chromeAudit.navHidden && chromeAudit.xVisible && chromeAudit.progVisible;
  rec(`C_${subject}_${lang}_chrome_hidden_engine_header_visible`, chromeOk, JSON.stringify(chromeAudit));
  await shot(appSess.page, join(OUT, `${subject}-${lang}-step1-app.png`));
  // Step 2 — a quiz with its feedback panel visible.
  await driveAppUntil(appSess.page, hasSheet('#screen-ireader'), { maxIter: 150, waitMs: 200 });
  const hasSheetApp = await (hasSheet('#screen-ireader'))(appSess.page);
  await shot(appSess.page, join(OUT, `${subject}-${lang}-step2-app.png`));
  // Step 3 — NEXTCHAT page. Close d1, open d7, drive until next-chapter card.
  await appSess.ctx.close();

  const appSess2 = await openApp({ group: 'interactive', subject, lang });
  // Force unlock d7 if it's gated.
  await appSess2.page.evaluate(() => {
    const sb = state.subject;
    // Mark d1..d6 complete to unlock d7.
    state.completedDays = state.completedDays || {};
    for (let i = 1; i <= 6; i++) state.completedDays[`${sb}-1-${i}`] = true;
    try { saveStateLocal(); } catch(_) {}
  });
  await appSess2.page.evaluate(() => openReader(1, 7, { entry: 'test' }));
  await appSess2.page.waitForTimeout(900);
  const nextOk = await driveAppUntil(appSess2.page, hasNextChapter('#screen-ireader'), { maxIter: 260, waitMs: 220 });
  await shot(appSess2.page, join(OUT, `${subject}-${lang}-step3-app.png`));
  const step3State = await appSess2.page.evaluate(() => {
    const h = document.getElementById('screen-ireader');
    const feed = h && h.querySelector('#ir-feed, #feed');
    return { lines: feed ? feed.querySelectorAll('.ln, .ctx').length : 0 };
  });
  await appSess2.ctx.close();

  // ----- PROTO side -----
  const p1 = await openProto({ subject, lang });
  await driveProtoUntil(p1.page, firstPageSettled('#app'), { maxIter: 20, waitMs: 180 });
  await shot(p1.page, join(OUT, `${subject}-${lang}-step1-proto.png`));
  await driveProtoUntil(p1.page, hasSheet('#app'), { maxIter: 150, waitMs: 200 });
  const hasSheetProto = await (hasSheet('#app'))(p1.page);
  await shot(p1.page, join(OUT, `${subject}-${lang}-step2-proto.png`));
  await p1.ctx.close();

  const p2 = await openProto({ subject, lang });
  await p2.page.evaluate(() => { const d = window.__dbg && window.__dbg(); if (d) d.startDay(6); });
  await p2.page.waitForTimeout(500);
  const protoNextOk = await driveProtoUntil(p2.page, hasNextChapter('#app'), { maxIter: 260, waitMs: 220 });
  await shot(p2.page, join(OUT, `${subject}-${lang}-step3-proto.png`));
  await p2.ctx.close();

  rec(`B_${subject}_${lang}_screens`, hasSheetApp && hasSheetProto && nextOk && protoNextOk,
    `sheetApp=${hasSheetApp} sheetProto=${hasSheetProto} nextApp=${nextOk} nextProto=${protoNextOk} appLines3=${step3State.lines}`);

  // Right-edge alignment: on step1 for each (subject, lang), measure the
  // Continue button's right-edge x in both the app and the prototype.
  // Must match within 2px. Catches width / padding / scrollbar-gutter
  // regressions that shrink the engine's horizontal space.
  const appMeasure = await openApp({ group: 'interactive', subject, lang });
  await appMeasure.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await appMeasure.page.waitForTimeout(1500);
  const appBtnRight = await appMeasure.page.evaluate(() => {
    const btn = document.querySelector('#screen-ireader.active .foot .btn');
    return btn ? btn.getBoundingClientRect().right : null;
  });
  await appMeasure.ctx.close();

  const protoMeasure = await openProto({ subject, lang });
  const protoBtnRight = await protoMeasure.page.evaluate(() => {
    const btn = document.querySelector('#app .foot .btn');
    return btn ? btn.getBoundingClientRect().right : null;
  });
  await protoMeasure.ctx.close();
  const delta = (appBtnRight != null && protoBtnRight != null) ? Math.abs(appBtnRight - protoBtnRight) : 999;
  rec(`D_${subject}_${lang}_right_edge_matches_proto_within_2px`, delta <= 2,
    `appBtnRight=${appBtnRight} protoBtnRight=${protoBtnRight} delta=${delta}`);
}

// E) Desktop viewport (1024x768) — host capped at 440 and centered.
{
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false });
  await ctx.addInitScript(() => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', 'force_interactive');
    localStorage.setItem('corpus_lang', 'en');
    localStorage.setItem('corpus_subject', 'philosophy');
    localStorage.setItem('corpus_onboarding_done', '1');
    window.posthog = { __loaded:true, init:()=>{}, register:()=>{}, capture:()=>{}, identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{},set_once:()=>{}}, opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, onFeatureFlags:cb=>setTimeout(cb,10), getFeatureFlag:()=>undefined, isFeatureEnabled:()=>false, setPersonProperties:()=>{} };
  });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.evaluate(() => { try { state.subject='philosophy'; state.isPaid=true; setAppLang('en'); } catch(_){} openReader(1, 1, { entry: 'test' }); });
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => {
    const h = document.getElementById('screen-ireader');
    const r = h.getBoundingClientRect();
    return { width: r.width, left: r.left, right: r.right, vw: window.innerWidth };
  });
  await ctx.close();
  const expectedLeft = (info.vw - 440) / 2;
  const centeredOk = Math.abs(info.left - expectedLeft) <= 2;
  const widthOk = Math.abs(info.width - 440) <= 2;
  rec('E_desktop_1024_host_width_440_centered', widthOk && centeredOk,
    `vw=${info.vw} width=${info.width} left=${info.left} expectedLeft=${expectedLeft} widthOk=${widthOk} centeredOk=${centeredOk}`);
}

await browser.close();
try { app.s.close(); proto.s.close(); } catch(_) {}

const pf = results.filter(r => r.pass).length;
console.log('---');
console.log(`SUMMARY: ${pf}/${results.length} PASS`);
process.exit(pf === results.length ? 0 : 1);
