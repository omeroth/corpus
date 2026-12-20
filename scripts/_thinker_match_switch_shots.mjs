// Real-path switch variant. Seed a prior match (james @ 55) in
// state.matchBySubject, seed wundt-aligned hook answers + one wundt-
// aligned day completion that brings wundt past the 5-point lead gate,
// then finishDay → celebration queue → match overlay (switch variant).
// Screenshot Panel B switch in EN + HE.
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

async function boot(lang) {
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
  // Seed: ch1 d1 + d2 already completed (grants wundt + james points), two
  // wundt-aligned hook answers already stored, matchBySubject.psychology
  // pre-set to james@55 so the next tagged wundt answer can switch it.
  await page.evaluate((lang) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done', '1');
    localStorage.setItem('corpus_subject', 'psychology');
    localStorage.setItem('corpus_lang', lang);
    const completed = {};
    completed['psychology-1-1'] = true;
    completed['psychology-1-2'] = true;
    const hookAnswers = {
      psy_measure: { i: 0, text: 'Yes, like anything else', written: false, day: '1-1', at: '2026-12-18T10:00:00Z' },
      psy_stream:  { i: 0, text: 'One clear thought',       written: false, day: '1-2', at: '2026-12-18T10:30:00Z' },
    };
    const payload = {
      v:3, subject:'psychology', lang:lang, isPaid:true, currentScreen:'home',
      completedDays: completed, hookAnswers: hookAnswers,
      matchBySubject: { psychology: { thinkerId: 'james', pct: 55, at: '2026-12-15T10:00:00Z' } },
      dailyStreak:1, activeDates:[],
      bulb: { level: 1, updatedAt: new Date().toISOString() },
    };
    localStorage.setItem('corpus_state', JSON.stringify(payload));
  }, lang);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });
  return { ctx, page };
}

async function advanceCelebration(page) {
  return page.evaluate(() => {
    const tm = document.getElementById('thinker-match-overlay');
    if (tm && tm.classList.contains('active')) return { at: 'thinker-match' };
    const thinkerScreenBtn = document.querySelector('#dc-thinker-screen .rd-cta .rd-cta-primary, #dc-thinker-screen .rd-cta button');
    if (thinkerScreenBtn && getComputedStyle(thinkerScreenBtn).display !== 'none') { thinkerScreenBtn.click(); return { at: 'thinker-screen-clicked' }; }
    const statsBtn = document.querySelector('#modal-complete .rd-cta .rd-cta-primary, #modal-complete .rd-cta button');
    if (statsBtn && getComputedStyle(statsBtn).display !== 'none') { statsBtn.click(); return { at: 'stats-clicked' }; }
    return { at: 'idle' };
  });
}

const paths = [];
for (const lang of ['en','he']) {
  const { ctx, page } = await boot(lang);

  // Day 3: finish with psy_aware=0 (wundt +1, freud -1). James gets no
  // touch on d3. wundt now has 3 touches (measure, stream, aware), all +1
  // → pct = round(50 + 50*3/5) = 80. james has 2 touches (stream opt 0:
  // james -1; measure opt 0: no james lean). Actually psy_stream[0] has
  // james: -1 → james 1 touch at -1 → pct = round(50 + 50*(-1/3)) = 33.
  // wundt - james = 47 ≥ 5 → switch fires.
  await page.evaluate(() => {
    openReader(1, 3, { entry: 'test' });
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    _hookStoreAnswer('psy_aware', 0, (HOOK_OPTIONS.psy_aware[0] && (state.lang === 'en' ? HOOK_OPTIONS.psy_aware[0].en : HOOK_OPTIONS.psy_aware[0].he)) || '', false, '1-3');
    try { finishDay(); } catch (e) { console.error(e); }
  });
  await page.waitForTimeout(500);
  // Drive queue chain → match overlay.
  for (let i = 0; i < 12; i++) {
    const s = await advanceCelebration(page);
    if (s.at === 'thinker-match') break;
    await page.waitForTimeout(350);
  }

  const atMatch = await page.evaluate(() => !!document.getElementById('thinker-match-overlay')?.classList.contains('active'));
  if (!atMatch) {
    console.error('match overlay did not open for switch (lang=' + lang + ')');
    const d = await page.evaluate(() => ({
      matchBySubject: state.matchBySubject,
      pendingCelebrations: state.pendingCelebrations,
      hookAnswers: Object.keys(state.hookAnswers || {}),
      completed: Object.keys(state.completedDays || {}),
    }));
    console.log('dump:', JSON.stringify(d, null, 2));
  }

  // Switch skips Panel A — Panel B should already be visible.
  // Give the render a beat, then screenshot.
  await page.waitForTimeout(600);
  const shot = `${OUT}/switch_screen_b_${lang}.png`;
  await page.screenshot({ path: shot, fullPage: false });
  paths.push(shot);
  await ctx.close();
}

await browser.close(); app.s.close();
console.log('\nSwitch Panel B shots:');
for (const p of paths) console.log('  ' + p);
console.log('\nConsole errors: ' + errs.length);
for (const e of errs.slice(0, 20)) console.log('  ' + e.slice(0, 200));
console.log('Page errors: ' + pageErrs.length);
const ok = errs.length === 0 && pageErrs.length === 0 && paths.length === 2;
console.log(ok ? 'OK' : 'FAIL');
process.exit(ok ? 0 : 1);
