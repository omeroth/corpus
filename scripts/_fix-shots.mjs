// Screenshots for the batch-on-top-of-8048d3f fixes. Captures:
//   library_free_{en,he}.png   — free user, current bonuses open,
//                                library-only locked, economics first
//   bulb_sheet_{en,he}.png     — bulb sheet opened
//   picker_from_bonus_{en,he}  — subject picker opened on the Bonus tab
//   home_scrolled_{en,he}.png  — home mid-path with sticky header + popover
//   home_top_{en,he}.png       — home top (no empty gap)
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = '/tmp/fix-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(lang, { isPaid = true, subject = 'economics' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, isPaid, subject } = args;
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
      bonusUnlockShown:{ philosophy:true, economics:true, psychology:true },
      pendingCelebrations:[],
      bonusNewBadge:{
        bonus2:     { firstShownAt:0, dismissed:true, reason:'auto' },
        bonus3:     { firstShownAt:0, dismissed:false },
        bonusEcon2: { firstShownAt:0, dismissed:true, reason:'auto' },
        bonusEcon3: { firstShownAt:0, dismissed:false },
        bonusPsy2:  { firstShownAt:0, dismissed:true, reason:'auto' },
      },
    }));
  }, { l: lang, isPaid, subject });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  await page.addStyleTag({ content: ':root { --safe-top: 48px; --safe-bottom: 34px; }' });
  await page.waitForTimeout(500);
  return { ctx, page };
}

for (const lang of ['en','he']) {
  // 1) Library as FREE user — current bonuses open, library-only locked,
  //    Economics first (current subject).
  {
    const { ctx, page } = await open(lang, { isPaid: false, subject: 'economics' });
    await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/library_free_${lang}.png`, fullPage: false });
    await ctx.close();
  }

  // 2) Bulb sheet.
  {
    const { ctx, page } = await open(lang, { isPaid: false });
    await page.evaluate(() => { try { _cbOpenSheet('verifier'); } catch(_){} });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/bulb_sheet_${lang}.png`, fullPage: false });
    await ctx.close();
  }

  // 3) Subject picker opened on the Bonus tab.
  {
    const { ctx, page } = await open(lang, { subject: 'economics' });
    await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
    await page.waitForTimeout(300);
    await page.evaluate(() => { try { _hvToggleSubjectSheet(true); } catch(_){} });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/picker_from_bonus_${lang}.png`, fullPage: false });
    await ctx.close();
  }

  // 4) Home scrolled mid-path with sticky + popover visible.
  {
    const { ctx, page } = await open(lang, { subject: 'philosophy' });
    await page.waitForTimeout(500);
    // Open the popover on the first next-up node via the home render
    // path, then capture before any scroll fires the close handler.
    await page.evaluate(() => {
      try { renderHome(); } catch(_){}
    });
    await page.waitForTimeout(400);
    // Scroll into mid-chapter territory to show sticky banner docked.
    await page.evaluate(() => window.scrollTo(0, 220));
    await page.waitForTimeout(250);
    // Re-open the popover AFTER scroll so the handler doesn't close it.
    await page.evaluate(() => { try { _hvMaybeAutoOpenPopover(); } catch(_){} });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/home_scrolled_${lang}.png`, fullPage: false });
    await ctx.close();
  }

  // 5) Home top — no extra empty gap.
  {
    const { ctx, page } = await open(lang, { subject: 'philosophy' });
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${OUT}/home_top_${lang}.png`, clip: { x: 0, y: 0, width: 393, height: 500 } });
    await ctx.close();
  }
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
