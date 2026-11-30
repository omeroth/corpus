// Nav regression shots: bonus tap → reader → X → return.
// EN + HE, premium + free.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = '/tmp/nav-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(lang, { subject = 'economics', lastBonus = null, isPaid = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push('[con.err]'+m.text().slice(0,180)); });
  await page.addInitScript((args) => {
    const { l, subject, lastBonus, isPaid } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject, lang:l,
      completedDays:{ 'economics-1-0':true },
      currentScreen:'home', isPaid,
      corpusBulb:{ level: 100, lastUpdated: Date.now() },
      lastBonus: lastBonus,
    }));
  }, { l: lang, subject, lastBonus, isPaid });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  await page.addStyleTag({ content: ':root { --safe-top: 48px; --safe-bottom: 34px; }' });
  await page.waitForTimeout(700);
  return { ctx, page, errors };
}

async function readState(page) {
  return page.evaluate(() => ({
    screen: state.currentScreen,
    readerOrigin: state._readerOpenedFrom,
    bodyCls: document.body.className,
    topbarDisplay: getComputedStyle(document.getElementById('corpus-topbar')).display,
    navDisplay: getComputedStyle(document.getElementById('bottom-nav')).display,
  }));
}

for (const lang of ['en','he']) {
  for (const tier of ['paid','free']) {
    const isPaid = tier === 'paid';
    const tag = `${lang}_${tier}`;

    // Flow A: bonus tab → tap bonus → reader → X → library
    {
      const { ctx, page, errors } = await open(lang, { isPaid });
      await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/A1_library_${tag}.png`, fullPage: false });
      // Tap bonusEcon3
      await page.evaluate(() => { try { _openBonusLibraryChapter('economics', 'bonusEcon3'); } catch(_){} });
      await page.waitForTimeout(700);
      const after = await readState(page);
      console.log(`A2 ${tag} post-tap:`, JSON.stringify(after));
      await page.screenshot({ path: `${OUT}/A2_after_tap_${tag}.png`, fullPage: false });
      // Hit the X / readerGoBack
      await page.evaluate(() => { try { readerGoBack(); } catch(_){} });
      await page.waitForTimeout(500);
      const back = await readState(page);
      console.log(`A3 ${tag} after X:`, JSON.stringify(back));
      await page.screenshot({ path: `${OUT}/A3_after_X_${tag}.png`, fullPage: false });
      if (errors.length) console.log(`A errors ${tag}:`, errors.slice(0,5));
      await ctx.close();
    }

    // Flow B: Continue card → reader → X → home
    {
      const lb = { subject:'economics', weekId:'bonusEcon3', dayId:1, sectionIndex:0, at:Date.now() };
      const { ctx, page, errors } = await open(lang, { isPaid, lastBonus: lb });
      await page.evaluate(() => { try { goHome && goHome(); renderHome && renderHome(); } catch(_){} });
      await page.waitForTimeout(400);
      await page.evaluate(() => window.scrollTo(0,0));
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${OUT}/B1_home_${tag}.png`, fullPage: false });
      // Click Continue card's play button
      await page.evaluate(() => {
        const btn = document.querySelector('#continue-bonus-card .cb-continue-play');
        if (btn) btn.click();
      });
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/B2_after_continue_${tag}.png`, fullPage: false });
      const after = await readState(page);
      console.log(`B2 ${tag}:`, JSON.stringify(after));
      await page.evaluate(() => { try { readerGoBack(); } catch(_){} });
      await page.waitForTimeout(400);
      const back = await readState(page);
      console.log(`B3 ${tag}:`, JSON.stringify(back));
      await page.screenshot({ path: `${OUT}/B3_after_X_${tag}.png`, fullPage: false });
      if (errors.length) console.log(`B errors ${tag}:`, errors.slice(0,5));
      await ctx.close();
    }
  }
}
await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
