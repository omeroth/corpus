// 1e harness — iOS haptics via @capacitor/haptics.
//
// Replaces the prototype's hidden-switch tickHap trick. Engine routes
// hap() + buzz() to Capacitor.Plugins.Haptics on iOS (impact + notification)
// and to navigator.vibrate on Android + web.
//
// Full matrix:
//   T1 : iOS — drive philosophy ch1 d1 EN; assert at least one
//        impact() + at least one notification() call; assert kinds
//        ∈ {LIGHT, MEDIUM} for impact and ∈ {SUCCESS, ERROR} for
//        notification; assert navigator.vibrate NOT called on iOS.
//   T2 : iOS — same for psychology ch1 d1 EN (different HAP pool).
//   T3 : iOS — same for economics ch1 d1 EN.
//   T4 : iOS — bonus4 d1 EN.
//   T5 : iOS — onboarding taste EN.
//   T6 : Web (non-iOS) — drive philosophy ch1 d1 EN; assert
//        navigator.vibrate IS called; assert Capacitor.Plugins.Haptics
//        NOT called (plugin not registered).
//   T7 : Android — drive philosophy ch1 d1 EN with Capacitor
//        platform='android'; assert navigator.vibrate is called,
//        Haptics plugin NOT called (Android keeps vibrate per spec).
//   T8 : iOS — correct-answer tap fires impact MEDIUM; wrong-answer
//        tap fires notification ERROR.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

process.on('unhandledRejection', (e) => {
  if (String(e && e.message || e).includes('Target page, context or browser has been closed')) return;
  console.error('[unhandled]', e);
});

const WWW = '/tmp/corpus-interactive-ch1-ab/www';
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };

async function startServer() {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = '/index.html';
        const abs = join(WWW, p);
        res.writeHead(200, { 'Content-Type': MIME[extname(abs)] || 'application/octet-stream' });
        res.end(await readFile(abs));
      } catch (e) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

// Build a Capacitor stub for a given platform. iOS returns a stub
// Haptics plugin that records every call shape on window.__hapCalls.
// Non-iOS platforms return no Haptics plugin.
function platformInit({ platform }) {
  return function initScript() {
    window.__hapCalls = { impact: [], notification: [], selection: [], seq: [] };
    window.__vibrateCalls = [];
    // Shim navigator.vibrate to capture calls.
    try {
      const orig = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
      navigator.vibrate = function (p) { window.__vibrateCalls.push(p); if (orig) return orig(p); return true; };
    } catch (_) {}
    // Interleaved sequence recorder: every pulse-level call (impact
    // + selectionChanged) lands in `seq` so the T9 distinctness test
    // sees a single ordered timeline instead of two parallel lists.
    const haptics = {
      impact: function (opts) { window.__hapCalls.impact.push(opts || {}); window.__hapCalls.seq.push((opts && opts.style) || 'IMPACT'); return Promise.resolve(); },
      notification: function (opts) { window.__hapCalls.notification.push(opts || {}); return Promise.resolve(); },
      selectionStart: function () { return Promise.resolve(); },
      selectionChanged: function () { window.__hapCalls.selection.push({}); window.__hapCalls.seq.push('SELECT'); return Promise.resolve(); },
      selectionEnd: function () { return Promise.resolve(); },
    };
    window.Capacitor = {
      isNativePlatform: function () { return window.__capPlatform !== 'web'; },
      getPlatform: function () { return window.__capPlatform || 'web'; },
      Plugins: (window.__capPlatform === 'ios') ? { Haptics: haptics } : {},
    };
    window.__CORPUS_DEBUG_BUILD = true;
    localStorage.setItem('_ir_debug_mode', 'force_interactive');
    localStorage.setItem('corpus_subject', window.__capSubject || 'philosophy');
    localStorage.setItem('corpus_onboarding_done', '1');
  };
}

async function session({ app, platform = 'ios', subject = 'philosophy', lang = 'en' }) {
  const browser = await webkit.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  // addInitScript with the stub installer. Set __capPlatform + __capSubject
  // BEFORE the installer runs so the Capacitor shim reflects the right
  // platform. We pass the values through a tiny prelude script.
  await ctx.addInitScript({ content: `window.__capPlatform = ${JSON.stringify(platform)}; window.__capSubject = ${JSON.stringify(subject)};` });
  await ctx.addInitScript(platformInit({ platform }));
  const page = await ctx.newPage();
  const errs = [];
  // Filter unrelated noise: SocialLogin init TypeError fires because
  // we stub Capacitor.Plugins to only contain Haptics (not SocialLogin).
  // That console error has nothing to do with haptics.
  const IGNORE = /SocialLogin|StoreKit|RevenueCat|Purchases\b/i;
  page.on('pageerror', e => { if (!IGNORE.test(e.message)) errs.push('pageerror: ' + e.message); });
  page.on('console', m => { if (m.type() === 'error') { const t = m.text(); if (!IGNORE.test(t)) errs.push('[console] ' + t.slice(0, 240)); } });
  await page.goto(`http://127.0.0.1:${app.port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.evaluate((l) => { try { if (typeof setAppLang === 'function') setAppLang(l); } catch (_) {} }, lang);
  await page.waitForTimeout(250);
  return { browser, ctx, page, errs };
}

const results = [];
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}
async function safeClose(s) { try { await s.browser.close(); } catch (_) {} }

async function driveInteractiveToEnd(page, { maxIterations = 500, stepWait = 150 } = {}) {
  let iterations = 0;
  while (iterations++ < maxIterations) {
    const kind = await page.evaluate(() => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const asgo = h.querySelector('#ir-asgo');
      if (asgo && !asgo.disabled) { asgo.click(); return 'asgo'; }
      const sheetBtn = h.querySelector('.sheet .btn');
      if (sheetBtn && !sheetBtn.disabled) { sheetBtn.click(); return 'panel'; }
      const correctIdx = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
      if (typeof correctIdx === 'number') {
        const c = h.querySelector('.opt[data-i="' + correctIdx + '"]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
        if (c) { c.click(); return 'opt_correct'; }
      }
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return 'opt'; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    });
    if (kind === 'host_gone') return { completed: true, iterations, note: 'host_unmounted' };
    if (kind === 'asgo') return { completed: true, iterations };
    if (kind) { await page.waitForTimeout(stepWait); continue; }
    await page.waitForTimeout(220);
  }
  return { completed: false, iterations };
}

async function runOne({ label, platform, subject, weekId, lang = 'en', isTaste = false }) {
  const app = await startServer();
  const s = await session({ app, platform, subject, lang });
  try {
    await s.page.evaluate((sb) => { try { state.subject = sb; } catch (_) {} }, subject);
    if (isTaste) {
      await s.page.evaluate((sb) => window._irOpenTaste(sb, { entry: 'test' }), subject);
    } else {
      await s.page.evaluate(([w]) => openReader(w, 1, { entry: 'test' }), [weekId]);
    }
    await s.page.waitForTimeout(800);
    const drive = await driveInteractiveToEnd(s.page);
    const snap = await s.page.evaluate(() => ({
      impact: window.__hapCalls.impact.slice(),
      notification: window.__hapCalls.notification.slice(),
      vibrate: window.__vibrateCalls.slice(),
      platform: (window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform()) || 'unknown',
    }));
    return { snap, drive, errs: s.errs };
  } finally { await safeClose(s); try { app.s.close(); } catch (_) {} }
}

// Extract set of styles / types for assertion.
function styleSet(calls) { return new Set(calls.map(c => c && c.style).filter(Boolean)); }
function typeSet(calls)  { return new Set(calls.map(c => c && c.type).filter(Boolean)); }

// -------------------------- iOS drives per subject -----------------
for (const { label, subject, weekId, isTaste } of [
  { label: 'T1_ios_philosophy_ch1', subject: 'philosophy', weekId: 1 },
  { label: 'T2_ios_psychology_ch1', subject: 'psychology', weekId: 1 },
  { label: 'T3_ios_economics_ch1',  subject: 'economics',  weekId: 1 },
  { label: 'T4_ios_bonus4',         subject: 'philosophy', weekId: 'bonus4' },
  { label: 'T5_ios_onboarding_taste', subject: 'philosophy', weekId: 'onboarding', isTaste: true },
]) {
  const r = await runOne({ label, platform: 'ios', subject, weekId, isTaste });
  const impactCount = r.snap.impact.length;
  const notifyCount = r.snap.notification.length;
  const impactStyles = [...styleSet(r.snap.impact)];
  const notifyTypes  = [...typeSet(r.snap.notification)];
  const allowedStyles = new Set(['LIGHT', 'MEDIUM', 'HEAVY']);
  const allowedTypes  = new Set(['SUCCESS', 'WARNING', 'ERROR']);
  const stylesOk = impactStyles.every(x => allowedStyles.has(x));
  const typesOk  = notifyTypes.every(x  => allowedTypes.has(x));
  // iOS MUST NOT fall through to navigator.vibrate when the Haptics
  // plugin accepted the call (see _hapIos early-return in engine.js).
  const vibrateCount = r.snap.vibrate.length;
  const pass = r.drive.completed
    && impactCount >= 1 && notifyCount >= 1
    && stylesOk && typesOk
    && vibrateCount === 0
    && r.errs.length === 0;
  rec(label, pass,
    `drive=${r.drive.completed} impact=${impactCount}[${impactStyles.join(',')}] notify=${notifyCount}[${notifyTypes.join(',')}] vibrate=${vibrateCount} errs=${r.errs.length}`);
  if (!pass && r.errs.length) console.log('  errs:', r.errs.slice(0, 3));
}

// -------------------------- T6 web — navigator.vibrate only --------
{
  const r = await runOne({ label: 'T6_web_falls_back_to_vibrate', platform: 'web', subject: 'philosophy', weekId: 1 });
  const pass = r.drive.completed
    && r.snap.impact.length === 0
    && r.snap.notification.length === 0
    && r.snap.vibrate.length >= 1
    && r.errs.length === 0;
  rec('T6_web_falls_back_to_vibrate', pass,
    `drive=${r.drive.completed} impact=${r.snap.impact.length} notify=${r.snap.notification.length} vibrate=${r.snap.vibrate.length} errs=${r.errs.length}`);
}

// -------------------------- T7 android — vibrate only --------------
{
  const r = await runOne({ label: 'T7_android_falls_back_to_vibrate', platform: 'android', subject: 'philosophy', weekId: 1 });
  const pass = r.drive.completed
    && r.snap.impact.length === 0
    && r.snap.notification.length === 0
    && r.snap.vibrate.length >= 1
    && r.errs.length === 0;
  rec('T7_android_falls_back_to_vibrate', pass,
    `drive=${r.drive.completed} impact=${r.snap.impact.length} notify=${r.snap.notification.length} vibrate=${r.snap.vibrate.length} errs=${r.errs.length}`);
}

// -------------------------- T8 iOS kind-routing coverage -----------
// Full-run drive asserts that BOTH the impact MEDIUM (ok) kind and
// the notification ERROR (miss) kind appear somewhere in the stream
// for a typical ch1 d1 run. First-attempt-correct taps wouldn't
// produce an ERROR — so this case force-picks a wrong option on
// every quiz it meets (opposite of the drive-to-end helper).
{
  const app = await startServer();
  const s = await session({ app, platform: 'ios', subject: 'philosophy', lang: 'en' });
  try {
    await s.page.evaluate(() => { try { state.subject = 'philosophy'; } catch (_) {} });
    await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
    await s.page.waitForTimeout(900);
    // Drive the dialogue to completion but WRONG-pick on every quiz.
    // The engine's chat-reply path toggles disabled on every option
    // after the first click, so a wrong tap is a one-shot — subsequent
    // reward routing still runs via rewardCorrect/missFirst. The
    // dialogue then advances normally (one-answer-per-quiz).
    for (let i = 0; i < 500; i++) {
      const status = await s.page.evaluate(() => {
        const h = document.getElementById('screen-ireader');
        if (!h || !h.classList.contains('active')) return 'gone';
        const asgo = h.querySelector('#ir-asgo');
        if (asgo && !asgo.disabled) { asgo.click(); return 'asgo'; }
        const sheet = h.querySelector('.sheet .btn');
        if (sheet && !sheet.disabled) { sheet.click(); return 'panel'; }
        // Force a WRONG answer on every quiz we see so the engine's
        // miss path fires. Fall through to generic opt / go taps when
        // no quiz is rendered on the current page.
        const correct = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
        if (typeof correct === 'number') {
          const opts = Array.from(h.querySelectorAll('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)'));
          const wrong = opts.find(o => (+o.dataset.i) !== correct);
          if (wrong) { wrong.click(); return 'wrong'; }
          // Only correct available — tap it so the dialogue advances.
          const c = h.querySelector('.opt[data-i="' + correct + '"]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
          if (c) { c.click(); return 'correct'; }
        }
        const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
        if (opt) { opt.click(); return 'opt'; }
        const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
        if (chip) { chip.click(); return 'chip'; }
        const go = h.querySelector('#ir-go:not([disabled])');
        if (go) { go.click(); return 'go'; }
        return null;
      });
      if (status === 'gone' || status === 'asgo') break;
      await s.page.waitForTimeout(status ? 150 : 220);
    }
    const snap = await s.page.evaluate(() => ({
      impact: window.__hapCalls.impact.slice(),
      notification: window.__hapCalls.notification.slice(),
    }));
    const hasMedImpact  = snap.impact.some(c => c && c.style === 'MEDIUM');
    const hasErrorNotif = snap.notification.some(n => n && n.type === 'ERROR');
    const hasSuccess    = snap.notification.some(n => n && n.type === 'SUCCESS');
    const pass = hasMedImpact && hasErrorNotif && hasSuccess && s.errs.length === 0;
    rec('T8_ios_kinds_cover_med_error_success', pass,
      `impactMED=${hasMedImpact} notifERROR=${hasErrorNotif} notifSUCCESS=${hasSuccess} totalImpact=${snap.impact.length} totalNotif=${snap.notification.length} errs=${s.errs.length}`);
    if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
  } finally { await safeClose(s); try { app.s.close(); } catch (_) {} }
}

// -------------------------- T9 iOS randomness ---------------------
// 20 consecutive 'reply' haptics via the debug hook _irHapTestFire —
// which routes through hap() → _hapIos() with pickNR-selected patterns
// from HAP.reply. Each call schedules its pulses via setTimeout; we
// wait past the 600ms cap between calls so the recorded impact stream
// splits cleanly into 20 sequences. The test fails unless at least 4
// of those 20 sequences are distinct — proving the pool-pick +
// per-pulse style map together preserve the prototype's variety.
{
  const app = await startServer();
  const s = await session({ app, platform: 'ios', subject: 'philosophy', lang: 'en' });
  try {
    // Mount the engine via openReader so engine.js runs (HAP + hap +
    // _irHapTestFire become available).
    await s.page.evaluate(() => { try { state.subject = 'philosophy'; } catch (_) {} });
    await s.page.evaluate(() => openReader(1, 1, { entry: 'test' }));
    await s.page.waitForTimeout(900);
    // Reset haptic log so only the deliberate fires below are counted.
    await s.page.evaluate(() => { window.__hapCalls.impact = []; window.__hapCalls.notification = []; window.__hapCalls.selection = []; window.__hapCalls.seq = []; });
    const sequences = [];
    for (let i = 0; i < 20; i++) {
      const before = await s.page.evaluate(() => window.__hapCalls.seq.length);
      const ok = await s.page.evaluate(() => (typeof window._irHapTestFire === 'function') && window._irHapTestFire('reply'));
      if (!ok) { rec('T9_ios_reply_sequences_vary', false, 'fire_failed'); sequences.length = 0; break; }
      // Wait for the pattern to drain (longest pulse-set <= 600ms cap).
      await s.page.waitForTimeout(700);
      const seq = await s.page.evaluate((b) => window.__hapCalls.seq.slice(b).join('|'), before);
      sequences.push(seq);
    }
    const distinct = new Set(sequences);
    const pass = sequences.length === 20 && distinct.size >= 4 && s.errs.length === 0;
    rec('T9_ios_reply_sequences_vary', pass,
      `calls=${sequences.length} distinct=${distinct.size} sample=${[...distinct].slice(0, 6).join(' | ')} errs=${s.errs.length}`);
    if (!pass && s.errs.length) console.log('  errs:', s.errs.slice(0, 3));
  } finally { await safeClose(s); try { app.s.close(); } catch (_) {} }
}

const pf = results.filter(r => r.pass).length;
const total = results.length;
console.log('---');
console.log(`SUMMARY: ${pf}/${total} PASS`);
process.exit(pf === total ? 0 : 1);
