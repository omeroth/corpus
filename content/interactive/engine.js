// Interactive game-style engine. Direct port of
//   /tmp/ir-pkg/corpus-ir-package/source/engine.js
// wrapped in an IIFE so the prototype's module-top mutable globals
// (S, D, A, XP, STREAK, SINCE, RUN, last, label, LASTP, AC, PL,
// CUR, PATCH_HE, LANG) are closure-scoped instead of polluting
// window.
//
// Entry points exposed on window:
//   window._irOpen(subject, weekId, dayId, opts) — mount + start a dialogue.
//       Returns false synchronously if content for (subject, weekId, dayId)
//       is missing (triggers the openReader try/catch fallback). Otherwise
//       mounts the host, routes to startDay(dayIdx), and returns undefined.
//   window._irClose(reason) — unmount the host and emit abandoned if a
//       dialogue was mid-flight.
//   window.__IR_ENGINE_READY — set to true at the end of this file so the
//       lazy loader + _interactiveEnabled gate know the engine is live.
//
// Host contract:
//   #screen-ireader is the engine's root. Every DOM selector in the
//   prototype (#app, #feed, #go, #pb, #lab, #bk, etc.) is scoped to this
//   host by selecting inside it. The prototype's #app becomes
//   #screen-ireader itself; the prototype's #feed becomes #ir-feed so it
//   doesn't collide with any other #feed in the app.
//
// Language:
//   Follows the app's state.lang (en/he), set via engine's internal
//   LANG. Updated on open; the host's document.documentElement.dir is
//   NOT changed (the app owns direction globally).
//
// 1b.1 scope: engine runs ONLY inside the isolated host. _irOpen can
// be invoked directly by tests. openReader wiring, event emission,
// completion handoff + state.completedDays mutation all land in 1b.2.

(function () {
  'use strict';
  if (window.__IR_ENGINE_READY) return;  // idempotent

  // Content handle (set at _irOpen time, pulled from window._IR_CH1)
  var DATA = null;      // = window._IR_CH1
  var SUBJ, DICT, UI, TAILS, MIDS, NEXTCHAT, SYSFIX, PATCH, ENDR, QFIX;
  var IMG, BULB, NEXT, OTHER, HAP, QK, EMO, SCALES, TICKS, PAL, PRAISE, FNHE, NOTR;

  // Mutable run state (closure-scoped) ------------------------------
  var LANG = 'en';
  var S = null, D = null, A = {}, XP = 0, RUN = 0, last = null, label = '';
  var SINCE = 0, STREAK = 0, AC = null, LASTP = {}, PL = false;
  var CUR = { steps: null, deep: false, n: 0 };
  var PATCH_HE = null;
  var ABORT = { abort: 1 };
  // Integration callbacks + run telemetry (1b.2). Set per _irOpen call.
  // Engine calls _onFinish when the user taps COMPLETE DIALOGUE on the
  // summary; _onAbandon when the X is tapped mid-dialogue or _irClose is
  // invoked externally while a dialogue is active. Fired at most once.
  var _onFinish = null, _onAbandon = null, _onStep = null;
  var _startedAt = 0, _celebrations = 0;
  var _dialogueState = null; // null | 'active' | 'completed' | 'abandoned'
  function _runMeta() {
    var step = (CUR && CUR.steps && CUR.steps[CUR.n]) || null;
    return {
      steps_total: (CUR && CUR.steps) ? CUR.steps.length : 0,
      step_index: (CUR && typeof CUR.n === 'number') ? CUR.n : 0,
      step_kind: step ? (step.k || null) : null,
      xp_earned: XP,
      celebrations: _celebrations,
      duration_ms: _startedAt ? (Date.now() - _startedAt) : 0,
      // Quiz telemetry for the classic dc-stats handoff: D.qn is the
      // total number of quiz questions scored on this dialogue (first-try
      // counted), D.score is the number answered correctly on first try.
      // Classic's accuracy readout at _showDcStats reads this out of
      // state.dayQuizFirstTry[dqKey]; openReader's interactive onFinish
      // mirrors D.score/D.qn into that shape before calling finishDay.
      questions_total: (typeof D !== 'undefined' && D && typeof D.qn === 'number') ? D.qn : 0,
      questions_correct: (typeof D !== 'undefined' && D && typeof D.score === 'number') ? D.score : 0,
    };
  }
  function _fireAbandon(reason) {
    if (_dialogueState !== 'active') return;
    _dialogueState = 'abandoned';
    try { if (_onAbandon) _onAbandon(Object.assign({ reason: reason || 'user_nav' }, _runMeta())); } catch (e) { console.error('[IR] onAbandon', e); }
  }
  function _fireFinish() {
    if (_dialogueState !== 'active') return;
    _dialogueState = 'completed';
    try { if (_onFinish) _onFinish(_runMeta()); } catch (e) { console.error('[IR] onFinish', e); }
  }

  // Host selectors (scoped) -----------------------------------------
  function host() { return document.getElementById('screen-ireader'); }
  function $(sel, root) { return (root || host()).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || host()).querySelectorAll(sel)); }
  var app = function () { return host(); };
  var feed = function () { return $('#ir-feed'); };
  var go = function () { return $('#ir-go'); };

  // ---------------------------------------------------------- helpers
  var HE = function () { return LANG === 'he'; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  // Content bundle (_IR_CH1) contains arrow functions whose template
  // literals call bare `esc(...)` — the prototype defined `esc` at the
  // global script top, so those closures resolved it as a global. Our
  // IIFE scopes it away; re-expose on window so content closures find
  // it. Only `esc` is referenced from content (grep verified in 1b.2).
  if (typeof window.esc !== 'function') window.esc = esc;
  function TRS(x) { if (!HE() || typeof x !== 'string') return x; if (UI[x] != null) return UI[x]; if (DICT[x] != null) return DICT[x]; return x; }
  var L = TRS;
  function TRF(f) { return function (a) {
    var o = f(a); if (typeof o !== 'string') return o;
    var d = TRS(o); if (d !== o) return d;
    for (var i = 0; i < FNHE.length; i++) { var rx = FNHE[i][0], h = FNHE[i][1]; if (rx.test(o)) return o.replace(rx, h); }
    return o;
  }; }
  function TRD(x) {
    if (!HE()) return x;
    if (typeof x === 'string') return TRS(x);
    if (typeof x === 'function') return TRF(x);
    if (Array.isArray(x)) return x.map(TRD);
    if (x && typeof x === 'object') {
      var o = {};
      for (var k in x) o[k] = NOTR.has(k) ? x[k] : TRD(x[k]);
      if (typeof x.label === 'string') o._label = x.label;
      if (typeof x.tag === 'string') o._tag = x.tag;
      return o;
    }
    return x;
  }
  function patchTable() {
    if (!HE()) return PATCH;
    if (!PATCH_HE) {
      PATCH_HE = {};
      for (var k in PATCH) {
        var parts = k.split('|'); var a = parts[0], b = parts[1], c = parts[2];
        PATCH_HE[a + '|' + TRS(b) + '|' + TRS(c)] = TRD(PATCH[k]);
      }
    }
    return PATCH_HE;
  }
  function setLang(l) { LANG = l; }  // app owns document direction
  var v = function (x) { return typeof x === 'function' ? x(A) : (x || ''); };
  var clean0 = function (x) { return String(v(x)).replace(/\s—\s/g, ', '); };
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms * (window.SPD == null ? 1 : window.SPD)); }); }
  function guard(r) { if (r !== RUN) throw ABORT; }
  function IM(k) { if (!k) return ''; return (S.key === 'psychology' && IMG['psychology:' + k]) || IMG[k] || ''; }
  function add(h) { PL = false; var f = feed(); f.insertAdjacentHTML('beforeend', h); return f.lastElementChild; }

  // ---------------------------------- emoji strip + text sanitizer
  var EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{2190}-\u{21FF}\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu;
  function clean(x) { return clean0(x); }  // alias of prototype's clean

  // ------------------------------------------------- feedback helpers
  // iOS: Capacitor Haptics plugin (1e). Android + web keep the
  // navigator.vibrate pattern. Resolved once per session — if the
  // plugin is unavailable at first query we never ask again. Firing
  // impact() / notification() is fire-and-forget; the returned
  // promise is intentionally not awaited (the engine is synchronous).
  // Kind map (from HAP pool semantic):
  //   'big'   → notification SUCCESS  (fanfare / perfect-classify / finale)
  //   'miss'  → notification ERROR    (wrong answer)
  //   'ok'    → impact MEDIUM         (right answer)
  //   'reply' → impact LIGHT          (continue / reply / small reward)
  //   'click' → impact LIGHT          (tap-level global click haptic)
  //   'tick'  → impact LIGHT          (default short buzz)
  var _IR_HAPTICS = null;
  function _getCapHaptics() {
    if (_IR_HAPTICS !== null) return _IR_HAPTICS;
    try {
      var C = (typeof window !== 'undefined') ? window.Capacitor : null;
      if (C && typeof C.getPlatform === 'function' && C.getPlatform() === 'ios'
          && C.Plugins && C.Plugins.Haptics) {
        _IR_HAPTICS = C.Plugins.Haptics;
      } else {
        _IR_HAPTICS = false;
      }
    } catch (_) { _IR_HAPTICS = false; }
    return _IR_HAPTICS;
  }
  // Play a single pulse on iOS. Duration decides the style so a
  // multi-element pattern maps to a distinguishable sequence rather
  // than a single flat buzz — preserves the prototype's pool-pick
  // randomness as a shape, not a repeat.
  function _playPulse(H, ms) {
    try {
      if (ms <= 6 && typeof H.selectionChanged === 'function') { H.selectionChanged(); return; }
      if (ms <= 11) { H.impact({ style: 'LIGHT' }); return; }
      if (ms <= 20) { H.impact({ style: 'MEDIUM' }); return; }
      H.impact({ style: 'HEAVY' });
    } catch (_) {}
  }
  // iOS-side renderer for a navigator.vibrate pattern. `pattern` is
  // either a single number or an alternating [on, off, on, off…]
  // array (the prototype's pickNR picks from pools of these). We
  // schedule an impact at the leading edge of every ON pulse,
  // preserving the OFF-silence gaps via setTimeout. A single call is
  // capped at 600ms total — longer tails get truncated so the
  // haptic chain can't bleed into the next tap.
  //
  // Semantic kinds append a notification tail AFTER the sequence:
  //   'big'  → notification SUCCESS (fanfare / party celebration)
  //   'miss' → notification ERROR   (first-miss / wrong classify)
  // Other kinds ('ok' / 'reply' / 'click' / 'tick' / undefined) rely
  // on the per-pulse style map above.
  var _HAP_CAP_MS = 600;
  function _hapIos(pattern, kind) {
    var H = _getCapHaptics();
    if (!H) return false;
    var arr = Array.isArray(pattern) ? pattern : [Math.max(1, (pattern | 0) || 1)];
    var t = 0;
    var lastPulseEnd = 0;
    for (var i = 0; i < arr.length && t <= _HAP_CAP_MS; i++) {
      var v = Math.max(0, arr[i] | 0);
      if (i % 2 === 0) {
        (function (ms, at) { setTimeout(function () { _playPulse(H, ms); }, at); })(v, t);
        t += v;
        lastPulseEnd = t;
      } else {
        t += v;
      }
    }
    if (kind === 'big' && typeof H.notification === 'function') {
      var atBig = Math.min(lastPulseEnd + 20, _HAP_CAP_MS);
      setTimeout(function () { try { H.notification({ type: 'SUCCESS' }); } catch (_) {} }, atBig);
    } else if (kind === 'miss' && typeof H.notification === 'function') {
      var atMiss = Math.min(lastPulseEnd + 20, _HAP_CAP_MS);
      setTimeout(function () { try { H.notification({ type: 'ERROR' }); } catch (_) {} }, atMiss);
    }
    return true;
  }
  function buzz(p, kind) {
    if (_hapIos(p, kind || 'tick')) return;
    try { if (navigator.vibrate) navigator.vibrate(p); } catch (_) {}
  }
  function tickHap() {}  // retired 1e — Capacitor Haptics replaces the hidden-switch trick on iOS
  function hap(p, kind) {
    if (_hapIos(p, kind || 'tick')) return;
    try { if (navigator.vibrate) navigator.vibrate(p); } catch (_) {}
  }
  function pickNR(key, arr) {
    var i;
    do { i = Math.floor(Math.random() * arr.length); } while (arr.length > 1 && i === LASTP[key]);
    LASTP[key] = i; return arr[i];
  }
  // Sound setting — sourced from the app so classic + engine stay in
  // sync. localStorage.corpus_sound_off === '1' disables all engine
  // audio (no settings UI yet; setter is window._corpusSetSoundOff).
  function _soundOn() {
    try {
      if (typeof window._corpusSoundEnabled === 'function') return !!window._corpusSoundEnabled();
      return localStorage.getItem('corpus_sound_off') !== '1';
    } catch (_) { return true; }
  }
  // iOS WKWebView audio unlock: the AudioContext must be created
  // (and then resumed) inside a user-gesture handler, AND a silent
  // buffer must play to actually flip state from 'suspended' to
  // 'running' synchronously. Without the silent-buffer play, tone()
  // scheduled microseconds later on iOS 14+ fires into a context that
  // is still transitioning — the oscillator starts but the system
  // audio session silences the output. Haptics work either way,
  // which is exactly what the device report shows.
  function _primeAudio() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (_) {}
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (_) {}
    if (!AC) return null;
    try {
      // resume() is a Promise; iOS 14+ flips state sync on success but
      // we still fire the silent buffer below to force unlock in a
      // single gesture tick.
      if (AC.state === 'suspended' && typeof AC.resume === 'function') AC.resume();
    } catch (_) {}
    if (_primeAudio._unlocked) return AC;
    try {
      var buf = AC.createBuffer(1, 1, 22050);
      var src = AC.createBufferSource();
      src.buffer = buf;
      src.connect(AC.destination);
      // Must call start(0) synchronously in the same gesture; this
      // is the Safari/WKWebView "silent buffer" unlock pattern.
      if (typeof src.start === 'function') src.start(0);
      else if (typeof src.noteOn === 'function') src.noteOn(0);
      _primeAudio._unlocked = true;
    } catch (_) {}
    return AC;
  }
  function audioCtx() { return _primeAudio(); }
  function tone(notes, type, vol) {
    if (!_soundOn()) return;
    type = type || 'triangle'; vol = vol == null ? 0.24 : vol;
    try {
      var ac = audioCtx(); if (!ac) return;
      var t0 = ac.currentTime + 0.01;
      notes.forEach(function (n, i) {
        var f = n[0], d = n[1], st = n[2];
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        var s0 = t0 + (st == null ? i * 0.085 : st);
        g.gain.setValueAtTime(0, s0);
        g.gain.linearRampToValueAtTime(vol, s0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, s0 + d);
        o.start(s0); o.stop(s0 + d + 0.02);
      });
    } catch (_) {}
  }
  // Debug-build spy sink: every tone() emission records its kind on
  // window.__irSoundCalls so the ir-1n harness can verify the right
  // sound fires on the right gesture. No-op in production bundles
  // (gated on __CORPUS_DEBUG_BUILD).
  function _sfxLog(kind) {
    try {
      if (window.__CORPUS_DEBUG_BUILD !== true) return;
      if (!Array.isArray(window.__irSoundCalls)) window.__irSoundCalls = [];
      window.__irSoundCalls.push({ kind: kind, t: Date.now(), state: AC ? AC.state : 'none' });
    } catch (_) {}
  }
  function ding(lvl) {
    _sfxLog('ding');
    lvl = lvl || 0;
    var b = pickNR('base', [523, 587, 659, 698]) * Math.pow(2, Math.min(lvl, 8) / 12);
    var sc = pickNR('sc', SCALES);
    tone(sc.map(function (m, i) { return [b * m, i === sc.length - 1 ? 0.32 : 0.15]; }),
         pickNR('wave', ['triangle', 'sine']));
  }
  function tick() {
    _sfxLog('tick');
    var b = pickNR('tk', [660, 740, 784, 880, 988]);
    tone(pickNR('tp', TICKS)(b), pickNR('tw', ['sine', 'triangle']), 0.18);
  }
  function fanfare() { _sfxLog('fanfare'); tone([[784, 0.15], [988, 0.15], [1175, 0.15], [1568, 0.45]]); }
  function fxLayer() {
    var l = document.createElement('div'); l.className = 'ir-fxl';
    document.body.appendChild(l); setTimeout(function () { l.remove(); }, 1800);
    return l;
  }
  function ctr(el) {
    if (!el || !el.isConnected) return [innerWidth / 2, innerHeight / 2, innerHeight / 2];
    var r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2, r.top];
  }
  function confetti(el, n) {
    n = n || 24;
    var pos = ctr(el), x = pos[0], y = pos[1];
    var l = fxLayer(), c = pickNR('pal', PAL), round = Math.random() < 0.35;
    for (var i = 0; i < n; i++) {
      var sp = document.createElement('span');
      sp.className = 'cf' + (round ? ' rd' : '');
      var a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 120;
      sp.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + c[i % c.length] + ';--dx:' + (Math.cos(a) * d) + 'px;--dy:' + (Math.sin(a) * d - 50) + 'px;--r:' + ((Math.random() - 0.5) * 720) + 'deg';
      l.appendChild(sp);
    }
  }
  function popTxt(el, t, cls) {
    cls = cls || '';
    if (!el || !el.isConnected) {
      var mm = $$('#ir-feed .ln.me .msg');
      el = mm[mm.length - 1];
    }
    if (!el) return;
    el.classList.add('xpbh');
    var sp = document.createElement('span');
    sp.className = 'xpb ' + cls; sp.textContent = t;
    el.appendChild(sp);
    setTimeout(function () { sp.remove(); }, 1300);
  }
  function maybeParty(el) {
    if (S && S.taste) return false;
    SINCE++; if (SINCE < 3) return false;
    if (Math.random() < 0.1 + 0.08 * (SINCE - 3)) { SINCE = 0; party(el); return true; }
    return false;
  }
  function party(el) {
    window._pc = (window._pc || 0) + 1;
    _celebrations++;
    var x = pickNR('bx', [10, 15, 20]); XP += x;
    setTimeout(function () {
      fanfare(); hap(pickNR('hb', HAP.big), 'big');
      confetti(el, 46 + Math.floor(Math.random() * 24));
      setTimeout(function () { confetti(el, 28); }, 180);
      popTxt(el, (HE() ? 'בונוס! +' + x + ' XP' : 'Bonus! +' + x + ' XP'), 'bon');
    }, 350);
  }
  function tapFx() {
    hap(pickNR('hr', HAP.reply), 'reply'); tick();
    setTimeout(function () {
      var cards = $$('#ir-feed .card');
      var c = cards[cards.length - 1];
      if (c) maybeParty(c);
    }, 60);
  }
  function rewardReply(el) {
    XP += 5; hap(pickNR('hr', HAP.reply), 'reply'); tick();
    setTimeout(function () {
      popTxt(el, '+5 XP');
      var tgt = el;
      if (!tgt || !tgt.isConnected) {
        var mm = $$('#ir-feed .ln.me .msg'); tgt = mm[mm.length - 1];
      }
      maybeParty(tgt);
    }, 0);
  }
  function rewardCorrect(el, first) {
    if (first) STREAK++;
    var n = STREAK;
    hap(n >= 3 ? pickNR('hb', HAP.big) : pickNR('ho', HAP.ok));
    ding(n >= 3 ? n : 0);
    if (first && n >= 3) {
      XP += 5 * (n - 2);
      popTxt(el, (HE() ? '🔥 ' + n + ' ברצף' : '🔥 ' + n + ' in a row'), 'strk');
    } else {
      popTxt(el, '+' + (first ? 15 : 5) + ' XP');
    }
    if (S && S.taste && first) { SINCE = 0; party(el); } else { maybeParty(el); }
  }
  function miss() {
    _sfxLog('miss');
    // Short descending low tone — matches "wrong answer" feedback on
    // iOS where haptics-only was silent on device. 130→98 Hz, triangle,
    // moderate gain; routed through the same tone() pipeline so the
    // iOS unlock path is shared with correct-answer dings.
    tone([[180, 0.12], [130, 0.18]], 'triangle', 0.22);
  }
  function missFirst() { STREAK = 0; hap(pickNR('hm', HAP.miss), 'miss'); miss(); }

  // Global click haptics within the host — prototype listens on document;
  // we scope to the engine's host so classic UI clicks don't buzz.
  // Also runs the iOS audio unlock sequence (create + resume context +
  // play a 0-sample silent buffer) synchronously inside the gesture.
  // Without the silent-buffer step iOS 14+ WKWebView leaves the context
  // 'suspended' long enough that tone() scheduled in the same tick emits
  // nothing — which is what the device report describes (haptics fire,
  // sound does not). Capture phase so the unlock runs before any
  // target-specific handler calls tone().
  function installHostClickHap() {
    if (installHostClickHap._done) return;
    installHostClickHap._done = true;
    document.addEventListener('click', function (e) {
      var h = host(); if (!h || !h.classList.contains('active')) return;
      try { _primeAudio(); } catch (_) {}
      var t = e.target && e.target.closest && e.target.closest('#ir-go,.btn,.as-btn,#ir-asgo,#ir-acgo,.back,.x');
      if (t && !t.disabled) { window._contHap = 1; hap(pickNR('hc', [[8], [6], [10], [7, 30, 5]]), 'click'); }
    }, true);
  }

  // Test hook (debug-only): return the live AudioContext state so the
  // ir-1n harness can assert the unlock worked after the first tap.
  try {
    if (window.__CORPUS_DEBUG_BUILD === true) {
      window._irAudioState = function () { return AC ? AC.state : null; };
    }
  } catch (_) {}

  // ------------------------------------------------------------ home
  function home() {
    RUN++; var h = host();
    $$('.sheet', h).forEach(function (x) { x.remove(); });
    h.dataset.subj = S.key;
    h.innerHTML = '<div class="home">'
      + '<button class="lang" id="ir-lang">' + (HE() ? 'English' : 'עברית') + '</button>'
      + '<div class="tabs">' + Object.entries(SUBJ).map(function (kv) {
          var id = kv[0], s = kv[1];
          return '<button class="tab ' + (s === S ? 'on' : '') + '" data-k="' + id + '">' + L(s.name) + '</button>';
        }).join('') + '</div>'
      + '<h1>' + esc(L(S.title)) + '</h1>'
      + '<p class="sub">' + L(S.bonus ? 'Bonus chapter · about 3 minutes per dialogue' : 'Chapter 1 · about 3 minutes per dialogue') + '</p>'
      + S.days.map(function (d, i) {
          var who = L(d.cardName || d.who || 'Summary');
          var img = IM(d.home) || IM(S.CH[mainSp(d)].i);
          return '<button class="day" data-i="' + i + '">'
            + '<img src="' + img + '" alt="">'
            + '<span><small>' + (HE() ? 'דיאלוג' : 'Dialogue') + ' ' + (i + 1)
            + (!S.bonus && (d.finale || i === 6) ? ' · ' + L('Summary') : '') + '</small>'
            + '<b>' + esc(clean(TRS(d.t))) + '</b>'
            + '<em>' + esc(who) + '</em></span></button>';
        }).join('')
      + '</div>';
    $$('.tab', h).forEach(function (b) {
      b.onclick = function () { S = SUBJ[b.dataset.k]; A = S.A; home(); };
    });
    $('#ir-lang', h).onclick = function () {
      setLang(HE() ? 'en' : 'he');
      for (var k in SUBJ) SUBJ[k].A = {};
      A = S.A; home();
    };
    $$('.day', h).forEach(function (b) {
      b.onclick = function () { startDay(+b.dataset.i); };
    });
  }
  function mainSp(d) {
    for (var i = 0; i < d.steps.length; i++) {
      var s = d.steps[i];
      if (s.script) {
        for (var j = 0; j < s.script.length; j++) {
          var it = s.script[j];
          if (it.s && !OTHER.has(it.s)) return it.s;
        }
      }
    }
    var p = (d.home || '').split('-')[0];
    return Object.keys(S.CH).find(function (k) { return (S.CH[k].i || '').startsWith(p); }) || Object.keys(S.CH)[0];
  }
  function whoOf(sp, img) {
    if (sp && S.CH[sp]) {
      return { key: sp, name: L(S.CH[sp].n), src: IM(img || S.CH[sp].i), crit: sp === 'critic', other: OTHER.has(sp) };
    }
    if (img) {
      var p = img.split('-')[0];
      var k = Object.keys(S.CH).find(function (k) { return (S.CH[k].i || '').split('-')[0] === p; });
      if (k) return { key: k, name: L(S.CH[k].n), src: IM(img), other: OTHER.has(k) };
      return { key: 'img:' + p, name: p === 'dana' ? L('Dana') : '', src: IM(img), other: true };
    }
    return whoOf(D.sp);
  }

  // --------------------------------------------------- day + pipeline
  var stripT = function (t) { return String(t || '').replace(/<[^>]+>/g, '').trim(); };
  function fixSys(sc) {
    return (sc || []).map(function (l) {
      if (l.sys && SYSFIX[stripT(l.sys)]) {
        var pair = SYSFIX[stripT(l.sys)]; return { s: pair[0], t: pair[1] };
      }
      if (l.then) return Object.assign({}, l, { then: l.then.map(fixSys) });
      return l;
    });
  }
  function startDay(i, resume) {
    var src = S.days[i];
    var SKIP = [/what is the only thing in your control here/i];
    D = Object.assign({}, src, { idx: i });
    D.steps = src.steps.filter(function (s) {
      return !['intro', 'reward', 'week', 'complete'].includes(s.k) &&
             !(s.q && SKIP.some(function (rx) { return rx.test(s.q); }));
    }).map(function (x) { return Object.assign({}, x); });
    D.sp = mainSp(src);
    D.main = D.steps.filter(function (s) { return !s.deep && s.k !== 'wrap'; });
    D.qn = 0; D.score = 0;
    if (!S.bonus && (src.finale || i === S.days.length - 1)) {
      D.main.unshift({ k: 'pickfav', label: L('Before we start') });
    }
    D.deeps = D.steps.filter(function (s) { return s.deep; });
    D.wrap = D.steps.find(function (s) { return s.k === 'wrap'; });
    var eKey = (S.id || S.key) + ':' + i;
    var e = ENDR[eKey], last1 = D.main[D.main.length - 1];
    if (e && last1 && last1.script) {
      var c = Object.assign({}, last1, {
        script: last1.script.concat((e.pre || []), [{ reply: e.reply, then: e.then }]),
      });
      D.main[D.main.length - 1] = c;
    }
    D.main = D.main.map(function (st) {
      var f = QFIX[(S.id || S.key) + ':' + i + ':' + st.k];
      return f ? Object.assign({}, st, f, { _fixq: 1 }) : st;
    });
    // MIDS splicing
    var pre = (S.id || S.key) + ':' + i + ':';
    Object.keys(MIDS).filter(function (k) { return k.startsWith(pre); }).forEach(function (k) {
      var parts = k.slice(pre.length).split(':').map(Number);
      var st = parts[0], ln = parts[1], m = D.main[st];
      if (!m || !m.script) return;
      var mids = MIDS[k];
      var sp = mids[0], r1 = mids[1], r2 = mids[2], a1 = mids[3], a2 = mids[4];
      var sc = m.script.slice();
      sc.splice(ln + 1, 0, { reply: [r1, r2], then: [[{ s: sp, t: a1 }], [{ s: sp, t: a2 }]] });
      D.main[st] = Object.assign({}, m, { script: sc, noQ: hasQ(m) ? 0 : 1 });
    });
    // TAILS appending
    var ks = Object.keys(TAILS).filter(function (k) { return k.startsWith(pre); })
      .map(function (k) { return +k.slice(pre.length); }).sort(function (x, y) { return y - x; });
    ks.forEach(function (ix) {
      var mids = TAILS[pre + ix];
      var sp = mids[0], r1 = mids[1], r2 = mids[2], a1 = mids[3], a2 = mids[4];
      D.main.splice(ix + 1, 0, {
        k: 'chat', tail: 1,
        script: [{ reply: [r1, r2], then: [[{ s: sp, t: a1 }], [{ s: sp, t: a2 }]] }],
      });
    });
    // SYSFIX rewrites inside scripts + extras
    D.main = D.main.map(function (st) {
      var o = st;
      if (st.script) o = Object.assign({}, o, { script: fixSys(st.script) });
      if (st.extra && SYSFIX[stripT(st.extra)]) {
        var pair = SYSFIX[stripT(st.extra)];
        o = Object.assign({}, o, { extra: null, extraSay: { sp: pair[0], t: pair[1] } });
      }
      return o;
    });
    if (HE()) {
      D.main = TRD(D.main); D.deeps = TRD(D.deeps); D.wrap = TRD(D.wrap);
      D.t = TRS(D.t); D.who = TRS(D.who); D.cardName = TRS(D.cardName);
    }
    XP = 0; STREAK = 0; SINCE = 0; label = '';
    // Resume hydration (1d): if a prior run on this (subject, dayId) was
    // persisted via opts.onStep, restore XP / STREAK / SINCE / A / D.qn /
    // D.score here, and run() will skip to opts.resume.step. Mismatches
    // on subject/day are filtered at the _irOpen layer, so when resume
    // reaches startDay it is already matched to this run.
    var _startPage = 0;
    if (resume && typeof resume === 'object') {
      if (typeof resume.xp === 'number') XP = resume.xp | 0;
      if (typeof resume.streak === 'number') STREAK = resume.streak | 0;
      if (typeof resume.since === 'number') SINCE = resume.since | 0;
      if (typeof resume.qn === 'number') D.qn = resume.qn | 0;
      if (typeof resume.score === 'number') D.score = resume.score | 0;
      if (resume.A && typeof resume.A === 'object') { A = S.A = Object.assign(S.A || {}, resume.A); }
      if (typeof resume.step === 'number' && resume.step > 0) _startPage = resume.step | 0;
    }
    host().innerHTML = '<div class="top">'
      + '<button class="x" aria-label="Back">✕</button>'
      + '<div class="prog"><i id="ir-pb"></i></div>'
      // Bulb host for the app's live draining/paid SVG. Previously a static
      // <img src=BULB[S.key]> — but that was a subject-tinted full-bulb
      // graphic, so the header read "full" even after the shared bulb had
      // drained. Now a span slot that index.html's _cbRenderInteractiveBulb
      // populates with the exact same .cb-bulb used by the classic reader /
      // top-bar, keyed on _bulbLevel(). Classic bulb-sheet / drain events
      // already refresh through _cbRenderBulbPill + _cbRenderReaderBulb; we
      // hook the interactive slot into the same cadence from index.html.
      + '<span class="bulb cb-bulb-pill corpus-tb-bulb" id="ir-bulb-slot" role="button" tabindex="0" data-ir-subj="' + esc(S.key) + '"></span></div>'
      + '<div class="meta"><span id="ir-lab"></span><span>' + esc(D.cardName || D.who || L('Summary')) + '</span></div>'
      + '<div id="ir-feed"></div>'
      + '<div class="foot">'
      + '<button class="back" id="ir-bk" aria-label="Back" style="display:none">' + (HE() ? '→' : '←') + '</button>'
      + '<button class="btn" id="ir-go" disabled>' + L('Continue') + '</button>'
      + '</div>';
    $('.x').onclick = function () {
      if (_onAbandon) { _fireAbandon('user_x'); return; }
      home();
    };
    $('#ir-bk').onclick = function () {
      buzz(10);
      if (CUR.n > 0) run(CUR.steps, CUR.deep, CUR.n - 1);
    };
    // Bulb tap in the engine header opens the same bulb sheet the
    // classic reader opens (free-user drain sheet + info / paid-user
    // "Unlimited with Premium" toast). Delegates to the app's handler
    // so the behavior cannot drift. Styled as a button for a11y.
    try {
      var _bulbEl = $('.bulb');
      if (_bulbEl && typeof window._cbBulbClickHandler === 'function') {
        _bulbEl.style.cursor = 'pointer';
        _bulbEl.setAttribute('role', 'button');
        _bulbEl.setAttribute('tabindex', '0');
        _bulbEl.addEventListener('click', window._cbBulbClickHandler('reader'));
      }
    } catch (_) {}
    installHostClickHap();
    // Mount the live app-bulb SVG inside #ir-bulb-slot. The app's own
    // _cbRender* functions will keep it refreshed on every drain + sheet
    // close; this is the first paint.
    try { if (typeof window._cbRenderInteractiveBulb === 'function') window._cbRenderInteractiveBulb(); } catch (_) {}
    run(D.main, false, _startPage);
  }
  function hasQ(s) {
    return !s.noQ && (
      QK.includes(s.k) ||
      (s.script && /"(reply|quiz)"/.test(JSON.stringify(s.script))) ||
      (s.k === 'cave' && s.quiz)
    );
  }
  function group(steps) {
    var pages = []; var buf = [];
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i];
      if (s.tail) {
        // A tail:1 step continues the page it tails off. When the
        // current buffer already has preceding content, flush it with
        // the tail appended. When the buffer is empty (the preceding
        // step closed its own page — a chat with a reply/quiz, or any
        // hasQ step), append the tail onto the LAST page instead of
        // starting a new one. Previously we always flushed, which
        // produced a one-step page beginning with a reply chip and no
        // speaker line above it — so the user saw only chips and
        // answered a question they never saw (device-reported for
        // psychology d2 "The river", philbonus d1-d5, econbonus d1-d5).
        if (buf.length) { buf.push(s); pages.push(buf); buf = []; }
        else if (pages.length) { pages[pages.length - 1].push(s); }
        else { pages.push([s]); }
        continue;
      }
      if (hasQ(s)) {
        if (buf.length) { pages.push(buf); buf = []; }
        pages.push([s]);
      } else {
        buf.push(s);
      }
    }
    if (buf.length) pages.push(buf);
    return pages;
  }
  function page(l, pct) {
    feed().innerHTML = ''; last = null; label = l || label;
    $('#ir-lab').textContent = label;
    $('#ir-pb').style.width = pct + '%';
    go().disabled = true; go().textContent = L('Continue');
  }
  function cont(r, t) {
    t = t || L('Continue');
    return new Promise(function (res, rej) {
      var b = go(); b.textContent = t; b.disabled = false;
      b.onclick = function () {
        b.onclick = null; b.disabled = true; buzz(10);
        r === RUN ? res() : rej(ABORT);
      };
    });
  }
  async function run(steps, deep, start) {
    start = start || 0;
    var r = ++RUN; $$('.sheet').forEach(function (x) { x.remove(); });
    try {
      var pages = group(steps);
      for (var n = start; n < pages.length; n++) {
        CUR = { steps: steps, deep: deep, n: n, pages: pages };
        // Resume checkpoint (1d): fire _onStep for the host to persist
        // run state. Guarded so a throwing listener does not kill the
        // run; only fires for the main-flow (deep:false) run so deep-
        // dive pages do not clobber the resume anchor.
        if (_onStep && !deep) {
          try { _onStep({ step: n, xp: XP, streak: STREAK, since: SINCE, qn: D.qn, score: D.score, A: Object.assign({}, A) }); } catch (_) {}
        }
        var bk = $('#ir-bk'); if (bk) bk.style.display = n > 0 ? '' : 'none';
        var pg = pages[n];
        var f = pg.find(function (x) { return x.label; }) || pg[0];
        var pLabel = f.label || (deep ? L('Go deeper')
          : (n === 0 && f.k === 'ask' ? L('Before we start')
            : (label === L('Before we start') || !label
              ? (['tiles', 'sort', 'match'].includes(f.k) ? L('Try it yourself') : clean(D.t))
              : label)));
        page(pLabel, deep ? 100 : Math.round(100 * (n + 0.5) / pages.length));
        for (var i2 = 0; i2 < pg.length; i2++) {
          var s = pg[i2];
          await (K[s.k] || K.chat)(s, r);
          guard(r);
        }
        if (PL) { PL = false; continue; }
        await cont(r, n === pages.length - 1 && !deep ? L('Finish') : L('Continue'));
      }
      // End of main run: hand off directly to the app. No engine-owned
      // summary/card — the app's existing dialogue-complete + card +
      // summary screens take over via _onFinish. For taste subjects
      // (onboarding), play the confetti + fanfare celebration here,
      // right as the last page completes, before the handoff.
      if (!deep) {
        if (S && S.taste && _onFinish) {
          try {
            fanfare(); hap(pickNR('hb', HAP.big), 'big');
            var _celH = host() || document.body;
            confetti(_celH, 60);
          } catch (_) {}
          await sleep(350);
        }
        if (_onFinish) { _fireFinish(); return; }
        // Fallback for callers that didn't wire onFinish (shouldn't
        // happen in production, but keeps the engine standalone-testable).
        appSummary();
      }
    } catch (e) { if (e !== ABORT) console.error('[IR]', e); }
  }

  // --------------------------------------------------- primitives
  function splitMsg(h) {
    if (h.replace(/<[^>]+>/g, '').length < 150) return [h];
    var parts = h.split(/(?<=[.!?]["”)]?)\s+(?=[A-Z"“(<֐-׿])/);
    var out = [], cur = '';
    parts.forEach(function (p) {
      if (cur && (cur + ' ' + p).replace(/<[^>]+>/g, '').length > 140) { out.push(cur); cur = p; }
      else cur = cur ? cur + ' ' + p : p;
    });
    if (cur) out.push(cur);
    var bal = function (t) { return (t.match(/<(b|span|em|strong)\b/g) || []).length === (t.match(/<\/(b|span|em|strong)>/g) || []).length; };
    return out.every(bal) ? out : [h];
  }
  async function say(t, o, r) {
    o = o || {}; r = r == null ? RUN : r;
    var all = splitMsg(clean(t));
    if (all.length > 1) { for (var i = 0; i < all.length; i++) await say1(all[i], o, r); return; }
    return say1(t, o, r);
  }
  async function say1(t, o, r) {
    o = o || {};
    var w = o.sp ? whoOf(o.sp, o.img) : (o.img ? whoOf(null, o.img) : whoOf(D.sp));
    var txt = clean(t); if (!txt) return;
    // Consecutive messages from the same speaker: show the name once at
    // the top of the group; keep the avatar only next to the latest
    // bubble of the group. When the same speaker adds a new bubble, we
    // strip the avatar on the previous bubble (replace with a fixed-
    // width spacer so the message column stays aligned).
    if (last !== w.key && w.name) add('<div class="who ' + (w.crit ? 'c' : '') + '">' + esc(w.name) + '</div>');
    if (last === w.key) {
      try {
        var f = feed();
        // Find the most recent non-me .ln anywhere in the feed. Prior
        // code used `.ln:last-child`, which only matches a .ln that is
        // the last child of its parent — opts panels, ctx separators
        // etc. appended between say1 calls hid the preceding bubble
        // and left two consecutive same-speaker avatars visible.
        var lns = f ? f.querySelectorAll('.ln:not(.me)') : null;
        var prev = lns && lns.length ? lns[lns.length - 1] : null;
        if (prev) {
          var prevImg = prev.querySelector('img');
          if (prevImg) {
            var sp = document.createElement('span');
            sp.className = 'av-sp';
            prevImg.replaceWith(sp);
          }
        }
      } catch (_) {}
    }
    last = w.key;
    var ln = add('<div class="ln"><img src="' + w.src + '" alt=""><div class="msg ' + (w.crit ? 'crit' : '') + ' ' + (o.cls || '') + '"><span class="typing"><i></i><i></i><i></i></span></div></div>');
    await sleep(o.fast ? 120 : Math.min(1000, 300 + txt.replace(/<[^>]+>/g, '').length * 8));
    guard(r);
    $('.msg', ln).innerHTML = txt;
    await sleep(220); guard(r);
  }
  function me(t) { last = 'me'; add('<div class="ln me"><div class="msg">' + clean(t) + '</div></div>'); }
  function ctx(t) { last = null; add('<div class="ctx">' + clean(t) + '</div>'); }
  function head(t) { last = null; add('<h2>' + clean(t) + '</h2>'); }
  function item(t) { last = null; add('<div class="item">' + clean(t) + '</div>'); }
  function tag(t) { last = null; add('<span class="tag">' + clean(t) + '</span>'); }
  function more(m) { if (!m) return; add('<details class="more"><summary>' + clean(m[0]) + '</summary><div>' + clean(m[1]) + '</div></details>'); }
  async function scen(text, person, r) {
    var t = clean(text);
    var m = t.match(/^[^"“]{0,60}(?:says|asks|tells you|אומר|אומרת|שואל|שואלת)[^"“]{0,12}:\s*["“]([\s\S]*)["”]\s*$/);
    if (m) t = m[1];
    await say(t, { img: person || 'friend-talk', sp: person ? null : 'friend' }, r);
  }
  function choose(opts, emoji, r) {
    return new Promise(function (res, rej) {
      var box = add('<div class="opts"></div>');
      box.innerHTML = opts.map(function (o, i) {
        return '<button class="opt" data-i="' + i + '">' +
          (emoji ? '<span class="e">' + o[0] + '</span><span>' + clean(o[1]) + '</span>'
                 : '<span class="k">' + (HE() ? 'אבגדהו' : 'ABCDEF')[i] + '</span><span>' + clean(o) + '</span>') +
          '</button>';
      }).join('');
      /* no-auto-scroll */
      $$('.opt', box).forEach(function (b) {
        b.onclick = function () {
          if (r !== RUN) return rej(ABORT);
          buzz(10); window._lastPick = b;
          $$('.opt', box).forEach(function (x) { x.disabled = true; if (x !== b) x.classList.add('dim'); });
          res(+b.dataset.i);
        };
      });
    });
  }
  function chooseOwn(opts, r) {
    return new Promise(function (res, rej) {
      var box = add('<div class="opts"></div>');
      box.innerHTML = opts.map(function (o, i) {
        return '<button class="opt" data-i="' + i + '"><span class="e">' + o[0] + '</span><span>' + clean(o[1]) + '</span></button>';
      }).join('') +
      '<button class="opt own" data-own><span class="e">✍️</span><span>' + L('Write my own') + '</span></button>';
      /* no-auto-scroll */
      $$('.opt[data-i]', box).forEach(function (b) {
        b.onclick = function () {
          if (r !== RUN) return rej(ABORT);
          rewardReply(b);
          $$('.opt', box).forEach(function (x) { x.disabled = true; if (x !== b) x.classList.add('dim'); });
          res(+b.dataset.i);
        };
      });
      $('[data-own]', box).onclick = function () {
        buzz(10);
        var ow = $('[data-own]', box);
        ow.outerHTML = '<div class="ownbox"><textarea rows="2" maxlength="140" placeholder="' + L('Write here…') + '"></textarea><button class="send" disabled>' + L('Send') + '</button></div>';
        var ta = $('textarea', box), sd = $('.send', box);
        ta.focus();
        ta.oninput = function () { sd.disabled = !ta.value.trim(); };
        sd.onclick = function () {
          if (r !== RUN) return rej(ABORT);
          rewardReply(sd);
          var t = ta.value.trim(); box.remove(); me(esc(t)); res(t);
        };
      };
    });
  }
  function chips(opts, r) {
    return new Promise(function (res, rej) {
      var box = add('<div class="chips">' + opts.map(function (o, i) { return '<button class="chip" data-i="' + i + '">' + clean(o) + '</button>'; }).join('') + '</div>');
      /* no-auto-scroll */
      $$('.chip', box).forEach(function (b) {
        b.onclick = function () {
          if (r !== RUN) return rej(ABORT);
          rewardReply(b); box.remove(); me(opts[+b.dataset.i]); res(+b.dataset.i);
        };
      });
    });
  }
  function panel(ok, xp, title, body, why) {
    return new Promise(function (res) {
      if (xp) XP += xp;
      buzz(ok ? [15, 40, 15] : 30, ok ? 'ok' : 'miss');
      var el = document.createElement('div'); el.className = 'sheet ' + (ok ? 'ok' : 'no');
      el.innerHTML = '<h4><span class="ic">' + (ok ? '✓' : '💪') + '</span>' + title +
        (xp ? '<span class="xpc" dir="ltr">+' + xp + ' XP</span>' : '') + '</h4>' +
        (body ? '<p>' + body + '</p>' : '') +
        (why ? '<button class="whyb">' + L('Why?') + '</button>' : '') +
        '<button class="btn">' + L('Continue') + '</button>';
      host().appendChild(el);
      var f = feed();
      if (f) {
        f.style.paddingBottom = (el.offsetHeight + 16) + 'px';
      }
      var wb = $('.whyb', el);
      if (wb) wb.onclick = function () {
        buzz(10);
        wb.outerHTML = '<div class="whyx">' + why + '</div>';
        var f2 = feed(); if (f2) f2.style.paddingBottom = (el.offsetHeight + 16) + 'px';
      };
      $('.btn', el).onclick = function () {
        buzz(10); el.remove();
        var f3 = feed(); if (f3) f3.style.paddingBottom = '';
        PL = true; res();
      };
    });
  }
  function nudge(box) {
    var h = box.querySelector('.nudge') || box.insertAdjacentElement('beforeend', Object.assign(document.createElement('div'), { className: 'nudge' }));
    h.textContent = L('Almost! Try again.');
  }
  function patchOf(q) { return (patchTable()[S.key + '|' + (q.q || q.stmt || '') + '|' + ((q.opts || [])[q.c] || '')]) || {}; }
  function thinkerName() { return (D.finale || D.idx === 6) ? '' : (D.cardName || D.who || ''); }
  function askQ(t, firstPerson, r) {
    var name = thinkerName(), sur = name.split(' ').pop();
    last = null;
    if (!name) { add('<div class="ln qln"><img src="' + IM(S.CH.friend.i) + '" alt=""><div class="msg q">' + clean(t) + '</div></div>'); return; }
    var thirdP = !firstPerson && sur && (HE() ? String(clean(t)).includes(sur) : new RegExp('\\b' + sur + '\\b').test(String(clean(t))));
    var w = thirdP ? whoOf('friend') : whoOf(D.sp);
    add('<div class="who">' + esc(w.name) + '</div><div class="ln qln"><img src="' + w.src + '" alt=""><div class="msg q">' + clean(t) + '</div></div>');
  }
  async function quiz(q, r, o) {
    o = o || {};
    var p = patchOf(q);
    var opts = o.opts || p.opts || q.opts;
    var c = o.opts ? q.c : (p.c != null ? p.c : q.c);
    askQ(o.q || p.q2 || q.q, !!(p.q2 && !o.q), r);
    var tries = 0;
    await new Promise(function (res, rej) {
      var box = add('<div class="opts"></div>');
      box.innerHTML = opts.map(function (t, i) {
        return '<button class="opt" data-i="' + i + '"><span class="k">' + (HE() ? 'אבגדהו' : 'ABCDEF')[i] + '</span><span>' + clean(t) + '</span></button>';
      }).join('');
      /* no-auto-scroll */
      $$('.opt', box).forEach(function (b) {
        b.onclick = async function () {
          if (r !== RUN) return rej(ABORT);
          buzz(10); var i = +b.dataset.i; tries++;
          if (i !== c && tries === 1 && opts.length > 2) {
            b.classList.add('no'); b.disabled = true; missFirst(); nudge(box); return;
          }
          $$('.opt', box).forEach(function (x) {
            x.disabled = true;
            var j = +x.dataset.i;
            if (j === c) x.classList.add('ok');
            else if (!x.classList.contains('no')) x.classList.add(j === i ? 'no' : 'dim');
          });
          var ok = i === c;
          if (ok) rewardCorrect(b, tries === 1); else missFirst();
          var first = !q._g; q._g = 1;
          if (first && !o.noscore) { D.qn++; if (ok && tries === 1) D.score++; }
          var body = ok ? clean(p.short || (q.good && q.good[1]) || '')
                        : clean(L('Correct answer: ') + String(opts[c]).replace(/<[^>]+>/g, '') + '. ' + (q.bad || ''));
          await panel(ok, ok && first ? (tries === 1 ? 15 : 5) : 0,
            ok ? (q.good && q.good[0] && !/^(correct|נכון)/i.test(q.good[0]) ? clean(q.good[0]) : L('Exactly!')) : L('Almost!'),
            body, clean(q.why || ''));
          res();
        };
      });
    });
  }
  function splitQ(t) {
    var txt = String(t || '');
    var parts = txt.split(/(?<=[.!?])\s+/);
    var qi = -1; parts.forEach(function (p, i) { if (/\?\s*$/.test(p)) qi = i; });
    if (qi < 0) return null;
    var start = qi;
    if (qi > 0 && /:\s*$|:/.test(parts[qi]) === false && parts[qi].split(' ').length < 4) start = qi - 1;
    return { pre: parts.slice(0, start).join(' '), q: parts.slice(start, qi + 1).join(' ') };
  }
  async function classify(items, labs, intro, r, img, shown) {
    var right = 0;
    var sp = labs.fixed ? null : splitQ(intro);
    var longIntro = intro && String(intro).replace(/<[^>]+>/g, '').length > 110;
    var qText = labs.q, repeat = intro && !longIntro ? intro : '';
    if (sp && sp.q) { qText = sp.q; repeat = ''; }
    for (var n = 0; n < items.length; n++) {
      var it = items[n];
      if (n > 0) { feed().innerHTML = ''; last = null; if (repeat) await say1(repeat, { img: img, fast: 1 }, r); }
      if (sp && sp.q) await say1(qText, { img: img, fast: n > 0, cls: 'q' }, r);
      else askQ(labs.q, true, r);
      item(it.text);
      var i = await choose(labs.opts.map(function (o) { return [o.e, o.t]; }), true, r);
      var ok = i === it.c;
      if (ok) { right++; XP += 5; hap(pickNR('ho', HAP.ok), 'ok'); ding(); popTxt(window._lastPick, '+5 XP'); maybeParty(window._lastPick); }
      else { hap(pickNR('hm', HAP.miss), 'miss'); }
      var lastOne = n === items.length - 1;
      if (lastOne) setTimeout(function () { items._g = 1; });
      await panel(ok, lastOne && right === items.length && !items._g ? 10 : 0,
        ok ? L('Right!') : L('Almost!'),
        ok ? clean(it.note || '') : (L('Correct answer: ') + labs.opts[it.c].t + '. ' + clean(it.note || '')),
        '');
    }
  }
  function splitE(s) {
    var t0 = String(s).trim();
    if (EMO[t0]) return { e: EMO[t0], t: t0 };
    if (HE()) { for (var k in EMO) if (TRS(k) === t0) return { e: EMO[k], t: t0 }; }
    var m = String(s).match(/^(\S+)\s+(.*)$/);
    return m && !/[A-Za-z֐-׿]/.test(m[1]) ? { e: m[1], t: m[2] } : { e: '', t: String(s) };
  }

  // -------------------------------------------- chat (script) runner
  async function script(list, r) {
    for (var n = 0; n < list.length; n++) {
      var it = list[n];
      if (it.s) await say(it.t, { sp: it.s, img: it.i }, r);
      else if (it.me) me(it.me);
      else if (it.sys) ctx(it.sys);
      else if (it.ask) {
        last = null; var w = whoOf('friend');
        add('<div class="who">' + esc(w.name) + '</div><div class="ln qln"><img src="' + w.src + '" alt=""><div class="msg q">' + clean(it.ask) + '</div></div>');
        /* no-auto-scroll */
      }
      else if (it.paper) await scen(it.paper[1], null, r);
      else if (it.reply) {
        var i = await chips(it.reply.map(function (x) { return clean(x); }), r);
        if (it.key) A[it.key] = clean(it.reply[i]);
        if (it.then && it.then[i]) await script(it.then[i], r);
      }
      else if (it.quiz) {
        await quiz(it.quiz, r);
        if (n < list.length - 1) { feed().innerHTML = ''; last = null; }
      }
      guard(r);
    }
  }

  // ------------------------------------------------ step-kind table
  var K = {
    async ask(s, r) {
      if (s.say) await say(s.say, { img: s.img, cls: 'hero' }, r);
      if (s.q) head(s.q);
      var i = await chooseOwn(s.opts, r);
      if (typeof i === 'string') { A[s.key] = ['', i]; A[s.key + 'I'] = Math.min(1, s.opts.length - 1); }
      else { A[s.key] = ['', clean(s.opts[i][1])]; A[s.key + 'I'] = i; }
      if (s.foot) await say(s.foot, { img: s.img }, r);
    },
    async chat(s, r) {
      if (s.tag) tag(s.tag);
      if ((s._tag || s.tag) && /thinkers/i.test(s._tag || s.tag) && (D.finale || D.idx === 6)) {
        var seen = [];
        var row = S.days.slice(0, 6).filter(function (d) {
          var n = d.cardName || d.who;
          if (seen.includes(n)) return false; seen.push(n); return true;
        }).map(function (d) { return '<img src="' + IM(d.home) + '" alt="">'; }).join('');
        add('<div class="avrow">' + row + '</div>');
      }
      if ((D.finale || D.idx === 6) && /next chapter/i.test(s._label || s.label || '')) {
        await nextCh(s, r); return;
      }
      if (s.say) await say(s.say, { img: s.img }, r);
      if (s.script) await script(s.script, r);
      if (s.more) more(s.more);
    },
    async source(s, r) {
      if (s.say) await say(s.say, { img: s.img }, r);
      add('<span class="src">' + clean(s.src) + '</span>');
      add('<div class="quote">“' + clean(s.quote).replace(/^["“]|["”]$/g, '') + '”</div>');
      await sleep(350);
      if (s.after) await say(s.after, { img: s.img }, r);
      more(s.more);
    },
    async quiz(s, r) {
      if (s.say) await say(s.say, { img: s.img }, r);
      if (s.scen) await scen(s.scen, s.person, r);
      await quiz(s, r);
    },
    async tf(s, r) {
      if (s.stmtTop) await scen(s.stmtTop, null, r);
      if (s.scen) await scen(s.scen, s.person, r);
      if (s.say) await say(s.say, { img: s.img }, r);
      if (s.stmt) await scen(s.stmt, s.person || 'friend-talk', r);
      await quiz(s, r, { q: s.scen ? L('Does this reflect his view?') : L('True or false?'),
                         opts: [L('✅ True'), L('❌ False')], noscore: false });
    },
    async tiles(s, r) {
      var q0 = splitQ(clean(s.say));
      if (s.say) await say(q0 ? q0.pre : s.say, { img: s.img }, r);
      var Y = splitE(s.yes || L('Yes')), N = splitE(s.no || L('No'));
      var nl = function (x) { return x.t.charAt(0).toLowerCase() + x.t.slice(1); };
      await classify(s.tiles.map(function (t) { return { text: t[0], c: t[1] ? 0 : 1 }; }),
        { q: s.q || (HE() ? Y.t + ' או ' + N.t + '?' : Y.t + ' or ' + nl(N) + '?'), opts: [Y, N], fixed: s._fixq },
        clean(s.say), r, s.img, true);
      feed().innerHTML = ''; last = null;
      if (s.after) await say(s.after, { img: s.img }, r);
    },
    async sort(s, r) {
      var q0 = splitQ(clean(s.say));
      if (s.say) await say(q0 ? q0.pre : s.say, { img: s.img }, r);
      var bins = (s.bins || [L('Not in my control'), L('In my control')]).map(splitE);
      await classify(s.items.map(function (it) { return { text: it[0] + ' ' + it[1], c: it[2], note: s.toasts ? s.toasts[it[2]] : '' }; }),
        { q: s.q || (bins.length === 2 ? (HE() ? bins[0].t + ' או ' + bins[1].t + '?' : bins[0].t + ' or ' + bins[1].t.charAt(0).toLowerCase() + bins[1].t.slice(1) + '?') : L('Which is it?')),
          opts: bins, fixed: s._fixq },
        clean(s.say), r, s.img, true);
      feed().innerHTML = ''; last = null;
      if (s.after) await say(s.after, { img: s.img }, r);
    },
    async match(s, r) {
      var q0 = splitQ(clean(s.say));
      if (s.say) await say(q0 ? q0.pre : s.say, { img: s.img }, r);
      var bins = s.bins.map(splitE);
      await classify(s.items.map(function (it) { return { text: it[0] + ' ' + it[1] + (it[2] ? '<small>' + clean(it[2]) + '</small>' : ''), c: it[3] }; }),
        { q: s.q || clean(s.hint || L('Which one fits?')), opts: bins, fixed: s._fixq },
        clean(s.say), r, s.img, true);
      feed().innerHTML = ''; last = null;
      if (s.after) await say(s.after, { img: s.img }, r);
    },
    async info(s, r) {
      if (s.say) await say(s.say, { img: s.img }, r);
      for (var i = 0; i < (s.flags || []).length; i++) {
        var f = s.flags[i];
        await sleep(250); guard(r);
        add('<div class="card" style="--lc:' + f[1] + '"><span>' + f[0] + '</span><div><b>' + clean(f[2]) + '</b>' + clean(f[3]) + '</div></div>');
      }
      if (s.extra) ctx(s.extra);
      if (s.extraSay) await say(s.extraSay.t, { sp: s.extraSay.sp }, r);
      more(s.more);
    },
    async cave(s, r) {
      for (var i = 0; i < (s.lines || []).length; i++) await say(s.lines[i], { sp: D.sp }, r);
      if (s.quiz) await quiz(s.quiz, r);
    },
    async glass(s, r) {
      await say(s.say, { img: s.img }, r);
      var i = await choose(s.walls.map(function (w) { return ['🧱', w]; }), true, r);
      rewardReply(window._lastPick);
      A[s.key] = clean(s.walls[i]);
      if (s.after) await say(s.after, { img: s.img }, r);
    },
    async stream(s, r) {
      await say(s.say, { img: s.img }, r);
      await new Promise(function (res, rej) {
        var box = add('<div class="pick">' + s.thoughts.map(function (t, i) { return '<button class="chip" data-i="' + i + '">' + clean(t) + '</button>'; }).join('') + '</div><div class="hint">' + L('Pick 3') + '</div>');
        var n = 0;
        $$('.pick .chip').forEach(function (b) {
          b.onclick = function () {
            if (r !== RUN) return rej(ABORT);
            if (b.classList.contains('on')) return;
            rewardReply(b); b.classList.add('on'); n++;
            if (n === 3) { $$('.pick .chip').forEach(function (x) { x.disabled = true; }); res(); }
          };
        });
      });
      if (s.after) await say(s.after, { img: s.img }, r);
    },
    async iceberg(s, r) {
      if (s.say) await say(s.say, { img: s.img }, r);
      for (var n = 0; n < s.layers.length; n++) {
        var layer = s.layers[n];
        await new Promise(function (res, rej) {
          var b = add('<button class="chip dive">' + (n ? TRS('Dive deeper ↓') : TRS('Start the dive ↓')) + '</button>');
          b.onclick = function () { if (r !== RUN) return rej(ABORT); tapFx(); b.remove(); res(); };
        });
        add('<div class="card layer l' + n + '"><span>' + layer[0] + '</span><div><b>' + clean(layer[1]) + '</b>' + clean(layer[2]) + '</div></div>');
        /* no-auto-scroll */
      }
    },
    async chain(s, r) {
      if (s.say) await say(s.say, { img: s.img }, r);
      for (var n = 0; n < s.items.length; n++) {
        var it = s.items[n];
        if (n) await new Promise(function (res, rej) {
          var b = add('<button class="chip dive">' + L('And then? ↓') + '</button>');
          b.onclick = function () { if (r !== RUN) return rej(ABORT); tapFx(); b.remove(); res(); };
        });
        add('<div class="card"><span>' + it[0] + '</span><div><b>' + clean(it[1]) + '</b></div></div>');
        /* no-auto-scroll */
      }
      if (s.after) await say(s.after, { img: s.img }, r);
    },
    async journal(s, r) {
      if (s.say) await say(s.say, { img: s.img }, r);
      add('<div class="big">' + clean(s.big) + '</div><textarea class="jr" rows="3" placeholder="' + esc(clean(s.ph || L('Write here…'))) + '"></textarea><div class="hint">' + L('Just for you. Nothing is sent.') + '</div>');
    },
    async faces(s, r) {
      if (s.scen) await scen(s.scen, null, r);
      head(s.q);
      await new Promise(function (res, rej) {
        var box = add('<div class="faces">' + s.faces.map(function (f, i) { return '<button class="face" data-i="' + i + '"><img src="' + IM(f[0]) + '" alt=""><b>' + clean(f[1]) + '</b></button>'; }).join('') + '</div>');
        var tries = 0;
        $$('.face', box).forEach(function (b) {
          b.onclick = async function () {
            if (r !== RUN) return rej(ABORT);
            buzz(10); var i = +b.dataset.i; tries++;
            if (i !== s.c && tries === 1) { b.classList.add('no'); b.disabled = true; missFirst(); nudge(box); return; }
            $$('.face', box).forEach(function (x) { x.disabled = true; if (+x.dataset.i === s.c) x.classList.add('ok'); });
            var ok = i === s.c;
            if (ok) rewardCorrect(b, tries === 1);
            await panel(ok, ok ? (tries === 1 ? 15 : 5) : 0,
              ok ? clean((s.good || [])[0] || L('Exactly!')) : L('Almost!'),
              ok ? clean((s.good || [])[1] || '') : clean(s.bad || ''),
              clean(s.why || ''));
            res();
          };
        });
      });
    },
    async pickfav(s, r) {
      var ths = [];
      S.days.slice(0, 6).forEach(function (d) {
        var name = d.cardName || d.who;
        if (!ths.some(function (t) { return t.name === name; })) {
          ths.push({ img: d.home, name: L(name), t: clean(TRS(d.t)), sp: mainSp(d) });
        }
      });
      head(L('Which thinker did you connect with most this chapter?'));
      var i = await new Promise(function (res, rej) {
        var box = add('<div class="faces six">' + ths.map(function (t, i) { return '<button class="face" data-i="' + i + '"><img src="' + IM(t.img) + '" alt=""><b>' + esc(t.name) + '</b></button>'; }).join('') + '</div>');
        $$('.face', box).forEach(function (b) {
          b.onclick = function () {
            if (r !== RUN) return rej(ABORT);
            rewardReply(b);
            $$('.face', box).forEach(function (x) { x.disabled = true; if (x !== b) x.style.opacity = 0.45; });
            b.classList.add('ok'); res(+b.dataset.i);
          };
        });
      });
      A.fav = ths[i].name; A.favSp = { sp: ths[i].sp, img: ths[i].img };
      await say(HE() ? 'אז קחו איתכם את הרעיון שלי: "' + ths[i].t + '"' : 'Then keep my idea with you: "' + ths[i].t + '"', { sp: ths[i].sp, img: ths[i].img }, r);
      await say(L('Now let us see what you took from all of us.'), { sp: ths[i].sp, img: ths[i].img }, r);
    },
    async nextch() {},
    async wrap(s, r) {
      if (s.say) await say(s.say, { img: (s.img || '').replace(/-(curious|point|happy)$/, '-celebrate'), sp: IM((s.img || '').replace(/-(curious|point|happy)$/, '-celebrate')) ? null : D.sp }, r);
      var nx = s.next;
      if (nx) add('<div class="tmr"><b>' + clean(nx[1]) + '</b>' + clean(nx[2]) + '</div>');
    },
    async feed(s, r) { if (s.say) await say(s.say, { img: s.img }, r); },
  };

  async function nextCh(s, r) {
    var N = NEXT[S.key];
    if (NEXTCHAT[S.key]) {
      for (var i = 0; i < NEXTCHAT[S.key].length; i++) {
        var pair = NEXTCHAT[S.key][i]; await say(L(pair[1]), { sp: pair[0] }, r);
      }
    } else {
      for (var j = 0; j < (s.script || []).length; j++) {
        var it = s.script[j];
        if (it.sys) ctx(it.sys); else if (it.s) await say(it.t, { sp: it.s }, r);
      }
    }
    if (!N) return;
    head(L(N.q));
    await chooseOwn(N.o.map(function (o) { return [o[0], L(o[1])]; }), r);
    var fav = A.favSp;
    await say(L(N.a), fav ? { sp: fav.sp, img: fav.img } : {}, r);
  }

  function tmrHook() {
    var nx = D.wrap && D.wrap.next;
    if (nx) return '<div class="as-tmr"><img src="' + IM(nx[0]) + '" alt=""><div><b>' + clean(nx[1]).toUpperCase() + '</b><span>' + clean(nx[2]) + '</span></div></div>';
    var N = NEXT[S.key];
    if (D.finale || D.idx === 6) return '<div class="as-tmr"><span class="ic">🔒</span><div><b>' + L('NEXT · CHAPTER 2') + '</b><span>' + L({ philosophy: 'Good and evil: who decides?', psychology: 'What drives a person?', economics: 'Why is water cheap and a diamond expensive?' }[S.key] || '') + '</span></div></div>';
    return '';
  }

  function appSummary() {
    RUN++; $$('.sheet').forEach(function (x) { x.remove(); });
    var n = D.qn, k = D.score;
    var words = HE() ? ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש'] : ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
    var title = HE()
      ? (n && k === n ? 'דיאלוג <em>מושלם!</em>' : (k === 1 ? 'תשובה <em>אחת</em> נכונה!' : '<em>' + (words[k] || k) + '</em> תשובות נכונות!'))
      : (n && k === n ? 'Perfect <em>dialogue!</em>' : '<em>' + (words[k] || k) + '</em> correct ' + (k === 1 ? 'answer' : 'answers') + '!');
    var who = D.cardName || D.who || L('this chapter');
    var img = IM((D.home || '').replace(/-(curious|point|happy)$/, '-celebrate')) || IM(D.home);
    host().innerHTML = '<div class="appsum">'
      + '<div class="as-top"><span>' + L('QUESTIONS') + '</span></div>'
      + '<div class="as-bar"><i></i></div>'
      + '<div class="as-pill">' + L('SUMMARY') + '</div>'
      + '<div class="as-hero"><div class="rays"></div><img src="' + img + '" alt=""></div>'
      + '<div class="as-meds">' + Array.from({ length: Math.max(n, 1) }, function (_, i) { return '<span class="' + (i < k ? 'on' : '') + '">★</span>'; }).join('') + '</div>'
      + '<h3>' + title + '</h3>'
      + '<p>' + (k ? (HE() ? (k === 1 ? 'תשובה חדה אחת על ' + esc(who) + '.' : (words[k] || k) + ' תשובות חדות על ' + esc(who) + '.') : (words[k] || k) + ' sharp ' + (k === 1 ? 'answer' : 'answers') + ' about ' + esc(who) + '.') : L('Another thinker met, another idea to keep.')) + '</p>'
      + '<div class="as-xp" dir="ltr">✦ +' + (XP + 30) + ' XP</div>'
      + tmrHook() + '</div>'
      + '<div class="as-foot"><button class="as-btn" id="ir-asgo">' + L('COMPLETE DIALOGUE ✓') + '</button></div>';
    $('#ir-asgo').onclick = function () {
      buzz(10);
      if (_onFinish) { _fireFinish(); return; }
      appCard();
    };
    if (S && S.taste) setTimeout(function () {
      fanfare(); hap(pickNR('hb', HAP.big), 'big');
      var h = document.querySelector('.as-xp') || document.body;
      confetti(h, 60);
    }, 300);
  }
  function appCard() {
    var key = (D.card || ('card-' + (D.home || '').split('-')[0]));
    var src = IM(key) || IM(key.replace('card-russell', 'card-rus').replace('card-marcus', 'card-marc'));
    if (!src || D.finale || D.idx === 6) { home(); return; }
    host().innerHTML = '<div class="appcard"><div class="ac-pill">' + L('NEW CARD') + '</div><img src="' + src + '" alt=""><h3>' + esc(D.cardName || D.who) + '</h3><p>' + L('Added to your collection') + '</p></div>'
      + '<div class="as-foot"><button class="as-btn" id="ir-acgo">' + L('CONTINUE') + '</button></div>';
    $('#ir-acgo').onclick = function () { buzz(10); home(); };
  }

  // =========================================================== entry
  function _mount(subject, opts) {
    var h = host();
    if (!h) return false;
    DATA = window._IR_CH1 || null;
    if (!DATA) return false;
    SUBJ = DATA.SUBJ; DICT = DATA.DICT; UI = DATA.UI; TAILS = DATA.TAILS; MIDS = DATA.MIDS;
    NEXTCHAT = DATA.NEXTCHAT; SYSFIX = DATA.SYSFIX; PATCH = DATA.PATCH; ENDR = DATA.ENDR;
    QFIX = DATA.QFIX; IMG = DATA.IMG; BULB = DATA.BULB; NEXT = DATA.NEXT; OTHER = DATA.OTHER;
    HAP = DATA.HAP; QK = DATA.QK; EMO = DATA.EMO; SCALES = DATA.SCALES; TICKS = DATA.TICKS;
    PAL = DATA.PAL; PRAISE = DATA.PRAISE; FNHE = DATA.FNHE; NOTR = DATA.NOTR;
    if (!SUBJ[subject]) return false;
    // Content references `person:"dana"` in psychology days 3/5/6 for the
    // "What would you say?" scenarios, but no dana-* image key exists.
    // Reuse the subject's friend-talk chibi (friend-talk.webp under
    // images/interactive/psy/ for psychology) while keeping the display
    // name "Dana" (whoOf fallback already resolves name). Idempotent.
    try {
      if (IMG && !IMG['dana'] && IMG['friend-talk']) IMG['dana'] = IMG['friend-talk'];
      if (IMG && !IMG['psychology:dana'] && IMG['psychology:friend-talk']) {
        IMG['psychology:dana'] = IMG['psychology:friend-talk'];
      }
    } catch (_) {}
    S = SUBJ[subject]; A = S.A = S.A || {};
    try { LANG = (typeof state !== 'undefined' && state && state.lang === 'he') ? 'he' : 'en'; } catch (_) { LANG = 'en'; }
    _onFinish = (opts && typeof opts.onFinish === 'function') ? opts.onFinish : null;
    _onAbandon = (opts && typeof opts.onAbandon === 'function') ? opts.onAbandon : null;
    _onStep = (opts && typeof opts.onStep === 'function') ? opts.onStep : null;
    _celebrations = 0; _startedAt = Date.now(); _dialogueState = 'active';
    h.classList.add('active');
    h.dataset.subj = S.key;
    // Freeze the document scroll so the viewport scrollbar (webkit
     // sometimes reserves ~6px even when the page fits) does not shrink
     // the containing block the engine uses for its fixed layout.
    try { document.documentElement.classList.add('ir-active'); } catch (_) {}
    // Hide every fixed app chrome layer so the engine owns the viewport.
    // The X + progress bar in `.top` is the only header; without this the
    // app's topbar (z:100) / stats-subheader (z:99) / bottom-nav (z:200)
    // paint over the engine header. Each hidden element's previous
    // inline display goes on its dataset for exact restoration in
    // _irClose. Scope is intentional — a querySelectorAll('.topbar,
    // .stats-subheader, .stats-subheader-legacy, .bottom-nav') covers
    // every currently-used selector in index.html.
    try {
      var chrome = document.querySelectorAll('.topbar, .stats-subheader, .stats-subheader-legacy, .bottom-nav');
      chrome.forEach(function (el) {
        el.dataset.irPrevDisplay = el.style.display || '';
        el.style.display = 'none';
      });
    } catch (_) {}
    return true;
  }

  window._irOpen = function (subject, weekId, dayId, opts) {
    try {
      if (!_mount(subject, opts)) return false;
      var idx = (typeof dayId === 'number' ? dayId : parseInt(dayId, 10)) - 1;
      if (isNaN(idx) || idx < 0 || !S.days || !S.days[idx]) return false;
      // Resume: trust the caller. The _irOpenTaste wrapper (and any
      // other wrapper) is responsible for matching resume to the
      // (subject, weekId, dayId) triple — the engine just hydrates.
      var resume = (opts && opts.resume && typeof opts.resume === 'object') ? opts.resume : null;
      startDay(idx, resume);
      return true;
    } catch (e) {
      console.error('[IR] _irOpen', e);
      return false;
    }
  };
  window._irClose = function (reason) {
    if (_dialogueState === 'active') _fireAbandon(reason || 'external_close');
    RUN++;
    var h = host();
    if (h) { h.classList.remove('active'); h.innerHTML = ''; h.removeAttribute('data-subj'); }
    try {
      var chrome = document.querySelectorAll('.topbar, .stats-subheader, .stats-subheader-legacy, .bottom-nav');
      chrome.forEach(function (el) {
        if ('irPrevDisplay' in el.dataset) {
          el.style.display = el.dataset.irPrevDisplay;
          delete el.dataset.irPrevDisplay;
        }
      });
    } catch (_) {}
    try { document.documentElement.classList.remove('ir-active'); } catch (_) {}
    _onFinish = null; _onAbandon = null; _onStep = null;
  };
  // Expose read-only run meta (for Playwright assertions + abandon props).
  window._irRunMeta = function () { return _runMeta(); };
  // Test hook: peek the correct-answer index for the currently-visible
  // quiz on the active page, or null if the page has no quiz. Used by
  // the 1d harness so drive-to-end can always click the correct opt on
  // first attempt (first-attempt-correct is what triggers the taste-
  // mode big celebration). Test-only — gated behind __CORPUS_DEBUG_BUILD
  // so production bundles don't expose quiz answers to the window.
  // Test hook (debug-only): fire a single haptic of the given kind,
  // picking a pattern from the matching HAP pool via pickNR so
  // consecutive calls do not repeat the immediately-prior pattern.
  // Lets ir-1e.mjs assert on randomness without driving a full
  // dialogue to the equivalent hap() call sites.
  if (typeof window !== 'undefined' && window.__CORPUS_DEBUG_BUILD) window._irHapTestFire = function (kind) {
    try {
      var pool = HAP && HAP[kind];
      if (!Array.isArray(pool) || !pool.length) return false;
      var key = 'h' + (kind[0] || 'x');
      hap(pickNR(key, pool), kind);
      return true;
    } catch (_) { return false; }
  };
  if (typeof window !== 'undefined' && window.__CORPUS_DEBUG_BUILD) window._irPeekQuizCorrect = function () {
    try {
      if (!CUR || !CUR.pages) return null;
      var pg = CUR.pages[CUR.n];
      if (!Array.isArray(pg)) return null;
      for (var si = 0; si < pg.length; si++) {
        var s = pg[si];
        if (!s) continue;
        if (s.quiz && typeof s.quiz.c === 'number') return s.quiz.c;
        if (s.k === 'cave' && s.quiz && typeof s.quiz.c === 'number') return s.quiz.c;
        if (Array.isArray(s.script)) {
          for (var li = 0; li < s.script.length; li++) {
            var ln = s.script[li];
            if (ln && ln.quiz && typeof ln.quiz.c === 'number') return ln.quiz.c;
          }
        }
      }
      return null;
    } catch (_) { return null; }
  };

  window.__IR_ENGINE_READY = true;
})();
