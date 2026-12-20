// Dark-mode screenshots of Panels B and C in EN to verify the
// text-on-accent fixes (--surface → --on-accent) keep white
// contrast in dark mode on the CTA, pct pill, card back "?", etc.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/thinker_match`;
await mkdir(OUT, { recursive: true });
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8', '.woff2':'font/woff2' };
const srv = (root) => new Promise(r => {
  const s = createServer(async (req,res)=>{ try{ let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); } catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); } });
  s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port}));
});

const app = await srv(WWW);
const browser = await webkit.launch({ headless: true, colorScheme: 'dark' });
const errs = [];

const ctx = await browser.newContext({
  viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  colorScheme: 'dark',
});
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

await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil: 'load', timeout: 60000 });
await page.evaluate(() => {
  try { localStorage.clear(); } catch(_){}
  localStorage.setItem('corpus_onboarding_done', '1');
  localStorage.setItem('corpus_subject', 'psychology');
  localStorage.setItem('corpus_lang', 'en');
  localStorage.setItem('corpus_state', JSON.stringify({
    v:3, subject:'psychology', lang:'en', isPaid:true, currentScreen:'home',
    completedDays:{'psychology-1-1':true,'psychology-1-2':true,'psychology-1-3':true},
    hookAnswers:{
      psy_measure:{i:0,text:'',written:false,day:'1-1',at:'2026-12-18T10:00:00Z'},
      psy_stream:{i:0,text:'',written:false,day:'1-2',at:'2026-12-18T10:30:00Z'},
      psy_cb2:{i:1,text:'',written:false,day:'1-2',at:'2026-12-18T11:00:00Z'},
      psy_aware:{i:0,text:'',written:false,day:'1-3',at:'2026-12-18T11:30:00Z'},
    },
    dailyStreak:1, activeDates:[], bulb: { level: 1, updatedAt: new Date().toISOString() },
  }));
});
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => document.getElementById('screen-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
// Force dark theme.
await page.evaluate(() => {
  document.documentElement.classList.add('dark');
  // Belt and braces in case the project uses a separate dark toggle API.
  try { if (typeof setTheme === 'function') setTheme('dark'); } catch(_) {}
});
await page.addStyleTag({ content: `:root { --safe-top: 59px; --safe-bottom: 34px; }` });

// Open the flow directly for Panel B/C screenshots.
await page.evaluate(() => {
  const r = computeThinkerMatch('psychology', {
    hookAnswers: state.hookAnswers,
    hookOptions: HOOK_OPTIONS,
    metThinkerIds: ['wundt','james','freud','jung','skinner','rogers'],
    hasMatchContent: (id) => id === 'wundt',
    current: null, lastAsk: null,
  });
  const top = r.ranked[0] || { thinkerId:'wundt', pct:75, agreed:[], against:[] };
  showThinkerMatchFlow({
    subject:'psychology', kind:'first',
    thinkerId: top.thinkerId, pct: top.pct, tagged: r.tagged,
    reasons: { agreed: top.agreed, against: top.against },
    ranked: r.ranked.map(x => ({ thinkerId:x.thinkerId, pct:x.pct })),
    tipping: null, lang:'en',
  });
});
await page.waitForTimeout(500);
// Advance from A to B.
await page.evaluate(() => document.getElementById('tm-a-reveal-btn')?.click());
await page.waitForTimeout(900);
const bShot = `${OUT}/dark_screen_b_en.png`;
await page.screenshot({ path: bShot, fullPage: false });
// Advance from B to C.
await page.evaluate(() => document.getElementById('tm-b-continue')?.click());
await page.waitForTimeout(600);
const cShot = `${OUT}/dark_screen_c_en.png`;
await page.screenshot({ path: cShot, fullPage: false });

await ctx.close(); await browser.close(); app.s.close();

console.log('Dark-mode shots:');
console.log('  ' + bShot);
console.log('  ' + cShot);
console.log('Console errors:', errs.length);
for (const e of errs.slice(0,20)) console.log('  ' + e.slice(0,200));
process.exit(errs.length === 0 ? 0 : 1);
