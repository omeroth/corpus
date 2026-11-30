// Bonus library + 5-tab bottom bar screenshots.
// iPhone SE width (375×812), EN + HE, one shot per subject for the bar
// (verifies brain-icon tint recolors), plus the library in "All" and
// "Philosophy" filter states, plus one restored chapter opened.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/bonus_library_shots`;
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp' };
const srv = (root) => new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(root,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });

async function openCorpus({lang='en', subject='philosophy', seed={}} = {}) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, sub, seed } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done', '1');
    localStorage.setItem('corpus_walkthrough_done', '1');
    localStorage.setItem('corpus_subject', sub);
    localStorage.setItem('corpus_lang', l);
    const cd = seed.completedDays || {};
    const today = new Date();
    const activeDates = [];
    for (let i = 0; i < 12; i++) { const d=new Date(today); d.setDate(today.getDate()-i); activeDates.push(d.toISOString().slice(0,10)); }
    localStorage.setItem('corpus_state', JSON.stringify({
      v: 3, subject: sub, lang: l,
      completedDays: cd, framesExplainerSeen: true, streakIntroSeen: true,
      currentScreen: 'home', isPaid: seed.isPaid !== false, grandfathered: false,
      dailyStreak: 12, longestStreak: 12,
      activeDates, widgetInstalledKnown: false,
      bonusUnlockShown: { philosophy: true, economics: true, psychology: true },
      chapterCompleteShown: { 'philosophy-1': true, 'philosophy-2': true },
      pendingCelebrations: [],
      bonusNewBadge: seed.bonusNewBadge || {
        bonus2:     { firstShownAt: 0, dismissed: true, reason: 'auto' },
        bonus3:     { firstShownAt: 0, dismissed: false },
        bonusEcon2: { firstShownAt: 0, dismissed: true, reason: 'auto' },
        bonusPsy2:  { firstShownAt: 0, dismissed: true, reason: 'auto' },
      },
    }));
  }, { l: lang, sub: subject, seed });
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });
  return { ctx, page };
}

// 1) Bottom bar per subject — crop the bottom nav from a home shot.
for (const lang of ['en', 'he']) {
  for (const sub of ['philosophy', 'economics', 'psychology']) {
    const { ctx, page } = await openCorpus({ lang, subject: sub });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/bar_${sub}_${lang}.png`, clip: { x: 0, y: 720, width: 375, height: 92 } });
    await ctx.close();
  }
}

// 2) Library — All filter (EN + HE).
for (const lang of ['en', 'he']) {
  const { ctx, page } = await openCorpus({ lang });
  await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/library_all_${lang}.png`, fullPage: true });
  // Filter to philosophy
  await page.evaluate(() => {
    const chip = Array.from(document.querySelectorAll('.bl-chip')).find(c => c.getAttribute('data-filter') === 'philosophy');
    if (chip) chip.click();
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/library_philosophy_${lang}.png`, fullPage: true });
  await ctx.close();
}

// 3) Restored chapter opened — bonus1 (philosophy "Ethics and AI"), D1.
for (const lang of ['en', 'he']) {
  const { ctx, page } = await openCorpus({ lang });
  await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
  await page.waitForTimeout(400);
  await page.evaluate(() => { try { openReader('bonus1', 1); } catch(_){} });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/restored_bonus1_${lang}.png`, fullPage: true });
  await ctx.close();
}

await browser.close();
await new Promise(r => app.s.close(r));
console.log('done →', OUT);
