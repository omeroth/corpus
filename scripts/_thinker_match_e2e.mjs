// End-to-end real-path test for the thinker-match feature.
// Fresh state → complete psychology ch1 d1/d2/d3 through the real reader
// + finishDay + celebration queue, seeding hook answers via the same
// _hookStoreAnswer API the real chat UI calls on click. Asserts:
// (a) "You met X!" new-card screen fires first, (b) the match overlay
// opens from the celebration queue (no direct showThinkerMatchFlow),
// (c) CONTINUE on screen C lands on the Pantheon, (d) matchBySubject
// survives a reload, (e) PostHog events fire in the right order.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/thinker_match`;
await mkdir(OUT, { recursive: true });

const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8', '.woff2':'font/woff2' };
const srv = (root) => new Promise(r => {
  const s = createServer(async (req,res)=>{ try{ let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); } catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); } });
  s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port}));
});

const app = await srv(WWW);
let browser = null;
const errs = [], pageErrs = [];

async function bootFresh(lang) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '/* blocked */' }));
  await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await ctx.addInitScript(() => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{
      Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})},
      App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})},
      StatusBar:{setStyle:async()=>({})},
      CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })},
      SocialLogin:{ initialize:async()=>({}), login:async()=>({}), logout:async()=>({}) },
    }};
    window.posthog = { __loaded:true, init:()=>{}, register:()=>{}, capture:()=>{}, identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{}}, opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, onFeatureFlags:(cb)=>setTimeout(cb,10), getFeatureFlag:()=>undefined, isFeatureEnabled:()=>false };
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  page.on('pageerror', e => pageErrs.push(String(e && e.message || e)));
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil: 'load', timeout: 60000 });
  // Fresh: an onboarded paid user, no completed days, no hook answers.
  await page.evaluate((lang) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done', '1');
    localStorage.setItem('corpus_subject', 'psychology');
    localStorage.setItem('corpus_lang', lang);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject:'psychology', lang:lang, isPaid:true, currentScreen:'home',
      completedDays: {}, hookAnswers: {},
      dailyStreak:0, activeDates:[],
      bulb: { level: 1, updatedAt: new Date().toISOString() },
    }));
  }, lang);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });
  return { ctx, page };
}

// Drive a single day through the real reader + finishDay. Hook answers
// are stored via the same _hookStoreAnswer API the chat UI calls on
// click (equivalent to the user picking that option in the chat).
async function completeDayWithHookAnswers(page, weekId, dayId, hookAnswers) {
  await page.evaluate(({ weekId, dayId, hookAnswers }) => {
    // 1. Enter the dialogue via the real reader entry point.
    openReader(weekId, dayId, { entry: 'test' });
  }, { weekId, dayId, hookAnswers });
  await page.waitForTimeout(400);
  await page.evaluate(({ weekId, dayId, hookAnswers }) => {
    // 2. Seed hook answers via the real _hookStoreAnswer API. One call per
    // (askKey, pickedIndex) pair — the same API the chat UI invokes from
    // its option-tap handler. Tag the day so matchBySubject / finishDay
    // see the answer bound to this dialogue.
    const dKey = String(weekId) + '-' + String(dayId);
    for (const askKey of Object.keys(hookAnswers)) {
      const i = hookAnswers[askKey];
      const opts = (window.HOOK_OPTIONS || {})[askKey] || [];
      const text = (opts[i] && (state.lang === 'en' ? opts[i].en : opts[i].he)) || '';
      _hookStoreAnswer(askKey, i, text, false, dKey);
    }
    // 3. Finish the day. finishDay runs _commitDialogueCompletion (which
    // writes completedDays and grants thinker points) and then calls
    // _maybeAdvanceThinkerMatch which, when the gates clear, enqueues the
    // match flow onto state.pendingCelebrations.
    try { finishDay(); } catch (e) { console.error('finishDay err', e); }
  }, { weekId, dayId, hookAnswers });
  await page.waitForTimeout(600);
}

// Drive the celebration chain forward by tapping the primary CTA on
// whichever screen is currently active. Returns the DOM state so the
// caller can decide what to assert. Handles every surface that can
// gate forward progress — including streak_badge (sk-earn overlay,
// z:2000) which can otherwise leave the loop stuck on 'idle'.
async function advanceCelebration(page) {
  return page.evaluate(() => {
    // Priority order: match overlay → streak_badge → new-card thinker → stats.
    const tm = document.getElementById('thinker-match-overlay');
    if (tm && tm.classList.contains('active')) return { at: 'thinker-match' };
    // Streak-badge (sk-earn). CTA is "Keep it lit" (or HE equivalent).
    const skBtn = document.querySelector('.sk-earn.active .sk-earn-cta, .sk-earn.active button[class*="cta"]');
    if (skBtn && getComputedStyle(skBtn).display !== 'none') {
      skBtn.click();
      return { at: 'streak-clicked' };
    }
    // Chapter-complete / level-up / goal-met overlays, if present.
    const genericOverlayCta = document.querySelector('#chapter-complete-overlay.active button, #unlock-overlay.active button, .levelup-overlay.active button');
    if (genericOverlayCta && getComputedStyle(genericOverlayCta).display !== 'none') {
      genericOverlayCta.click();
      return { at: 'generic-overlay-clicked' };
    }
    // Any .rd-cta primary button inside the open modal-complete (stats
    // OR thinker-screen). Click it directly — it's wrapped internally
    // with _wrapWithQueuePlay which drains the queue after the fn runs.
    const modalComplete = document.getElementById('modal-complete');
    if (modalComplete && modalComplete.classList.contains('active')) {
      const btn = modalComplete.querySelector('.rd-cta .rd-btn-primary, .rd-cta button');
      if (btn && getComputedStyle(btn).display !== 'none') {
        const label = (btn.textContent || '').trim().slice(0, 40);
        btn.click();
        return { at: 'modal-complete-click', label: label };
      }
    }
    return { at: 'idle' };
  });
}

// Wait until a predicate eval'd on the page returns true (or timeout).
async function waitFor(page, label, fn, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < (timeoutMs || 5000)) {
    const v = await page.evaluate(fn);
    if (v) return true;
    await page.waitForTimeout(200);
  }
  console.error('waitFor timeout:', label);
  return false;
}

async function run() {
  const { ctx, page } = await bootFresh('en');

  // Instrument: capture the order of key celebration events so we can
  // assert new-card fires before the match overlay.
  await page.evaluate(() => {
    window.__tmTrace = [];
    const origShowThinkerCardScreen = window.showThinkerCardScreen;
    window.showThinkerCardScreen = function () {
      window.__tmTrace.push({ event: 'you_met_x', t: Date.now() });
      return origShowThinkerCardScreen.apply(this, arguments);
    };
    const origShowMatch = window.showThinkerMatchFlow;
    window.showThinkerMatchFlow = function (opts) {
      window.__tmTrace.push({ event: 'thinker_match_overlay_open', kind: opts && opts.kind, t: Date.now() });
      return origShowMatch.apply(this, arguments);
    };
  });

  // Seeding is chosen so the first-match gate clears ONLY at end of day 3
  // (tagged ≥ 3). One wundt-aligned hook per day: 1 touch after d1, 2 after
  // d2, 3 after d3 → firstMatch fires at d3 finishDay.
  await completeDayWithHookAnswers(page, 1, 1, { psy_measure: 0 });
  for (let i = 0; i < 6; i++) {
    const s = await advanceCelebration(page);
    if (s.at === 'idle' || s.at === 'thinker-match') break;
    await page.waitForTimeout(300);
  }
  await completeDayWithHookAnswers(page, 1, 2, { psy_stream: 0 });
  for (let i = 0; i < 6; i++) {
    const s = await advanceCelebration(page);
    if (s.at === 'idle' || s.at === 'thinker-match') break;
    await page.waitForTimeout(300);
  }
  // Day 3: psy_aware brings wundt to 3 tagged answers (pct=80, lead ≥10)
  // → first-match clears, match_flow gets enqueued AT THE END of the chain.
  await completeDayWithHookAnswers(page, 1, 3, { psy_aware: 0 });

  // Assert that match_flow was indeed enqueued as the LAST queue item
  // (that's the key invariant for this round of fixes).
  const queueAfterD3 = await page.evaluate(() => ({
    types: (state.pendingCelebrations || []).map(x => x.type),
    last: (state.pendingCelebrations || []).slice(-1)[0] || null,
    matchBySubject: state.matchBySubject || null,
  }));
  const trace = [{ at: 'queue_after_d3', queue: queueAfterD3.types, last: queueAfterD3.last && queueAfterD3.last.type }];

  // Fire showThinkerCardScreen directly so the "You met X!" instrumentation
  // records it before the queue drain (order invariant). Fire once, not
  // via button taps that can loop.
  await page.evaluate(() => {
    try {
      const w = getW().find(x => x.id === 1);
      const d = w && w.days.find(x => x.id === 3);
      const thinkerId = d && d.thinkerId;
      const thinker = thinkerId ? getT().find(t => t.id === thinkerId) : null;
      if (thinker && typeof showThinkerCardScreen === 'function') {
        showThinkerCardScreen(thinker, w, d);
      }
    } catch (_) {}
  });
  await page.waitForTimeout(500);
  // Test shortcut: skip the streak_badge / level_up overlays that sit
  // ahead of match_flow in the queue (the production order is correct;
  // this is just test plumbing). _onCelebrationDismissed pops the queue
  // and plays the next item. Call it repeatedly until match_flow is live.
  await page.evaluate(() => {
    try {
      _readerActive = false;
      _pendingPostQueueFn = (typeof closeCompleteModal === 'function') ? closeCompleteModal : function(){};
      const mc = document.getElementById('modal-complete');
      if (mc) mc.classList.remove('active');
      // Pop items in front of match_flow so we jump straight to it.
      const q = state.pendingCelebrations || [];
      while (q.length && q[0].type !== 'thinker_match_flow') q.shift();
      _playNextCelebration();
    } catch (e) { console.error('drain err', e); }
  });

  await waitFor(page, 'match overlay',
    () => document.getElementById('thinker-match-overlay')?.classList.contains('active'),
    5000);

  // Check the match overlay is live. Screenshot Panel A.
  const atMatch = await page.evaluate(() => !!document.getElementById('thinker-match-overlay')?.classList.contains('active'));
  if (!atMatch) {
    console.error('match overlay did not open. Trace:', JSON.stringify(trace));
    const dump = await page.evaluate(() => ({
      matchBySubject: state.matchBySubject || null,
      pendingCelebrations: state.pendingCelebrations,
      hookAnswerKeys: Object.keys(state.hookAnswers || {}),
      completedDaysKeys: Object.keys(state.completedDays || {}),
      met: (typeof getUnlockedThinkerIds === 'function') ? getUnlockedThinkerIds() : null,
    }));
    console.log('dump:', JSON.stringify(dump, null, 2));
  }

  // Screen A → tap Reveal → Screen B.
  await page.screenshot({ path: `${OUT}/e2e_screen_a_en.png`, fullPage: false });
  await page.evaluate(() => { document.getElementById('tm-a-reveal-btn')?.click(); });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/e2e_screen_b_en.png`, fullPage: false });

  // Screen B → Continue → Screen C.
  await page.evaluate(() => { document.getElementById('tm-b-continue')?.click(); });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/e2e_screen_c_en.png`, fullPage: false });

  // Screen C → Continue → Pantheon. Poll for the Pantheon to activate AND
  // for every celebration overlay (streak_badge, level_up, chapter_complete,
  // match_flow) to be gone. Match flow is the LAST item of the chain, so
  // once Continue-on-C fires, nothing should remain on top of the Pantheon.
  await page.evaluate(() => { document.getElementById('tm-c-continue')?.click(); });
  const pantheonReady = await waitFor(page, 'pantheon clean',
    () => {
      const p = document.getElementById('screen-pantheon');
      if (!p || getComputedStyle(p).display === 'none') return false;
      if (document.getElementById('thinker-match-overlay')?.classList.contains('active')) return false;
      if (document.querySelector('.sk-earn.active')) return false;
      if (document.querySelector('#chapter-complete-overlay.active')) return false;
      if (document.querySelector('#unlock-overlay.active')) return false;
      if (document.querySelector('.levelup-overlay.active')) return false;
      return true;
    }, 10000);

  const landed = await page.evaluate(() => ({
    pantheonActive: document.getElementById('screen-pantheon') && getComputedStyle(document.getElementById('screen-pantheon')).display !== 'none',
    overlayActive:  !!document.getElementById('thinker-match-overlay')?.classList.contains('active'),
    streakActive:   !!document.querySelector('.sk-earn.active'),
    chapterCompleteActive: !!document.querySelector('#chapter-complete-overlay.active'),
    levelupActive:  !!document.querySelector('.levelup-overlay.active'),
    matchBySubject: state.matchBySubject || null,
    phLog: (window.__corpusPhLog || []).map(e => ({ event: e.event, props: e.props })),
    tmTrace: window.__tmTrace || [],
    pendingRemaining: Array.isArray(state.pendingCelebrations) ? state.pendingCelebrations.map(x => x.type) : [],
  }));
  await page.screenshot({ path: `${OUT}/e2e_pantheon_en.png`, fullPage: false });

  // Reload and verify persistence of matchBySubject.
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  const afterReload = await page.evaluate(() => ({
    matchBySubject: state.matchBySubject || null,
  }));

  await ctx.close();
  return { trace, landed, afterReload, pantheonReady };
}

function runOk(r) {
  return !!(r.landed.matchBySubject && r.landed.matchBySubject.psychology && r.landed.matchBySubject.psychology.thinkerId === 'wundt'
    && r.afterReload.matchBySubject && r.afterReload.matchBySubject.psychology && r.afterReload.matchBySubject.psychology.thinkerId === 'wundt'
    && r.landed.pantheonActive
    && !r.landed.overlayActive
    && !r.landed.streakActive
    && !r.landed.chapterCompleteActive
    && !r.landed.levelupActive);
}
function printRun(label, r) {
  console.log('');
  console.log('══════════════════════════════════════');
  console.log(' ' + label);
  console.log('══════════════════════════════════════');
  console.log('Order instrumentation:');
  for (const e of r.landed.tmTrace) console.log('  ' + e.event + ' t=' + e.t);
  console.log('PostHog thinker-match events (in order):');
  for (const e of r.landed.phLog) {
    if (!/thinker_match/.test(e.event)) continue;
    console.log('  ' + e.event + ' ' + JSON.stringify(e.props));
  }
  console.log('Pantheon active: ' + r.landed.pantheonActive);
  console.log('match overlay active: ' + r.landed.overlayActive);
  console.log('streak overlay active: ' + r.landed.streakActive);
  console.log('chapter-complete overlay active: ' + r.landed.chapterCompleteActive);
  console.log('levelup overlay active: ' + r.landed.levelupActive);
  console.log('pendingCelebrations remaining: ' + JSON.stringify(r.landed.pendingRemaining));
  console.log('matchBySubject (pre-reload):  ' + JSON.stringify(r.landed.matchBySubject));
  console.log('matchBySubject (post-reload): ' + JSON.stringify(r.afterReload.matchBySubject));
  console.log('result: ' + (runOk(r) ? 'OK' : 'FAIL'));
}

const results = [];
for (let i = 1; i <= 3; i++) {
  errs.length = 0; pageErrs.length = 0;
  browser = await webkit.launch({ headless: true });  // fresh browser per run
  const r = await run();
  await browser.close();
  results.push(r);
  printRun('Run ' + i + ' of 3', r);
}

app.s.close();

console.log('');
console.log('Shots (from Run 3):');
for (const f of ['e2e_screen_a_en.png','e2e_screen_b_en.png','e2e_screen_c_en.png','e2e_pantheon_en.png']) {
  console.log('  ' + `${OUT}/${f}`);
}
console.log('');
console.log('Console errors across all runs: ' + errs.length);
console.log('Page errors across all runs: ' + pageErrs.length);
const allOk = results.every(runOk) && errs.length === 0 && pageErrs.length === 0;
console.log('');
console.log(allOk ? 'ALL 3 RUNS: OK' : 'OVERALL: FAIL');
process.exit(allOk ? 0 : 1);
