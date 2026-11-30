import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const OUT = '/tmp/fix5-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join('/Users/omeroth/CORPUS/www',p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(lang) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.addInitScript((l) => {
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject','economics');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({ v:3, subject:'economics', lang:l, completedDays:{}, currentScreen:'home', isPaid:false }));
  }, lang);
  await p.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await p.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  await p.addStyleTag({ content: ':root { --safe-top: 47px; --safe-bottom: 34px; }' });
  await p.waitForTimeout(800);
  return { ctx, page: p };
}

for (const lang of ['en','he']) {
  const { ctx, page } = await open(lang);
  // 0) Confirm start: Home, economics
  const start = await page.evaluate(() => ({ subj: state.subject, screen: state.currentScreen, pre: state._preBonusSubject || null }));
  console.log(`${lang} start:`, JSON.stringify(start));
  await page.screenshot({ path: `${OUT}/0_home_economics_${lang}.png`, fullPage: false });

  // 1) Open library, tap philosophy bonus3 → expansion
  await page.evaluate(() => showBonusLibraryScreen());
  await page.waitForTimeout(500);
  await page.evaluate(() => _blcToggleCard('philosophy', 'bonus3', { force: 'open' }));
  await page.waitForTimeout(600);
  const expanded = await page.evaluate(() => ({ subj: state.subject, pre: state._preBonusSubject || null }));
  console.log(`${lang} after expand:`, JSON.stringify(expanded));
  await page.screenshot({ path: `${OUT}/1_library_phil_open_${lang}.png`, fullPage: false });

  // 2) Open popover + tap START → reader
  await page.evaluate(() => {
    const n = document.querySelector('.bl-exp .hv-node-nextup') || document.querySelector('.bl-exp .hv-node');
    if (n) n.click();
  });
  await page.waitForTimeout(400);
  // Click popover START
  await page.evaluate(() => {
    const btn = document.querySelector('#blc-popover .hv-pop-btn');
    if (btn) btn.click();
  });
  await page.waitForTimeout(800);
  const inRdr = await page.evaluate(() => ({ subj: state.subject, pre: state._preBonusSubject || null, screen: state.currentScreen }));
  console.log(`${lang} in reader:`, JSON.stringify(inRdr));
  await page.screenshot({ path: `${OUT}/2_reader_phil_${lang}.png`, fullPage: false });

  // 3) X back → library
  await page.evaluate(() => { try { readerGoBack(); } catch(_){} });
  await page.waitForTimeout(600);
  const backLib = await page.evaluate(() => ({ subj: state.subject, pre: state._preBonusSubject || null, screen: state.currentScreen }));
  console.log(`${lang} after X to library:`, JSON.stringify(backLib));
  await page.screenshot({ path: `${OUT}/3_library_after_x_${lang}.png`, fullPage: false });

  // 4) Go home via bottom nav
  await page.evaluate(() => { try { goHome(); } catch(_){} });
  await page.waitForTimeout(500);
  const atHome = await page.evaluate(() => ({ subj: state.subject, pre: state._preBonusSubject || null, screen: state.currentScreen, htmlCls: document.documentElement.className }));
  console.log(`${lang} at home:`, JSON.stringify(atHome));
  await page.screenshot({ path: `${OUT}/4_home_after_bonus_${lang}.png`, fullPage: false });

  await ctx.close();
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
