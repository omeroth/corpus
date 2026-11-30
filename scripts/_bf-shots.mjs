// Screenshots for the Black Friday econ bonus: library with bonusEcon3 +
// NEW badge, bonusEcon2 shown as library-only, Dialogue 0, a source
// page, a quiz. EN + HE. Written to /tmp/bf-shots/.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = '/tmp/bf-shots';
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(lang, opts = {}) {
  const { isPaid = true } = opts;
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, isPaid } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject','economics');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject:'economics', lang:l,
      completedDays:{ 'economics-1-0': true },
      currentScreen:'home', isPaid: isPaid,
      dailyStreak:5, xp:180, activeDates:[],
      bonusUnlockShown:{ philosophy:true, economics:true, psychology:true },
      pendingCelebrations:[],
      bonusNewBadge:{
        bonus2:     { firstShownAt:0, dismissed:true, reason:'auto' },
        bonus3:     { firstShownAt:0, dismissed:true, reason:'auto' },
        bonusEcon2: { firstShownAt:0, dismissed:true, reason:'auto' },
        bonusEcon3: { firstShownAt:0, dismissed:false },
        bonusPsy2:  { firstShownAt:0, dismissed:true, reason:'auto' },
      },
    }));
  }, { l: lang, isPaid });
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-bonus'), { timeout: 15000 });
  await page.addStyleTag({ content: ':root { --safe-top: 48px; --safe-bottom: 34px; }' });
  await page.waitForTimeout(500);
  return { ctx, page };
}

for (const lang of ['en','he']) {
  // 1) Library with bonusEcon3 + NEW badge (economics filter so bonusEcon2
  //    is also in the same view as library-only). Premium user.
  const { ctx, page } = await open(lang, { isPaid: true });
  await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_) {} });
  await page.waitForTimeout(500);
  await page.evaluate(() => { const c = Array.from(document.querySelectorAll('.bl-chip')).find(c => c.getAttribute('data-filter') === 'economics'); if (c) c.click(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/library_econ_${lang}.png`, fullPage: true });

  // 2) Library "All" view — bonusEcon3 should be on top of the Economics section.
  await page.evaluate(() => { const c = Array.from(document.querySelectorAll('.bl-chip')).find(c => c.getAttribute('data-filter') === 'all'); if (c) c.click(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/library_all_${lang}.png`, fullPage: true });

  // 3) Dialogue 0 (opening).
  await page.evaluate(() => { try { openReader('bonusEcon3', 0); } catch(_){} });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/dialogue0_${lang}.png`, fullPage: false });

  // 4) Source page (D1 Smith has the source). Advance to it.
  await page.evaluate(() => { try { openReader('bonusEcon3', 1); } catch(_){} });
  await page.waitForTimeout(800);
  // Click through to find the source section
  for (let i = 0; i < 6; i++) {
    const found = await page.evaluate(() => {
      const active = document.querySelector('.reader-section:not([hidden]), .reader-screen .active, .reader-section.active');
      return active && (active.className || '').includes('source') ? true : !!document.querySelector('.rs-source, .source-quote, [data-section="source"]');
    });
    if (found) break;
    const btn = await page.$('#reader-next, .reader-next, .cc-a');
    if (!btn) break;
    await btn.click().catch(()=>{});
    await page.waitForTimeout(260);
  }
  await page.screenshot({ path: `${OUT}/source_${lang}.png`, fullPage: false });

  // 5) Advance to a quiz page in D1.
  for (let i = 0; i < 10; i++) {
    const hasQuiz = await page.evaluate(() => !!document.querySelector('.quiz-option, .q-opt, .cl-q-opt, [data-opt-index]'));
    if (hasQuiz) break;
    const btn = await page.$('#reader-next, .reader-next, .cc-a');
    if (!btn) break;
    await btn.click().catch(()=>{});
    await page.waitForTimeout(260);
  }
  await page.screenshot({ path: `${OUT}/quiz_${lang}.png`, fullPage: false });

  await ctx.close();

  // Explicit premium library shot — crops the Economics section so the
  // open state on bonusEcon2 (no padlock, no grayscale) is easy to see.
  {
    const { ctx, page } = await open(lang, { isPaid: true });
    await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
    await page.waitForTimeout(500);
    await page.evaluate(() => { const c = Array.from(document.querySelectorAll('.bl-chip')).find(c => c.getAttribute('data-filter') === 'economics'); if (c) c.click(); });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/library_econ_premium_${lang}.png`, fullPage: true });
    await ctx.close();
  }

  // Free-user comparison — same view, bonusEcon2 should be padlocked
  // because the user hasn't started it (completedDays has only the
  // non-bonus economics-1-0 entry). Demonstrates the lock rule: library-
  // only + free + zero progress = locked. Premium or started = open.
  {
    const { ctx, page } = await open(lang, { isPaid: false });
    await page.evaluate(() => { try { showBonusLibraryScreen(); } catch(_){} });
    await page.waitForTimeout(500);
    await page.evaluate(() => { const c = Array.from(document.querySelectorAll('.bl-chip')).find(c => c.getAttribute('data-filter') === 'economics'); if (c) c.click(); });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/library_econ_free_${lang}.png`, fullPage: true });
    await ctx.close();
  }
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
