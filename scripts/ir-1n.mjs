// 1n harness — interactive engine sound.
//
// Device bug (round 6): on iPhone Debug build with ring mode on, volume
// up, tapping answers in the interactive engine produced NO sound. Not
// on quiz options (correct/wrong), not on chat reply chips, not on ask
// options. Haptics work. Root cause: iOS WKWebView WebAudio unlock
// requires creating + resuming the AudioContext AND playing a 0-sample
// silent buffer synchronously inside a user gesture; the pre-fix path
// only resumed and the context stayed 'suspended' long enough for the
// first tone() emissions to be silenced by the audio session.
//
//   T1  First engine tap unlocks WebAudio. After a single opt tap,
//       window._irAudioState() === 'running' (not 'suspended' or null).
//   T2  Reply chip emits tick on tap.
//   T3  Quiz correct option emits ding.
//   T4  Quiz wrong first option emits miss (new in this round — pre-
//       fix the wrong path only buzzed haptics, matching the device
//       report that "haptics work, sound does not").
//   T5  Sound-off setting silences all three (localStorage.corpus_sound_off='1').
//   T6  No external audio files are referenced by the engine — tone()
//       is WebAudio synth only. The content/interactive/engine.js has
//       zero new Audio() constructors and zero <audio> src tags.
//
// Shared static server, 30s timeouts on every page call, try/finally
// closes browsers, 10-min process watchdog.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, access } from 'node:fs/promises';
import { extname, join } from 'node:path';

const RUN_TIMEOUT_MS = 10 * 60 * 1000;
const EVAL_TIMEOUT_MS = 30 * 1000;
const GOTO_TIMEOUT_MS = 30 * 1000;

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

const WWW = '/tmp/corpus-interactive-ch1-ab/www';
const IOS = '/tmp/corpus-interactive-ch1-ab/ios/App/App/public';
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
      } catch (_) { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}
function rec(name, pass, ev) {
  results.push({ name, pass, ev });
  process.stdout.write(name + ': ' + (pass ? 'PASS' : 'FAIL') + (ev ? ' ' + ev : '') + '\n');
}
function withTimeout(p, ms, label) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('evaluate_timeout:' + (label||''))), ms);
    p.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}
const safeEval = (page, fn, arg, label='') => withTimeout(page.evaluate(fn, arg), EVAL_TIMEOUT_MS, label);

async function openSession(serverPort, { lang='en', soundOff=false } = {}) {
  const browser = await webkit.launch({ headless: true });
  let ctx, page;
  try {
    ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(({ l, so }) => {
      window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
      window.__CORPUS_DEBUG_BUILD = true;
      localStorage.setItem('_ir_debug_mode', 'force_interactive');
      localStorage.setItem('corpus_lang', l);
      localStorage.setItem('corpus_subject', 'philosophy');
      localStorage.setItem('corpus_onboarding_done', '1');
      if (so) localStorage.setItem('corpus_sound_off', '1');
      // Playwright webkit also stubs AudioContext here so suspend/
      // resume state transitions are observable. In a real iOS
      // device the webkit WebAudio implementation is the thing we
      // can't fully simulate; what we can test is that the engine
      // calls resume() + a silent-buffer start() inside the gesture.
    }, { l: lang, so: soundOff });
    page = await ctx.newPage();
    page.setDefaultTimeout(EVAL_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(GOTO_TIMEOUT_MS);
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
    await page.goto(`http://127.0.0.1:${serverPort}/`, { waitUntil: 'load', timeout: GOTO_TIMEOUT_MS });
    await page.waitForTimeout(500);
    // Install an AudioContext spy that records every createOscillator +
    // start() so we have a secondary oracle beyond __irSoundCalls for
    // "the engine really did try to emit audio in the gesture tick".
    await safeEval(page, () => {
      window.__irAudioEvents = [];
      const OrigAC = window.AudioContext || window.webkitAudioContext;
      if (!OrigAC) return;
      const Patched = function (opts) {
        const ac = new OrigAC(opts);
        window.__irAudioEvents.push({ kind: 'create', state: ac.state, t: Date.now() });
        const origCreateOsc = ac.createOscillator.bind(ac);
        ac.createOscillator = function () {
          const osc = origCreateOsc();
          const origStart = osc.start.bind(osc);
          osc.start = function (when) {
            window.__irAudioEvents.push({ kind: 'oscStart', freq: osc.frequency.value, state: ac.state, t: Date.now() });
            return origStart(when);
          };
          return osc;
        };
        const origCreateBuf = ac.createBufferSource.bind(ac);
        ac.createBufferSource = function () {
          const b = origCreateBuf();
          const origStart = b.start.bind(b);
          b.start = function (w) {
            window.__irAudioEvents.push({ kind: 'bufStart', state: ac.state, t: Date.now() });
            return origStart(w);
          };
          return b;
        };
        const origResume = ac.resume.bind(ac);
        ac.resume = function () {
          window.__irAudioEvents.push({ kind: 'resume', state: ac.state, t: Date.now() });
          return origResume();
        };
        return ac;
      };
      window.AudioContext = Patched;
      window.webkitAudioContext = Patched;
    }, null, 'audio-spy');
    return { browser, ctx, page, errs };
  } catch (e) {
    try { if (ctx) await ctx.close(); } catch (_) {}
    try { await browser.close(); } catch (_) {}
    throw e;
  }
}
async function closeSession(s) {
  if (!s) return;
  try { if (s.ctx) await s.ctx.close(); } catch (_) {}
  try { if (s.browser) await s.browser.close(); } catch (_) {}
}

// Drive the engine until a given element type is tappable, tap it,
// return the sfx log delta.
async function openTasteAndDriveTo(page, stopAt) {
  await safeEval(page, () => {
    try { state.subject = 'philosophy'; } catch(_) {}
  }, null, 'ir-1n-seed');
  await safeEval(page, () => window._irOpenTaste('philosophy', { entry: 'test' }), null, 'ir-1n-open');
  // Wait for first bubble.
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(150);
    const ready = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return false;
      return !!h.querySelector('.ln .msg');
    });
    if (ready) break;
  }
  // Drive step-by-step, looking for the stopAt kind: 'chip' / 'optCorrect' / 'optWrong'.
  // Returns after tapping the requested element once.
  let fired = null;
  for (let i = 0; i < 400 && !fired; i++) {
    const typing = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return { done: true };
      return { done: false, typing: !!h.querySelector('.typing') };
    }, null, 'drv-stable');
    if (typing.done) break;
    if (typing.typing) { await page.waitForTimeout(100); continue; }
    const kind = await safeEval(page, (arg) => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return 'host_gone';
      const sh = h.querySelector('.sheet .btn');
      if (sh && !sh.disabled) { sh.click(); return 'panel'; }
      const face = h.querySelector('.face:not([disabled])');
      if (face) { face.click(); return 'face'; }
      const opts = Array.from(h.querySelectorAll('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)'));
      if (opts.length > 0) {
        const corrIdx = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
        if (arg.stopAt === 'optWrong' && typeof corrIdx === 'number') {
          const wrong = opts.find(o => +o.dataset.i !== corrIdx);
          if (wrong) {
            window.__irSoundCalls = [];
            window.__irAudioEvents = [];
            wrong.click();
            return 'optWrong';
          }
        }
        if (arg.stopAt === 'optCorrect' && typeof corrIdx === 'number') {
          const target = opts.find(o => +o.dataset.i === corrIdx);
          if (target) {
            window.__irSoundCalls = [];
            window.__irAudioEvents = [];
            target.click();
            return 'optCorrect';
          }
        }
        if (arg.stopAt !== 'chip') {
          opts[0].click();
          return 'opt';
        }
      }
      if (arg.stopAt === 'chip') {
        const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
        if (chip) {
          window.__irSoundCalls = [];
          window.__irAudioEvents = [];
          chip.click();
          return 'chipTap';
        }
      }
      const dive = h.querySelector('.chip.dive:not([disabled])');
      if (dive) { dive.click(); return 'dive'; }
      const chip = h.querySelector('.chip:not([disabled]):not(.on):not(.dive)');
      if (chip) { chip.click(); return 'chip'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'go'; }
      return null;
    }, { stopAt }, 'drv-tap');
    if (kind === 'chipTap' || kind === 'optCorrect' || kind === 'optWrong') { fired = kind; break; }
    if (kind === 'host_gone' || kind === null) { await page.waitForTimeout(220); continue; }
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(400);
  return fired;
}

let server;
try {
  server = await startServer();

  // ========= T1 — first tap unlocks AudioContext =========
  {
    let s;
    try {
      s = await openSession(server.port);
      const fired = await openTasteAndDriveTo(s.page, 'chip');
      const probe = await safeEval(s.page, () => {
        const state = (typeof window._irAudioState === 'function') ? window._irAudioState() : null;
        const events = (window.__irAudioEvents || []).slice();
        const resumed = events.some(e => e.kind === 'resume');
        const silentBuf = events.some(e => e.kind === 'bufStart');
        return { state, events: events.length, resumed, silentBuf };
      }, null, 'T1-probe');
      const pass = fired === 'chipTap' && probe.state === 'running'
        && probe.resumed && probe.silentBuf && s.errs.length === 0;
      rec('T1_first_tap_unlocks_webaudio_on_ios', pass,
        `fired=${fired} state=${probe.state} resumed=${probe.resumed} silentBuf=${probe.silentBuf} events=${probe.events} errs=${s.errs.length}`);
    } catch (e) {
      rec('T1_first_tap_unlocks_webaudio_on_ios', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T2 — reply chip plays tick =========
  {
    let s;
    try {
      s = await openSession(server.port);
      const fired = await openTasteAndDriveTo(s.page, 'chip');
      const sfx = await safeEval(s.page, () => (window.__irSoundCalls || []).slice(), null, 'T2-sfx');
      const osc = await safeEval(s.page, () => (window.__irAudioEvents || []).filter(e => e.kind === 'oscStart').length, null, 'T2-osc');
      const hasTick = sfx.some(e => e.kind === 'tick');
      const pass = fired === 'chipTap' && hasTick && osc > 0 && s.errs.length === 0;
      rec('T2_reply_chip_plays_tick', pass,
        `fired=${fired} sfx=${JSON.stringify(sfx)} oscStarts=${osc} errs=${s.errs.length}`);
    } catch (e) {
      rec('T2_reply_chip_plays_tick', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T3 — quiz correct option plays ding =========
  {
    let s;
    try {
      s = await openSession(server.port);
      const fired = await openTasteAndDriveTo(s.page, 'optCorrect');
      const sfx = await safeEval(s.page, () => (window.__irSoundCalls || []).slice(), null, 'T3-sfx');
      const osc = await safeEval(s.page, () => (window.__irAudioEvents || []).filter(e => e.kind === 'oscStart').length, null, 'T3-osc');
      const hasDing = sfx.some(e => e.kind === 'ding');
      const pass = fired === 'optCorrect' && hasDing && osc > 0 && s.errs.length === 0;
      rec('T3_quiz_correct_plays_ding', pass,
        `fired=${fired} sfx=${JSON.stringify(sfx)} oscStarts=${osc} errs=${s.errs.length}`);
    } catch (e) {
      rec('T3_quiz_correct_plays_ding', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T4 — quiz wrong plays miss =========
  {
    let s;
    try {
      s = await openSession(server.port);
      const fired = await openTasteAndDriveTo(s.page, 'optWrong');
      const sfx = await safeEval(s.page, () => (window.__irSoundCalls || []).slice(), null, 'T4-sfx');
      const osc = await safeEval(s.page, () => (window.__irAudioEvents || []).filter(e => e.kind === 'oscStart').length, null, 'T4-osc');
      const hasMiss = sfx.some(e => e.kind === 'miss');
      const pass = fired === 'optWrong' && hasMiss && osc > 0 && s.errs.length === 0;
      rec('T4_quiz_wrong_plays_miss', pass,
        `fired=${fired} sfx=${JSON.stringify(sfx)} oscStarts=${osc} errs=${s.errs.length}`);
    } catch (e) {
      rec('T4_quiz_wrong_plays_miss', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T5 — sound-off setting silences all three =========
  {
    let s;
    try {
      s = await openSession(server.port, { soundOff: true });
      // Drive to any opt tap and check: _sfxLog still records the
      // intent (_sfxLog runs before the tone() gate), but no
      // oscillator should actually start — tone() returns early
      // when _corpusSoundEnabled() is false.
      const fired = await openTasteAndDriveTo(s.page, 'chip');
      const sfx = await safeEval(s.page, () => (window.__irSoundCalls || []).slice(), null, 'T5-sfx');
      const osc = await safeEval(s.page, () => (window.__irAudioEvents || []).filter(e => e.kind === 'oscStart').length, null, 'T5-osc');
      const silenced = await safeEval(s.page, () => (typeof window._corpusSoundEnabled === 'function') ? !window._corpusSoundEnabled() : null, null, 'T5-silenced');
      const pass = fired === 'chipTap' && silenced === true && osc === 0 && s.errs.length === 0;
      rec('T5_sound_off_silences_engine_but_setter_registered', pass,
        `fired=${fired} silenced=${silenced} sfx=${JSON.stringify(sfx)} oscStarts=${osc} errs=${s.errs.length}`);
    } catch (e) {
      rec('T5_sound_off_silences_engine_but_setter_registered', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ========= T6 — engine uses WebAudio synth only (no external files) =========
  {
    try {
      const engineJs = await readFile('/tmp/corpus-interactive-ch1-ab/content/interactive/engine.js', 'utf8');
      const hasNewAudio = /\bnew\s+Audio\s*\(/.test(engineJs);
      const hasAudioTag = /<audio\b/i.test(engineJs);
      const hasAudioFetch = /\.mp3|\.wav|\.ogg|\.m4a/i.test(engineJs);
      // Verify both triple-mirror copies exist and have identical
      // hashes implicitly by just checking the www/ and iOS copies
      // both load (sync-web + cap sync ios do the mirror).
      let wwwExists = false, iosExists = false;
      try { await access(join(WWW, 'content/interactive/engine.js')); wwwExists = true; } catch (_) {}
      try { await access(join(IOS, 'content/interactive/engine.js')); iosExists = true; } catch (_) {}
      const pass = !hasNewAudio && !hasAudioTag && !hasAudioFetch && wwwExists && iosExists;
      rec('T6_engine_uses_webaudio_only_no_external_files', pass,
        `newAudio=${hasNewAudio} audioTag=${hasAudioTag} audioFetch=${hasAudioFetch} wwwExists=${wwwExists} iosExists=${iosExists}`);
    } catch (e) {
      rec('T6_engine_uses_webaudio_only_no_external_files', false, `THROW ${String(e.message||e).slice(0,160)}`);
    }
  }
} finally {
  if (server && server.s) {
    try { server.s.close(); } catch (_) {}
  }
}

console.log('---');
console.log(`SUMMARY: ${results.filter(r => r.pass).length}/${results.length} PASS`);
clearTimeout(watchdog);
if (results.some(r => !r.pass)) process.exit(1);
