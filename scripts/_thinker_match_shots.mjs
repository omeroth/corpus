// Screenshot the thinker-match overlay (screens A, B, C) in EN + HE at
// 393x852. Seeds a wundt first-match scenario via state.hookAnswers and
// drives showThinkerMatchFlow directly. Writes to ~/Downloads/thinker_match/.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/thinker_match`;
await mkdir(OUT, { recursive: true });

const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8', '.woff2':'font/woff2' };
const srv = (root) => new Promise(r => {
  const s = createServer(async(req,res)=>{ try{ let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); } catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); } });
  s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port}));
});

const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });
const errs = [], pageErrs = [];

async function boot(lang) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '/* blocked */' }));
  await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await ctx.addInitScript(() => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{
      Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})},
      App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})},
      StatusBar:{setStyle:async()=>({})},
      CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })},
      SocialLogin:{ initialize:async()=>({}), login:async()=>({}), logout:async()=>({}) },
    }};
    window.posthog = { __loaded:true, init:()=>{}, register:()=>{}, capture:()=>{}, identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{}}, opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, onFeatureFlags:(cb)=>setTimeout(cb,10), getFeatureFlag:()=>undefined, isFeatureEnabled:()=>false };
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  page.on('pageerror', e => pageErrs.push(String(e && e.message || e)));
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil: 'load', timeout: 60000 });
  // Seed: an onboarded user with wundt unlocked + hook answers aligned with wundt.
  await page.evaluate((lang) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done', '1');
    localStorage.setItem('corpus_subject', 'psychology');
    localStorage.setItem('corpus_lang', lang);
    // We need Wundt to count as "met". completedDays granting wundt-points gets
    // picked up by isThinkerUnlocked via thinkerPoints().
    const completed = {
      '1-1': true, '1-2': true, '1-3': true, // guarantees wundt + james + freud points
    };
    const hookAnswers = {
      psy_measure: { i: 0, text: '', written: false, day: '1-1', at: '2026-12-18T10:00:00Z' }, // wundt +1
      psy_stream:  { i: 0, text: '', written: false, day: '1-2', at: '2026-12-18T10:30:00Z' }, // wundt +1
      psy_cb2:     { i: 1, text: '', written: false, day: '1-2', at: '2026-12-18T11:00:00Z' }, // wundt +1
      psy_aware:   { i: 0, text: '', written: false, day: '1-3', at: '2026-12-18T11:30:00Z' }, // wundt +1
    };
    const payload = {
      v:3, subject:'psychology', lang:lang, isPaid:true, currentScreen:'home',
      completedDays: completed, dailyStreak:1, activeDates:[],
      hookAnswers: hookAnswers,
      bulb: { level: 1, updatedAt: new Date().toISOString() },
    };
    localStorage.setItem('corpus_state', JSON.stringify(payload));
  }, lang);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });
  return { ctx, page };
}

async function openFlow(page, lang, kind) {
  // Build the opts object the way finishDay would build it from
  // computeThinkerMatch's result, then call showThinkerMatchFlow directly.
  const probe = await page.evaluate(({ lang, kind }) => {
    const met = (typeof getUnlockedThinkerIds === 'function') ? getUnlockedThinkerIds() : [];
    const r = computeThinkerMatch('psychology', {
      hookAnswers: state.hookAnswers,
      hookOptions: HOOK_OPTIONS,
      // Force-include the ch1 psychology thinkers so the compute isn't gated
      // by completedDays mapping. The real app uses getUnlockedThinkerIds().
      metThinkerIds: ['wundt','james','freud','jung','skinner','rogers'],
      hasMatchContent: (id) => id === 'wundt',  // only wundt has match content today
      current: kind === 'switch' ? { thinkerId: 'james', pct: 55 } : null,
      lastAsk: kind === 'switch' ? { askKey: 'psy_cb2', optionIdx: 1 } : null,
    });
    const top = r.ranked[0] || { thinkerId: 'wundt', pct: 75, agreed: [], against: [] };
    const opts = {
      subject: 'psychology',
      kind: kind,
      thinkerId: top.thinkerId,
      pct: top.pct,
      prevThinker: kind === 'switch' ? 'james' : null,
      prevPct:     kind === 'switch' ? 55 : null,
      reasons: { agreed: top.agreed, against: top.against },
      ranked: r.ranked.map(x => ({ thinkerId: x.thinkerId, pct: x.pct })),
      tipping: r.tipping || (kind === 'switch' ? { askKey: 'psy_cb2', optionIdx: 1 } : null),
      lang: lang,
    };
    // Fire-and-forget — showThinkerMatchFlow's Promise only resolves on
    // user close, which we drive from the test, not from this evaluate.
    showThinkerMatchFlow(opts);
    return {
      metCount: met.length,
      hookAnswerKeys: Object.keys(state.hookAnswers || {}),
      rankedTop: r.ranked && r.ranked[0] ? { id: r.ranked[0].thinkerId, pct: r.ranked[0].pct, touches: r.ranked[0].touches, agreed: r.ranked[0].agreed.length, against: r.ranked[0].against.length } : null,
      tagged: r.tagged,
    };
  }, { lang, kind });
  console.log('probe:', JSON.stringify(probe));
  await page.waitForTimeout(500);
}

const results = [];
for (const lang of ['en','he']) {
  // First-match path: A -> B -> C
  const { ctx, page } = await boot(lang);
  await openFlow(page, lang, 'first');
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/screen_a_${lang}.png`, fullPage: false });
  results.push(`screen A (${lang}): ${OUT}/screen_a_${lang}.png`);

  // Tap Reveal → B (flip + transition)
  await page.evaluate(() => { document.getElementById('tm-a-reveal-btn')?.click(); });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/screen_b_${lang}.png`, fullPage: false });
  results.push(`screen B (${lang}): ${OUT}/screen_b_${lang}.png`);

  // Tap Continue → C
  await page.evaluate(() => { document.getElementById('tm-b-continue')?.click(); });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/screen_c_${lang}.png`, fullPage: false });
  results.push(`screen C (${lang}): ${OUT}/screen_c_${lang}.png`);

  await ctx.close();
}

await browser.close(); app.s.close();
console.log('\n=== Shots ===');
for (const r of results) console.log('  ' + r);
console.log('\nConsole errors: ' + errs.length);
for (const e of errs.slice(0, 20)) console.log('  ' + e.slice(0, 200));
console.log('Page errors: ' + pageErrs.length);
for (const e of pageErrs.slice(0, 20)) console.log('  ' + e.slice(0, 200));
const ok = errs.length === 0 && pageErrs.length === 0;
console.log(ok ? '\nOK' : '\nFAIL');
process.exit(ok ? 0 : 1);
