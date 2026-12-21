// Regression test for the IR completion handoff. Previously (after 2bb5a7f)
// the handoff into legacy quiz_summary inherited body.on-ireader + the
// IR's clamp on #reader-btn-bar, so the "Perfect dialogue! → Complete
// Dialogue" CTA was invisible and the user was stuck.
//
// For each subject × days [1, 2, 7]:
//   1. Open day via force_interactive (routes to _irOpen).
//   2. Jump to the day's final (handoff-triggering) step so the v2 engine
//      routes into the legacy quiz_summary. The old engine exposed
//      ctx.onFinish; the v2 engine drives completion through the step
//      loop instead (wrap/reward/week/complete kinds throw _handoff).
//   3. Assert #reader-btn-bar is visible + non-empty + contains a
//      tappable "Complete Dialogue" button.
//   4. Click it and assert the flow continues to dc-stats + card.
//   5. Open the NEXT day via force_interactive.
//   6. Assert no stale "Complete Dialogue" button on IR's first step.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/ir_ab/handoff`;
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8' };
const srv = (root) => new Promise(r => {
  const s = createServer(async (req, res) => {
    try { let p = decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); }
    catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); }
  });
  s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
});
const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });

async function newCtx() {
  const ctx = await browser.newContext({ viewport:{ width:393, height:852 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, ignoreHTTPSErrors:true });
  await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status:200, contentType:'text/javascript', body:'/* blocked */' }));
  await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status:200, contentType:'application/json', body:'{}' }));
  await ctx.route('**/corpusapp.io/version.json*', r => r.fulfill({ status:200, contentType:'application/json', body:'{"version":"2.1.3"}' }));
  await ctx.addInitScript(() => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{
      Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})},
      App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})},
      StatusBar:{setStyle:async()=>({})},
      CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })},
      SocialLogin:{ initialize:async()=>({}), login:async()=>({}), logout:async()=>({}) },
    }};
    window.posthog = { __loaded:true, init:()=>{}, register:()=>{}, capture:()=>{}, identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{},set_once:()=>{}}, opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, onFeatureFlags:(cb)=>setTimeout(cb,10), getFeatureFlag:()=>undefined, isFeatureEnabled:()=>false, setPersonProperties:()=>{} };
  });
  return ctx;
}

async function run(subject, dayId) {
  const ctx = await newCtx();
  const page = await ctx.newPage();
  const pageErrs = [];
  page.on('pageerror', e => pageErrs.push(String(e.message)));
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
  await page.evaluate(({ subject }) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang','en');
    localStorage.setItem('_ir_debug_mode', 'force_interactive');
  }, { subject });
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof window._irOpen === 'function' && typeof window.setAppLang === 'function', { timeout: 15000 });
  await page.evaluate(() => setAppLang('en'));
  await page.evaluate(() => { window._irFast = true; });

  // Open the day.
  await page.evaluate(async (d) => { await openReader(1, d, { entry: 'test' }); }, dayId);
  await page.waitForTimeout(500);

  // Seed a quiz-answered state so the summary has XP + accuracy to show.
  await page.evaluate(({ subject, dayId }) => {
    const key = subject + '-1-' + dayId;
    state.dayQuizFirstTry = state.dayQuizFirstTry || {};
    state.dayQuizFirstTry[key] = { 1: true, 2: true, 3: true };
    state.readerXP = 85;
  }, { subject, dayId });

  // Trigger the real handoff. Old engine: ctx.onFinish('complete'). New
  // engine: jump to the day's wrap step via _irJumpToStep (wrap throws
  // _handoff which routes through _handoffToLegacy).
  await page.evaluate(({ subject, dayId }) => {
    try {
      if (window._ctx && typeof window._ctx.onFinish === 'function'){
        window._ctx.onFinish('complete');
        return;
      }
      // v2 engine fallback: jump to the wrap step.
      var data = window['INTERACTIVE_' + subject.toUpperCase() + '_CH1'];
      var steps = data && data.days[dayId - 1] && data.days[dayId - 1].steps;
      if (!steps || !steps.length) return;
      var HANDOFF = new Set(['wrap','reward','week','complete']);
      var idx = steps.findIndex(function(s){ return HANDOFF.has(s.k); });
      if (idx >= 0 && typeof window._irJumpToStep === 'function') window._irJumpToStep(idx);
    } catch(e) { console.warn(e); }
  }, { subject, dayId });
  await page.waitForTimeout(1500);

  // Inspect the state of #reader-btn-bar on the summary.
  const summary = await page.evaluate(() => {
    const bb = document.getElementById('reader-btn-bar');
    const btn = bb && bb.querySelector('button, .btn, .nav-btn, [role="button"]');
    const rect = btn ? btn.getBoundingClientRect() : null;
    const isVisible = btn && getComputedStyle(btn).display !== 'none'
                        && getComputedStyle(btn).visibility !== 'hidden'
                        && (rect ? rect.height > 0 && rect.width > 0 : false);
    return {
      bbExists: !!bb,
      bbDisplay: bb ? getComputedStyle(bb).display : null,
      bbInlineDisplay: bb ? bb.style.display : null,
      bbHasChildren: bb ? bb.children.length : 0,
      btnText: btn ? (btn.textContent || '').trim().slice(0, 60) : null,
      btnVisible: !!isVisible,
      btnRect: rect ? { top: Math.round(rect.top), h: Math.round(rect.height), w: Math.round(rect.width) } : null,
      bodyClasses: document.body.className,
      readerVisible: (() => {
        const sr = document.getElementById('screen-reader');
        return sr && getComputedStyle(sr).display !== 'none';
      })(),
    };
  });
  const summaryShot = `${OUT}/handoff_${subject}_d${dayId}_summary.png`;
  await page.screenshot({ path: summaryShot, fullPage: false });

  // Tap it and verify flow continues (dc-stats or thinker-card open).
  let afterTap = null;
  if (summary.btnVisible) {
    await page.evaluate(() => {
      const bb = document.getElementById('reader-btn-bar');
      const btn = bb && bb.querySelector('button, .btn, .nav-btn, [role="button"]');
      if (btn) btn.click();
    });
    await page.waitForTimeout(1200);
    afterTap = await page.evaluate(() => {
      const mc = document.getElementById('modal-complete');
      const dcStats = document.querySelector('#modal-complete .dc-stats-screen');
      return {
        modalCompleteActive: !!(mc && mc.classList.contains('active')),
        dcStatsVisible: !!(dcStats && getComputedStyle(dcStats).display !== 'none'),
        completedDays: Object.keys(state.completedDays || {}),
      };
    });
  }

  // Dismiss modal-complete (simulate the user tapping through to home),
  // then open the NEXT day and check that NO stale finish button leaks.
  await page.evaluate(() => {
    try {
      const mc = document.getElementById('modal-complete'); if (mc) mc.classList.remove('active');
      state.pendingCelebrations = [];
      if (typeof showScreen === 'function') showScreen('home');
    } catch(_){}
  });
  await page.waitForTimeout(250);
  // Decide the next day to open: dayId+1 if < 7, else wrap to 1.
  const nextDay = dayId < 7 ? dayId + 1 : 1;
  await page.evaluate(async (d) => { await openReader(1, d, { entry: 'test' }); }, nextDay);
  await page.waitForTimeout(600);
  const nextOpen = await page.evaluate(() => {
    const ir = document.getElementById('screen-ireader');
    const bb = document.getElementById('reader-btn-bar');
    const bbVis = bb && getComputedStyle(bb).display !== 'none';
    const hasFinish = !!(bb && /Complete Dialogue/i.test(bb.textContent || ''));
    return { irActive: !!(ir && ir.classList.contains('active')), bbVisible: !!bbVis, bbHasFinishText: hasFinish };
  });
  const nextShot = `${OUT}/handoff_${subject}_d${dayId}_next_d${nextDay}_firststep.png`;
  await page.screenshot({ path: nextShot, fullPage: false });

  await ctx.close();
  return { summary, afterTap, nextOpen, pageErrs, summaryShot, nextShot };
}

const matrix = [
  ['philosophy', 1], ['philosophy', 2], ['philosophy', 7],
  ['psychology', 1], ['psychology', 2], ['psychology', 7],
  ['economics',  1], ['economics',  2], ['economics',  7],
];

const results = [];
for (const [subject, dayId] of matrix) {
  console.log(`\n=== ${subject} d${dayId} ===`);
  const r = await run(subject, dayId);
  results.push({ subject, dayId, ...r });
  console.log(` summary: bbInline="${r.summary.bbInlineDisplay}" bbDisplay=${r.summary.bbDisplay} bbChildren=${r.summary.bbHasChildren} btnText="${r.summary.btnText}" btnVisible=${r.summary.btnVisible}`);
  console.log(` afterTap: ${JSON.stringify(r.afterTap)}`);
  console.log(` nextOpen: ${JSON.stringify(r.nextOpen)}`);
  if (r.pageErrs.length) console.log(' pageErrs:', r.pageErrs.slice(0,3));
}

await browser.close(); app.s.close();

console.log('\n=== assertions ===');
let allOk = true;
for (const r of results) {
  const key = `${r.subject}/d${r.dayId}`;
  // 1. Summary button visible + non-empty + tappable
  const sum = r.summary;
  const sumOk = sum.bbExists && sum.bbHasChildren > 0 && sum.btnVisible && /Complete Dialogue/i.test(sum.btnText || '');
  // 2. Tapping advanced to dc-stats / modal-complete
  const flowOk = r.afterTap && (r.afterTap.modalCompleteActive || r.afterTap.dcStatsVisible);
  // 3. Next day's IR first step has no stale finish button
  const nextOk = r.nextOpen.irActive && !r.nextOpen.bbVisible && !r.nextOpen.bbHasFinishText;
  const ok = sumOk && flowOk && nextOk && r.pageErrs.length === 0;
  console.log(`${key}: ${ok ? 'OK' : 'FAIL'}  summary=${sumOk} flow=${flowOk} next=${nextOk} pageErrs=${r.pageErrs.length}`);
  if (!ok) allOk = false;
}
process.exit(allOk ? 0 : 1);
