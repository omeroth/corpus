// Verify the native share flow in a mocked-Capacitor environment:
//   1. _tmSharePantheon builds the PNG blob
//   2. Filesystem.writeFile is called with a base64 string + Directory.Cache
//   3. Share.share is called with { files: [uri], text, url, title }
//   4. navigator.share is NEVER called on native
//   5. _shareCorpus is NOT called when Share.share succeeds
// Also exercises the _shareCorpus native branch (text+url, no files)
// via Capacitor Share plugin when the match pct would be zero.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8' };
const srv = (root) => new Promise(r => {
  const s = createServer(async (req,res)=>{ try{ let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/'||p==='')p='/index.html'; const abs=join(root,p); res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'}); res.end(await readFile(abs)); } catch(_){ if(!res.headersSent)res.writeHead(404); res.end(); } });
  s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port}));
});

const app = await srv(WWW);
const browser = await webkit.launch({ headless: true });
const ctx = await browser.newContext({ viewport:{ width:393, height:852 }, isMobile:true, hasTouch:true, ignoreHTTPSErrors:true });
await ctx.route('**/posthog-js@*/**', r => r.fulfill({ status:200, contentType:'text/javascript', body:'/* blocked */' }));
await ctx.route('**/*.i.posthog.com/**', r => r.fulfill({ status:200, contentType:'application/json', body:'{}' }));
await ctx.route('**/corpusapp.io/version.json*', r => r.fulfill({ status:200, contentType:'application/json', body:'{"version":"2.1.2"}' }));
await ctx.addInitScript(() => {
  window.__CORPUS_DEBUG_BUILD = true;
  // Expose a call log the test can read later.
  window.__CAP_CALLS = { filesystemWrite: [], shareShare: [], navShare: 0, canShare: 0 };
  const Filesystem = {
    writeFile: async function (opts) {
      window.__CAP_CALLS.filesystemWrite.push({
        path: opts && opts.path,
        directory: opts && opts.directory,
        hasData: typeof (opts && opts.data) === 'string' && opts.data.length > 0,
        dataLen: (opts && opts.data && opts.data.length) || 0,
      });
      return { uri: 'file:///tmp/cache/' + (opts && opts.path || 'out.png') };
    },
  };
  const Share = {
    share: async function (opts) {
      window.__CAP_CALLS.shareShare.push({
        hasFiles: Array.isArray(opts && opts.files) && opts.files.length > 0,
        files: (opts && opts.files) || [],
        text: opts && opts.text,
        url: opts && opts.url,
        title: opts && opts.title,
      });
      return {};
    },
  };
  window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{
    Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})},
    App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})},
    StatusBar:{setStyle:async()=>({})},
    CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })},
    SocialLogin:{ initialize:async()=>({}), login:async()=>({}), logout:async()=>({}) },
    Filesystem: Filesystem,
    Share: Share,
  }};
  window.posthog = { __loaded:true, init:()=>{}, register:()=>{}, capture:()=>{}, identify:()=>{}, reloadFeatureFlags:()=>{}, people:{set:()=>{}}, opt_in_capturing:()=>{}, opt_out_capturing:()=>{}, onFeatureFlags:(cb)=>setTimeout(cb,10), getFeatureFlag:()=>undefined, isFeatureEnabled:()=>false };
});
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load', timeout:60000 });
await page.evaluate(() => {
  try { localStorage.clear(); } catch(_){}
  localStorage.setItem('corpus_onboarding_done','1');
  localStorage.setItem('corpus_subject','psychology');
  localStorage.setItem('corpus_lang','en');
});
await page.reload({ waitUntil:'load' });
await page.waitForFunction(() => typeof window._tmBuildShareCardBlob === 'function' && !!window.Capacitor.Plugins.Share, { timeout:15000 });

// --- Case 1: Pantheon pin → native file share ---
const r1 = await page.evaluate(async () => {
  // Spy on navigator.share so we can assert it isn't called on native.
  navigator.share = async function() { window.__CAP_CALLS.navShare++; };
  navigator.canShare = function() { window.__CAP_CALLS.canShare++; return true; };
  // Spy on _shareCorpus — on native we only fall back if Share.share throws.
  let shareCorpusCalls = 0;
  const orig = window._shareCorpus;
  window._shareCorpus = async function() { shareCorpusCalls++; return true; };
  if (!state.matchBySubject) state.matchBySubject = {};
  state.matchBySubject.psychology = { thinkerId:'wundt', pct:72, at:new Date().toISOString() };
  window._tmSharePantheon('psychology');
  await new Promise(r => setTimeout(r, 1500));
  window._shareCorpus = orig;
  return { calls: window.__CAP_CALLS, shareCorpusCalls };
});
console.log('--- Case 1: native file share ---');
console.log(JSON.stringify(r1, null, 2));

// --- Case 2: _shareCorpus (no files) → Share.share with text+url ---
const r2 = await page.evaluate(async () => {
  window.__CAP_CALLS.shareShare = [];
  window.__CAP_CALLS.navShare = 0;
  await window._shareCorpus('test_source', 'Hello', 'https://corpusapp.io/t/wundt-en.html');
  return { calls: window.__CAP_CALLS };
});
console.log('--- Case 2: _shareCorpus native path ---');
console.log(JSON.stringify(r2, null, 2));

await browser.close(); app.s.close();

// Assertions.
const c1 = r1.calls;
const okCase1 =
  c1.filesystemWrite.length === 1 &&
  c1.filesystemWrite[0].directory === 'CACHE' &&
  c1.filesystemWrite[0].hasData === true &&
  (c1.filesystemWrite[0].path || '').indexOf('wundt') >= 0 &&
  c1.shareShare.length === 1 &&
  c1.shareShare[0].hasFiles === true &&
  typeof c1.shareShare[0].text === 'string' && c1.shareShare[0].text.indexOf('Wilhelm Wundt') >= 0 &&
  typeof c1.shareShare[0].url === 'string'  && c1.shareShare[0].url.indexOf('wundt-en.html') >= 0 &&
  c1.navShare === 0 &&
  r1.shareCorpusCalls === 0;

const c2 = r2.calls;
const okCase2 =
  c2.shareShare.length === 1 &&
  c2.shareShare[0].hasFiles === false &&
  c2.shareShare[0].text === 'Hello' &&
  c2.shareShare[0].url === 'https://corpusapp.io/t/wundt-en.html' &&
  c2.navShare === 0;

console.log('\nCase 1 (match flow native file share):', okCase1 ? 'OK' : 'FAIL');
console.log('Case 2 (_shareCorpus native sheet):    ', okCase2 ? 'OK' : 'FAIL');
process.exit((okCase1 && okCase2) ? 0 : 1);
