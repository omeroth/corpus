// Screenshots for the device-test fixes on top of the Continue-bonus commit.
// Captures EN + HE for:
//   home_bonus_banner_{lang}.png — Home with the orange bonus banner only
//                                  (no lastBonus, bulb in the top bar)
//   home_continue_{lang}.png     — Home with the Continue bonus card only
//                                  (lastBonus set, orange banner hidden,
//                                  card sized like the chapter banner)
//   library_mid_{lang}.png       — library scrolled mid-list with the
//                                  subject headers flush under the top
//                                  bar and no sheet peeking at the bottom
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = '/tmp/ui-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

// isPaid defaults to FALSE so the bulb pill renders — paid/trial users
// don't see the bulb by design (_cbShouldShow). Pass { isPaid: true } to
// opt out.
async function open(lang, { subject = 'economics', lastBonus = null, isPaid = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, subject, lastBonus, isPaid } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject: subject, lang:l,
      completedDays:{ 'philosophy-1-0': true, 'economics-1-0': true, 'psychology-1-0': true },
      currentScreen:'home', isPaid: isPaid,
      dailyStreak:5, xp:180, activeDates:[],
      corpusBulb:{ level: 100, lastUpdated: Date.now() },
      bonusUnlockShown:{ philosophy:true, economics:true, psychology:true },
      pendingCelebrations:[],
      lastBonus: lastBonus,
      bonusNewBadge:{
        bonus2:     { firstShownAt:0, dismissed:true, reason:'auto' },
        bonus3:     { firstShownAt:0, dismissed:true, reason:'auto' },
        bonusEcon2: { firstShownAt:0, dismissed:true, reason:'auto' },
        bonusEcon3: { firstShownAt:0, dismissed:false },
        bonusPsy2:  { firstShownAt:0, dismissed:true, reason:'auto' },
      },
    }));
  }, { l: lang, subject, lastBonus, isPaid });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  await page.addStyleTag({ content: ':root { --safe-top: 48px; --safe-bottom: 34px; }' });
  await page.waitForTimeout(600);
  // Trigger the top-bar measurement so sticky banners dock at the real
  // rendered top-bar height instead of the calc fallback.
  await page.evaluate(() => { try { _hvMeasureTopbar(); } catch(_){} });
  await page.waitForTimeout(150);
  return { ctx, page };
}

for (const lang of ['en','he']) {
  // 1) Home — no bonus in progress. Orange bonus banner is visible;
  //    bulb pill is in the top bar (free user).
  {
    const { ctx, page } = await open(lang, { subject: 'economics' });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/home_bonus_banner_${lang}.png`, fullPage: false });
    await ctx.close();
  }

  // 2) Home — bonus in progress. Continue card at top sized like the
  //    chapter banner, orange bonus banner hidden.
  {
    const lb = {
      subject: 'economics',
      weekId: 'bonusEcon3',
      dayId: 1,
      sectionIndex: 1,
      at: Date.now(),
    };
    const { ctx, page } = await open(lang, { subject: 'economics', lastBonus: lb });
    await page.evaluate(() => { try { goHome && goHome(); } catch(_){ } });
    await page.waitForTimeout(400);
    await page.evaluate(() => { try { renderHome(); } catch(_) {} });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/home_continue_${lang}.png`, fullPage: false });
    await ctx.close();
  }

  // 3) Bonus library — scrolled mid-list. Subject header should dock
  //    flush under the top bar; no stray sheet peeking at the bottom.
  {
    const { ctx, page } = await open(lang, { subject: 'economics' });
    await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_) {} });
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const sc = document.querySelector('#screen-bonus-library');
      if (sc) sc.scrollTop = 600;
      window.scrollTo(0, 600);
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/library_mid_${lang}.png`, fullPage: false });
    await ctx.close();
  }
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
