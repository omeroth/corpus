// 1s harness — intro-page contact sheet.
//
// Screenshots the "Who am I?" page (engine page 2) of all 32
// dialogues named in content/interactive/thinker-intros.json. Saved
// to ~/Downloads/ir_ab/1s/<subject>-d<N>.png for eyeball review.
//
// Also acts as a live smoke test: a missing intro page, a page with
// no speaker bubble, or a mismatched thinker name fails.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { homedir } from 'node:os';

const RUN_TIMEOUT_MS = 10 * 60 * 1000;
const EVAL_TIMEOUT_MS = 30 * 1000;
const GOTO_TIMEOUT_MS = 30 * 1000;
const SHOT_DIR = join(homedir(), 'Downloads', 'ir_ab', '1s');
await mkdir(SHOT_DIR, { recursive: true });

const REPO = '/tmp/corpus-interactive-ch1-ab';
const WWW = join(REPO, 'www');
const INTROS = JSON.parse(readFileSync(join(REPO, 'content/interactive/thinker-intros.json'), 'utf8'));
const SUBJECT_TO_WEEK = {
  philosophy: { subject: 'philosophy', weekId: 1 },
  psychology: { subject: 'psychology', weekId: 1 },
  economics:  { subject: 'economics',  weekId: 1 },
  philbonus:  { subject: 'philosophy', weekId: 'bonus4'    },
  psybonus:   { subject: 'psychology', weekId: 'bonusPsy4' },
  econbonus:  { subject: 'economics',  weekId: 'bonusEcon4' },
};
const NARRATOR_NAME_EN = { philosophy:'Socrates', philbonus:'Socrates', psychology:'Sigmund Freud', psybonus:'Sigmund Freud', economics:'Adam Smith', econbonus:'Adam Smith' };
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };

const results = [];
const watchdog = setTimeout(() => {
  console.error('FAIL: run_timeout (10 min exceeded)');
  console.log('---');
  console.log(`SUMMARY: ${results.filter(r=>r.pass).length}/${results.length} PASS (incomplete — watchdog)`);
  process.exit(1);
}, RUN_TIMEOUT_MS);
watchdog.unref && watchdog.unref();
process.on('unhandledRejection', (e) => {
  const m = String(e && e.message || e);
  if (m.includes('Target page, context or browser has been closed')) return;
  if (m.includes('Browser has been closed')) return;
  console.error('[unhandled]', m.slice(0, 200));
});

function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}
function withTimeout(p, ms, label) {
  return new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('evaluate_timeout:' + (label||''))), ms);
    p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); });
  });
}
const safeEval = (page, fn, arg, label='') => withTimeout(page.evaluate(fn, arg), EVAL_TIMEOUT_MS, label);

async function startServer() {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = '/index.html';
        res.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream' });
        res.end(await readFile(join(WWW, p)));
      } catch (_) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

async function snapIntro(page, entry) {
  const map = SUBJECT_TO_WEEK[entry.subject];
  await safeEval(page, (sb) => { try { state.subject = sb; } catch(_){} }, map.subject, 's-subj');
  await safeEval(page, () => { try { setAppLang('en'); } catch(_){} }, null, 's-lang');
  await safeEval(page, (arg) => { try { openReader(arg.w, arg.d, { entry: 'test' }); } catch(_){} },
    { w: map.weekId, d: entry.day }, 's-open');
  // Wait for engine active.
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(150);
    const ok = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      return !!(h && h.classList.contains('active'));
    });
    if (ok) break;
  }
  // Advance past page 1 (hook) → intro page.
  for (let i = 0; i < 25; i++) {
    const kind = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      const lab = (h.querySelector('#ir-lab') || {}).textContent || '';
      if (lab === 'Who am I?' || lab === 'מי אני?') return 'onIntro';
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return 'opt'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    });
    if (kind === 'onIntro') break;
    await page.waitForTimeout(220);
  }
  // Settle typing animation on intro page.
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(150);
    const ready = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return false;
      const lab = (h.querySelector('#ir-lab') || {}).textContent || '';
      if (lab !== 'Who am I?') return false;
      const msg = h.querySelector('#ir-feed .ln .msg');
      const typing = h.querySelector('.typing');
      return !typing && !!(msg && (msg.textContent || '').trim().length >= 25);
    });
    if (ready) break;
  }
  const probe = await safeEval(page, () => {
    const h = document.getElementById('screen-ireader');
    const who = h && h.querySelector('#ir-feed .who');
    const msg = h && h.querySelector('#ir-feed .ln .msg');
    const img = h && h.querySelector('#ir-feed .ln img');
    return {
      who: who ? (who.textContent || '').trim() : null,
      text: msg ? (msg.textContent || '').trim() : null,
      src:  img ? img.getAttribute('src') : null,
    };
  });
  const filename = `${entry.subject}-d${entry.day}.png`;
  const host = await page.$('#screen-ireader');
  if (host) await host.screenshot({ path: join(SHOT_DIR, filename) });
  return { ...probe, filename };
}

let server;
try {
  server = await startServer();
  const browser = await webkit.launch({ headless: true });
  let ctx, page;
  try {
    ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => {
      window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
      window.__CORPUS_DEBUG_BUILD = true;
      localStorage.setItem('_ir_debug_mode', 'force_interactive');
      localStorage.setItem('corpus_lang', 'en');
      localStorage.setItem('corpus_subject', 'philosophy');
      localStorage.setItem('corpus_onboarding_done', '1');
    });
    page = await ctx.newPage();
    page.setDefaultTimeout(EVAL_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(GOTO_TIMEOUT_MS);
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
    await page.goto(`http://127.0.0.1:${server.port}/`, { waitUntil: 'load', timeout: GOTO_TIMEOUT_MS });
    await page.waitForTimeout(500);
    const bad = [];
    for (const e of INTROS) {
      const r = await snapIntro(page, e);
      const expectedName = (e.speaker === 'narrator') ? NARRATOR_NAME_EN[e.subject] : e.name;
      // Name alias: Wittgenstein / Jung CH entries are shorter than the
      // intros full name. Accept any name that includes "Wittgenstein"
      // or ends in "Jung" (Carl Gustav Jung / Carl Jung both acceptable).
      const nameOk = r.who === expectedName ||
        (e.speaker === 'self' && /Wittgenstein/.test(expectedName) && /Wittgenstein/.test(r.who || '')) ||
        (e.speaker === 'self' && /Jung/.test(expectedName) && /Jung/.test(r.who || ''));
      const textStartsOk = e.speaker === 'self'
        ? /^Hi, I am /.test(r.text || '')
        : /^Meet /.test(r.text || '');
      // Never Dan / The critic.
      const notDanCritic = r.who !== 'Dan' && r.who !== 'The critic';
      if (!nameOk || !textStartsOk || !notDanCritic) {
        bad.push({ ...e.subject ? { subject: e.subject, day: e.day } : null, who: r.who, text: r.text && r.text.slice(0, 60), src: r.src, filename: r.filename, nameOk, textStartsOk, notDanCritic });
      }
    }
    rec('S1_contact_sheet_32_intros_rendered_correctly', bad.length === 0 && errs.length === 0,
      `rendered=${INTROS.length} bad=${bad.length} errs=${errs.length}${bad.length ? ' sample=' + JSON.stringify(bad.slice(0, 3)) : ''}`);
  } finally {
    try { if (ctx) await ctx.close(); } catch (_) {}
    try { await browser.close(); } catch (_) {}
  }
} finally {
  if (server && server.s) { try { server.s.close(); } catch (_) {} }
}

console.log('---');
console.log(`SUMMARY: ${results.filter(r => r.pass).length}/${results.length} PASS`);
clearTimeout(watchdog);
if (results.some(r => !r.pass)) process.exit(1);
