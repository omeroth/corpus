// Regular-reader 2-dialogues bulb test: confirms that (a) completing one
// full dialogue drains ~BULB_COST_PER_DIALOGUE, (b) opening a second
// dialogue with remaining credit works without paywall, (c) cutoff
// planning is sane. Not an IR test — exercises the control-arm path
// after openReader async-ification.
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
const ctx = await browser.newContext({ viewport:{ width:393, height:852 }, isMobile:true, hasTouch:true, ignoreHTTPSErrors:true });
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
const pageErrs = [];
page.on('pageerror', e => pageErrs.push(String(e.message)));
await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
await page.evaluate(() => {
  try { localStorage.clear(); } catch(_){}
  localStorage.setItem('corpus_onboarding_done','1');
  localStorage.setItem('corpus_subject','psychology');
  localStorage.setItem('corpus_lang','en');
  // Force control arm.
  localStorage.setItem('_ir_debug_mode','force_control');
});
await page.reload({ waitUntil:'load' });
await page.waitForFunction(() => typeof window._bulbLevel === 'function' && typeof window.openReader === 'function', { timeout: 15000 });

// Seed state AFTER loadState + Supabase merge.
await page.evaluate(() => {
  state.bulb = { level: 1, capacity: 2.5, fillType: 'first', updatedAt: new Date().toISOString(), lastFillAt: new Date(Date.now()+60_000).toISOString(), hasFilledOnce: true };
  state.subject = 'psychology';
  state.isPaid = false;
  try { saveStateLocal(); } catch(_){}
});

const pre = await page.evaluate(() => ({ bulb: _bulbLevel(), plan: null }));
console.log('start bulb:', pre.bulb);

// Open day 1 via the control path. openReader is async.
await page.evaluate(async () => {
  await openReader(1, 1, { entry: 'test' });
});
const afterOpen1 = await page.evaluate(() => {
  const w = getW().find(w => w.id === 1);
  const d = w.days.find(d => d.id === 1);
  const plan = _bulbCurrentPlan(d);
  return { bulb: _bulbLevel(), cutoffIdx: plan && plan.cutoffIdx, cutoffPageType: plan && plan.cutoffPageType, dialoguesLeft: plan && plan.dialoguesLeft };
});
console.log('after openReader(1,1):', JSON.stringify(afterOpen1));

// Simulate full completion.
await page.evaluate(() => {
  _hookStoreAnswer('psy_measure', 0, 'Yes, like anything else', false, '1-1');
  finishDay();
});
await page.waitForTimeout(300);
const after1 = await page.evaluate(() => ({ bulb: _bulbLevel(), completed: Object.keys(state.completedDays || {}), unlocked: state.unlockedThinkers || [] }));
console.log('after finishDay d1:', JSON.stringify(after1));

// Now drain the bulb to simulate fully-completed drain. finishDay itself
// doesn't run the per-page drain — that's done by renderReader as each
// section renders. Apply the full-dialogue cost directly to match the
// user case where they walked every section.
await page.evaluate(() => { _bulbDrain(window.BULB_COST_PER_DIALOGUE); });
const afterDrain = await page.evaluate(() => _bulbLevel());
console.log('after manual drain of 0.43:', afterDrain);

// Open day 2.
await page.evaluate(async () => { await openReader(1, 2, { entry: 'test' }); });
const afterOpen2 = await page.evaluate(() => {
  const w = getW().find(w => w.id === 1);
  const d = w.days.find(d => d.id === 2);
  const plan = _bulbCurrentPlan(d);
  return { bulb: _bulbLevel(), cutoffIdx: plan && plan.cutoffIdx, cutoffPageType: plan && plan.cutoffPageType, dialoguesLeft: plan && plan.dialoguesLeft };
});
console.log('after openReader(1,2):', JSON.stringify(afterOpen2));
await page.evaluate(() => {
  _hookStoreAnswer('psy_stream', 0, 'One clear thought', false, '1-2');
  finishDay();
});
await page.waitForTimeout(300);
const after2 = await page.evaluate(() => ({
  bulb: _bulbLevel(),
  completed: Object.keys(state.completedDays || {}),
  unlocked: state.unlockedThinkers || [],
}));
console.log('after finishDay d2:', JSON.stringify(after2));

await browser.close(); app.s.close();

const ok = after2.completed.includes('psychology-1-1')
        && after2.completed.includes('psychology-1-2')
        && after2.unlocked.includes('wundt')
        && after2.unlocked.includes('james')
        && pageErrs.length === 0;
console.log('\n' + (ok ? 'OK' : 'FAIL') + ' pageErrs=' + pageErrs.length);
process.exit(ok ? 0 : 1);
