// Walk every step in philosophy d2 (cave day) and d3 (Russell day),
// screenshot each step. Verifies the shift-strings insertion didn't
// break downstream rendering.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/ir_ab`;
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8' };
const srv = (root) => new Promise(r => {
  const s = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/' || p === '') p = '/index.html';
      const abs = join(root, p);
      res.writeHead(200, { 'Content-Type': MIME[extname(abs)] || 'application/octet-stream' });
      res.end(await readFile(abs));
    } catch (_) { if (!res.headersSent) res.writeHead(404); res.end(); }
  });
  s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
});

const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });

async function walk(dayNum, lang) {
  // dayNum = 3 (IR d2) or 4 (IR d3) in "day" terms the openReader takes.
  const ctx = await browser.newContext({ viewport:{ width:393, height:852 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, ignoreHTTPSErrors:true });
  await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status:200, contentType:'text/javascript', body:'/* blocked */' }));
  await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status:200, contentType:'application/json', body:'{}' }));
  await ctx.route('**/corpusapp.io/version.json*', r => r.fulfill({ status:200, contentType:'application/json', body:'{"version":"2.1.3"}' }));
  await ctx.addInitScript(() => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{
      Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})},
      App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})},
      StatusBar:{setStyle:async()=>({})},
      CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })},
      SocialLogin:{ initialize:async()=>({}), login:async()=>({}), logout:async()=>({}) },
    }};
    window.posthog = { __loaded:true, init:()=>{}, register:()=>{}, capture:()=>{}, identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{},set_once:()=>{}}, opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, onFeatureFlags:(cb)=>setTimeout(cb,10), getFeatureFlag:()=>undefined, isFeatureEnabled:()=>false, setPersonProperties:()=>{} };
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e.message)));
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
  await page.evaluate(() => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject','philosophy');
    localStorage.setItem('corpus_lang','en');
    localStorage.setItem('_ir_debug_mode','force_interactive');
    localStorage.setItem('corpus_state', JSON.stringify({ v:3, subject:'philosophy', lang:'en', isPaid:true, bulb:{level:1,updatedAt:new Date().toISOString()}}));
  });
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof window._irOpen === 'function' && typeof window.setAppLang === 'function', { timeout:15000 });
  await page.evaluate((l) => setAppLang(l), lang);
  await page.waitForTimeout(150);
  await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });
  // Enable the engine's fast-mode debug jump helper before opening.
  await page.evaluate(() => { window._irFast = true; });
  // Open at dayNum. The IR uses the dayId directly (1-indexed, internally shifted by -1).
  await page.evaluate((d) => openReader(1, d, { entry:'test' }), dayNum);
  await page.waitForFunction(() => {
    const el = document.getElementById('screen-ireader');
    return el && el.classList.contains('active');
  }, { timeout: 10000 });
  await page.waitForTimeout(900);

  // Walk steps by directly calling the engine's internal step advancer via
  // window._ctx (exposed in debug mode) + a small eval. The engine's
  // nextStep() advances the index and re-renders.
  const stepCount = await page.evaluate((dayIdx) => {
    try { return window.INTERACTIVE_PHILOSOPHY_CH1.days[dayIdx].steps.length; } catch (_) { return 0; }
  }, dayNum - 1);
  console.log(`d${dayNum} ${lang}: ${stepCount} steps`);
  for (let i = 0; i < stepCount; i++) {
    await page.evaluate((idx) => {
      if (typeof window._irJumpToStep === 'function') window._irJumpToStep(idx);
    }, i);
    await page.waitForTimeout(500);
    const out = `${OUT}/ir_phil_d${dayNum}_s${i}_${lang}.png`;
    await page.screenshot({ path: out, fullPage: false });
  }
  console.log(`  pageerrors: ${errs.length}${errs.length?' ['+errs.slice(0,3).join(' | ')+']':''}`);
  await ctx.close();
}

for (const dayNum of [3, 4]) {
  for (const lang of ['en']) {
    try { await walk(dayNum, lang); }
    catch (e) { console.error('FAIL d'+dayNum+' '+lang+':', e.message); }
  }
}

await browser.close(); app.s.close();
console.log('done');
