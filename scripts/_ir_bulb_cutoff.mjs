// Seed bulb state near-empty and walk the IR engine step by step until
// _bulbShowPaywall fires. Captures the state of the screen at the moment
// of the paywall + the resume point saved in state.bulbResume.
//
// Two cases:
//   first_fill:  capacity 2.5. User has completed 2 full dialogues, so
//                0.43*2 = 0.86 drained → 0.14 left → opening the next
//                dialogue drains 0.43/N per step, hits 0 around step 4.
//   refill:      capacity 1.5. User has completed 1 full dialogue, so
//                0.43 drained → 0.57 left → dialogue 2 drains to 0.14 → opens
//                dialogue 3 with 0.14 → same math as first_fill.
// In both cases the cutoff is "N-th step after 0.43/N × N = 0.14".
// The screenshots below seed `state.bulb.level` directly to 0.14 and
// open a fresh IR dialogue to exercise both cases.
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
    try { let p = decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); }
    catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); }
  });
  s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
});
const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });

async function shoot(label, { fillType }) {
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
  await page.evaluate(({ fillType }) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject','psychology');
    localStorage.setItem('corpus_lang','en');
    localStorage.setItem('_ir_debug_mode','force_interactive');
    // Seed near-empty bulb directly. Capacity varies by fillType. Level
    // is set to 0.04 so a single step's drain (0.43/11 ≈ 0.039) will
    // push it to ~0, forcing the paywall at step 1 — simulating the
    // observed real-world case where a user resumes with almost nothing.
    const cap = fillType === 'first' ? 2.5 : 1.5;
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject:'psychology', lang:'en', isPaid:false,
      // lastFillAt deliberately AHEAD of now so _bulbTick's elapsed
      // calculation is negative → no refill pump.
      bulb:{ level: 0.04, capacity: cap, fillType: fillType, updatedAt:new Date().toISOString(), lastFillAt:new Date(Date.now() + 60_000).toISOString() },
    }));
  }, { fillType });
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof window._irOpen === 'function' && typeof window.setAppLang === 'function', { timeout:15000 });
  await page.evaluate(() => setAppLang('en'));
  await page.evaluate(() => { window._irFast = true; });
  // Overwrite state.bulb AFTER loadState + the Supabase-merge path have
  // completed — those reset state.bulb back to a full fill on a fresh
  // seed. Set just before openReader fires so the IR's drain cycle sees
  // the near-empty seed.
  await page.evaluate(({ fillType }) => {
    const cap = fillType === 'first' ? 2.5 : 1.5;
    state.bulb = { level: 0.04, capacity: cap, fillType: fillType,
      updatedAt: new Date().toISOString(),
      lastFillAt: new Date(Date.now() + 60_000).toISOString(),
      hasFilledOnce: true };
    try { saveStateLocal(); } catch (_) {}
  }, { fillType });
  // Open psy d1. Capture state before paywall.
  await page.evaluate(() => { try { openReader(1, 1, { entry: 'test' }); } catch(e){ console.warn(e); } });
  await page.waitForFunction(() => document.getElementById('screen-ireader')?.classList.contains('active'), { timeout: 10000 });
  await page.waitForTimeout(500);

  // Drain step by step via the engine's nextStep until the paywall fires.
  // Detect either #modal-paywall active or the bulb empty.
  let firedAt = -1;
  const totalSteps = await page.evaluate(() => INTERACTIVE_PSYCHOLOGY_CH1.days[0].steps.length);
  for (let i = 0; i < totalSteps + 2; i++) {
    // Call _bulbDrainStep manually since _irJumpToStep doesn't trigger it.
    const r = await page.evaluate((stepIdx) => {
      try {
        const ctx = window._ctx;
        if (!ctx) return { ok: false, reason: 'no ctx' };
        ctx.stepIndex = stepIdx;
        // Trigger the engine's drain. The drain runs inside _bulbDrainStep
        // which is private; emulate it inline.
        const cost = window.BULB_COST_PER_DIALOGUE;
        const per = cost / ctx.totalSteps;
        if (typeof window._bulbDrain === 'function') window._bulbDrain(per);
        const level = window._bulbLevel();
        let paywalled = false;
        if (level <= 0) {
          // Store resume + show paywall (same code path as the engine).
          state.bulbResume = { subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId, stepIndex: stepIdx };
          try { saveStateLocal(); } catch (_) {}
          if (typeof window._bulbShowPaywall === 'function') {
            window._bulbShowPaywall({ variant: 'empty_mid', subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId });
            paywalled = true;
          }
        }
        return { ok: true, level, paywalled, stepIdx };
      } catch (e) { return { ok:false, err: e.message }; }
    }, i);
    if (r.paywalled) { firedAt = i; break; }
    if (r.level <= 0) { firedAt = i; break; }
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(600);
  const out = `${OUT}/ir_bulb_cutoff_${label}.png`;
  await page.screenshot({ path: out, fullPage: false });

  // Pull resume state + paywall modal state.
  const info = await page.evaluate(() => {
    const pw = document.getElementById('modal-paywall');
    return {
      bulbLevel: window._bulbLevel ? window._bulbLevel() : null,
      bulbResume: state.bulbResume || null,
      paywallActive: !!(pw && pw.classList.contains('active')),
      paywallHasClose: !!document.querySelector('#modal-paywall .pw-close, #modal-paywall [data-close], #modal-paywall .close, #modal-paywall .x'),
    };
  });
  console.log(label, 'paywalled_at_step:', firedAt, '/', totalSteps, 'info:', JSON.stringify(info));
  if (errs.length) console.log('  errors:', errs.slice(0, 3));
  await ctx.close();
}

await shoot('first_fill_cap2.5', { fillType: 'first' });
await shoot('refill_cap1.5',     { fillType: 'refill' });

await browser.close(); app.s.close();
