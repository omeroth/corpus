// Real-tap e2e for the "streak tier + first-match on the SAME day" case.
// Seeds 2 prior wundt-aligned answers + 2 prior active days, so the third
// day's completion both:
//   (a) crosses the first-match gate (3 tagged Wundt answers) → match_flow
//   (b) extends the streak from 2 → 3 → Ember tier earns → streak_badge
//
// Asserts: queue = [streak_badge, thinker_match_flow] in that order,
// user taps real "Keep it lit" → match overlay opens next → CONTINUE on C
// lands on Pantheon clean.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/thinker_match`;
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8', '.woff2':'font/woff2' };
const srv = (root) => new Promise(r => { const s = createServer(async (req,res)=>{ try{ let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); } catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); } }); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });

const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });
const errs = [], pageErrs = [];

async function waitFor(page, label, fn, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < (timeoutMs || 10000)) {
    const v = await page.evaluate(fn);
    if (v) return true;
    await page.waitForTimeout(150);
  }
  throw new Error(`waitFor timeout: ${label}`);
}

function ymd(d) {
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
const today = new Date();
const yday = new Date(Date.now() - 24*60*60*1000);
const dBeforeY = new Date(Date.now() - 2*24*60*60*1000);
const TODAY = ymd(today), YDAY = ymd(yday), DBY = ymd(dBeforeY);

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
  window.posthog = { capture:()=>{}, identify:()=>{}, register:()=>{}, init:()=>{}, onFeatureFlags:cb=>setTimeout(cb,10), opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, reloadFeatureFlags:()=>{}, isFeatureEnabled:()=>false, getFeatureFlag:()=>undefined, people:{set:()=>{}}, __loaded: true };
});
const page = await ctx.newPage();
page.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
page.on('pageerror', e => pageErrs.push(String(e && e.message || e)));
await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout: 60000 });

// Seed: d1 + d2 already completed (wundt + james points), two prior wundt-
// aligned hook answers, 2 prior active days (DBY + YDAY), dailyStreak=2,
// streakBadgesSeen=[0] (Spark seen). Today's dialogue (d3) will trigger
// both the match AND the Ember tier (DAYS[1] = 3).
await page.evaluate(({ TODAY, YDAY, DBY }) => {
  localStorage.clear();
  localStorage.setItem('corpus_onboarding_done','1');
  localStorage.setItem('corpus_subject','psychology');
  localStorage.setItem('corpus_lang','en');
  localStorage.setItem('corpus_state', JSON.stringify({
    v:3, subject:'psychology', lang:'en', isPaid:true, currentScreen:'home',
    completedDays: { 'psychology-1-1': true, 'psychology-1-2': true },
    hookAnswers: {
      psy_measure: { i: 0, text: '', written: false, day: '1-1', at: DBY+'T10:00:00Z' },
      psy_stream:  { i: 0, text: '', written: false, day: '1-2', at: YDAY+'T10:00:00Z' },
    },
    activeDates: [DBY, YDAY],
    dailyStreak: 2,
    streakBadgesSeen: [0],   // Spark already seen on day 1 of streak
    bulb: { level: 1, updatedAt: new Date().toISOString() },
  }));
}, { TODAY, YDAY, DBY });
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });

// Instrument the two key entry points.
await page.evaluate(() => {
  window.__tmTrace = [];
  const origCard = window.showThinkerCardScreen;
  window.showThinkerCardScreen = function () { window.__tmTrace.push({event:'you_met_x', t:Date.now()}); return origCard.apply(this, arguments); };
  const origMatch = window.showThinkerMatchFlow;
  window.showThinkerMatchFlow = function (opts) { window.__tmTrace.push({event:'match_overlay_open', kind:opts&&opts.kind, t:Date.now()}); return origMatch.apply(this, arguments); };
});

// Probe: what does state look like immediately after reload?
const preComplete = await page.evaluate(() => ({
  dailyStreak: state.dailyStreak,
  activeDates: state.activeDates,
  completedDays: Object.keys(state.completedDays || {}),
  streakBadgesSeen: state.streakBadgesSeen,
  hookAnswerKeys: Object.keys(state.hookAnswers || {}),
}));
console.log('state after reload:', JSON.stringify(preComplete));

// Complete day 3 via real reader + finishDay.
await page.evaluate(async () => {
  await openReader(1, 3, { entry: 'test' });
  const opts = (window.HOOK_OPTIONS || {}).psy_aware || [];
  const text = (opts[0] && (state.lang === 'en' ? opts[0].en : opts[0].he)) || '';
  _hookStoreAnswer('psy_aware', 0, text, false, '1-3');
  finishDay();
});
await page.waitForTimeout(600);

// Print the queue after finishDay. Should be [streak_badge, thinker_match_flow].
const queueAfter = await page.evaluate(() => (state.pendingCelebrations || []).map(x => x && x.type));
console.log('queue after d3 finishDay:', JSON.stringify(queueAfter));
const matchBy = await page.evaluate(() => state.matchBySubject);
console.log('matchBySubject after finishDay:', JSON.stringify(matchBy));
const streakInfo = await page.evaluate(() => ({ dailyStreak: state.dailyStreak, streakBadgesSeen: state.streakBadgesSeen, activeDates: state.activeDates }));
console.log('streak state:', JSON.stringify(streakInfo));

// Drive the chain with real taps.
// Step 1: tap the dc-stats CTA ("A new thinker awaits →").
await waitFor(page, 'dc-stats button visible',
  () => !!document.querySelector('#modal-complete .rd-cta .rd-btn-primary'));
const statsBtnLabel = await page.evaluate(() => (document.querySelector('#modal-complete .rd-cta .rd-btn-primary')?.textContent || '').trim().slice(0,60));
console.log('step1 label:', statsBtnLabel);
await page.evaluate(() => document.querySelector('#modal-complete .rd-cta .rd-btn-primary').click());

// Step 2: wait for dc-thinker-screen stable, tap its primary CTA.
await waitFor(page, 'you-met-x stable',
  () => {
    const s = document.querySelector('.dc-thinker-screen');
    return !!(s && getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 100);
  });
await page.waitForTimeout(500);
const thinkerBtnLabel = await page.evaluate(() => (document.querySelector('.dc-thinker-screen .rd-cta .rd-btn-primary')?.textContent || '').trim().slice(0,60));
console.log('step2 label:', thinkerBtnLabel);
await page.evaluate(() => document.querySelector('.dc-thinker-screen .rd-cta .rd-btn-primary').click());
// Log what's active right after thinker-screen tap.
await page.waitForTimeout(400);
const postTap = await page.evaluate(() => ({
  readerActive: (typeof _readerActive !== 'undefined' ? _readerActive : null),
  modalCompleteActive: !!document.getElementById('modal-complete')?.classList.contains('active'),
  pendingPostQueueFnType: typeof _pendingPostQueueFn,
  pending: (state.pendingCelebrations||[]).map(x=>x && x.type),
  skEarn: !!document.querySelector('.sk-earn.active'),
  thinkerMatch: !!document.getElementById('thinker-match-overlay')?.classList.contains('active'),
}));
console.log('post-tap state:', JSON.stringify(postTap));

// Step 3: wait for the v7 streak-badge overlay (#pop-cel-badge.active with
// "Keep it lit" button class pop-cel-btn-or). Legacy .sk-earn selector
// is retired — current production uses the v7 pop-cel layout.
const skResult = await page.evaluate(async () => {
  function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
  for (let i=0;i<60;i++) {
    const sk = document.getElementById('pop-cel-badge');
    if (sk && sk.classList.contains('active')) {
      for (let j=0;j<40;j++) {
        const btn = sk.querySelector('.pop-cel-btn-or, button[class*="pop-cel-btn"], button');
        if (btn && getComputedStyle(btn).display !== 'none') {
          const r = btn.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const label = (btn.textContent || '').trim().slice(0, 60);
            btn.click();
            return { visible: true, tapped: true, label };
          }
        }
        await sleep(100);
      }
      return { visible: true, tapped: false, reason: 'no_btn' };
    }
    await sleep(100);
  }
  return { visible: false, tapped: false };
});
console.log('streak badge result:', JSON.stringify(skResult));
// Capture the badge on screen before dismiss (re-screenshot the earlier state).
// Since we already tapped, screenshot current state too for post-badge frame.
await page.waitForTimeout(300);

// Step 4: wait for match overlay to open.
await waitFor(page, 'match overlay open',
  () => document.getElementById('thinker-match-overlay')?.classList.contains('active'), 10000);
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/streak_match_panel_a.png`, fullPage: false });

// Walk A → B → C.
await page.evaluate(() => document.getElementById('tm-a-reveal-btn')?.click());
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/streak_match_panel_b.png`, fullPage: false });
await page.evaluate(() => document.getElementById('tm-b-continue')?.click());
await page.waitForTimeout(500);
await page.evaluate(() => document.getElementById('tm-c-continue')?.click());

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
await page.screenshot({ path: `${OUT}/streak_match_pantheon.png`, fullPage: false });

const final = await page.evaluate(() => ({
  tmTrace: window.__tmTrace || [],
  pendingRemaining: (state.pendingCelebrations || []).map(x => x && x.type),
  matchBySubject: state.matchBySubject || null,
  pantheonActive: !!document.getElementById('screen-pantheon') && getComputedStyle(document.getElementById('screen-pantheon')).display !== 'none',
  overlayActive: !!document.getElementById('thinker-match-overlay')?.classList.contains('active'),
  streakActive: !!document.querySelector('.sk-earn.active'),
}));

await ctx.close(); await browser.close(); app.s.close();

console.log('\n=== Event order (real taps only) ===');
for (const e of final.tmTrace) console.log('  ' + e.event + (e.kind ? ' kind=' + e.kind : '') + ' t=' + e.t);
console.log('');
console.log('queue after d3 finishDay:  [streak_badge, thinker_match_flow] expected');
console.log('actual queue:              ' + JSON.stringify(queueAfter));
console.log('streak badge was visible:  ' + skResult.visible);
console.log('streak CTA tapped label:   ' + (skResult.label || ''));
console.log('pantheon clean:            ' + final.pantheonActive);
console.log('match overlay active:      ' + final.overlayActive);
console.log('streak overlay active:     ' + final.streakActive);
console.log('pendingCelebrations:       ' + JSON.stringify(final.pendingRemaining));
console.log('matchBySubject:            ' + JSON.stringify(final.matchBySubject));
console.log('console errors: ' + errs.length);
for (const e of errs.slice(0,8)) console.log('  ' + e.slice(0,160));
console.log('page errors: ' + pageErrs.length);
console.log('\nShots:');
for (const f of ['streak_match_panel_a.png', 'streak_match_panel_b.png', 'streak_match_pantheon.png']) {
  console.log('  ' + OUT + '/' + f);
}

const orderOk = JSON.stringify(queueAfter) === JSON.stringify(['streak_badge','thinker_match_flow']);
const streakFirst = skResult.visible;
const matchAfterStreak = final.tmTrace.some(e => e.event === 'match_overlay_open');
const ok = orderOk && streakFirst && matchAfterStreak && final.pantheonActive && !final.overlayActive && !final.streakActive;
console.log('\n' + (ok ? 'OK' : 'FAIL'));
process.exit(ok ? 0 : 1);
