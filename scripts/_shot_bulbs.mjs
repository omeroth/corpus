// Screenshot sweep for the daily-bulb UI — home 2/1/0, popover, and
// the daily_limit paywall. EN + HE. Writes 10 PNGs to /tmp/.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json'};
const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}});
await new Promise(r=>s.listen(0,'127.0.0.1',r));
const port = s.address().port;
const browser = await webkit.launch({ headless:true });

async function freshFreePage(lang) {
  const ctx = await browser.newContext({ viewport:{width:393,height:852}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  await ctx.addInitScript(({lang}) => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.posthog = { capture:()=>{}, identify:()=>{}, reset:()=>{}, register:()=>{}, people:{set:()=>{}}, onFeatureFlags:()=>{}, isFeatureEnabled:()=>false, getFeatureFlag:()=>undefined };
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({installed:false,supported:true})}, LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),schedule:async()=>({notifications:[]}),cancel:async()=>({}),getPending:async()=>({notifications:[]})}}};
    try{localStorage.setItem('corpus_onboarding_done','1');localStorage.setItem('_corpus_debug','1');localStorage.setItem('corpus_lang',lang);}catch(_){}
  }, {lang});
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => typeof setAppLang==='function' && typeof renderHome==='function' && typeof _cbRenderBulbPill==='function');
  await page.evaluate((lang) => {
    state.isPaid = false; state.grandfathered = false; state.subscription = null;
    state.subscriptionOptimistic = null;
    state.completedDays = {};
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    setAppLang(lang);
    if (typeof setSubject === 'function') setSubject('philosophy');
  }, lang);
  return { ctx, page };
}

async function shot(name, lang, prepFn) {
  const { ctx, page } = await freshFreePage(lang);
  await page.evaluate((count) => {
    state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count };
    _cbLastRendered = null;
    renderHome(); showScreen('home');
  }, prepFn);
  await page.waitForTimeout(700);
  const out = `/tmp/shot_${name}_${lang}.png`;
  await page.screenshot({ path: out, fullPage: false });
  console.log(`${lang} ${name} → ${out}`);
  await ctx.close();
}

// Home 2 / 1 / 0
for (const lang of ['en', 'he']) {
  await shot('bulbs_2', lang, 0);
  await shot('bulbs_1', lang, 1);
  await shot('bulbs_0', lang, 2);
}

// Popover
for (const lang of ['en', 'he']) {
  const { ctx, page } = await freshFreePage(lang);
  await page.evaluate(() => {
    state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count: 1 };
    _cbLastRendered = null;
    renderHome(); showScreen('home');
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => _cbOpenPopover());
  await page.waitForTimeout(400);
  const out = `/tmp/shot_bulbs_popover_${lang}.png`;
  await page.screenshot({ path: out, fullPage: false });
  console.log(`${lang} popover → ${out}`);
  await ctx.close();
}

// Daily_limit paywall
for (const lang of ['en', 'he']) {
  const { ctx, page } = await freshFreePage(lang);
  await page.evaluate(() => {
    state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count: 2 };
    state.completedDays = {};
    window.goHome = function () {};
    openReader(1, 3, { entry: 'test' });
  });
  await page.waitForTimeout(700);
  const out = `/tmp/shot_dc_paywall_${lang}.png`;
  await page.screenshot({ path: out, fullPage: false });
  console.log(`${lang} dc paywall → ${out}`);
  await ctx.close();
}

await browser.close();
s.close();
