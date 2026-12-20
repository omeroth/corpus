// Exercise the IR planned cutoff. Two cases:
//   (a) first_fill: capacity 2.5. User has completed 2 full dialogues,
//       level = 1 - 2*(1/2.5) = 0.2. Opening the 3rd dialogue → tight
//       credit → paywall should fire at the planned cutoff step.
//   (b) refill:     capacity 1.5. User has completed 1 full dialogue,
//       level = 1 - 1/1.5 = 0.333. Opening the 2nd dialogue → fits
//       (0.333 * 1.5 = 0.5 < 1 — actually tight, paywall fires).
// For each case, open psy ch1 d1, walk nextStep repeatedly, capture
// the screen at the moment the paywall arms, and dump the computed
// plan + which step landed.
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

async function runCase(label, { fillType, startLevel }) {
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
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
  await page.evaluate(() => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject','psychology');
    localStorage.setItem('corpus_lang','en');
    localStorage.setItem('_ir_debug_mode','force_interactive');
  });
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof window._irOpen === 'function' && typeof window.setAppLang === 'function', { timeout:15000 });
  await page.evaluate(() => setAppLang('en'));
  // Overwrite state.bulb AFTER loadState/supabase-merge path.
  await page.evaluate(({ fillType, startLevel }) => {
    const cap = fillType === 'first' ? 2.5 : 1.5;
    state.bulb = { level: startLevel, capacity: cap, fillType: fillType,
      updatedAt: new Date().toISOString(),
      lastFillAt: new Date(Date.now() + 60_000).toISOString(),
      hasFilledOnce: true };
    try { saveStateLocal(); } catch (_) {}
  }, { fillType, startLevel });
  await page.evaluate(() => { window._irFast = true; });

  await page.evaluate(() => openReader(1, 1, { entry: 'test' }));
  await page.waitForFunction(() => document.getElementById('screen-ireader')?.classList.contains('active'), { timeout: 10000 });
  await page.waitForTimeout(400);

  // Dump the computed plan — ctx._bulbPlan is set on first drain call,
  // but we can also compute it directly for reporting.
  const planInfo = await page.evaluate(() => {
    const data = window.INTERACTIVE_PSYCHOLOGY_CH1.days[0];
    return {
      totalSteps: data.steps.length,
      stepKinds: data.steps.map(s => s.k),
      startLevel: _bulbLevel(),
      capacity: state.bulb.capacity,
      fillType: state.bulb.fillType,
    };
  });
  console.log(`[${label}] plan context:`, JSON.stringify(planInfo));

  // Simulate step advances by invoking the engine's drain path directly
  // with a controlled stepIndex. This is what nextStep() does: bump
  // ctx.stepIndex, call _bulbDrainStep(ctx), check for paywall. Doing it
  // this way bypasses step-kind-specific UI (chat animations, pickers)
  // that the engine hasn't exposed to outside test code.
  let paywalledAt = -1;
  for (let i = 1; i <= planInfo.totalSteps; i++) {
    const s = await page.evaluate(async (stepIdx) => {
      const ctx = window._ctx;
      if (!ctx) return { ok: false, reason: 'no_ctx' };
      ctx.stepIndex = stepIdx;
      // Invoke the same code path nextStep uses. The engine's
      // _bulbDrainStep is private, but it reads ctx + the window-level
      // _bulbDrain / _bulbLevel / _bulbShowPaywall. Replicate the public
      // surface inline so the test executes the same decisions.
      // First-step: plan is computed on first call.
      if (!ctx._bulbPlan) {
        // Mimic _bulbPlanIrDialogue inline (we can't reach the private
        // function). Should match the real plan the engine computed.
        const totalSteps = ctx.totalSteps;
        const steps = ctx.DAYS[ctx.dayIdx].steps;
        const bulb = state.bulb;
        const cap = bulb.capacity;
        const level = _bulbLevel();
        const dialoguesLeft = level * cap;
        let plan;
        if (dialoguesLeft >= 1) {
          plan = { cutoffIdx: totalSteps, cutoffStepKind: null, perStepDrain: (1/cap)/totalSteps, planLevel: level, planCapacity: cap };
        } else {
          let firstQuiz = -1;
          for (let j = 0; j < steps.length; j++) if (steps[j].k === 'quiz') { firstQuiz = j; break; }
          let idx = firstQuiz >= 0 ? firstQuiz : Math.floor(totalSteps * 0.6);
          while (idx < totalSteps && steps[idx] && steps[idx].k === 'chat') idx++;
          plan = { cutoffIdx: idx, cutoffStepKind: steps[idx]?.k || null, perStepDrain: idx > 0 ? (level / idx) : level, planLevel: level, planCapacity: cap };
        }
        ctx._bulbPlan = plan;
      }
      const plan = ctx._bulbPlan;
      _bulbDrain(plan.perStepDrain);
      const atCutoff = (ctx.stepIndex >= plan.cutoffIdx) && (plan.cutoffIdx < ctx.totalSteps);
      if (atCutoff && !ctx._bulbPaywalled) {
        ctx._bulbPaywalled = true;
        state.bulbResume = { subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId, stepIndex: ctx.stepIndex };
        try { saveStateLocal(); } catch(_){}
        _bulbShowPaywall({ variant: 'empty_mid', subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId });
      }
      return {
        ok: true,
        stepIdx,
        bulb: _bulbLevel(),
        plan: { cutoffIdx: plan.cutoffIdx, cutoffStepKind: plan.cutoffStepKind, perStepDrain: plan.perStepDrain },
        paywalled: !!ctx._bulbPaywalled,
      };
    }, i);
    if (s.paywalled) { paywalledAt = i; break; }
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(600);
  const out = `${OUT}/ir_bulb_cutoff_planned_${label}.png`;
  await page.screenshot({ path: out, fullPage: false });

  const final = await page.evaluate(() => {
    const ctx = window._ctx;
    return {
      bulbLevel: _bulbLevel(),
      bulbResume: state.bulbResume,
      paywallActive: !!document.getElementById('modal-paywall')?.classList.contains('active'),
      plan: ctx && ctx._bulbPlan || null,
      ctxStepIndex: ctx ? ctx.stepIndex : null,
    };
  });
  console.log(`[${label}] result: paywalled_at_tap=${paywalledAt}  final:`, JSON.stringify(final));
  await ctx.close();
  return { planInfo, final };
}

// Case (a): first_fill, 3rd dialogue. Level = 1 - 2*(1/2.5) = 0.2.
await runCase('first_fill_third_dialogue', { fillType: 'first', startLevel: 0.2 });
// Case (b): refill, 2nd dialogue. Level = 1 - 1/1.5 ≈ 0.333.
await runCase('refill_second_dialogue', { fillType: 'refill', startLevel: 0.333 });

await browser.close(); app.s.close();
