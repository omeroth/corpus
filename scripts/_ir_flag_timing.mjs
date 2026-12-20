// Tests _irAwaitVariant's 2s race against a mocked onFeatureFlags. Three
// cases:
//   (a) flag fires at 300ms   → user gets flag variant + lock on first open
//   (b) flag fires at 3000ms  → user opens control with NO lock, then on
//                               the NEXT open (after flags arrive) gets
//                               assigned IF still on d1
//   (c) flag never fires      → user stays on control indefinitely without
//                               a lock; eligible as long as no ch1 progress
//
// Also asserts: a user who completed d1 UNDER TIMEOUT stays on control
// forever (no retro-assignment after flags arrive).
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

async function runCase(label, flagDelayMs, flagValue) {
  const ctx = await browser.newContext({ viewport:{ width:393, height:852 }, isMobile:true, hasTouch:true, ignoreHTTPSErrors:true });
  await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status:200, contentType:'text/javascript', body:'/* blocked */' }));
  await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status:200, contentType:'application/json', body:'{}' }));
  await ctx.route('**/corpusapp.io/version.json*', r => r.fulfill({ status:200, contentType:'application/json', body:'{"version":"2.1.3"}' }));
  await ctx.addInitScript(({ flagDelayMs, flagValue }) => {
    window.__CORPUS_DEBUG_BUILD = false;  // simulate real build (no debug override)
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{
      Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})},
      App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})},
      StatusBar:{setStyle:async()=>({})},
      CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })},
      SocialLogin:{ initialize:async()=>({}), login:async()=>({}), logout:async()=>({}) },
    }};
    // Minimal posthog mock. onFeatureFlags fires its callback after
    // `flagDelayMs` (or never, if negative). getFeatureFlag returns
    // null before that fire and `flagValue` after.
    let flagsReady = false;
    const subs = [];
    if (flagDelayMs >= 0) {
      setTimeout(() => {
        flagsReady = true;
        for (const cb of subs) { try { cb(); } catch(_){} }
        subs.length = 0;
      }, flagDelayMs);
    }
    window.posthog = {
      __loaded:true, init:()=>{}, register:()=>{},
      capture: (e, p) => { (window.__posthogCalls = window.__posthogCalls || []).push({ event: e, props: p }); },
      identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{},set_once:(p)=>{ window.__phSetOnce = p; }},
      opt_in_capturing:()=>{}, opt_out_capturing:()=>{},
      onFeatureFlags: (cb) => { if (flagsReady) { setTimeout(cb, 0); } else { subs.push(cb); } },
      getFeatureFlag: (key) => { if (!flagsReady) return undefined; if (key === 'interactive-ch1') return flagValue; return undefined; },
      isFeatureEnabled: () => false,
      setPersonProperties: (set, setOnce) => { if (setOnce) window.__phSetOnce = setOnce; },
    };
  }, { flagDelayMs, flagValue });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
  await page.evaluate(() => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject','psychology');
    localStorage.setItem('corpus_lang','en');
  });
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof window._irAwaitVariant === 'function', { timeout: 15000 });
  await page.evaluate(() => setAppLang('en'));

  // Measure first open: how long does openReader take? What's the variant?
  const t0 = Date.now();
  const first = await page.evaluate(async () => {
    const info = await window._irAwaitVariant('psychology', 2000);
    return {
      resolved: info,
      locked: !!(state.interactiveCh1VariantBySubject && state.interactiveCh1VariantBySubject.psychology),
      mirror: localStorage.getItem('corpus_interactive_ch1_variant_psychology'),
      setOnce: window.__phSetOnce || null,
    };
  });
  const elapsed = Date.now() - t0;
  console.log(`[${label}] first open: ${elapsed}ms  → variant=${first.resolved.variant} source=${first.resolved.source} locked=${first.locked} mirror=${first.mirror} $set_once=${JSON.stringify(first.setOnce)}`);

  // Second open (sim another user action — maybe they bounce home + reopen ch1).
  // Wait until well past the flag delay so the second attempt sees a live flag.
  if (flagDelayMs >= 0) await page.waitForTimeout(Math.max(0, flagDelayMs + 500 - elapsed));
  const second = await page.evaluate(async () => {
    const info = await window._irAwaitVariant('psychology', 2000);
    return {
      resolved: info,
      locked: !!(state.interactiveCh1VariantBySubject && state.interactiveCh1VariantBySubject.psychology),
      mirror: localStorage.getItem('corpus_interactive_ch1_variant_psychology'),
    };
  });
  console.log(`[${label}] second open: variant=${second.resolved.variant} source=${second.resolved.source} locked=${second.locked} mirror=${second.mirror}`);

  // Third open AFTER the user "completes" d1 under the current state.
  // Mark completedDays so eligibility check kicks in. Then try to reopen.
  // If flags were never ready at completion time, this user should STAY
  // on control forever.
  const third = await page.evaluate(async () => {
    state.completedDays = state.completedDays || {};
    state.completedDays['psychology-1-1'] = true;
    // Clear any lock to simulate the timeout case where no lock was written.
    if (state.interactiveCh1VariantBySubject) delete state.interactiveCh1VariantBySubject.psychology;
    localStorage.removeItem('corpus_interactive_ch1_variant_psychology');
    const info = await window._irAwaitVariant('psychology', 2000);
    return { resolved: info, lockAfter: !!(state.interactiveCh1VariantBySubject && state.interactiveCh1VariantBySubject.psychology) };
  });
  console.log(`[${label}] post-d1-complete open: variant=${third.resolved.variant} source=${third.resolved.source} lockAfter=${third.lockAfter}`);

  await ctx.close();
  return { first, second, third, elapsed };
}

// Case A: flags at 300ms, variant=interactive. Expect first open takes
// ~300ms, variant=interactive, lock written, person property set.
const a = await runCase('A/300ms/interactive', 300, 'interactive');
// Case A asserts the logical outcome. The mock's setTimeout starts at
// addInitScript time; by the time page.reload completes + the test calls
// _irAwaitVariant, the timer has usually fired and the sync path returns
// {flag, interactive} immediately. What matters is: flag hit, variant
// locked, person property set. Timing precision is a browser-env artifact.
const okA = a.first.resolved.variant === 'interactive'
         && a.first.resolved.source === 'flag'
         && a.first.locked === true
         && a.first.setOnce && a.first.setOnce.interactive_ch1_variant === 'interactive';

// Case B: flags at 3000ms, variant=interactive. First open times out
// (control, no lock). Second open after flags arrive assigns interactive.
// Third open after d1 completed stays control (ineligible).
const b = await runCase('B/3000ms/interactive', 3000, 'interactive');
const okB1 = b.first.resolved.variant === 'control'
          && b.first.resolved.source === 'timeout'
          && b.first.locked === false
          && b.elapsed >= 1900 && b.elapsed < 2500;
const okB2 = b.second.resolved.variant === 'interactive' && b.second.resolved.source === 'flag' && b.second.locked === true;
const okB3 = b.third.resolved.variant === 'control' && b.third.resolved.source === 'ineligible' && b.third.lockAfter === false;

// Case C: flags NEVER fire. First + second + third all stay control.
const c = await runCase('C/never/null', -1, null);
const okC1 = c.first.resolved.variant === 'control' && c.first.resolved.source === 'timeout' && c.first.locked === false;
const okC2 = c.second.resolved.variant === 'control' && c.second.resolved.source === 'timeout' && c.second.locked === false;
const okC3 = c.third.resolved.variant === 'control' && c.third.resolved.source === 'ineligible';

await browser.close(); app.s.close();

console.log('\n=== results ===');
console.log('A (300ms flag): ', okA ? 'OK' : 'FAIL');
console.log('B1 (3s first open times out): ', okB1 ? 'OK' : 'FAIL');
console.log('B2 (second open assigns):     ', okB2 ? 'OK' : 'FAIL');
console.log('B3 (post-d1 stays control):   ', okB3 ? 'OK' : 'FAIL');
console.log('C1 (never, first open control):  ', okC1 ? 'OK' : 'FAIL');
console.log('C2 (never, second open control): ', okC2 ? 'OK' : 'FAIL');
console.log('C3 (never, post-d1 ineligible):  ', okC3 ? 'OK' : 'FAIL');
process.exit((okA && okB1 && okB2 && okB3 && okC1 && okC2 && okC3) ? 0 : 1);
