// 1b.1 isolated harness. Loads the app, forces the ab_group to
// 'interactive' (via debug override), runs _irEnsureLoaded() + _irOpen()
// for each (subject, lang) combo, asserts the host activates and the
// first page renders. Also covers:
//   - control-arm users emit zero requests for content/interactive/*.
//   - A 404 for content/interactive/ch1.js produces load_failed +
//     interactive_fallback event.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/tmp/corpus-interactive-ch1-ab/www';
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };

async function startServer({ fourOhFour = [] } = {}) {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = '/index.html';
        if (fourOhFour.some(f => p.endsWith(f))) {
          res.writeHead(404); res.end('forced 404'); return;
        }
        const abs = join(WWW, p);
        res.writeHead(200, { 'Content-Type': MIME[extname(abs)] || 'application/octet-stream' });
        res.end(await readFile(abs));
      } catch (e) {
        if (!res.headersSent) res.writeHead(404);
        res.end();
      }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

async function session(app, { lang = 'en', group = 'interactive', debug = true } = {}) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(({ g, l, d }) => {
    window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
    window.__CORPUS_DEBUG_BUILD = !!d;
    if (d) localStorage.setItem('_ir_debug_mode', g === 'interactive' ? 'force_interactive' : 'force_control');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_subject', 'philosophy');
  }, { g: group, l: lang, d: debug });
  const page = await ctx.newPage();
  const errs = [];
  const requests = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
  page.on('request', r => requests.push(r.url()));
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  return { browser, ctx, page, errs, requests };
}

const results = [];
function rec(name, pass, ev) { results.push({ name, pass, ev }); console.log(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '')); }

// --- T1: engine ready after ensureLoaded --------------------------
{
  const app = await startServer();
  const s = await session(app);
  const r = await s.page.evaluate(async () => {
    const ok = await _irEnsureLoaded();
    return { loaded: ok, engineReady: !!window.__IR_ENGINE_READY, openIsFn: typeof window._irOpen === 'function', closeIsFn: typeof window._irClose === 'function' };
  });
  await s.browser.close(); app.s.close();
  const pass = r.loaded && r.engineReady && r.openIsFn && r.closeIsFn && s.errs.length === 0;
  rec('T1_ensureLoaded_interactive_arm', pass, JSON.stringify(r) + ' errs=' + s.errs.length);
}

// --- T2: control-arm never requests content/interactive/* -----------
{
  const app = await startServer();
  const s = await session(app, { group: 'control' });
  const r = await s.page.evaluate(async () => {
    const ok = await _irEnsureLoaded();
    return { loaded: ok, engineReady: !!window.__IR_ENGINE_READY };
  });
  await s.browser.close(); app.s.close();
  const interactiveHits = s.requests.filter(u => /\/content\/interactive\//.test(u));
  const pass = r.loaded === false && r.engineReady === false && interactiveHits.length === 0;
  rec('T2_control_no_interactive_requests', pass, 'loaded=' + r.loaded + ' interactive_reqs=' + interactiveHits.length);
}

// --- T3-T5: _irOpen renders first page for 6 (subject, lang) combos ---
const combos = [
  ['philosophy', 'en'], ['philosophy', 'he'],
  ['psychology', 'en'], ['psychology', 'he'],
  ['economics',  'en'], ['economics',  'he'],
];
for (const [subject, lang] of combos) {
  const app = await startServer();
  const s = await session(app, { lang });
  const r = await s.page.evaluate(async ({ subject }) => {
    const ok = await _irEnsureLoaded();
    if (!ok) return { ok: false, reason: 'ensureLoaded' };
    const opened = _irOpen(subject, 1, 1, { entry: 'test' });
    await new Promise(res => setTimeout(res, 800));  // wait for first typing bubble to finish
    const host = document.getElementById('screen-ireader');
    const active = !!(host && host.classList.contains('active'));
    const lineCount = host ? host.querySelectorAll('.ln').length : 0;
    const dataSubj = host ? host.dataset.subj : null;
    const lang0 = document.documentElement.lang;
    return { ok: true, opened, active, lineCount, dataSubj, lang0 };
  }, { subject });
  await s.browser.close(); app.s.close();
  const pass = r.ok && r.opened && r.active && r.lineCount > 0 && r.dataSubj === subject && s.errs.length === 0;
  rec('T3_' + subject + '_' + lang + '_renders', pass, 'active=' + r.active + ' lines=' + r.lineCount + ' subj=' + r.dataSubj + ' errs=' + s.errs.length);
}

// --- T6: simulated load failure fires interactive_fallback -----------
{
  const app = await startServer({ fourOhFour: ['/content/interactive/ch1.js'] });
  const s = await session(app);
  const r = await s.page.evaluate(async () => {
    const ok = await _irEnsureLoaded();
    const log = window.__corpusPhLog || [];
    const fb = log.filter(e => e.event === 'interactive_fallback');
    return { ok, engineReady: !!window.__IR_ENGINE_READY, fallbackCount: fb.length, fallbackReason: fb[0] && fb[0].props && fb[0].props.reason };
  });
  await s.browser.close(); app.s.close();
  const pass = r.ok === false && r.engineReady === false && r.fallbackCount >= 1 && r.fallbackReason === 'load_failed';
  rec('T6_load_failure_fires_fallback', pass, 'loaded=' + r.ok + ' fallbacks=' + r.fallbackCount + ' reason=' + r.fallbackReason);
}

const nPass = results.filter(r => r.pass).length;
const nFail = results.length - nPass;
console.log('---');
console.log('SUMMARY: ' + nPass + '/' + results.length + ' PASS' + (nFail ? ' · ' + nFail + ' FAIL' : ''));
process.exit(nFail ? 1 : 0);
