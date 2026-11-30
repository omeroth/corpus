// Bonus3 screenshots: home (EN+HE) + one dialogue page with bold + a quiz.
// iPhone 17 Pro metrics (393×852), light theme, from www/ bundle.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/bonus3_shots`;
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp' };
const srv = (root) => new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(root,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });

async function openCorpus(lang, {finishCh1=true, finishBonus2=true, premium=true} = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((args) => {
    const { l, finishCh1, finishBonus2, premium } = args;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done', '1');
    localStorage.setItem('corpus_walkthrough_done', '1');
    localStorage.setItem('corpus_subject', 'philosophy');
    localStorage.setItem('corpus_lang', l);
    // Pre-complete chapters 1+2 so bonuses are unlocked and (optionally) bonus2 is finished.
    const cd = {};
    if (finishCh1) { for (let d=0; d<=7; d++) cd['philosophy-1-'+d]=true; for (let d=0; d<=7; d++) cd['philosophy-2-'+d]=true; }
    if (finishBonus2) { for (let d=0; d<=7; d++) cd['bonus2-'+d]=true; }
    const today = new Date();
    const activeDates = [];
    for (let i = 0; i < 12; i++) { const d=new Date(today); d.setDate(today.getDate()-i); activeDates.push(d.toISOString().slice(0,10)); }
    localStorage.setItem('corpus_state', JSON.stringify({
      v: 3, subject: 'philosophy', lang: l,
      completedDays: cd, framesExplainerSeen: true, streakIntroSeen: true,
      currentScreen: 'home', isPaid: !!premium, grandfathered: false,
      dailyStreak: 12, longestStreak: 12,
      activeDates, widgetInstalledKnown: false,
      // Suppress celebration overlays so the home screen is visible.
      bonusUnlockShown: { philosophy: true, economics: true, psychology: true },
      chapterCompleteShown: { 'philosophy-1': true, 'philosophy-2': true, 'bonus2': true },
      pendingCelebrations: [],
      bonusNewBadge: { bonus2: { firstShownAt: 0, dismissed: true, reason: 'tap' },
                       bonus3: { firstShownAt: 0, dismissed: true, reason: 'tap' },
                       bonusEcon2: { firstShownAt: 0, dismissed: true, reason: 'auto' },
                       bonusPsy2: { firstShownAt: 0, dismissed: true, reason: 'auto' } },
    }));
  }, { l: lang, finishCh1, finishBonus2, premium });
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });
  return { ctx, page };
}

for (const lang of ['en', 'he']) {
  const { ctx, page } = await openCorpus(lang);
  // Scroll to bonus3 card by id or by text; wait for mount.
  await page.waitForTimeout(600);
  const scrolled = await page.evaluate(() => {
    const byId = document.getElementById('level-card-bonus3');
    if (byId) { byId.scrollIntoView({ behavior: 'instant', block: 'center' }); return 'id'; }
    // Fallback: find any .level-card whose text contains the chapter title
    const cards = Array.from(document.querySelectorAll('.level-card, .hv-bonus-card, .hv-chapter'));
    const match = cards.find(c => /Is It Just a Game|האם זה רק משחק/i.test(c.textContent||''));
    if (match) { match.scrollIntoView({ behavior: 'instant', block: 'center' }); return 'text'; }
    // Final fallback — just scroll to bottom (bonus weeks are at the end).
    window.scrollTo(0, document.body.scrollHeight);
    return 'bottom';
  });
  console.log('[home] scroll strategy:', lang, scrolled);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/home_${lang}.png`, fullPage: false });
  await ctx.close();
}

// Reader screenshots: D1 Plato (explanation + depth bold heavy), scroll to a quiz.
for (const lang of ['en', 'he']) {
  const { ctx, page } = await openCorpus(lang);
  await page.evaluate(() => { try { openReader('bonus3', 1); } catch(_){} });
  await page.waitForTimeout(900);
  // Click past the thinker-intro screen (Plato card) into the dialogue body.
  for (let i = 0; i < 14; i++) {
    const hasStrong = await page.evaluate(() => !!document.querySelector('#screen-reader strong, .reader-section strong'));
    if (hasStrong) break;
    const btn = await page.$('#reader-next, .reader-next, .cc-a, button.cc-a, .ti-start, button');
    if (!btn) break;
    await btn.click().catch(()=>{});
    await page.waitForTimeout(260);
  }
  // Scroll active reader section to top so bolds are visible.
  await page.evaluate(() => {
    const active = document.querySelector('.reader-section:not([hidden]), #screen-reader .active');
    if (active) active.scrollIntoView({ behavior: 'instant', block: 'start' });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/reader_bold_${lang}.png`, fullPage: false });

  // Advance further to find a quiz.
  for (let i=0; i<30; i++) {
    const hasQuiz = await page.evaluate(() => !!document.querySelector('.quiz-option, .q-opt, .cl-q-opt, [data-opt-index]'));
    if (hasQuiz) break;
    const nextBtn = await page.$('#reader-next, .reader-next, .cc-a, button.cc-a, button');
    if (!nextBtn) break;
    await nextBtn.click().catch(()=>{});
    await page.waitForTimeout(240);
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/reader_quiz_${lang}.png`, fullPage: false });
  await ctx.close();
}
await browser.close();
await new Promise(r => app.s.close(r));
console.log('done →', OUT);
