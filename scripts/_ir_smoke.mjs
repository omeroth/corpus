// Smoke test: load app, enable interactive flag, open philosophy 1-1 and
// walk a few steps; repeat for EN+HE × philosophy+psychology+economics.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const OUT = '/Users/omeroth/CORPUS/scripts/_ir_smoke_shots';
await mkdir(OUT, { recursive: true });

const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };
const srv = (root) => new Promise(r => {
  const s = createServer(async(req,res)=>{
    try{
      let p=decodeURIComponent(req.url.split('?')[0]);
      if(p==='/'||p==='')p='/index.html';
      const abs=join(root,p);
      res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});
      res.end(await readFile(abs));
    } catch(e){ if(!res.headersSent)res.writeHead(404); res.end(); }
  });
  s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port}));
});

const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });
const results = [];

async function runCase(subject, lang) {
  const tag = subject + '-' + lang;
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => {
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: '+e.message));
  page.on('console', m => { if (m.type()==='error') errs.push('[console] '+m.text()); });
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil: 'load' });
  await page.evaluate(({ subject, lang }) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang', lang);
    localStorage.setItem('_corpus_interactive','1');
    const s = { v:3, subject, lang, completedDays:{}, isPaid:true, currentScreen:'home', dailyStreak:0, activeDates:[], hookAnswers:{} };
    localStorage.setItem('corpus_state', JSON.stringify(s));
  }, { subject, lang });
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.waitForTimeout(500);

  // Verify engine wired
  const probe = await page.evaluate(() => ({
    hasIR: typeof window._irOpen === 'function',
    hasFlag: typeof window._interactiveEnabled === 'function',
    enabled: window._interactiveEnabled(state.subject, 1),
    hasData: !!(window.INTERACTIVE_PHILOSOPHY_CH1 && window.INTERACTIVE_PSYCHOLOGY_CH1 && window.INTERACTIVE_ECONOMICS_CH1),
    hasStrings: !!(window.INTERACTIVE_STRINGS && window.INTERACTIVE_STRINGS.he && window.INTERACTIVE_STRINGS.en),
  }));

  // Open ch1-d1
  await page.evaluate(() => { try { openReader(1, 1, { entry: 'test' }); } catch(e) { console.error(String(e)); } });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(OUT, `${tag}-01-early.png`), fullPage: false });

  const early = await page.evaluate(() => ({
    irMounted: !!document.querySelector('#screen-ireader.active'),
    oldReaderShowing: document.getElementById('screen-reader') && getComputedStyle(document.getElementById('screen-reader')).display !== 'none',
    firstStepHtml: (document.querySelector('.ir-step')?.innerHTML || '').slice(0, 120),
  }));

  // Advance ~5 steps
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => { const b = document.querySelector('.ir-cta:not(:disabled)'); if (b) b.click(); else { const anyOpt = document.querySelector('.ir-opt'); if (anyOpt) anyOpt.click(); } });
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: join(OUT, `${tag}-02-mid.png`), fullPage: false });

  // Advance ~5 more
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => { const b = document.querySelector('.ir-cta:not(:disabled)'); if (b) b.click(); else { const anyOpt = document.querySelector('.ir-opt, .ir-reply'); if (anyOpt) anyOpt.click(); } });
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: join(OUT, `${tag}-03-late.png`), fullPage: false });

  results.push({ tag, probe, early, errs: errs.slice(0, 10), errCount: errs.length });
  await ctx.close();
}

for (const subj of ['philosophy','psychology','economics']) {
  for (const lang of ['en','he']) {
    try { await runCase(subj, lang); }
    catch(e) { results.push({ tag: subj+'-'+lang, error: String(e) }); }
  }
}

// Also run OFF to confirm fallback
const ctx2 = await browser.newContext({ viewport: { width: 393, height: 852 } });
await ctx2.addInitScript(() => { window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } }; });
const p2 = await ctx2.newPage();
const off_errs = [];
p2.on('pageerror', e => off_errs.push('pageerror: '+e.message));
p2.on('console', m => { if (m.type()==='error') off_errs.push('[console] '+m.text()); });
await p2.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil: 'load' });
await p2.evaluate(() => {
  try { localStorage.clear(); } catch(_){}
  localStorage.setItem('corpus_onboarding_done','1');
  localStorage.setItem('corpus_subject','philosophy');
  localStorage.setItem('corpus_lang','en');
  const s = { v:3, subject:'philosophy', lang:'en', completedDays:{}, isPaid:true, currentScreen:'home', dailyStreak:0, activeDates:[], hookAnswers:{} };
  localStorage.setItem('corpus_state', JSON.stringify(s));
});
await p2.reload({ waitUntil: 'load' });
await p2.waitForTimeout(600);
await p2.evaluate(() => { try { openReader(1, 1, { entry: 'test' }); } catch(e) {} });
await p2.waitForTimeout(500);
await p2.screenshot({ path: join(OUT, `OFF-01-old-reader.png`) });
const off = await p2.evaluate(() => ({
  oldReaderShowing: document.getElementById('screen-reader') && getComputedStyle(document.getElementById('screen-reader')).display !== 'none',
  irMounted: !!document.querySelector('#screen-ireader.active'),
}));
results.push({ tag: 'OFF', off, errs: off_errs.slice(0,5), errCount: off_errs.length });

console.log(JSON.stringify(results, null, 2));
await ctx2.close();
await browser.close();
app.s.close();
