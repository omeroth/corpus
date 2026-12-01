import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const OUT = '/tmp/b3-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join('/Users/omeroth/CORPUS/www',p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });
for (const lang of ['en','he']) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.addInitScript((l) => {
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject','philosophy');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({ v:3, subject:'philosophy', lang:l, completedDays:{}, currentScreen:'home', isPaid:true, corpusBulb:{level:1, lastUpdated:Date.now()} }));
  }, lang);
  await p.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await p.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 10000 });
  await p.addStyleTag({ content: ':root { --safe-top: 47px; --safe-bottom: 34px; }' });
  await p.waitForTimeout(800);
  // Open bonus3 day 1 (Plato). Day 1 section 0 is 'idea' (Today's Idea).
  await p.evaluate(() => { try { openReader('bonus3', 1, { entry: 'shot' }); } catch(_){} });
  await p.waitForTimeout(1200);
  // The first screen is the Thinker Intro; click START to go to the idea.
  await p.evaluate(() => {
    const btn = document.querySelector('#thinker-intro .btn-reader-next, #thinker-intro .cc-a, #thinker-intro button, .thinker-intro-start');
    if (btn) btn.click();
  });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}/bonus3_d1_idea_${lang}.png`, fullPage: false });
  await ctx.close();
}
await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
