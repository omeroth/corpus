import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = '/tmp/fix2-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(lang, { lastBonus = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, lb } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject','economics');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject:'economics', lang:l,
      completedDays:{ 'economics-1-0':true },
      currentScreen:'home', isPaid:true,
      corpusBulb:{level:100,lastUpdated:Date.now()},
      lastBonus: lb,
    }));
  }, { l: lang, lb: lastBonus });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  await page.addStyleTag({ content: ':root { --safe-top: 47px; --safe-bottom: 34px; }' });
  await page.waitForTimeout(700);
  // Trigger topbar measurement
  await page.evaluate(() => { try { _hvMeasureTopbar(); } catch(_){} });
  await page.waitForTimeout(150);
  return { ctx, page };
}

for (const lang of ['en','he']) {
  // 1) Home WITH continue
  {
    const lb = { subject:'economics', weekId:'bonusEcon3', dayId:1, sectionIndex:0, at:Date.now() };
    const { ctx, page } = await open(lang, { lastBonus: lb });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/home_with_continue_${lang}.png`, fullPage: false });
    await ctx.close();
  }
  // 2) Home WITHOUT continue
  {
    const { ctx, page } = await open(lang, {});
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/home_no_bonus_${lang}.png`, fullPage: false });
    await ctx.close();
  }
  // 3) Brain button tap → library
  {
    const lb = { subject:'economics', weekId:'bonusEcon3', dayId:1, sectionIndex:0, at:Date.now() };
    const { ctx, page } = await open(lang, { lastBonus: lb });
    await page.waitForTimeout(300);
    await page.evaluate(() => { try { _brainButtonAction(); } catch(_){} });
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => ({ screen: state.currentScreen }));
    console.log(`${lang} after brain tap:`, JSON.stringify(info));
    await page.screenshot({ path: `${OUT}/brain_tap_${lang}.png`, fullPage: false });
    await ctx.close();
  }
}
await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
