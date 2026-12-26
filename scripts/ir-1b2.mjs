// 1b.2 harness. Drives the openReader → _irOpen → engine → finishDay
// handoff for every (subject, lang) combo in the ch1 d1 matrix with
// REAL TAPS (no shortcut flips of state.completedDays). Also covers
// fallback, event schema, and control-arm routing.
//
// Interactive matrix = { philosophy, psychology, economics } × { en, he }.
// For each: open via openReader, loop-click every UI control the engine
// surfaces (quiz options, chips, dive buttons, feedback panels, Continue,
// COMPLETE DIALOGUE), assert state.completedDays set + schema on every
// interactive_dialogue_* event.
//
// Control matrix = same six, with _ir_debug_mode='force_control'. For
// 1b.2 we assert the classic reader route mounts (no interactive events,
// no page errors, #screen-reader goes active); the full classic-reader
// drive-to-completion lives in 1b.3 under a separate driver.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

// Playwright can emit late rejections after we close the browser (any
// in-flight page.evaluate / finishDay microtasks). Swallow them so a
// single late reject doesn't take down the whole run.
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

async function session(app, { lang = 'en', group = 'interactive', subject = 'philosophy', breakIr = false } = {}) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(({ g, l, sb, bi }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', g === 'interactive' ? 'force_interactive' : 'force_control');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_subject', sb);
    // Skip onboarding so openReader can run from home immediately.
    localStorage.setItem('corpus_onboarding_done', '1');
    if (bi) {
      // After engine load, force the ch1 bundle to be unavailable so the
      // engine throws and we exercise the engine_throw fallback path.
      window.__IR_BREAK_CH1 = true;
    }
  }, { g: group, l: lang, sb: subject, bi: breakIr });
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
async function safeClose(s) {
  try { await s.browser.close(); } catch (_) {}
}

// Drive the engine UI to completion by clicking whatever is clickable in
// a priority order. Returns { completed, iterations, lastClick }.
async function driveInteractiveToEnd(page, { maxIterations = 400, stepWait = 180 } = {}) {
  let iterations = 0;
  let lastClick = null;
  while (iterations++ < maxIterations) {
    const kind = await page.evaluate(() => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      // 1) Summary complete button — terminal.
      const asgo = h.querySelector('#ir-asgo');
      if (asgo && !asgo.disabled) { asgo.click(); return 'asgo'; }
      // 2) Feedback panel Continue — dismiss before anything else.
      const sheetBtn = h.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return 'panel'; }
      // 3) Faces (quiz with portraits): any not-disabled face.
      const face = h.querySelector('.face:not([disabled])');
      if (face) { face.click(); return 'face'; }
      // 4) Quiz options: skip .own, .dim, .no, .ok, disabled.
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return 'opt'; }
      // 5) Dive buttons (iceberg/chain) — specific class.
      const dive = h.querySelector('.chip.dive:not([disabled])');
      if (dive) { dive.click(); return 'dive'; }
      // 6) Generic chips (replies + stream picks). Stream needs 3 clicks;
      //    once picked a chip gets .on and is skipped.
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      // 7) Continue button at bottom (advance page or Finish).
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    });
    if (kind === 'host_gone' || kind === 'asgo') {
      // 1i interposed the classic quiz_summary between engine-complete and
      // finishDay: the engine's onFinish runs, _irClose unmounts the host,
      // then openReader paints .qs-sum inside #screen-reader with a blue
      // "Complete Dialogue ✓" footer. The end-to-end drive therefore has
      // to tap that footer to reach finishDay → state.completedDays. Tap
      // it here when visible; if absent (taste wrapper path, or #ir-asgo
      // path for self-contained runs), return success unchanged.
      for (let s = 0; s < 20; s++) {
        const tapped = await page.evaluate(() => {
          const qs = document.querySelector('.qs-sum');
          if (!qs) return 'none';
          const n = document.getElementById('reader-next-btn');
          if (n && !n.disabled && n.dataset.finish === '1') { n.click(); return 'tapped'; }
          return 'waiting';
        }).catch(() => 'none');
        if (tapped === 'tapped') { await page.waitForTimeout(600); break; }
        if (tapped === 'none' && s > 2) break;
        await page.waitForTimeout(150);
      }
      return { completed: true, iterations, lastClick: lastClick || kind };
    }
    if (kind) { lastClick = kind; await page.waitForTimeout(stepWait); continue; }
    // Nothing clickable — either engine is typing/sleeping or we're stuck.
    await page.waitForTimeout(220);
  }
  return { completed: false, iterations, lastClick };
}

// Open the reader via the app's gate (openReader), not _irOpen directly,
// so the full event stamp pipeline runs.
async function openCh1D1(page) {
  await page.evaluate(() => {
    // Set subject in state too so openReader's getW() resolves correctly.
    // The LS seed sets corpus_subject; loadState reads it into state.subject.
    return openReader(1, 1, { entry: 'test' });
  }).catch(() => {});
}

const matrix = [
  ['philosophy', 'en'], ['philosophy', 'he'],
  ['psychology', 'en'], ['psychology', 'he'],
  ['economics',  'en'], ['economics',  'he'],
];

// ---- T1: six interactive drives + schema + XP delta --------------
for (const [subject, lang] of matrix) {
  const app = await startServer();
  const s = await session(app, { subject, lang });
  await s.page.evaluate(() => { try { state.subject = localStorage.getItem('corpus_subject') || 'philosophy'; } catch(_){} });
  // Capture state.xp before the dialogue opens.
  const prevXp = await s.page.evaluate(() => (state.xp || 0));
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(500);
  const drive = await driveInteractiveToEnd(s.page);
  const post = await s.page.evaluate(() => {
    const key = state.subject + '-1-1';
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
    };
  });
  await safeClose(s); try { app.s.close(); } catch (_) {}
  const xpEarned = post.completedProps && post.completedProps.xp_earned;
  const xpDeltaOk = typeof xpEarned === 'number' && post.stateXp === prevXp + xpEarned;
  const schemaOk = post.completedProps
    && post.completedProps.ab_group === 'interactive'
    && post.completedProps.subject === subject
    && post.completedProps.week_id === 1
    && post.completedProps.day_id === 1
    && typeof post.completedProps.xp_earned === 'number'
    && typeof post.completedProps.celebrations === 'number'
    && typeof post.completedProps.steps_total === 'number'
    && typeof post.completedProps.duration_ms === 'number';
  const pass = drive.completed && post.completedKey && post.startedCount === 1 && post.completedCount === 1 && post.abandonedCount === 0 && schemaOk && xpDeltaOk && s.errs.length === 0;
  rec(`T1_${subject}_${lang}_interactive_drive`, pass,
    `completed=${drive.completed} iters=${drive.iterations} key=${post.completedKey} started=${post.startedCount} completed=${post.completedCount} xp=${xpEarned} prevXp=${prevXp} postXp=${post.stateXp} xpDeltaOk=${xpDeltaOk} celeb=${post.completedProps && post.completedProps.celebrations} errs=${s.errs.length}`);
  if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
}

// ---- T2: six control-arm opens route to classic, no IR events ----
for (const [subject, lang] of matrix) {
  const app = await startServer();
  const s = await session(app, { subject, lang, group: 'control' });
  await s.page.evaluate(() => { try { state.subject = localStorage.getItem('corpus_subject') || 'philosophy'; } catch(_){} });
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(600);
  const post = await s.page.evaluate(() => {
    const log = window.__corpusPhLog || [];
    const interactiveEvents = log.filter(e => /^interactive_/.test(e.event || ''));
    const screenReader = document.getElementById('screen-reader');
    const screenIreader = document.getElementById('screen-ireader');
    return {
      classicActive: !!(screenReader && screenReader.classList.contains('active')),
      irActive: !!(screenIreader && screenIreader.classList.contains('active')),
      interactiveEventsFired: interactiveEvents.map(e => e.event),
      ab: (typeof _abGroup === 'function') ? _abGroup() : null,
    };
  });
  await safeClose(s); try { app.s.close(); } catch (_) {}
  const pass = post.ab === 'control' && post.classicActive && !post.irActive && post.interactiveEventsFired.length === 0 && s.errs.length === 0;
  rec(`T2_${subject}_${lang}_control_classic_routes`, pass,
    `ab=${post.ab} classicActive=${post.classicActive} irActive=${post.irActive} interactiveEvs=${JSON.stringify(post.interactiveEventsFired)} errs=${s.errs.length}`);
}

// ---- T3: fallback — _IR_CH1 undefined → reason='content_missing' --
{
  const app = await startServer();
  const s = await session(app);
  // After the engine loads, overwrite _IR_CH1 so _mount() returns false
  // → _irOpen returns false. The wrapper distinguishes false (missing
  // content) from thrown exceptions and must emit reason='content_missing'.
  await s.page.evaluate(async () => {
    await _irEnsureLoaded();
    window._IR_CH1 = undefined;
  });
  await s.page.evaluate(() => { try { state.subject = 'philosophy'; } catch(_){} });
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(400);
  const post = await s.page.evaluate(() => {
    const log = window.__corpusPhLog || [];
    const fb = log.filter(e => e.event === 'interactive_fallback');
    const sr = document.getElementById('screen-reader');
    return {
      fallbackCount: fb.length,
      fallbackReason: fb[0] && fb[0].props && fb[0].props.reason,
      classicActive: !!(sr && sr.classList.contains('active')),
    };
  });
  await safeClose(s); try { app.s.close(); } catch (_) {}
  const pass = post.fallbackCount >= 1 && post.fallbackReason === 'content_missing' && post.classicActive && s.errs.length === 0;
  rec('T3_fallback_content_missing_routes_classic', pass,
    `fallbacks=${post.fallbackCount} reason=${post.fallbackReason} classicActive=${post.classicActive} errs=${s.errs.length}`);
}

// ---- T4: abandon mid-dialogue via X button -----------------------
// Drive the engine partway (a few iterations) then tap `.x`. Assert
// interactive_dialogue_abandoned fires with step_index > 0, the day is
// NOT marked complete, the bottom nav is restored, and the home screen
// is active.
for (const [subject, lang] of matrix) {
  const app = await startServer();
  const s = await session(app, { subject, lang });
  await s.page.evaluate(() => { try { state.subject = localStorage.getItem('corpus_subject') || 'philosophy'; } catch(_){} });
  // Observe nav display BEFORE open (for restore check).
  const navBefore = await s.page.evaluate(() => {
    const n = document.getElementById('bottom-nav');
    return n ? (n.style.display || '') : null;
  });
  await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await s.page.waitForTimeout(800);
  // Drive until step_index crosses 0 OR we hit a cap — whichever first.
  // Philosophy's step-0 `ask` has a long `foot` say() AFTER the option
  // pick, so a fixed-iteration cap can finish ask() but not reach step 1.
  let midStep = 0;
  for (let i = 0; i < 40 && midStep < 1; i++) {
    await s.page.evaluate(() => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return;
      const sheetBtn = h.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return; }
      const face = h.querySelector('.face:not([disabled])'); if (face) { face.click(); return; }
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return; }
      const dive = h.querySelector('.chip.dive:not([disabled])'); if (dive) { dive.click(); return; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)'); if (chip) { chip.click(); return; }
      const go = h.querySelector('#ir-go:not([disabled])'); if (go) { go.click(); return; }
    });
    await s.page.waitForTimeout(300);
    midStep = await s.page.evaluate(() => (window._irRunMeta && window._irRunMeta().step_index) || 0);
  }
  // Tap the X button to abandon.
  await s.page.evaluate(() => {
    const x = document.querySelector('#screen-ireader .x');
    if (x) x.click();
  });
  await s.page.waitForTimeout(500);
  const post = await s.page.evaluate(() => {
    const key = state.subject + '-1-1';
    const log = window.__corpusPhLog || [];
    const abandoned = log.filter(e => e.event === 'interactive_dialogue_abandoned');
    const completed = log.filter(e => e.event === 'interactive_dialogue_completed');
    const n = document.getElementById('bottom-nav');
    const h = document.getElementById('screen-ireader');
    const home = document.getElementById('screen-home');
    return {
      abandonedCount: abandoned.length,
      completedCount: completed.length,
      abandonedProps: abandoned[0] && abandoned[0].props,
      dayCompleted: !!(state.completedDays && state.completedDays[key]),
      navDisplay: n ? (n.style.display || '') : null,
      irActive: !!(h && h.classList.contains('active')),
      homeActive: !!(home && home.classList.contains('active')),
      currentScreen: state.currentScreen,
    };
  });
  await safeClose(s); try { app.s.close(); } catch (_) {}
  const stepIdxOk = post.abandonedProps && typeof post.abandonedProps.step_index === 'number' && post.abandonedProps.step_index > 0;
  const navRestored = post.navDisplay === navBefore;  // not forced 'none'
  const pass = post.abandonedCount === 1 && post.completedCount === 0 && stepIdxOk && !post.dayCompleted && navRestored && !post.irActive && (post.homeActive || post.currentScreen === 'home') && s.errs.length === 0;
  rec(`T4_${subject}_${lang}_abandon_via_x`, pass,
    `abandoned=${post.abandonedCount} completed=${post.completedCount} step_index=${post.abandonedProps && post.abandonedProps.step_index} midStep=${midStep} dayCompleted=${post.dayCompleted} navRestored=${navRestored}(was=${JSON.stringify(navBefore)},now=${JSON.stringify(post.navDisplay)}) irActive=${post.irActive} currentScreen=${post.currentScreen} errs=${s.errs.length}`);
  if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
}

// ---- Summary -----------------------------------------------------
const pf = results.filter(r => r.pass).length;
const total = results.length;
console.log('---');
console.log(`SUMMARY: ${pf}/${total} PASS`);
process.exit(pf === total ? 0 : 1);
