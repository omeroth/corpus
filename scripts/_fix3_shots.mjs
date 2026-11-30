import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const OUT = '/tmp/fix3-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join('/Users/omeroth/CORPUS/www',p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(lang, { subject = 'economics', native = false, lastBonus = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, subject, native, lb } = args;
    window.Capacitor = {
      isNativePlatform: () => !!native,
      getPlatform: () => native ? 'ios' : 'web',
      Plugins: { Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} },
    };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject, lang:l,
      completedDays:{},
      currentScreen:'home', isPaid:false,
      dailyStreak:0, xp:0,
      corpusBulb:{level:1,lastUpdated:Date.now()},
      lastBonus: lb,
    }));
  }, { l: lang, subject, native, lb: lastBonus });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  if (native) {
    // Emulate iOS AppDelegate safe-area injection (iPhone 15 Pro insets).
    await page.evaluate(() => {
      const r = document.documentElement;
      r.style.setProperty('--ios-safe-top', '59px');
      r.style.setProperty('--ios-safe-bottom', '34px');
      r.style.setProperty('--ios-safe-left', '0px');
      r.style.setProperty('--ios-safe-right', '0px');
    });
  } else {
    await page.addStyleTag({ content: ':root { --safe-top: 47px; --safe-bottom: 34px; }' });
  }
  await page.waitForTimeout(900);
  return { ctx, page };
}

// 1) Library on economics (Newest + colored chips).
for (const lang of ['en','he']) {
  const { ctx, page } = await open(lang, { subject: 'economics' });
  await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/library_economics_${lang}.png`, fullPage: false });
  await ctx.close();
}

// 2) Library on psychology.
for (const lang of ['en','he']) {
  const { ctx, page } = await open(lang, { subject: 'psychology' });
  await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/library_psychology_${lang}.png`, fullPage: false });
  await ctx.close();
}

// 3) Reader with +/- capsule on the side.
for (const lang of ['en','he']) {
  const { ctx, page } = await open(lang, { subject: 'economics' });
  await page.evaluate(() => { try { openReader('bonusEcon3', 0, { entry:'shot' }); } catch(_){} });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/reader_ts_${lang}.png`, fullPage: false });
  await ctx.close();
}

// 4) Home in NATIVE emulation — verify no gap at top.
for (const lang of ['en','he']) {
  const { ctx, page } = await open(lang, { subject: 'economics', native: true, lastBonus: { subject:'economics', weekId:'bonusEcon3', dayId:0, sectionIndex:0, at:Date.now() } });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  // Log the diagnostic numbers requested.
  const nums = await page.evaluate(() => {
    const tb = document.getElementById('corpus-topbar');
    const first = document.querySelector('#screen-home .scroll-content > *:not([style*="display:none"])');
    return {
      tbRect: tb.getBoundingClientRect().toJSON(),
      firstRect: first && first.getBoundingClientRect().toJSON(),
      tbMeasured: getComputedStyle(document.documentElement).getPropertyValue('--corpus-tb-measured').trim(),
    };
  });
  console.log(`${lang} native:`, JSON.stringify(nums));
  await page.screenshot({ path: `${OUT}/home_native_${lang}.png`, fullPage: false });
  await ctx.close();
}

// 5) A bonus3 page (philosophy bonus).
for (const lang of ['en','he']) {
  const { ctx, page } = await open(lang, { subject: 'philosophy' });
  await page.evaluate(() => { try { openReader('bonus3', 1, { entry:'shot' }); } catch(_){} });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/bonus3_reader_${lang}.png`, fullPage: false });
  await ctx.close();
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
