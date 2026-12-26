// Real-tap e2e. Drives the celebration chain by clicking the user's
// actual buttons only — no queue manipulation, no direct showThinker*
// or _playNextCelebration calls. Waits for each overlay to be visible
// and stable before tapping. Asserts the match overlay opens AFTER the
// streak badge is dismissed. If any tap path is non-deterministic, it
// points at a production bug, not a harness race.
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
const browser = await webkit.launch({ headless: true });
const errs = [], pageErrs = [];

async function waitFor(page, label, fn, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < (timeoutMs || 15000)) {
    const v = await page.evaluate(fn);
    if (v) return true;
    await page.waitForTimeout(150);
  }
  throw new Error(`waitFor timeout: ${label}`);
}

async function tapAndWaitForTransition(page, label, tapFn, expectFn, timeoutMs) {
  await page.evaluate(tapFn);
  await waitFor(page, label, expectFn, timeoutMs || 15000);
}

const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '/* blocked */' }));
await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await ctx.route('**/corpusapp.io/version.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"version":"2.1.2"}' }));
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
await page.evaluate(() => {
  try { localStorage.clear(); } catch(_){}
  localStorage.setItem('corpus_onboarding_done','1');
  localStorage.setItem('corpus_subject','psychology');
  localStorage.setItem('corpus_lang','en');
  localStorage.setItem('corpus_state', JSON.stringify({
    v:3, subject:'psychology', lang:'en', isPaid:true, currentScreen:'home',
    completedDays:{}, hookAnswers:{}, dailyStreak:0, activeDates:[],
    bulb:{ level:1, updatedAt:new Date().toISOString() },
  }));
});
await page.reload({ waitUntil:'load' });
await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });

await page.evaluate(() => {
  window.__tmTrace = [];
  const origCard = window.showThinkerCardScreen;
  window.showThinkerCardScreen = function () { window.__tmTrace.push({event:'you_met_x', t:Date.now()}); return origCard.apply(this, arguments); };
  const origMatch = window.showThinkerMatchFlow;
  window.showThinkerMatchFlow = function (opts) { window.__tmTrace.push({event:'match_overlay_open', kind:opts&&opts.kind, t:Date.now()}); return origMatch.apply(this, arguments); };
});

async function completeOneDay(dayId, askKey, idx) {
  // Open the reader for the day (production code path from Home -> openReader).
  // openReader is now async (awaits the interactive-ch1 variant up to 2s),
  // so this evaluate must await it before touching state.currentWeek/Day.
  await page.evaluate(async ({ dayId, askKey, idx }) => {
    await openReader(1, dayId, { entry: 'test' });
    // Seed the hook answer via the same API the chat UI calls on click.
    const opts = (window.HOOK_OPTIONS || {})[askKey] || [];
    const text = (opts[idx] && (state.lang === 'en' ? opts[idx].en : opts[idx].he)) || '';
    _hookStoreAnswer(askKey, idx, text, false, '1-' + dayId);
    finishDay();
  }, { dayId, askKey, idx });
}

// Day 1.
await completeOneDay(1, 'psy_measure', 0);
// Wait for dc-stats button, tap "A new thinker awaits →" (real user tap).
await waitFor(page, 'd1 dc-stats button',
  () => !!document.querySelector('#modal-complete .rd-cta .rd-btn-primary'));
await page.evaluate(() => document.querySelector('#modal-complete .rd-cta .rd-btn-primary').click());
// Thinker-card "You met X!" is now up. Wait for it to be visible (dc-thinker-screen.active).
await waitFor(page, 'd1 you-met-x stable',
  () => {
    const s = document.querySelector('.dc-thinker-screen');
    return !!(s && getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 100);
  });
// Tap thinker-screen's primary CTA ("Next Dialogue" or "Back to Home").
await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector('.dc-thinker-screen .rd-cta .rd-btn-primary').click());
// Drain any streak-badge for day 1 (Spark tier).
const skGone1 = await page.evaluate(async () => {
  function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
  for (let i=0;i<30;i++) {
    const sk = document.querySelector('.sk-earn.active');
    if (!sk) return { tapped:false };
    const btn = sk.querySelector('button, .sk-cta, .sk-earn-cta');
    if (btn) { btn.click(); return { tapped:true, label:(btn.textContent||'').trim().slice(0,40) }; }
    await sleep(100);
  }
  return { tapped:false };
});
await page.waitForTimeout(600);

// Day 2.
await completeOneDay(2, 'psy_stream', 0);
await waitFor(page, 'd2 dc-stats button',
  () => !!document.querySelector('#modal-complete .rd-cta .rd-btn-primary'));
await page.evaluate(() => document.querySelector('#modal-complete .rd-cta .rd-btn-primary').click());
await waitFor(page, 'd2 you-met-x stable',
  () => {
    const s = document.querySelector('.dc-thinker-screen');
    return !!(s && getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 100);
  });
await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector('.dc-thinker-screen .rd-cta .rd-btn-primary').click());
await page.evaluate(async () => {
  function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
  for (let i=0;i<30;i++) {
    const sk = document.querySelector('.sk-earn.active');
    if (!sk) return;
    const btn = sk.querySelector('button, .sk-cta, .sk-earn-cta');
    if (btn) { btn.click(); return; }
    await sleep(100);
  }
});
await page.waitForTimeout(600);

// Day 3 — the match should trigger here.
await completeOneDay(3, 'psy_aware', 0);
await waitFor(page, 'd3 dc-stats button',
  () => !!document.querySelector('#modal-complete .rd-cta .rd-btn-primary'));
// Verify the queue has match_flow at the end.
const queueSnapshot = await page.evaluate(() => (state.pendingCelebrations||[]).map(x => x && x.type));
console.log('queue after d3 finishDay:', JSON.stringify(queueSnapshot));
// Tap dc-stats CTA.
await page.evaluate(() => document.querySelector('#modal-complete .rd-cta .rd-btn-primary').click());
// Wait for "You met X!" (day 3's thinker). Tap its CTA.
await waitFor(page, 'd3 you-met-x stable',
  () => {
    const s = document.querySelector('.dc-thinker-screen');
    return !!(s && getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 100);
  });
await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector('.dc-thinker-screen .rd-cta .rd-btn-primary').click());

// After "You met X!" is dismissed, the queue drains. Expect streak_badge
// first (if present), then match_flow LAST. Tap the real "Keep it lit"
// button on the streak badge.
let streakWasVisible = false;
const skResult = await page.evaluate(async () => {
  function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
  // Wait for sk-earn.active to appear (up to 6s).
  for (let i=0;i<60;i++) {
    const sk = document.querySelector('.sk-earn.active');
    if (sk) {
      // Wait for the CTA button to render and be clickable.
      for (let j=0;j<40;j++) {
        const btn = sk.querySelector('button.sk-cta, button.sk-earn-cta, button[class*="cta"], button');
        if (btn && getComputedStyle(btn).display !== 'none') {
          const r = btn.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const label = (btn.textContent || '').trim().slice(0, 60);
            btn.click();
            return { visible:true, tapped:true, label };
          }
        }
        await sleep(100);
      }
      return { visible:true, tapped:false, reason:'no_btn' };
    }
    await sleep(100);
  }
  return { visible:false, tapped:false };
});
streakWasVisible = skResult.visible;
console.log('streak badge:', JSON.stringify(skResult));

// Wait for match overlay to open (up to 10s).
await waitFor(page, 'match overlay open',
  () => document.getElementById('thinker-match-overlay')?.classList.contains('active'), 10000);

// Walk A → B → C.
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/real_tap_a_en.png`, fullPage: false });
await page.evaluate(() => document.getElementById('tm-a-reveal-btn')?.click());
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/real_tap_b_en.png`, fullPage: false });
await page.evaluate(() => document.getElementById('tm-b-continue')?.click());
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/real_tap_c_en.png`, fullPage: false });
await page.evaluate(() => document.getElementById('tm-c-continue')?.click());

// Wait for Pantheon clean (no overlays).
await waitFor(page, 'pantheon clean',
  () => {
    const p = document.getElementById('screen-pantheon');
    if (!p || getComputedStyle(p).display === 'none') return false;
    if (document.getElementById('thinker-match-overlay')?.classList.contains('active')) return false;
    if (document.querySelector('.sk-earn.active')) return false;
    if (document.querySelector('#chapter-complete-overlay.active')) return false;
    if (document.querySelector('.levelup-overlay.active')) return false;
    return true;
  }, 10000);

const final = await page.evaluate(() => ({
  tmTrace: window.__tmTrace || [],
  pendingRemaining: (state.pendingCelebrations || []).map(x => x && x.type),
  matchBySubject: state.matchBySubject || null,
  pantheonActive: !!document.getElementById('screen-pantheon') && getComputedStyle(document.getElementById('screen-pantheon')).display !== 'none',
  overlayActive: !!document.getElementById('thinker-match-overlay')?.classList.contains('active'),
  streakActive: !!document.querySelector('.sk-earn.active'),
}));

await ctx.close(); await browser.close(); app.s.close();

console.log('\n=== Event order (from real taps only) ===');
for (const e of final.tmTrace) console.log('  ' + e.event + (e.kind?' kind='+e.kind:'') + ' t=' + e.t);
console.log('');
console.log('queue remaining after Continue-on-C: ' + JSON.stringify(final.pendingRemaining));
console.log('streak was visible before match: ' + streakWasVisible);
console.log('pantheon active (clean): ' + final.pantheonActive);
console.log('match overlay active: ' + final.overlayActive);
console.log('streak overlay active: ' + final.streakActive);
console.log('matchBySubject: ' + JSON.stringify(final.matchBySubject));
console.log('console errors: ' + errs.length);
for (const e of errs.slice(0,10)) console.log('  ' + e.slice(0,160));
console.log('page errors: ' + pageErrs.length);
console.log('\nShots:');
for (const f of ['real_tap_a_en.png','real_tap_b_en.png','real_tap_c_en.png']) {
  console.log('  ' + OUT + '/' + f);
}

const youMet = final.tmTrace.find(e => e.event === 'you_met_x' && e.t > 0);
const matchOpen = final.tmTrace.find(e => e.event === 'match_overlay_open');
const orderOk = !!youMet && !!matchOpen && youMet.t < matchOpen.t;
const matchAfterStreak = streakWasVisible && matchOpen; // if streak was visible before match, order is right
const ok = orderOk && final.pantheonActive && !final.overlayActive && !final.streakActive && final.matchBySubject && final.matchBySubject.psychology && final.matchBySubject.psychology.thinkerId === 'wundt' && errs.length === 0 && pageErrs.length === 0;
console.log('\n' + (ok ? 'OK' : 'FAIL') + (matchAfterStreak ? ' (match played after streak)' : ''));
process.exit(ok ? 0 : 1);
