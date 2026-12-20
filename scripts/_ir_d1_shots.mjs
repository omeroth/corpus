// Screenshot the first interactive dialogue in each of the three subjects,
// in EN and HE. "First dialogue" = ch1 day 1 = IR day index 0 (hook1/mind/
// opener). Uses the dev debug toggle ('_ir_debug_mode' = 'force_interactive')
// to bypass the PostHog flag. Saves six PNGs to ~/Downloads/ir_ab/.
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

async function shoot(subject, lang) {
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
  page.on('pageerror', e => errs.push('pageerror: ' + (e && e.message || String(e))));
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
  await page.evaluate(({ subject, lang }) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang', lang);
    // Force interactive arm via debug toggle.
    localStorage.setItem('_ir_debug_mode', 'force_interactive');
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject:subject, lang:lang, isPaid:true, currentScreen:'home',
      completedDays:{}, hookAnswers:{}, dailyStreak:0, activeDates:[],
      bulb:{ level:1, updatedAt:new Date().toISOString() },
    }));
  }, { subject, lang });
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof window._irOpen === 'function' && typeof window.setAppLang === 'function', { timeout:15000 });
  // Force state.lang via setAppLang — the app's own state loader
  // doesn't always honor a seeded corpus_state lang on cold boot, so
  // call the public API explicitly.
  await page.evaluate((lang) => { try { setAppLang(lang); } catch(_) {} }, lang);
  await page.waitForTimeout(150);
  await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });
  // Open the first dialogue of ch1 via the real openReader path, which
  // routes to _irOpen when _interactiveEnabled returns true.
  await page.evaluate(() => { try { openReader(1, 1, { entry: 'test' }); } catch (e) { console.warn(e); } });
  // Wait for either #screen-ireader active OR the engine's phone element.
  await page.waitForFunction(() => {
    const el = document.getElementById('screen-ireader');
    return el && el.classList.contains('active');
  }, { timeout: 10000 });
  await page.waitForTimeout(900);
  const out = `${OUT}/ir_d1_${subject}_${lang}.png`;
  await page.screenshot({ path: out, fullPage: false });
  await ctx.close();
  console.log('wrote', out, 'errors:', errs.length);
  if (errs.length) for (const e of errs.slice(0, 5)) console.log('  ' + e.slice(0, 160));
  return out;
}

const results = [];
for (const subject of ['philosophy','psychology','economics']) {
  for (const lang of ['en','he']) {
    try { results.push(await shoot(subject, lang)); }
    catch (e) { console.error('FAIL', subject, lang, e.message); }
  }
}
await browser.close(); app.s.close();
console.log('\nDone:');
for (const p of results) console.log('  ' + p);
