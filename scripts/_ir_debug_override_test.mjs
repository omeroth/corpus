// Confirms _interactiveEnabled returns true when _ir_debug_mode is
// 'force_interactive' even for a user with existing completed days in
// all three ch1 subjects. Simulates the user's real account state.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8' };
const srv = (root) => new Promise(r => {
  const s = createServer(async (req, res) => {
    try { let p = decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); }
    catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); }
  });
  s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
});
const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });
const ctx = await browser.newContext({ viewport:{ width:393, height:852 }, ignoreHTTPSErrors:true });
await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status:200, contentType:'text/javascript', body:'' }));
await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status:200, contentType:'application/json', body:'{}' }));
await ctx.route('**/corpusapp.io/version.json*', r => r.fulfill({ status:200, contentType:'application/json', body:'{}' }));
// IMPORTANT: this test sets __CORPUS_DEBUG_BUILD=true explicitly to
// simulate the Debug Xcode build. Without this the debug toggle is a no-op.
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
await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
// Seed localStorage: user has completed ch1 d1-d5 in every subject AND
// sets _ir_debug_mode to force_interactive.
await page.evaluate(() => {
  try { localStorage.clear(); } catch(_){}
  localStorage.setItem('corpus_onboarding_done','1');
  localStorage.setItem('corpus_subject','psychology');
  localStorage.setItem('corpus_lang','en');
  localStorage.setItem('_ir_debug_mode', 'force_interactive');
});
await page.reload({ waitUntil:'load' });
await page.waitForFunction(() => typeof window._interactiveEnabled === 'function', { timeout: 15000 });

// Also ensure state has ch1 progress in every subject AFTER loadState.
await page.evaluate(() => {
  state.completedDays = state.completedDays || {};
  for (const s of ['philosophy','psychology','economics']) {
    for (let d = 1; d <= 5; d++) state.completedDays[s + '-1-' + d] = true;
  }
  try { saveStateLocal(); } catch(_){}
});

const results = {};
for (const subject of ['philosophy','psychology','economics']) {
  const r = await page.evaluate((subject) => ({
    irDebugMode: _irDebugMode(),
    debugBuildFlag: !!window.__CORPUS_DEBUG_BUILD,
    ch1HasProgress: _irCh1HasProgress(subject),
    resolveVariant: _irResolveVariant(subject),
    interactiveEnabled: _interactiveEnabled(subject, 1),
    dataLoaded: !!(window['INTERACTIVE_' + subject.toUpperCase() + '_CH1'] && window['INTERACTIVE_' + subject.toUpperCase() + '_CH1'].days),
  }), subject);
  results[subject] = r;
  console.log(subject, JSON.stringify(r));
}

await browser.close(); app.s.close();

// Expectations: with __CORPUS_DEBUG_BUILD=true + _ir_debug_mode=force_interactive,
// every subject reports interactiveEnabled=true even though ch1HasProgress=true.
const ok = ['philosophy','psychology','economics'].every(s => {
  const r = results[s];
  return r.debugBuildFlag === true
      && r.irDebugMode === 'force_interactive'
      && r.ch1HasProgress === true
      && r.resolveVariant.variant === 'interactive'
      && r.resolveVariant.source === 'debug'
      && r.interactiveEnabled === true
      && r.dataLoaded === true;
});
console.log('\n' + (ok ? 'OK — debug override beats existing ch1 progress' : 'FAIL'));
process.exit(ok ? 0 : 1);
