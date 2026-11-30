// Unified top bar + floating bottom nav screenshots across all 5 tabs.
// Captures at 375×812 and 393×852 in EN + HE, logged out (guest) so the
// Profile tab shows the Sign in / Create account row.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/unified_bars_shots`;
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function openCorpus({lang, width, subject='philosophy'}) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, sub } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject', sub);
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject: sub, lang: l,
      completedDays:{ 'philosophy-1-0': true },
      currentScreen:'home', isPaid:false, grandfathered:false,
      dailyStreak: 12, longestStreak: 12, xp: 240,
      activeDates: [],
      bonusUnlockShown: { philosophy: true, economics: true, psychology: true },
      pendingCelebrations: [],
      bonusNewBadge: {
        bonus2:     { firstShownAt: 0, dismissed: true, reason: 'auto' },
        bonus3:     { firstShownAt: 0, dismissed: false },
        bonusEcon2: { firstShownAt: 0, dismissed: true, reason: 'auto' },
        bonusPsy2:  { firstShownAt: 0, dismissed: true, reason: 'auto' },
      },
    }));
  }, { l: lang, sub: subject });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('bnav-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.addStyleTag({ content: `:root { --safe-top: 48px; --safe-bottom: 34px; }` });
  return { ctx, page };
}

const screens = [
  { tab:'home',           go: 'goHome' },
  { tab:'bonus-library',  go: 'showBonusLibraryScreen' },
  { tab:'streak',         go: 'showStreakScreen' },
  { tab:'pantheon',       go: 'showPantheonScreen' },
  { tab:'profile',        go: 'showProfileScreen' },
];

for (const lang of ['en','he']) {
  for (const width of [375, 393]) {
    for (const s of screens) {
      const { ctx, page } = await openCorpus({ lang, width });
      await page.evaluate((fn) => { try { window[fn](); } catch(_){} }, s.go);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/${s.tab}_${width}_${lang}.png`, fullPage: false });
      await ctx.close();
    }
  }
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
