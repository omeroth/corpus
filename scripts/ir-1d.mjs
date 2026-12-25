// 1d harness. Covers the three onboarding taste semi-dialogues
// (Socrates / Freud / Smith) for the interactive arm:
//
//   T1a..T1f : 6 drive-to-end (3 subjects × en/he). Real taps.
//              Verify _IR_ONBOARDING_READY, event schema, taste-mode
//              celebration count, resume cleared on completion.
//   T2a..T2c : Taste-mode celebration shape per subject.
//              Verify _celebrations >= 1 (big celebration on first
//              correct) and no `celebration_shown` party events
//              (maybeParty disabled in taste mode).
//   T3       : Resume. Open philosophy taste, advance 2 pages,
//              simulate X-close, reopen via _irOpenTaste, verify
//              engine resumes at the same step with the same XP +
//              streak and finishes to completion.
//   T4       : Side-by-side screenshots for each (subject, lang)
//              step1/step2/summary. Prototype vs app. Saved to
//              ~/Downloads/ir_ab/1d/.
//   T5       : onboarding.js 404 → load_failed → _irOpenTaste=false.
//              Classic taste UI remains available.
//
// All cases drive via real .click() on the engine's rendered controls.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { homedir } from 'node:os';

process.on('unhandledRejection', (e) => {
  if (String(e && e.message || e).includes('Target page, context or browser has been closed')) return;
  console.error('[unhandled]', e);
});

const WWW   = '/tmp/corpus-interactive-ch1-ab/www';
const PROTO = '/tmp/ir-pkg/corpus-ir-package/prototype/onboarding-semi-dialogues.html';
const SHOTS = join(homedir(), 'Downloads', 'ir_ab', '1d');
const MIME  = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };
await mkdir(SHOTS, { recursive: true });

async function startAppServer({ fourOhFour = [] } = {}) {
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

async function startProtoServer() {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(await readFile(PROTO));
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

async function protoSession(proto, { lang = 'en', subject = 'philosophy' }) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(`http://127.0.0.1:${proto.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  // Switch subject + lang + open the taste day via __dbg.
  await page.evaluate(({ s, l }) => {
    try {
      const dbg = window.__dbg();
      if (dbg.setLang && l === 'en') dbg.setLang('en');
      if (dbg.setLang && l === 'he') dbg.setLang('he');
      const key = 't_' + s;
      dbg.setS(key);
      dbg.startDay(0);
    } catch (e) { console.error(e); }
  }, { s: subject, l: lang });
  await page.waitForTimeout(400);
  return { browser, ctx, page, errs };
}

const results = [];
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}
async function safeClose(s) { try { await s.browser.close(); } catch (_) {} }

async function driveInteractiveToEnd(page, { maxIterations = 300, stepWait = 180, stopAtIter = Infinity } = {}) {
  let iterations = 0;
  while (iterations++ < maxIterations) {
    if (iterations > stopAtIter) return { completed: false, iterations, note: 'stopped' };
    const kind = await page.evaluate(() => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const asgo = h.querySelector('#ir-asgo');
      if (asgo && !asgo.disabled) { asgo.click(); return 'asgo'; }
      const sheetBtn = h.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return 'panel'; }
      // Prefer the correct-answer option if the page has an active
      // quiz — picking right on first try is the trigger for the
      // taste-mode big celebration.
      var correctIdx = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
      if (typeof correctIdx === 'number') {
        var correctOpt = h.querySelector('.opt[data-i="' + correctIdx + '"]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
        if (correctOpt) { correctOpt.click(); return 'opt_correct'; }
      }
      var opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return 'opt'; }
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

// settle: wait for engine's `.typing` elements to be gone and feed
// length stable for 800ms.
async function settle(page, hostSel = '#screen-ireader') {
  const start = Date.now();
  let last = '';
  let stableSince = 0;
  while (Date.now() - start < 6000) {
    const sig = await page.evaluate((h) => {
      const feed = document.querySelector(h + ' #ir-feed, ' + h + ' #feed');
      if (!feed) return '';
      const typing = feed.querySelectorAll('.typing').length;
      return typing + '|' + feed.textContent.length + '|' + feed.children.length;
    }, hostSel);
    if (sig === last && /^0\|/.test(sig)) {
      if (!stableSince) stableSince = Date.now();
      if (Date.now() - stableSince > 800) return;
    } else {
      stableSince = 0; last = sig;
    }
    await page.waitForTimeout(120);
  }
}

const SUBJECTS = ['philosophy', 'psychology', 'economics'];

// ============================================================ T1
for (const subject of SUBJECTS) {
  for (const lang of ['en', 'he']) {
    const app = await startAppServer();
    const s = await session(app, { subject, lang });
    await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
    const prevXp = await s.page.evaluate(() => (state.xp || 0));
    const opened = await s.page.evaluate((sb) => window._irOpenTaste(sb, { entry: 'test' }), subject);
    await s.page.waitForTimeout(700);
    const drive = await driveInteractiveToEnd(s.page);
    const post = await s.page.evaluate(() => {
      const log = window.__corpusPhLog || [];
      const started = log.filter(e => e.event === 'interactive_dialogue_started');
      const completed = log.filter(e => e.event === 'interactive_dialogue_completed');
      const abandoned = log.filter(e => e.event === 'interactive_dialogue_abandoned');
      const tasteCompleted = log.filter(e => e.event === 'onboarding_taste_completed');
      const firstCompleted = completed[0] && completed[0].props;
      return {
        startedCount: started.length,
        completedCount: completed.length,
        abandonedCount: abandoned.length,
        tasteCompletedCount: tasteCompleted.length,
        completedProps: firstCompleted,
        onboardingLoaded: !!window._IR_ONBOARDING_READY,
        resumeCleared: !state.irResume,
        stateXp: state.xp || 0,
      };
    });
    await safeClose(s); try { app.s.close(); } catch (_) {}
    const schemaOk = post.completedProps
      && post.completedProps.ab_group === 'interactive'
      && post.completedProps.subject === subject
      && post.completedProps.week_id === 'onboarding'
      && post.completedProps.day_id === 1
      && typeof post.completedProps.xp_earned === 'number'
      && typeof post.completedProps.celebrations === 'number'
      && typeof post.completedProps.steps_total === 'number';
    const pass = opened === true && drive.completed
      && post.startedCount === 1 && post.completedCount === 1 && post.abandonedCount === 0
      && post.tasteCompletedCount === 1 && post.onboardingLoaded && post.resumeCleared
      && schemaOk && s.errs.length === 0;
    rec(`T1_${subject}_${lang}_taste_drive`, pass,
      `opened=${opened} completed=${drive.completed} iters=${drive.iterations} started=${post.startedCount} completed=${post.completedCount} abandoned=${post.abandonedCount} tasteDone=${post.tasteCompletedCount} xp=${post.completedProps&&post.completedProps.xp_earned} celeb=${post.completedProps&&post.completedProps.celebrations} ready=${post.onboardingLoaded} resumeCleared=${post.resumeCleared} errs=${s.errs.length}`);
    if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
  }
}

// ============================================================ T2 celebration shape
for (const subject of SUBJECTS) {
  const app = await startAppServer();
  const s = await session(app, { subject, lang: 'en' });
  await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
  await s.page.evaluate((sb) => window._irOpenTaste(sb, { entry: 'test' }), subject);
  await s.page.waitForTimeout(700);
  const drive = await driveInteractiveToEnd(s.page);
  const post = await s.page.evaluate(() => {
    const meta = (typeof window._irRunMeta === 'function') ? window._irRunMeta() : {};
    const log = window.__corpusPhLog || [];
    const completed = log.filter(e => e.event === 'interactive_dialogue_completed');
    const celebEvents = log.filter(e => e.event === 'celebration_shown');
    const celebrations = completed[0] && completed[0].props && completed[0].props.celebrations;
    return { celebrations, celebEvents: celebEvents.length };
  });
  await safeClose(s); try { app.s.close(); } catch (_) {}
  // Expect at least 1 celebration (summary confetti is NOT counted in
  // _celebrations; _celebrations increments only inside party(). In
  // taste mode first-correct triggers party → _celebrations >= 1).
  const pass = drive.completed && post.celebrations >= 1 && post.celebEvents === 0 && s.errs.length === 0;
  rec(`T2_${subject}_taste_celebration_shape`, pass,
    `celebrations=${post.celebrations} celebShownEvents=${post.celebEvents} errs=${s.errs.length}`);
}

// ============================================================ T3 resume
{
  const subject = 'philosophy';
  const app = await startAppServer();
  const s = await session(app, { subject, lang: 'en' });
  await s.page.evaluate(() => { try { state.subject = 'philosophy'; } catch(_){} });
  await s.page.evaluate(() => window._irOpenTaste('philosophy', { entry: 'test' }));
  await s.page.waitForTimeout(700);
  // Advance the dialogue 3 pages then X-close.
  await driveInteractiveToEnd(s.page, { stopAtIter: 8 });
  const mid = await s.page.evaluate(() => {
    const meta = (typeof window._irRunMeta === 'function') ? window._irRunMeta() : {};
    return { stepAtClose: meta.step_index, xpAtClose: meta.xp_earned, resumeSnap: state.irResume };
  });
  // Tap X — triggers _fireAbandon which calls onAbandon in the wrapper
  // (resume intentionally NOT cleared).
  await s.page.evaluate(() => {
    const x = document.querySelector('#screen-ireader .x'); if (x) x.click();
  });
  await s.page.waitForTimeout(400);
  const afterX = await s.page.evaluate(() => ({
    irActive: document.getElementById('screen-ireader').classList.contains('active'),
    resumeSnap: state.irResume,
  }));
  // Reopen.
  const reopened = await s.page.evaluate(() => window._irOpenTaste('philosophy', { entry: 'test' }));
  await s.page.waitForTimeout(700);
  const atReopen = await s.page.evaluate(() => {
    const meta = (typeof window._irRunMeta === 'function') ? window._irRunMeta() : {};
    return { stepAtReopen: meta.step_index, xpAtReopen: meta.xp_earned };
  });
  const finish = await driveInteractiveToEnd(s.page);
  const final = await s.page.evaluate(() => ({ resumeCleared: !state.irResume }));
  await safeClose(s); try { app.s.close(); } catch (_) {}
  const stepMatch = mid.stepAtClose === atReopen.stepAtReopen && mid.stepAtClose >= 1;
  const xpMatch   = mid.xpAtClose === atReopen.xpAtReopen;
  const pass = reopened === true && !afterX.irActive
    && !!afterX.resumeSnap && stepMatch && xpMatch
    && finish.completed && final.resumeCleared
    && s.errs.length === 0;
  rec('T3_resume_same_step_xp', pass,
    `close:{step=${mid.stepAtClose} xp=${mid.xpAtClose}} reopen:{step=${atReopen.stepAtReopen} xp=${atReopen.xpAtReopen}} resumeAfterX=${!!afterX.resumeSnap} finishedAfterResume=${finish.completed} finalCleared=${final.resumeCleared} errs=${s.errs.length}`);
}

// ============================================================ T4 screenshots
async function shotApp(page, name) {
  await settle(page);
  try {
    const h = await page.$('#screen-ireader');
    if (h) await h.screenshot({ path: join(SHOTS, name), timeout: 4000 });
  } catch (_) {
    try { await page.screenshot({ path: join(SHOTS, name), timeout: 4000 }); } catch (__) {}
  }
}
async function shotProto(page, name) {
  await settle(page);
  try {
    const h = await page.$('#app');
    if (h) await h.screenshot({ path: join(SHOTS, name), timeout: 4000 });
  } catch (_) {
    try { await page.screenshot({ path: join(SHOTS, name), timeout: 4000 }); } catch (__) {}
  }
}
async function appAdvanceToAfterOpening(page) {
  // Tap the first option on the 'ask' step, then tap Continue once.
  await page.evaluate(() => {
    const opt = document.querySelector('#screen-ireader .opt:not([disabled])');
    if (opt) opt.click();
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const go = document.querySelector('#screen-ireader #ir-go:not([disabled])');
    if (go) go.click();
  });
  await page.waitForTimeout(600);
}
async function protoAdvanceToAfterOpening(page) {
  await page.evaluate(() => {
    const opt = document.querySelector('#app .opt:not([disabled])');
    if (opt) opt.click();
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const go = document.querySelector('#app #go:not([disabled])');
    if (go) go.click();
  });
  await page.waitForTimeout(600);
}
async function appAdvanceToSummary(page) {
  // Drive to end.
  await driveInteractiveToEnd(page);
}
async function protoAdvanceToSummary(page) {
  // Drive proto to end — tap option / chip / sheet.btn / #go.
  for (let i = 0; i < 300; i++) {
    const kind = await page.evaluate(() => {
      const asgo = document.querySelector('#asgo');
      if (asgo && !asgo.disabled) { asgo.click(); return 'asgo'; }
      const sh = document.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
      const opt = document.querySelector('#app .opt:not([disabled]):not(.ok):not(.no):not(.dim)');
      if (opt) { opt.click(); return 'opt'; }
      const chip = document.querySelector('#app .chip:not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = document.querySelector('#app #go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    });
    if (kind === 'asgo') return true;
    if (!kind) await page.waitForTimeout(220);
    else await page.waitForTimeout(170);
  }
  return false;
}

for (const subject of SUBJECTS) {
  for (const lang of ['en', 'he']) {
    const app = await startAppServer();
    const proto = await startProtoServer();
    const a = await session(app, { subject, lang });
    const p = await protoSession(proto, { subject, lang });
    try {
      await a.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
      await a.page.evaluate((sb) => window._irOpenTaste(sb, { entry: 'test' }), subject);
      await a.page.waitForTimeout(800);
      // Step 1: opening ask question.
      await shotApp(a.page, `${subject}-${lang}-step1-app.png`);
      await shotProto(p.page, `${subject}-${lang}-step1-proto.png`);
      // Step 2: advance past 'ask', land on the chat/quiz page.
      await appAdvanceToAfterOpening(a.page);
      await protoAdvanceToAfterOpening(p.page);
      await shotApp(a.page, `${subject}-${lang}-step2-app.png`);
      await shotProto(p.page, `${subject}-${lang}-step2-proto.png`);
      // Summary.
      await appAdvanceToSummary(a.page);
      await protoAdvanceToSummary(p.page);
      await a.page.waitForTimeout(600);
      await p.page.waitForTimeout(600);
      await shotApp(a.page,  `${subject}-${lang}-summary-app.png`);
      await shotProto(p.page, `${subject}-${lang}-summary-proto.png`);
      const ok = a.errs.length === 0 && p.errs.length === 0;
      rec(`T4_${subject}_${lang}_screenshots`, ok,
        `appErrs=${a.errs.length} protoErrs=${p.errs.length}`);
    } finally {
      await safeClose(a); await safeClose(p);
      try { app.s.close(); } catch(_){} try { proto.s.close(); } catch(_){}
    }
  }
}

// ============================================================ T5 fallback
{
  const app = await startAppServer({ fourOhFour: ['/content/interactive/onboarding.js'] });
  const s = await session(app, { subject: 'philosophy', lang: 'en' });
  await s.page.evaluate(() => { try { state.subject = 'philosophy'; } catch(_){} });
  const opened = await s.page.evaluate(() => window._irOpenTaste('philosophy', { entry: 'test' }));
  await s.page.waitForTimeout(600);
  const post = await s.page.evaluate(() => {
    const log = window.__corpusPhLog || [];
    const fb = log.filter(e => e.event === 'interactive_fallback');
    const ir = document.getElementById('screen-ireader');
    return {
      fallbackCount: fb.length,
      fallbackReason: fb[0] && fb[0].props && fb[0].props.reason,
      irActive: !!(ir && ir.classList.contains('active')),
      onboardingReady: !!window._IR_ONBOARDING_READY,
    };
  });
  await safeClose(s); try { app.s.close(); } catch(_){}
  const unexpectedErrs = s.errs.filter(e => !/onboarding\.js|404|Failed to load resource|script load failed/i.test(e));
  const pass = opened === false && !post.irActive && !post.onboardingReady
    && post.fallbackCount >= 1 && post.fallbackReason === 'load_failed'
    && unexpectedErrs.length === 0;
  rec('T5_onboarding_load_failed_returns_false', pass,
    `opened=${opened} fallbacks=${post.fallbackCount} reason=${post.fallbackReason} irActive=${post.irActive} ready=${post.onboardingReady} unexpectedErrs=${unexpectedErrs.length}`);
}

const pf = results.filter(r => r.pass).length;
const total = results.length;
console.log('---');
console.log(`SUMMARY: ${pf}/${total} PASS`);
process.exit(pf === total ? 0 : 1);
