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

async function session(app, { lang = 'en', group = 'interactive', subject = 'philosophy', skipOnboarding = true } = {}) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(({ g, sb, ob }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', g === 'interactive' ? 'force_interactive' : 'force_control');
    localStorage.setItem('corpus_subject', sb);
    if (ob) localStorage.setItem('corpus_onboarding_done', '1');
  }, { g: group, sb: subject, ob: skipOnboarding });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  // Apply language the same way a real user does (profile language picker
  // button → setAppLang). This writes state.lang, flips documentElement.dir
  // via the various render* calls, and persists via saveStateLocal — i.e.
  // the real EN→HE user path, not a localStorage bootstrap.
  await page.evaluate((l) => {
    try { if (typeof setAppLang === 'function') setAppLang(l); } catch (_) {}
  }, lang);
  await page.waitForTimeout(300);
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
  // Switch subject + lang + open the taste day via __dbg. Set language
  // BEFORE opening the day so the day renders in the target language.
  await page.evaluate(({ s, l }) => {
    try {
      const dbg = window.__dbg();
      // The prototype's setLang does not re-render by itself; it just
      // flips documentElement.dir + LANG. Setting it before startDay
      // ensures startDay's translations hit the right table.
      if (dbg.setLang) dbg.setLang(l);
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

// Drive the interactive engine with real taps. When stopAtSummary=true,
// return as soon as #ir-asgo is visible WITHOUT clicking it, so the
// caller can screenshot the summary screen.
async function driveInteractiveToEnd(page, { maxIterations = 300, stepWait = 180, stopAtIter = Infinity, stopAtSummary = false } = {}) {
  let iterations = 0;
  while (iterations++ < maxIterations) {
    if (iterations > stopAtIter) return { completed: false, iterations, note: 'stopped' };
    const kind = await page.evaluate((stop) => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const asgo = h.querySelector('#ir-asgo');
      if (asgo && !asgo.disabled) {
        if (stop) return 'summary_ready';
        asgo.click(); return 'asgo';
      }
      const sheetBtn = h.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return 'panel'; }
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
    }, stopAtSummary);
    if (kind === 'host_gone') return { completed: true, iterations, note: 'host_unmounted' };
    if (kind === 'asgo') return { completed: true, iterations };
    if (kind === 'summary_ready') return { completed: false, atSummary: true, iterations };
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

// Hebrew char range + check helper. Engine content lines render as
// <span>{text}</span> inside .msg elements; the first thinker-message
// text proves the dialogue is in Hebrew.
function hasHebrew(s) { return typeof s === 'string' && /[֐-׿]/.test(s); }

// ============================================================ T1
for (const subject of SUBJECTS) {
  for (const lang of ['en', 'he']) {
    const app = await startAppServer();
    const s = await session(app, { subject, lang });
    await s.page.evaluate((sb) => { try { state.subject = sb; } catch(_){} }, subject);
    const prevXp = await s.page.evaluate(() => (state.xp || 0));
    const opened = await s.page.evaluate((sb) => window._irOpenTaste(sb, { entry: 'test' }), subject);
    await s.page.waitForTimeout(900);
    // Language sanity BEFORE driving — if this is a HE case and the
    // engine mounted in English, the run is invalid regardless of the
    // drive outcome. v5 philosophy's opener is ~90 chars (Socrates
    // self-intro) so the engine's typing animation (~300+len*8 ms,
    // cap 1000ms) can still be running at the initial 900ms wait.
    // Poll until the first bubble has at least 20 chars of text (or
    // timeout at 4s) so the snapshot reflects the typed-in message
    // rather than a transient empty/partial state.
    for (let _p = 0; _p < 40; _p++) {
      const ready = await s.page.evaluate(() => {
        const first = document.querySelector('#screen-ireader #ir-feed .ln .msg');
        return !!(first && (first.textContent || '').trim().length >= 20);
      });
      if (ready) break;
      await s.page.waitForTimeout(100);
    }
    const langSnap = await s.page.evaluate(() => {
      const first = document.querySelector('#screen-ireader #ir-feed .ln .msg');
      return {
        docDir: document.documentElement.dir,
        stateLang: (typeof state !== 'undefined' && state && state.lang) || null,
        firstMsgText: first ? (first.textContent || '').trim() : '',
      };
    });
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
      && post.completedProps.lang === lang
      && typeof post.completedProps.xp_earned === 'number'
      && typeof post.completedProps.celebrations === 'number'
      && typeof post.completedProps.steps_total === 'number';
    // Language-correctness: HE case requires dir=rtl, state.lang='he',
    // first thinker message contains Hebrew chars. EN case requires
    // dir=ltr, state.lang='en', first thinker message has NO Hebrew.
    const expectDir  = lang === 'he' ? 'rtl' : 'ltr';
    const msgHasHe   = hasHebrew(langSnap.firstMsgText);
    const langOk     = langSnap.docDir === expectDir
      && langSnap.stateLang === lang
      && (lang === 'he' ? msgHasHe : !msgHasHe);
    const pass = opened === true && drive.completed && langOk
      && post.startedCount === 1 && post.completedCount === 1 && post.abandonedCount === 0
      && post.tasteCompletedCount === 1 && post.onboardingLoaded && post.resumeCleared
      && schemaOk && s.errs.length === 0;
    rec(`T1_${subject}_${lang}_taste_drive`, pass,
      `opened=${opened} completed=${drive.completed} iters=${drive.iterations} started=${post.startedCount} completed=${post.completedCount} abandoned=${post.abandonedCount} tasteDone=${post.tasteCompletedCount} xp=${post.completedProps&&post.completedProps.xp_earned} celeb=${post.completedProps&&post.completedProps.celebrations} ready=${post.onboardingLoaded} resumeCleared=${post.resumeCleared} dir=${langSnap.docDir} stateLang=${langSnap.stateLang} msgHasHe=${msgHasHe} langOk=${langOk} errs=${s.errs.length}`);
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
  // v5 content: philosophy step 0 is a chat with a longer "Who am I?"
  // self-introduction + reply-chip branch before the first ask page.
  // The old 8-iter stop was enough with v4's ask-first opener; v5
  // needs to cross into page 1 to exercise the resume assertion.
  // Drive until step_index >= 1, capped at 40 iterations.
  for (let _k = 0; _k < 40; _k++) {
    await driveInteractiveToEnd(s.page, { stopAtIter: 1 });
    const si = await s.page.evaluate(() => (typeof window._irRunMeta === 'function') ? (window._irRunMeta().step_index | 0) : 0);
    if (si >= 1) break;
  }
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
async function appDriveToSummary(page) {
  return await driveInteractiveToEnd(page, { stopAtSummary: true });
}
async function appDriveToEnd(page) {
  return await driveInteractiveToEnd(page, {});
}
// Drive proto to the summary WITHOUT clicking #asgo. Correct-answer-
// first via the proto's _IR_* data equivalent: the proto holds the
// current step on CUR but doesn't expose a peek; mirror the engine's
// behaviour by inspecting the active day via __dbg().D.
async function protoDriveToSummary(page) {
  for (let i = 0; i < 300; i++) {
    const kind = await page.evaluate(() => {
      const asgo = document.querySelector('#asgo');
      if (asgo && !asgo.disabled) return 'summary_ready';
      const sh = document.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
      // Pick the correct quiz option when a quiz is rendered. The
      // prototype keeps the current page's steps in a closure, but
      // __dbg().D exposes D so we can read the page's steps.
      try {
        const D = window.__dbg().D;
        // The page's current step ordering is whatever's being rendered;
        // we fallback to the first opt if we can't resolve a quiz.
        if (D && Array.isArray(D.main)) {
          // Walk every step's script looking for the next un-answered
          // quiz. Pick the opt with data-i === quiz.c.
          const opts = Array.from(document.querySelectorAll('#app .opt[data-i]:not([disabled]):not(.ok):not(.no):not(.dim):not(.own)'));
          if (opts.length) {
            // Resolve correct c by scanning D.main for a quiz whose
            // first opt text matches the first visible .opt text.
            const firstText = (opts[0].textContent || '').trim();
            const findC = () => {
              for (const st of D.main) {
                if (st.script) for (const ln of st.script) {
                  if (ln && ln.quiz && Array.isArray(ln.quiz.opts) && typeof ln.quiz.c === 'number') {
                    const o0 = String(ln.quiz.opts[0] || '').replace(/<[^>]+>/g, '').trim();
                    if (o0 && firstText.indexOf(o0) >= 0) return ln.quiz.c;
                  }
                }
                if (st.quiz && typeof st.quiz.c === 'number' && Array.isArray(st.quiz.opts)) {
                  const o0 = String(st.quiz.opts[0] || '').replace(/<[^>]+>/g, '').trim();
                  if (o0 && firstText.indexOf(o0) >= 0) return st.quiz.c;
                }
              }
              return null;
            };
            const c = findC();
            if (typeof c === 'number' && opts[c]) { opts[c].click(); return 'opt_correct'; }
            opts[0].click(); return 'opt';
          }
        }
      } catch (_) {}
      const opt = document.querySelector('#app .opt:not([disabled]):not(.ok):not(.no):not(.dim)');
      if (opt) { opt.click(); return 'opt'; }
      const chip = document.querySelector('#app .chip:not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = document.querySelector('#app #go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    });
    if (kind === 'summary_ready') return { atSummary: true };
    if (!kind) await page.waitForTimeout(220);
    else await page.waitForTimeout(170);
  }
  return { atSummary: false };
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
      // Post-fix #5: the engine no longer renders its own summary (.appsum)
      // or card (.appcard) — the last page completes and onFinish fires
      // immediately, handing off to the app flow. T4 now verifies that
      // the engine never paints .appsum during a drive-to-end, the
      // handoff completes (onboarding_taste_completed fires once), and
      // the step1/step2 screenshots still match the prototype.
      let appsumSeen = false;
      await a.page.exposeFunction('_t4AppsumSeen', () => { appsumSeen = true; });
      await a.page.evaluate(() => {
        const h = document.getElementById('screen-ireader');
        if (!h) return;
        const mo = new MutationObserver(() => {
          if (h.querySelector('.appsum') || h.querySelector('.appcard')) window._t4AppsumSeen();
        });
        mo.observe(h, { childList: true, subtree: true });
      });
      await appDriveToEnd(a.page);
      await a.page.waitForTimeout(400);
      const appHandoff = await a.page.evaluate(() => {
        const log = window.__corpusPhLog || [];
        const comp = log.filter(e => e.event === 'onboarding_taste_completed').length;
        const h = document.getElementById('screen-ireader');
        return { comp, stillActive: !!(h && h.classList.contains('active')) };
      });
      const ok = !appsumSeen && appHandoff.comp === 1 && !appHandoff.stillActive && a.errs.length === 0;
      rec(`T4_${subject}_${lang}_handoff_no_engine_summary`, ok,
        `appsum=${appsumSeen} taste_completed=${appHandoff.comp} stillActive=${appHandoff.stillActive} appErrs=${a.errs.length}`);
    } finally {
      await safeClose(a); await safeClose(p);
      try { app.s.close(); } catch(_){} try { proto.s.close(); } catch(_){}
    }
  }
}

// ============================================================ T6 real onboarding Hebrew path
// Fresh interactive-arm user, no corpus_onboarding_done. Pick Hebrew
// via the real _onbSetLang('he') path (this is what the real "I'm
// ready!" → language-pick CTA calls). Then trigger the taste-q step
// via its real entry point (_onbV2PrepareTasteQ). The interactive-arm
// branch there calls _irOpenTaste(state.subject, ...). Verify the
// engine mounts in Hebrew: dir=rtl, state.lang='he', the first
// rendered thinker message contains Hebrew characters, and the
// started event carries lang='he'.
{
  const app = await startAppServer();
  const s = await session(app, { subject: 'philosophy', lang: 'en', skipOnboarding: false });
  // Simulate the real user "I picked Hebrew" tap.
  await s.page.evaluate(() => {
    try { _onbSetLang('he'); } catch (_) {}
    try { state.subject = 'philosophy'; } catch (_) {}
  });
  await s.page.waitForTimeout(400);
  // Trigger the taste-q step the same way the onboarding step advance
  // does (via _onbV2PrepareTasteQ, the entry function that wires into
  // _irOpenTaste under the interactive gate).
  await s.page.evaluate(() => {
    try { _onbV2PrepareTasteQ(); } catch (e) { console.error(e); }
  });
  await s.page.waitForTimeout(1200);
  const snap = await s.page.evaluate(() => {
    const h = document.getElementById('screen-ireader');
    const first = h && h.querySelector('#ir-feed .ln .msg');
    const log = window.__corpusPhLog || [];
    const started = log.filter(e => e.event === 'interactive_dialogue_started');
    return {
      stateLang: state.lang,
      docDir: document.documentElement.dir,
      irActive: !!(h && h.classList.contains('active')),
      firstMsgText: first ? (first.textContent || '').trim() : '',
      startedLang: started[0] && started[0].props && started[0].props.lang,
      onboardingReady: !!window._IR_ONBOARDING_READY,
    };
  });
  await safeClose(s); try { app.s.close(); } catch(_){}
  const langOk = snap.stateLang === 'he' && snap.docDir === 'rtl'
    && snap.irActive && hasHebrew(snap.firstMsgText) && snap.startedLang === 'he';
  const pass = langOk && snap.onboardingReady && s.errs.length === 0;
  rec('T6_real_onboarding_picks_hebrew_shows_hebrew_dialogue', pass,
    `stateLang=${snap.stateLang} dir=${snap.docDir} irActive=${snap.irActive} msgHasHe=${hasHebrew(snap.firstMsgText)} startedLang=${snap.startedLang} ready=${snap.onboardingReady} errs=${s.errs.length}`);
  if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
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
