// Render the 1080x1920 thinker-match share card in-app via the real
// _tmBuildShareCardBlob renderer, then save EN + HE samples to
// ~/Downloads/thinker_match/ for review. Uses Wundt @ 72% with a ranked
// list that makes Freud "Most unlike me" so both lines are exercised.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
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
const browser = await webkit.launch({ headless: true });

async function render(lang) {
  const ctx = await browser.newContext({ viewport:{ width:393, height:852 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, ignoreHTTPSErrors:true });
  await ctx.route('**/corpusapp.io/version.json*', r => r.fulfill({ status:200, contentType:'application/json', body:'{"version":"2.1.2"}' }));
  await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status:200, contentType:'text/javascript', body:'/* blocked */' }));
  await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status:200, contentType:'application/json', body:'{}' }));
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
  const errs = [];
  page.on('console', m => { if (m.type()==='error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + (e && e.message || String(e))));
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
  await page.evaluate((lang) => {
    try { localStorage.clear(); } catch(_){}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_subject','psychology');
    localStorage.setItem('corpus_lang', lang);
  }, lang);
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof window._tmBuildShareCardBlob === 'function', { timeout: 15000 });
  // Build the blob for Wundt @ 72% with a ranked list so Freud is unlike.
  const dataUrl = await page.evaluate(async (lang) => {
    const blob = await window._tmBuildShareCardBlob({
      subject:   'psychology',
      thinkerId: 'wundt',
      pct:       72,
      ranked: [
        { thinkerId: 'wundt', pct: 72 },
        { thinkerId: 'james', pct: 58 },
        { thinkerId: 'freud', pct: 24 },
      ],
      lang: lang,
    });
    if (!blob) return null;
    return await new Promise(res => { const fr = new FileReader(); fr.onload = ()=> res(fr.result); fr.readAsDataURL(blob); });
  }, lang);
  await ctx.close();
  if (errs.length) { console.log('--- errors for ' + lang + ':'); for (const e of errs) console.log('  ' + e); }
  if (!dataUrl) { console.error('no blob for', lang); return null; }
  const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  const outPath = `${OUT}/share_card_wundt_${lang}.png`;
  await writeFile(outPath, Buffer.from(b64, 'base64'));
  console.log('wrote', outPath, 'errors:', errs.length);
  return outPath;
}

const paths = [];
for (const lang of ['en','he']) {
  const p = await render(lang);
  if (p) paths.push(p);
}
await browser.close(); app.s.close();
console.log('Done:');
for (const p of paths) console.log('  ' + p);
process.exit(paths.length === 2 ? 0 : 1);
