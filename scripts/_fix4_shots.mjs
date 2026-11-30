import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const OUT = '/tmp/fix4-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join('/Users/omeroth/CORPUS/www',p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(lang, { subject = 'economics' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, subject } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject, lang:l,
      completedDays:{},
      currentScreen:'home', isPaid:false,
      corpusBulb:{level:1,lastUpdated:Date.now()},
    }));
  }, { l: lang, subject });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  await page.addStyleTag({ content: ':root { --safe-top: 47px; --safe-bottom: 34px; }' });
  await page.waitForTimeout(800);
  return { ctx, page };
}

async function openAndExpand(lang, subject, weekId) {
  const { ctx, page } = await open(lang, { subject });
  await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
  await page.waitForTimeout(500);
  const r = await page.evaluate((args) => {
    const { subj, wk } = args;
    const wrap = document.querySelector('.bl-card-wrap[data-bl-week="' + wk + '"]');
    if (!wrap) return { ok: false, reason: 'noWrap' };
    const top = wrap.querySelector('.bl-card-top');
    if (top) top.click();
    return { ok: true, openW: _blcOpenWeekId, stateSubj: state.subject };
  }, { subj: subject, wk: weekId });
  console.log(`${lang} expand ${subject}/${weekId}:`, JSON.stringify(r));
  await page.waitForTimeout(700);
  await page.evaluate((wk) => {
    const wrap = document.querySelector('.bl-card-wrap[data-bl-week="' + wk + '"]');
    if (wrap) {
      const rect = wrap.getBoundingClientRect();
      window.scrollTo(0, Math.max(0, (window.scrollY || 0) + rect.top - 120));
    }
  }, weekId);
  await page.waitForTimeout(300);
  return { ctx, page };
}

// 1) Open one bonus per subject, each a different language half.
const subjects = [
  { subject: 'philosophy', weekId: 'bonus3',     tag: 'philosophy' },
  { subject: 'economics',  weekId: 'bonusEcon3', tag: 'economics' },
  { subject: 'psychology', weekId: 'bonusPsy2',  tag: 'psychology' },
];

for (const s of subjects) {
  for (const lang of ['en','he']) {
    // Use the OPPOSITE subject as the initial state so we exercise the
    // cross-subject open path.
    const other = s.subject === 'economics' ? 'philosophy' : 'economics';
    const { ctx, page } = await openAndExpand(lang, other, s.weekId);
    // Replace state.subject so we trigger the "foreign subject" path.
    // (The open script above set it to other, and _blcToggleCard
    // flipped it to the bonus's subject.)
    await page.screenshot({ path: `${OUT}/library_open_${s.tag}_${lang}.png`, fullPage: false });
    await ctx.close();
  }
}

// 2) Featured START → reader directly.
for (const lang of ['en','he']) {
  const { ctx, page } = await open(lang, { subject: 'economics' });
  await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
  await page.waitForTimeout(500);
  // Tap Featured START button.
  const r = await page.evaluate(() => {
    const btn = document.querySelector('.bl-featured [data-bl-ft-start]');
    if (!btn) return { ok: false, reason: 'noBtn' };
    btn.click();
    return { ok: true, screen: state.currentScreen };
  });
  console.log(lang, 'featured START →', JSON.stringify(r));
  await page.waitForTimeout(900);
  const r2 = await page.evaluate(() => ({ screen: state.currentScreen, bodyCls: document.body.className }));
  console.log(lang, 'after wait →', JSON.stringify(r2));
  await page.screenshot({ path: `${OUT}/newest_start_reader_${lang}.png`, fullPage: false });
  await ctx.close();
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
