/* === Interactive Reader v2 — clean chat port ===
 *
 * Direct port of the approved prototype at
 *   ~/Downloads/ir-clean-ch1/engine-reference/{engine.js,style.css,moves.js}
 * with the app's existing plumbing bolted on: variant gate, psy match
 * mirror, bulb planner + drain, hooks-skipped gate, body.on-ireader
 * chrome hide, font-size control, and the 7bb7cab legacy summary handoff.
 *
 * Behaviour mirrors the prototype. Where the port diverges, the reason is
 * noted inline. Key app-side responsibilities:
 *   - window._interactiveEnabled(subject, weekId): called by openReader.
 *   - window._irOpen(subject, weekId, dayId, opts): the entry point.
 *   - window._irClose(reason): the exit point.
 *   - psy match: ask-step picks are mirrored to state.hookAnswers via
 *     _mirrorPsyAsk so computeThinkerMatch sees the same tagged touches
 *     as the control arm (hook1→psy_measure [0,2,1], etc).
 *   - bulb: _bulbPlanIrDialogue plans per-page (prototype pages, not
 *     prototype steps) and the paywall fires when the user advances INTO
 *     the planned cutoff page, same as the regular reader.
 *   - handoff: wrap/reward/intro/week/complete step kinds are not
 *     rendered — they trigger the legacy quiz_summary handoff instead.
 *   - Fast mode checkbox is not shipped (SPEC); window._irFast stays as
 *     a harness switch that bumps SPEED.
 */
window._interactiveEnabled = function (subject, weekId) {
  try {
    if (!subject || weekId !== 1) return false;
    if (subject !== 'philosophy' && subject !== 'psychology' && subject !== 'economics') return false;
    if (typeof window._irOpen !== 'function') return false;
    var varName = 'INTERACTIVE_' + subject.toUpperCase() + '_CH1';
    if (!window[varName] || !window[varName].days || !window[varName].days.length) return false;
    return window._irResolveVariant && window._irResolveVariant(subject).variant === 'interactive';
  } catch (_) { return false; }
};

(function(){
'use strict';
var LOG='[IR]';

// -------------------------------------------------------------------
// Module-local state (the prototype's globals, scoped)
// -------------------------------------------------------------------
var SPEED=1, RUN=0;
var S=null, D=null, A=null, stepI=0, lastSp=null, lastLn=null;
var FRESH=true;
var _cssInjected=false;
var _ctx=null;                  // kept on window as window._ctx for harnesses
var _xpAdded=0, _scoreAdded=0;  // running tally for the legacy handoff
var ABORT={abort:1};
var OTHER=new Set(['friend','critic','classic','behav','laches','nicias']);

// -------------------------------------------------------------------
// Short selectors scoped to the IR host
// -------------------------------------------------------------------
function host(){ return document.getElementById('screen-ireader'); }
function $(sel){ var h=host(); return h ? h.querySelector(sel) : null; }
function $$(sel){ var h=host(); return h ? [].slice.call(h.querySelectorAll(sel)) : []; }
function feed(){ return $('#ir-feed'); }
function chat(){ return $('#ir-chat'); }
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

// -------------------------------------------------------------------
// Emoji strip (prototype engine.js: EMOJI + clean + FIX table).
// Options may keep emojis; everything else is stripped.
// -------------------------------------------------------------------
var EMOJI=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{2190}-\u{21FF}\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu;
var FIX=[
  [' Tap it.',''],
  ['Tap each one: does it picture a fact?','Does each sentence picture a fact?'],
  ['Tap the lamp the moment it lights up. 3 tries.','Tap the circle the moment it fills with color. 3 tries.'],
  [' Tap each one.',''],
  ['Catch 3 things from the stream.','Pick everything that is in your stream right now.'],
  ['Match each case to its defense mechanism.','Which defense mechanism is each case?'],
  ['Sort it: which kind of love is this?','Which kind of love is this?'],
  ['Each added something essential. Match them:','Each added something essential. Who added what?'],
  ['Match: who answers the three questions in each society?','Who answers the three questions in each society?'],
  [' Tap to see what happens.','']
];
function clean(s, keep){
  s=String(s==null?'':s);
  for (var i=0;i<FIX.length;i++){ s=s.split(FIX[i][0]).join(FIX[i][1]); }
  return (keep?s:s.replace(EMOJI,'')).replace(/[ \t]{2,}/g,' ').replace(/\s+([.,!?:;])/g,'$1').replace(/>\s+/g,'> ').trim();
}

// -------------------------------------------------------------------
// Third-person → first-person patches (prototype THIRD).
// Only applied when voice slips third-person while the thinker speaks.
// -------------------------------------------------------------------
var THIRD=[
  ['In 1912, Russell described exactly where most beliefs come from.','In 1912, I described exactly where most beliefs come from.'],
  ["Russell's point: you never consciously chose it.",'My point: you never consciously chose it.'],
  ['Wittgenstein argued: when we ask','My argument: when we ask'],
  ['For Wittgenstein, these are not deep questions.','For me, these are not deep questions.'],
  ['ne line, like Marcus:','ne line, the way I wrote mine:'],
  ['This is the exercise Marcus repeated every evening.','This is an exercise I kept coming back to.'],
  ['That is why I wrote it again every evening.','That is why I kept writing it down.'],
  ['we will see what Wundt would say about it.','you will see what I would say about it.'],
  ['But Wundt would say: that is already an interpretation.','But I would say: that is already an interpretation.'],
  ['James argued the second option is the correct one.','I argued the second option is the correct one.'],
  ['James would say: why?','I say: why?'],
  ["reject the rest of Freud's theory.",'reject the rest of my theory.'],
  ['Jung asked exactly this question.','I asked exactly this question.'],
  ['Because, according to Jung, it is','Because, as I see it, it is'],
  ['According to Jung, each of us','As I see it, each of us'],
  ['According to Samuelson, everyone does.','I say everyone does.'],
  ['The Samuelson answer:','My answer:'],
  ['Marx would say: this is exactly','I would say: this is exactly'],
  ['the problem Keynes identified.','the problem I identified.'],
  ['Friedman argued: whoever controls','My argument: whoever controls'],
  ['A Danish physiologist named Carl Lange','A Danish physician named Carl Lange']
];

// -------------------------------------------------------------------
// Translation + content hydration (ported from /tmp/old-engine.js:665-770)
//
// The app ships HE-primary content in content/interactive/*-ch1.js and
// EN overrides in content/interactive/strings-en.json (built into
// strings.js and loaded as window.INTERACTIVE_STRINGS). For every step
// field, if lang !== 'he', we look up strings[path] first and fall back
// to the raw HE value. Also handles {tmpl} / {cond} / {fn} dynamic
// fields (used by a handful of current steps).
// -------------------------------------------------------------------
function _str(key){
  try {
    var lang = (typeof state !== 'undefined' && state && state.lang) || 'he';
    var tbl = window.INTERACTIVE_STRINGS && window.INTERACTIVE_STRINGS[lang];
    if (tbl && tbl[key] != null) return tbl[key];
    var he = window.INTERACTIVE_STRINGS && window.INTERACTIVE_STRINGS.he;
    if (he && he[key] != null) return he[key];
  } catch(_){}
  return null;
}
function _escTr(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

// UI chrome strings: resolve from existing strings-{en,he}.json ui.* keys.
// Not new Hebrew — exact strings the previous engine used.
function _tui(id, fallback, vars){
  var s = _str('ui.' + id); if (s == null) s = fallback || '';
  if (vars) s = String(s).replace(/\{(\w+)\}/g, function(m, k){ return vars[k] == null ? m : String(vars[k]); });
  return String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{FE0F}]/gu, '').trim();
}
function _compileTmpl(tmpl){
  var escaped = tmpl.replace(/\\/g,'\\\\').replace(/`/g,'\\`');
  var src = escaped.replace(/\{\{([^}]+)\}\}/g, function(_, e){ return '${'+e+'}'; });
  try { return new Function('A','esc','return `'+src+'`'); }
  catch(e){ console.warn(LOG,'tmpl compile failed:', tmpl); return function(){ return tmpl; }; }
}
function _compileCond(src){
  try { return new Function('A','esc','return ('+src+')'); }
  catch(e){ return function(){ return false; }; }
}
function _compileFn(src){
  try {
    var m = src.match(/^\s*A\s*=>\s*([\s\S]*)$/);
    var body = m ? m[1] : src;
    return new Function('A','esc','return ('+body+')');
  } catch(e){ return function(){ return ''; }; }
}
function _walkBuild(val, path, lang){
  if (val == null) return val;
  if (typeof val === 'string'){
    if (lang === 'he') return val;
    var tr = _str(path); return (tr != null && tr !== '') ? tr : val;
  }
  if (Array.isArray(val)) return val.map(function(v, i){ return _walkBuild(v, path + '.' + i, lang); });
  if (typeof val === 'object'){
    if (typeof val.tmpl === 'string'){
      var raw = val.tmpl;
      if (lang !== 'he'){
        var tr2 = _str(path); if (tr2 == null || tr2 === '') tr2 = _str(path + '.tmpl');
        if (tr2 != null && tr2 !== '') raw = tr2;
      }
      var f = _compileTmpl(raw);
      return function(A){ try { return f(A || {}, _escTr); } catch(e){ return ''; } };
    }
    if (typeof val.cond === 'string'){
      var tV = _walkBuild(val.then, path + '.cond.then', lang);
      var eV = _walkBuild(val.else, path + '.cond.else', lang);
      var c  = _compileCond(val.cond);
      return function(A){ var pick; try { pick = c(A || {}, _escTr) ? tV : eV; } catch(_){ pick = eV; } return typeof pick === 'function' ? pick(A) : pick; };
    }
    if (typeof val.fn === 'string'){
      var fnBody = val.fn;
      if (lang !== 'he'){
        var tr3 = _str(path + '.fn'); if (tr3 == null || tr3 === '') tr3 = _str(path);
        if (tr3 != null && tr3 !== '') fnBody = tr3;
      }
      var fn = _compileFn(fnBody);
      return function(A){ try { return fn(A || {}, _escTr); } catch(e){ return ''; } };
    }
    var out = {};
    for (var k in val) if (Object.prototype.hasOwnProperty.call(val, k)){
      out[k] = _walkBuild(val[k], path + '.' + k, lang);
    }
    return out;
  }
  return val;
}
function _buildDay(subject, dayIdx, lang){
  var pack = window['INTERACTIVE_' + subject.toUpperCase() + '_CH1'];
  if (!pack || !Array.isArray(pack.days) || !pack.days[dayIdx]) return null;
  var day = pack.days[dayIdx];
  var base = subject + '.d' + dayIdx;
  var o = {};
  ['t','who','home','card','cardName','cardLevel'].forEach(function(f){
    if (day[f] != null) o[f] = _walkBuild(day[f], base + '.' + f, lang);
  });
  o.steps = (day.steps || []).map(function(step, j){
    var sp = base + '.s' + j;
    var outStep = { k: step.k };
    for (var key in step){ if (key === 'k') continue; outStep[key] = _walkBuild(step[key], sp + '.' + key, lang); }
    return outStep;
  });
  return o;
}

// -------------------------------------------------------------------
// Image resolution
// -------------------------------------------------------------------
function _imgPath(subject, key){
  if (!key) return '';
  return 'images/interactive/' + subject + '/' + key + '.webp';
}
function IMGF(key){
  if (!key || !_ctx) return '';
  // Try subject-specific first, then card prefix fallback.
  var subj = _ctx.subject;
  return _imgPath(subj, key);
}

// -------------------------------------------------------------------
// Font-size control (±)
// Replaced the previous bespoke capsule with the regular reader's
// existing cb-ts-rail. IR CSS aliases --ir-fs to var(--text-scale), which
// changeTextSize() mutates — so A−/A+ on the shared rail now scales IR
// text just like the reader. Persists via the same corpus_text_size key.
// Legacy per-user _corpus_ir_fs value is migrated to corpus_text_size
// once so previously-adjusted installs keep the same visual size.
// -------------------------------------------------------------------
function _irFsInit(){
  try {
    if (localStorage.getItem('corpus_text_size') == null){
      var legacy = parseFloat(localStorage.getItem('_corpus_ir_fs'));
      if (legacy >= 0.9 && legacy <= 1.5){
        // Map 0.9..1.5 → 90..145 (the regular reader's percent scale).
        var pct = Math.round(legacy * 100);
        if (pct < 90) pct = 90; else if (pct > 145) pct = 145;
        localStorage.setItem('corpus_text_size', String(pct));
        if (typeof textSizeLevel !== 'undefined') textSizeLevel = pct;
        if (document.documentElement) document.documentElement.style.setProperty('--text-scale', pct / 100);
      }
    }
  } catch(_){}
  // Clean up any leftover bespoke capsule DOM from the previous engine.
  var stale = document.getElementById('ir-fs-ctrl');
  if (stale) stale.remove();
}
try {
  if (document.readyState==='complete'||document.readyState==='interactive') _irFsInit();
  else document.addEventListener('DOMContentLoaded', _irFsInit);
} catch(_) {}

// -------------------------------------------------------------------
// Psychology thinker-match mirror — unchanged from the previous engine
// -------------------------------------------------------------------
var _PSY_MIRROR = {
  hook1: { prod: 'psy_measure', map: [0, 2, 1] },
  mind:  { prod: 'psy_stream',  map: [0, 1, null] },
  auto:  { prod: 'psy_aware',   map: [0, 1, 2] },
};
function _mirrorPsyAsk(subject, dayId, irKey, irIndex, irOptLabel, written){
  try {
    if (subject !== 'psychology' || typeof state === 'undefined' || !state) return;
    var m = _PSY_MIRROR[irKey]; if (!m) return;
    state.hookAnswers = state.hookAnswers || {};
    if (written) {
      state.hookAnswers[m.prod] = {
        i: -1, text: String((irOptLabel && irOptLabel[1]) || irOptLabel || ''),
        written: true, day: '1-' + dayId, at: new Date().toISOString(),
      };
      try { if (typeof saveStateLocal === 'function') saveStateLocal(); } catch(_) {}
      return;
    }
    var prodIdx = m.map[irIndex]; if (prodIdx == null) return;
    var label = '';
    try {
      var prodOpts = (window.HOOK_OPTIONS && window.HOOK_OPTIONS[m.prod]) || null;
      if (prodOpts && prodOpts[prodIdx]) {
        var isEn = (state.lang === 'en');
        label = String((isEn ? prodOpts[prodIdx].en : prodOpts[prodIdx].he) || '');
      }
    } catch(_){}
    state.hookAnswers[m.prod] = { i: prodIdx, text: label, written: false, day: '1-' + dayId, at: new Date().toISOString() };
    try { if (typeof saveStateLocal === 'function') saveStateLocal(); } catch(_){}
  } catch(e) { try { console.warn(LOG, '_mirrorPsyAsk failed', e); } catch(_){} }
}

// -------------------------------------------------------------------
// Event capture helper (stamps variant + assignment_source via existing _phCapture).
// -------------------------------------------------------------------
function _phCap(evt, props){
  try {
    var p = props || {};
    if (typeof window._irResolveVariant==='function' && p.subject){
      var v = window._irResolveVariant(p.subject);
      if (v && v.variant && p.variant==null) p.variant = v.variant;
      if (v && v.source  && p.assignment_source==null) p.assignment_source = v.source;
    }
    if (typeof window._phCapture==='function') window._phCapture(evt, p);
    else if (window.posthog && typeof posthog.capture==='function') posthog.capture(evt, p);
  } catch(_){}
}

// -------------------------------------------------------------------
// CSS (direct port of prototype style.css, scoped to #screen-ireader).
// Subject tinting applies via body classes subj-philosophy/subj-psychology/subj-economics.
// Chrome hiding + btn-bar clamp are kept from the previous engine (per 2bb5a7f).
// -------------------------------------------------------------------
var _CSS = [
  /* ---- host shell + chrome hiding (unchanged behavior from 2bb5a7f) ---- */
  /* Every IR text element multiplies its base px against
     var(--text-scale) — the same token the regular reader's text-size
     control already mutates. There is no raw px font-size anywhere
     downstream; grep -nE 'font-size:[0-9]' this file should match only
     declarations that use calc(... * var(--text-scale, 1)). */
  "#screen-ireader{position:fixed !important;inset:0 !important;display:none;flex-direction:column;overflow:hidden;background:#FFFCF9;padding:0;color-scheme:light}",
  "#screen-ireader.active{display:flex}",
  "body.on-ireader .topbar,body.on-ireader #topbar,body.on-ireader .corpus-topbar,body.on-ireader #corpus-topbar,body.on-ireader .stats-subheader,body.on-ireader .stats-subheader-legacy,body.on-ireader .bottom-nav,body.on-ireader .drawer-toggle-btn,body.on-ireader .reader-topbar,body.on-ireader .hv-subject-sheet,body.on-ireader #reader-btn-bar,body.on-ireader .reader-btn-bar,body.on-ireader #section-dots,body.on-ireader #cb-ts-rail{display:none !important}",
  /* ---- subject tints (philosophy default, psychology=psy, economics=eco)
     --p is the live accent, --pd its darker companion for button
     shadows. --mut-brown is the warm muted brown used in the new
     meta row + idle UI (matches the palette on the mock). */
  "#screen-ireader{--p:#7B4FD4;--pd:#5A36A8;--bub:#F1ECFB;--ink:#2A1266;--body:#5C4E7E;--line:#DCD3F2;--mut:#A99BCB;--mut-brown:#B38B6D;--bg:#FFFCF9;--out:#F0E2D6;--track:#F7ECE3}",
  "#screen-ireader.subj-psychology{--p:#E8853A;--pd:#C0631E;--bub:#FCEFE3;--ink:#3B1F0E;--body:#6B5140}",
  "#screen-ireader.subj-economics{--p:#2F6FDB;--pd:#1C4FA8;--bub:#E9F0FC;--ink:#0E2A52;--body:#3B4B63}",
  "#screen-ireader *{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}",
  /* IR uses Rubik (Latin + Hebrew glyphs in the same woff2 file already
     bundled at /assets/fonts/rubik-var.woff2, loaded via @font-face in
     index.html). Scoped to #screen-ireader — the rest of the app keeps
     its current families. */
  "#screen-ireader,#screen-ireader *,#ir-ts,#ir-ts *{font-family:'Rubik','Assistant',system-ui,sans-serif}",
  /* Body base: 18 px × --text-scale is the chat-bubble baseline per
     spec. Every leaf repeats the pattern so growth is uniform.
     No text-transform / letter-spacing anywhere in IR — overrides on
     specific elements below are all set to normal. */
  "#screen-ireader{font-size:calc(18px * var(--text-scale, 1));color:var(--ink);-webkit-font-smoothing:antialiased;text-transform:none;letter-spacing:normal}",
  "#screen-ireader .ir-app{background:var(--bg);display:flex;flex-direction:column;flex:1;overflow:hidden}",
  ".in{animation:ir-in .28s ease both}@keyframes ir-in{from{opacity:0;transform:translateY(6px)}}",
  /* ---- reader ---- */
  ".ir-reader{flex:1;display:flex;flex-direction:column;min-height:0}",
  /* HEADER ROW ------------------------------------------------------- */
  ".ir-top{display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 18px 0}",
  /* Close X: light muted color per subject, weight 500. Uses --x-muted
     which defaults to the psychology-style cream; purple / blue subjects
     override via the theme block. */
  "#screen-ireader{--x-muted:#C9B3A2}",
  "#screen-ireader.subj-philosophy{--x-muted:#C7B8DA}",
  "#screen-ireader.subj-economics{--x-muted:#B7C3D6}",
  ".ir-x{border:0;background:none;color:var(--x-muted);font-weight:500;padding:4px;cursor:pointer;font-size:calc(22px * var(--text-scale,1));line-height:1}",
  /* Progress bar: 14 px tall, fully rounded, warm cream track. Fill is
     a left→right gradient from #F5A86A to the subject accent. A thin
     white highlight stripe (4 px, 3 px from top, 8 px inset each side)
     sits inside the fill via a CSS pseudo-element for the soft sheen. */
  "#screen-ireader .ir-prog{flex:1;display:flex;align-items:center;gap:0}",
  "#screen-ireader .ir-prog-track{flex:1;height:14px;border-radius:999px;background:var(--track);overflow:hidden;position:relative}",
  /* Progress gradient starts from the subject's own light tint (--p-lite,
     a 55 % mix of the accent with white) and ramps to the accent. */
  "#screen-ireader{--p-lite:#D3C1EF}",
  "#screen-ireader.subj-psychology{--p-lite:#F5A86A}",
  "#screen-ireader.subj-economics{--p-lite:#A8C0E8}",
  "#screen-ireader .ir-prog-fill{position:relative;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,var(--p-lite),var(--p));transition:width 420ms cubic-bezier(0.34,1.2,0.64,1)}",
  "#screen-ireader .ir-prog-fill::after{content:'';position:absolute;top:3px;left:8px;right:8px;height:4px;border-radius:999px;background:rgba(255,255,255,.35);pointer-events:none}",
  "html[dir='rtl'] #screen-ireader .ir-prog-fill{background:linear-gradient(270deg,var(--p-lite),var(--p))}",
  /* Header bulb slot: 28 × 36 as the regular reader renders. The base
     rects of the mounted SVG get recolored to the subject accent in JS
     (see _irTintBulbBase); the bulb body + bolt stay as the shared app
     asset so any future change to the base SVG picks up here too. */
  "#screen-ireader .cb-reader-bulb{display:inline-flex !important;align-items:center;gap:0;width:auto;height:30px;line-height:0;flex:none}",
  "#screen-ireader .cb-reader-bulb .cb-bulb{display:block;width:23px;height:30px;overflow:visible}",
  "#screen-ireader .cb-reader-bulb .cb-bulb-inf,#screen-ireader .cb-reader-bulb .cb-bulb-count,#screen-ireader .cb-reader-bulb .cb-bulb-pill{display:none !important}",
  /* META ROW — section label (left) · thinker name (right). Normal
     capitalization, no letter-spacing, no uppercase. */
  ".ir-meta{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 20px 6px;min-height:28px;color:var(--mut-brown);text-transform:none;letter-spacing:normal;font-weight:700;font-size:calc(13.5px * var(--text-scale, 1))}",
  "html[dir='rtl'] #screen-ireader .ir-meta{flex-direction:row-reverse}",
  ".ir-feedwrap{flex:1;position:relative;display:flex;min-height:0}",
  ".ir-feed{flex:1;overflow-y:auto;padding:2px 16px 22px}",
  ".ir-chat{min-height:100%}",
  ".ir-below{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:36px;height:36px;border-radius:50%;background:var(--p);color:#fff;border:0;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(40,20,90,.15);cursor:pointer;font-size:calc(16px * var(--text-scale, 1))}",
  ".ir-below[hidden]{display:none !important}",
  /* ---- chat bubbles ---- */
  /* Speaker label: 12.5 × --text-scale, weight 800, subject accent, no
     uppercase, no letter-spacing. Full thinker display name is injected
     by the engine (see say() / _speakerLabel). */
  ".ir-who{margin:12px 0 4px 50px;color:var(--p);text-transform:none;letter-spacing:normal;font-weight:800;font-size:calc(12.5px * var(--text-scale, 1))}",
  "html[dir='rtl'] #screen-ireader .ir-who{margin:12px 50px 4px 0}",
  ".ir-who.oth{color:#6B6480}",
  ".ir-who.crit{color:#1a1a1a}.ir-who.crit span{background:#1a1a1a;color:#fff;padding:2px 8px;border-radius:4px;font-size:calc(11px * var(--text-scale, 1))}",
  ".ir-ln{display:flex;gap:8px;align-items:flex-end;margin-top:6px}",
  ".ir-av{width:42px;height:50px;flex:none;display:flex;align-items:flex-end;justify-content:center}",
  ".ir-av img{max-width:100%;max-height:100%;object-fit:contain}",
  ".ir-av.sp{visibility:hidden}",
  ".ir-av.big{width:120px;height:120px;margin:10px auto}",
  /* Chat bubble: 18 × --text-scale, lh 1.4, weight 700, ink color,
     subject light-tint background. */
  ".ir-msg{background:var(--bub);border-radius:18px 18px 18px 6px;padding:10px 14px;line-height:1.4;font-weight:700;max-width:calc(100% - 78px);color:var(--ink);font-size:calc(18px * var(--text-scale, 1))}",
  "html[dir='rtl'] #screen-ireader .ir-msg{border-radius:18px 18px 6px 18px}",
  ".ir-msg b,.ir-msg em{font-weight:800;font-style:normal;color:var(--ink)}",
  /* Thinker's question bubble (say(…,{bold:true})) reads as a heading —
     weight 900. */
  ".ir-msg.bold{font-weight:900}",
  /* Opening lead-in bubble next to the big thinker image — white
     background, 2 px line border, radius 20 20 20 6. Font stays at the
     18/700 bubble default (hero applies to s.say, not the heading). */
  ".ir-msg.hero{background:#FFF;border:2px solid var(--out);border-radius:20px 20px 20px 6px}",
  "html[dir='rtl'] #screen-ireader .ir-msg.hero{border-radius:20px 20px 6px 20px}",
  /* Standalone ask / quiz heading (q.q, s.q) — not a chat bubble, full
     width, no avatar. 25 × --text-scale / 800 / lh 1.22 / ink. */
  ".ir-ask-q{margin:calc(18px * var(--text-scale, 1)) 0 calc(6px * var(--text-scale, 1));color:var(--ink);line-height:1.22;font-weight:800;font-size:calc(25px * var(--text-scale, 1))}",
  /* Small context line above a quiz heading (lead-in like "A communist
     society") — 15 / 700 accent. */
  ".ir-ctx{margin:14px 0 2px;color:var(--p);font-weight:700;font-size:calc(15px * var(--text-scale, 1))}",
  /* Item card used by classify / sort / tiles question pages — bold
     item under the heading, no chat bubble. */
  ".ir-item{margin:10px 0 14px;padding:12px 14px;border:2px solid var(--out);border-radius:14px;background:#FFF;color:var(--ink);font-weight:800;line-height:1.3;font-size:calc(19px * var(--text-scale, 1))}",
  /* Lead line after a quote ("Now let me show you…") — 19 × --text-scale,
     weight 800, subject accent. */
  ".ir-msg.lead{font-weight:800;color:var(--p);font-size:calc(19px * var(--text-scale, 1));background:transparent;padding:0 4px}",
  ".ir-msg.oth{background:#F0EFF4;color:#3A3550}",
  ".ir-msg.crit{background:#fff;border:1.5px solid #1a1a1a;color:#1a1a1a}",
  ".ir-me{justify-content:flex-end;margin-top:10px}",
  "html[dir='rtl'] #screen-ireader .ir-me{justify-content:flex-start}",
  ".ir-me .ir-msg{background:var(--p);color:#fff;border-radius:18px 18px 6px 18px;font-weight:700;max-width:78%}",
  "html[dir='rtl'] #screen-ireader .ir-me .ir-msg{border-radius:18px 18px 18px 6px}",
  ".ir-typing{display:inline-flex;gap:3px;padding:3px 0}.ir-typing i{width:6px;height:6px;border-radius:50%;background:var(--mut);animation:ir-dot 1s infinite}.ir-typing i:nth-child(2){animation-delay:.15s}.ir-typing i:nth-child(3){animation-delay:.3s}@keyframes ir-dot{0%,80%,100%{opacity:.3}40%{opacity:1}}",
  /* Context tags (place / date rendered via sys()) — light accent chip,
     accent text, normal capitalization, no uppercase. */
  ".ir-sys{display:inline-block;margin:14px auto 4px;padding:4px 12px;border-radius:999px;text-align:center;color:var(--p);background:var(--bub);text-transform:none;letter-spacing:normal;font-weight:800;font-size:calc(12.5px * var(--text-scale, 1))}",
  "#screen-ireader .ir-chat>.ir-sys{display:block;width:fit-content;margin-left:auto;margin-right:auto}",
  /* Reading / explanation paragraphs — 18 × --text-scale / weight 400,
     line-height 1.5, body color. Bold spans go to weight 700 in ink. */
  ".ir-note{line-height:1.5;color:var(--body);font-weight:400;margin:14px 2px 0;font-size:calc(18px * var(--text-scale, 1))}",
  ".ir-note p{margin:0}",
  ".ir-note b,.ir-note strong{font-weight:700;color:var(--ink)}",
  /* ---- cards / quotes / scenarios / sources ---- */
  ".ir-cd{border-left:4px solid var(--lc,var(--p));padding:3px 0 3px 13px;margin:14px 2px 0}",
  "html[dir='rtl'] #screen-ireader .ir-cd{border-left:0;border-right:4px solid var(--lc,var(--p));padding:3px 13px 3px 0}",
  ".ir-cd .t{color:var(--lc,var(--p));text-transform:none;letter-spacing:normal;font-weight:800;font-size:calc(12.5px * var(--text-scale, 1))}",
  ".ir-cd .d{line-height:1.5;font-weight:400;margin-top:2px;color:var(--body);font-size:calc(18px * var(--text-scale, 1))}",
  ".ir-cd .d b{font-weight:700;color:var(--ink)}",
  /* Source quote block — 18 / 600 italic, line 1.5, #FFFBF0 background,
     5 px gold border on the inline-start side, radius 6 16 16 6 (RTL
     mirrored). */
  ".ir-q{position:relative;margin:12px 2px 4px 50px;padding:12px 16px 12px 16px;border-left:5px solid #FFC93C;background:#FFFBF0;border-radius:6px 16px 16px 6px;font-style:italic;line-height:1.5;font-weight:600;color:var(--ink);font-size:calc(18px * var(--text-scale, 1))}",
  "html[dir='rtl'] #screen-ireader .ir-q{margin:12px 50px 4px 2px;border-left:0;border-right:5px solid #FFC93C;border-radius:16px 6px 6px 16px}",
  /* Source tag — gold pill above the quote. */
  ".ir-q small{display:inline-block;margin:0 0 8px;padding:3px 10px;border-radius:999px;background:#FFF6E0;color:#B8860B;font-style:normal;text-transform:none;letter-spacing:normal;font-weight:800;font-size:calc(12.5px * var(--text-scale, 1))}",
  ".ir-scn{margin:12px 2px 0;background:#fff;border:2px solid var(--out);border-radius:16px;padding:12px 14px;line-height:1.5;font-weight:400;color:var(--body);font-size:calc(17px * var(--text-scale, 1))}",
  ".ir-scn small{display:block;color:var(--mut-brown);margin-bottom:4px;text-transform:none;letter-spacing:normal;font-weight:800;font-size:calc(12.5px * var(--text-scale, 1))}",
  ".ir-more{margin:12px 2px 0}",
  ".ir-more button{border:0;background:none;color:var(--p);font-weight:800;padding:4px 0;text-align:left;cursor:pointer;font-size:calc(15px * var(--text-scale, 1))}",
  ".ir-more .mx{line-height:1.5;color:var(--body);font-weight:400;margin-top:4px;border-left:4px solid var(--out);padding-left:12px;font-size:calc(17px * var(--text-scale, 1))}",
  "html[dir='rtl'] #screen-ireader .ir-more .mx{border-left:0;border-right:4px solid var(--out);padding:0 12px 0 0}",
  /* ---- options / replies ---- */
  ".ir-opts,.ir-quiz-box{margin-top:16px}",
  ".ir-qq{margin:4px 2px 10px;color:var(--ink);line-height:1.3;font-weight:800;font-size:calc(18px * var(--text-scale, 1))}",
  /* Answer option cards — 17.5 / 700 label. Pressed state drops by 3 px
     (shadow height minus 1) and shrinks the shadow to 1 px. */
  "#screen-ireader .quiz-options{display:flex;flex-direction:column;gap:10px}",
  "#screen-ireader .quiz-option{display:flex;align-items:center;gap:12px;border:2px solid var(--out);border-radius:16px;box-shadow:0 4px 0 var(--out);background:#FFF;color:var(--ink);padding:13px 15px;cursor:pointer;line-height:1.35;transition:transform .08s,box-shadow .08s;text-align:start;width:100%;font-weight:700;font-size:calc(17.5px * var(--text-scale, 1))}",
  "#screen-ireader .quiz-option:active{transform:translateY(3px);box-shadow:0 1px 0 var(--out)}",
  "#screen-ireader .quiz-option:disabled{cursor:default;pointer-events:none}",
  "#screen-ireader .quiz-option .opt-letter{width:30px;height:30px;border-radius:9px;border:2px solid var(--out);display:flex;align-items:center;justify-content:center;color:var(--mut-brown);background:transparent;flex:0 0 auto;font-weight:800;font-size:calc(14px * var(--text-scale, 1))}",
  "#screen-ireader .quiz-option .opt-letter.em{border-color:transparent;font-size:calc(22px * var(--text-scale, 1));color:inherit}",
  "#screen-ireader .quiz-option.option-correct{border-color:#58CC02;background:#E9FBD9;box-shadow:0 4px 0 #58CC02;color:#2E7D0F}",
  "#screen-ireader .quiz-option.option-correct .opt-letter{border-color:#58CC02;background:#58CC02;color:#FFF}",
  "#screen-ireader .quiz-option.option-wrong{border-color:#E5533D;background:#FFF1EE;box-shadow:0 4px 0 #E5533D;color:#C0392B;animation:rd-shk .4s}",
  "#screen-ireader .quiz-option.option-wrong .opt-letter{border-color:#E5533D;background:#E5533D;color:#FFF}",
  "#screen-ireader .quiz-option.option-faded{opacity:.5;pointer-events:none}",
  "@keyframes rd-shk{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}",
  "#screen-ireader .quiz-option.opt-own{border-style:dashed;color:var(--mut-brown);font-weight:700}",
  /* Chat reply pills — 16.5 / 800, accent text/border, white background,
     3 px bottom shadow in the soft-accent tint. */
  "#screen-ireader{--bub-shadow:#E6D8EF}",
  "#screen-ireader.subj-psychology{--bub-shadow:#F3DBC4}",
  "#screen-ireader.subj-economics{--bub-shadow:#D2DBEB}",
  ".ir-rchips{display:flex;flex-wrap:wrap;gap:8px}",
  ".ir-opt.rc{display:inline-flex;align-items:center;gap:8px;width:auto;border:2px solid var(--p);border-radius:99px;background:#fff;color:var(--p);padding:10px 16px;cursor:pointer;margin-bottom:0;transition:transform .08s,box-shadow .08s;box-shadow:0 3px 0 var(--bub-shadow);font-weight:800;font-size:calc(16.5px * var(--text-scale, 1))}",
  ".ir-opt.rc:active{transform:translateY(2px);box-shadow:0 1px 0 var(--bub-shadow)}",
  ".ir-opt.rc.w{border-style:dashed;color:var(--mut-brown)}",
  ".ir-own{margin-bottom:8px}",
  ".ir-own textarea{width:100%;border:2px solid var(--p);border-radius:14px;padding:10px 12px;min-height:74px;resize:none;color:var(--ink);background:#fff;outline:none;font-family:inherit;font-weight:700;font-size:calc(17px * var(--text-scale, 1))}",
  ".ir-send{border:0;background:var(--p);color:#fff;font-weight:800;border-radius:12px;padding:9px 18px;float:right;margin-top:6px;cursor:pointer;font-size:calc(15px * var(--text-scale, 1))}",
  ".ir-send:disabled{opacity:.4}",
  /* "Pick a reply" hint — centered, muted, 14 / 600. */
  ".ir-hint{color:var(--mut-brown);font-weight:600;margin-top:8px;text-align:center;font-size:calc(14px * var(--text-scale, 1))}",
  /* FOOTER — Continue: sentence case, no uppercase, no letter-spacing,
     17.5 / 800. Back: cream square. Pressed states drop by 3 px and
     shrink shadow to 1 px (depth-minus-1). */
  ".ir-foot{padding:10px 16px calc(14px + env(safe-area-inset-bottom));background:var(--bg)}",
  ".ir-frow{display:flex;gap:10px;align-items:stretch}",
  ".ir-btn{flex:1;min-height:56px;padding:14px;text-transform:none;letter-spacing:normal;background:var(--p);color:#fff;border:0;border-radius:16px;box-shadow:0 5px 0 var(--pd),inset 0 1px 0 rgba(255,255,255,.2);cursor:pointer;transition:transform .08s,box-shadow .08s;font-weight:800;font-size:calc(17.5px * var(--text-scale, 1))}",
  ".ir-btn:active{transform:translateY(4px);box-shadow:0 1px 0 var(--pd),inset 0 1px 0 rgba(255,255,255,.2)}",
  ".ir-btn:disabled{background:#F7ECE3;color:#D6BBA6;box-shadow:0 5px 0 #EADBCD;cursor:default;transform:none}",
  ".ir-back{flex:0 0 58px;width:58px;min-height:56px;display:inline-flex;align-items:center;justify-content:center;background:#fff;color:var(--ink);border:2px solid var(--out);border-radius:16px;box-shadow:0 5px 0 var(--out);cursor:pointer;transition:transform .08s,box-shadow .08s;font-weight:800;font-size:calc(18px * var(--text-scale, 1))}",
  ".ir-back:active{transform:translateY(4px);box-shadow:0 1px 0 var(--out)}",
  /* ---- Go Deeper card ---- */
  ".ir-deep{text-align:center;padding:18px 10px}",
  ".ir-deep small{color:var(--p);text-transform:none;letter-spacing:normal;font-weight:800;font-size:calc(12.5px * var(--text-scale, 1))}",
  ".ir-deep h3{margin:8px 0 8px;color:var(--ink);font-weight:800;font-size:calc(26px * var(--text-scale, 1))}",
  ".ir-deep p{color:var(--body);font-weight:400;margin:0 12px 16px;font-size:calc(17px * var(--text-scale, 1));line-height:1.5}",
  ".ir-deep .ir-go{display:inline-flex;align-items:center;justify-content:center;border:0;background:var(--p);color:#fff;border-radius:16px;padding:14px 26px;cursor:pointer;box-shadow:0 5px 0 var(--pd);transition:transform .08s,box-shadow .08s;font-weight:800;font-size:calc(17.5px * var(--text-scale, 1))}",
  ".ir-deep .ir-go:active{transform:translateY(4px);box-shadow:0 1px 0 var(--pd)}",
  ".ir-deep .ir-skip{display:block;width:100%;text-align:center;margin:12px auto 0;background:none;border:0;color:var(--mut-brown);text-decoration:underline;cursor:pointer;font-weight:600;font-size:calc(14px * var(--text-scale, 1))}",
  /* While the Go Deeper card is pending, hide the normal footer so a
     disabled CTA doesn't read as broken. */
  "#screen-ireader.deep-pending .ir-foot{display:none}",
  /* Legacy #ir-fs-ctrl is retired in favour of #ir-ts (below). */
  "#ir-fs-ctrl{display:none !important}",
  /* TEXT-SIZE CONTROL (new, IR-local) --------------------------------
     Two 44 px circular buttons, stacked + above − with a 14 px gap.
     Fixed to the right edge, vertically centered. Idle opacity .3,
     touched opacity 1, fades back to .3 ~1.5 s after the last tap.
     Floats over content, reserves no layout space. */
  "#ir-ts{position:fixed;right:10px;top:50%;transform:translateY(-50%);display:none;flex-direction:column;gap:14px;z-index:140;opacity:.3;transition:opacity .35s ease;pointer-events:auto}",
  "html[dir='rtl'] #ir-ts{right:auto;left:10px}",
  "body.on-ireader #ir-ts{display:flex}",
  "#ir-ts.on{opacity:1}",
  "#ir-ts button{width:44px;height:44px;border-radius:50%;border:0;background:rgba(235,225,240,.85);box-shadow:0 4px 12px rgba(80,55,50,.18);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;color:var(--ink);transition:transform .12s}",
  "#ir-ts button:active{transform:scale(.92)}",
  "#ir-ts button svg{width:22px;height:22px;display:block;stroke:currentColor;fill:none;stroke-width:3.2;stroke-linecap:round}",
  /* QUIZ FEEDBACK PANEL (new, inline bottom sheet in IR) -------------
     Full-width, rounded top corners, blurred backdrop, XP chip, inline
     Why? expander, in-panel Continue. Replaces the shared
     #modal-quiz-feedback for IR. */
  /* Panel anchored to the viewport bottom, running under the home
     indicator. padding-bottom includes env(safe-area-inset-bottom)
     so content clears the gesture bar. */
  "#ir-fb-panel{position:fixed;left:0;right:0;bottom:0;padding:16px 18px calc(18px + env(safe-area-inset-bottom));border-radius:24px 24px 0 0;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 -6px 20px rgba(80,55,50,.08);z-index:150}",
  "#ir-fb-panel[hidden]{display:none !important}",
  "#ir-fb-panel.ok{background:rgba(233,251,217,.82);border-top:2px solid rgba(88,204,2,.45)}",
  "#ir-fb-panel.no{background:rgba(255,241,238,.85);border-top:2px solid rgba(229,83,61,.4)}",
  "#ir-fb-panel .fb-head{display:flex;align-items:center;gap:10px}",
  "#ir-fb-panel .fb-ic{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;flex:none;font-size:calc(16px * var(--text-scale, 1))}",
  "#ir-fb-panel.ok .fb-ic{background:#58CC02}",
  "#ir-fb-panel.no .fb-ic{background:#E5533D}",
  "#ir-fb-panel .fb-title{flex:1;font-weight:800;text-transform:none;letter-spacing:normal;font-size:calc(20px * var(--text-scale, 1))}",
  "#ir-fb-panel.ok .fb-title{color:#2E7D0F}",
  "#ir-fb-panel.no .fb-title{color:#C0392B}",
  "#ir-fb-panel .fb-xp{background:#FFF6E0;color:#B7791F;border-radius:999px;padding:4px 12px;font-weight:800;font-size:calc(14px * var(--text-scale, 1))}",
  "#ir-fb-panel .fb-body{margin-top:8px;color:var(--ink);font-weight:500;line-height:1.5;font-size:calc(17px * var(--text-scale, 1))}",
  "#ir-fb-panel .fb-why{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:7px 14px;background:rgba(255,255,255,.65);color:var(--ink);border:2px solid currentColor;border-radius:999px;text-transform:none;letter-spacing:normal;font-weight:800;cursor:pointer;font-size:calc(15px * var(--text-scale, 1))}",
  "#ir-fb-panel.ok .fb-why{color:#2E7D0F}",
  "#ir-fb-panel.no .fb-why{color:#C0392B}",
  "#ir-fb-panel .fb-why[hidden]{display:none !important}",
  "#ir-fb-panel .fb-expl{margin-top:10px;background:rgba(255,255,255,.65);border-radius:14px;padding:12px 14px;color:var(--ink);line-height:1.5;font-weight:500;font-size:calc(16px * var(--text-scale, 1))}",
  "#ir-fb-panel .fb-expl[hidden]{display:none !important}",
  "#ir-fb-panel .fb-cta{margin-top:14px;width:100%;min-height:56px;border:0;border-radius:16px;color:#fff;text-transform:none;letter-spacing:normal;cursor:pointer;transition:transform .08s,box-shadow .08s;font-weight:800;font-size:calc(17.5px * var(--text-scale, 1))}",
  "#ir-fb-panel.ok .fb-cta{background:#58CC02;box-shadow:0 5px 0 #46A302}",
  "#ir-fb-panel.no .fb-cta{background:#E5533D;box-shadow:0 5px 0 #B8402E}",
  "#ir-fb-panel .fb-cta:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.2)}",
  /* When the panel is open, hide the normal footer + lock any options. */
  "#screen-ireader.fb-open .ir-foot{visibility:hidden;pointer-events:none}",
  "#screen-ireader.fb-open .quiz-option,#screen-ireader.fb-open .ir-opt{pointer-events:none}",
  /* Hide the floating A+/A- rail while the panel is open — the panel's
     fixed bottom position eclipses the rail area anyway on short
     content, and the user is focused on the feedback. */
  "body.on-ireader-fb-open #ir-ts{display:none !important}",
  /* CELEBRATE — icon pop + panel bounce + XP chip count-up classes.
     Respects prefers-reduced-motion by zeroing the keyframe durations. */
  "@keyframes ir-ic-pop{0%{transform:scale(0)}60%{transform:scale(1.2)}100%{transform:scale(1)}}",
  "@keyframes ir-pnl-bounce{0%{transform:translateY(20px)}60%{transform:translateY(-6px)}100%{transform:translateY(0)}}",
  "#ir-fb-panel.ok.celebrate .fb-ic{animation:ir-ic-pop 300ms cubic-bezier(.34,1.56,.64,1) both}",
  "#ir-fb-panel.ok.celebrate{animation:ir-pnl-bounce 320ms cubic-bezier(.34,1.56,.64,1) both}",
  "@media (prefers-reduced-motion:reduce){#ir-fb-panel.ok.celebrate .fb-ic,#ir-fb-panel.ok.celebrate{animation:none !important}}"
].join('\n');

function _injectCss(){
  if (_cssInjected) return;
  var st=document.createElement('style'); st.id='ir-css-v2'; st.textContent=_CSS;
  document.head.appendChild(st); _cssInjected=true;
}

// -------------------------------------------------------------------
// Prototype helpers
// -------------------------------------------------------------------
var sleep=function(ms){
  // window._irFast collapses typing / pause / smooth-scroll delays to ~5%
  // of real time so test harnesses can walk 8 variants in parallel without
  // waiting for animations. Read per-call so a harness can flip it mid-run.
  var sp = (typeof window !== 'undefined' && window._irFast) ? 0.05 : SPEED;
  return new Promise(function(r){ setTimeout(r, Math.round(ms * sp)); });
};
function pause(ms){
  var r=RUN;
  return sleep(ms).then(function(){
    if (r !== RUN) throw ABORT;
  });
}
function v(x){ return typeof x === 'function' ? x(A) : x; }

// -------------------------------------------------------------------
// Chat primitives
// -------------------------------------------------------------------
function whoOf(sp, img){
  var CH = S && S.CH;
  if (sp && CH && CH[sp]) return { key: sp, name: CH[sp].n, src: IMGF(img || CH[sp].i), other: OTHER.has(sp), crit: sp==='critic' };
  if (img){
    var prefix = img.split('-')[0];
    var k = CH ? Object.keys(CH).find(function(k){ return (CH[k].i||'').split('-')[0] === prefix; }) : null;
    if (k) return { key: k, name: CH[k].n, src: IMGF(img), other: OTHER.has(k) };
    return { key: 'img:'+prefix, name: prefix==='dana' ? 'Dana' : '', src: IMGF(img), other: true };
  }
  return D && D.sp ? whoOf(D.sp) : { key:'', name:'', src:'', other:false };
}
function splitMsg(h){
  if (h.replace(/<[^>]+>/g,'').length < 150) return [h];
  var parts = h.split(/(?<=[.!?]["”)]?)\s+(?=[A-Z"“(<])/);
  var out = []; var cur = '';
  function bal(t){ return (t.match(/<(b|span|em)\b/g)||[]).length === (t.match(/<\/(b|span|em)>/g)||[]).length; }
  for (var i=0;i<parts.length;i++){
    var p = parts[i];
    var abbr = /(\b[A-Z]|\b(Mr|Dr|St|vs|No|B\.F|U\.S))\.$/.test(cur);
    if (cur && !abbr && bal(cur) && (cur+' '+p).replace(/<[^>]+>/g,'').length > 125){ out.push(cur); cur = p; }
    else cur = cur ? cur + ' ' + p : p;
  }
  if (cur) out.push(cur);
  if (out.length > 1 && out[out.length-1].replace(/<[^>]+>/g,'').length < 28){
    var l = out.pop(); out[out.length-1] += ' ' + l;
  }
  return out;
}
function add(html){ var c=chat(); if(!c) return null; c.insertAdjacentHTML('beforeend', html); scrollDown(); return c.lastElementChild; }
function below(){
  var f=feed(), b=document.getElementById('ir-below');
  if (!f || !b) return;
  // Arrow visible only when at least one row's worth (~32 px) of content
  // sits below the viewport bottom. Previously 48 px was too loose
  // (arrow stuck visible on short pages) and 4 px was too tight
  // (sub-pixel + 22 px bottom pad made it flicker). 32 px matches a
  // chat-line height and clears the pad.
  var delta = f.scrollHeight - f.scrollTop - f.clientHeight;
  b.hidden = delta < 32;
}
function scrollDown(){ requestAnimationFrame(below); }
function clearFb(){
  var f=document.querySelector('#screen-ireader .ir-foot'), p=document.getElementById('ir-fbp');
  if (f) { f.classList.remove('ok'); f.classList.remove('no'); }
  if (p) { p.hidden = true; p.innerHTML = ''; }
}
function setBtn(label, on){
  var b=document.getElementById('ir-btn'); if (!b) return b;
  b.textContent = label; b.disabled = !on; b.onclick = null; return b;
}
// One-shot flag set by the feedback-panel Continue click so cont() auto-
// resolves (user doesn't have to tap Continue twice — panel Continue =
// page Continue in one tap).
var _panelAutoNextCont = false;
function cont(label){
  if (_panelAutoNextCont){
    _panelAutoNextCont = false;
    return Promise.resolve();
  }
  label = label || _tui('continue', 'Continue');
  var r = RUN;
  var nx = D && D.steps && D.steps[stepI+1];
  if (label === _tui('continue', 'Continue') && nx && !nx._pg){
    setBtn('…', false);
    return new Promise(function(res, rej){
      setTimeout(function(){ r===RUN ? res() : rej(ABORT); }, 350*SPEED + 20);
    });
  }
  return new Promise(function(res, rej){
    var b = setBtn(label, true);
    b.onclick = function(){ _irHaptic('nav'); b.onclick=null; r===RUN ? res() : rej(ABORT); };
  });
}
function addXP(n){
  try { if (typeof state!=='undefined' && state) state.readerXP = (state.readerXP|0) + n; } catch(_){}
  _xpAdded += n;
  var e = document.getElementById('ir-xp'); if (e) e.textContent = _xpAdded + ' XP';
}

async function say(html, o){
  o = o || {};
  html = clean(v(html), o.emoji); if (!html) return;
  for (var i=0;i<THIRD.length;i++) html = html.split(THIRD[i][0]).join(THIRD[i][1]);
  if (!o.bold && !o._part){
    var ps = splitMsg(html);
    if (ps.length > 1){ for (var j=0;j<ps.length;j++) await say(ps[j], Object.assign({}, o, { _part: 1 })); return; }
  }
  var w = whoOf(o.sp, o.img);
  var c = chat(); if (!c) return;
  var first = !c.querySelector('.ir-ln');
  if (lastSp !== w.key){
    // For the day's main speaker, prefer the full display name
    // (D.who, lang-hydrated) over the short CH label — so the chat
    // reads "Wilhelm Wundt" instead of "WUNDT".
    var label = w.name;
    try {
      if (!w.other && !w.crit && D && D.who && w.key === (D && D.sp)) label = D.who;
    } catch(_){}
    if (label) add('<div class="ir-who ' + (w.other?'oth':'') + ' ' + (w.crit?'crit':'') + '">' + (w.crit ? '<span>'+esc(label)+'</span>' : esc(label)) + '</div>');
  } else if (lastLn){
    var a = lastLn.querySelector('.ir-av');
    if (a) a.classList.add('sp');
  }
  lastSp = w.key;
  var extra = (o.hero?' hero':'') + (o.lead?' lead':'');
  var cls = 'ir-msg ' + (w.other?'oth':'') + ' ' + (w.crit?'crit':'') + ' ' + (o.bold?'bold':'') + extra;
  lastLn = add('<div class="ir-ln in"><span class="ir-av">' + (w.src ? '<img src="'+w.src+'" alt="">' : '') + '</span><div class="'+cls+'">' + (first ? html : '<span class="ir-typing"><i></i><i></i><i></i></span>') + '</div></div>');
  if (!first){
    var ln = lastLn;
    await pause(Math.min(950, 420 + html.replace(/<[^>]+>/g,'').length * 7));
    var msg = ln.querySelector('.ir-msg'); if (msg) msg.innerHTML = html;
    scrollDown(); await pause(160);
  }
}
async function me(text, keep){
  lastSp = 'me'; lastLn = null;
  add('<div class="ir-ln ir-me in"><div class="ir-msg">' + esc(clean(text, keep)) + '</div></div>');
  await pause(380);
}
async function sys(html){ lastSp=null; lastLn=null; await pause(250); add('<div class="ir-sys in">' + clean(html) + '</div>'); }
async function heading(html){
  lastSp = null; lastLn = null;
  await pause(200);
  add('<div class="ir-ask-q in">' + clean(v(html)) + '</div>');
}
// Mid-chat page break: force a Continue, then clear the chat area so
// the next chunk (usually a quiz heading) renders on a fresh page.
async function _qpageBreak(){
  var r = RUN;
  var b = setBtn(_tui('continue','Continue'), true);
  await new Promise(function(res, rej){
    b.onclick = function(){ b.onclick=null; r===RUN ? res() : rej(ABORT); };
  });
  var c = chat(); if (c) c.innerHTML = '';
  lastSp = null; lastLn = null;
  setBtn('…', false);
}
async function note(html){ lastSp=null; lastLn=null; await pause(250); add('<div class="ir-note in">' + clean(v(html)) + '</div>'); }
async function cards(list){
  lastSp = null; lastLn = null;
  for (var i=0;i<list.length;i++){
    var cd = list[i];
    await pause(260);
    add('<div class="ir-cd in" style="' + (cd.color ? '--lc:'+cd.color : '') + '">' + (cd.label ? '<div class="t">'+clean(cd.label)+'</div>' : '') + '<div class="d">' + clean(cd.text) + '</div></div>');
  }
}
async function quote(src, text){
  lastSp = null; lastLn = null; await pause(350);
  add('<div class="ir-q in">' + (src ? '<small>'+clean(v(src))+'</small>' : '') + '&ldquo;' + clean(v(text)).replace(/^["“]|["”]$/g,'') + '&rdquo;</div>');
}
async function scenario(label, html, person){
  if (person){
    var t = clean(v(html));
    var m = t.match(/^[^"“]{0,40}(?:says|asks)[^"“]{0,12}:\s*["“]([\s\S]*)["”]\s*$/);
    if (m) t = m[1];
    return say(t, { img: person });
  }
  lastSp = null; lastLn = null; await pause(250);
  add('<div class="ir-scn in"><small>' + esc(label || 'The situation') + '</small>' + clean(v(html)) + '</div>');
}
function more(m){
  if (!m) return;
  lastSp = null; lastLn = null;
  var el = add('<div class="ir-more in"><button><small>THE SOURCE</small><b>' + clean(v(m[0])) + '</b><span>Tap to read</span></button><div class="mx" hidden>' + clean(v(m[1])) + '</div></div>');
  var btn = el.querySelector('button');
  btn.onclick = function(){
    _irHaptic('answer');
    var x = el.querySelector('.mx'); x.hidden = !x.hidden;
    btn.querySelector('span').textContent = x.hidden ? 'Tap to read' : 'Tap to close';
    el.classList.toggle('open', !x.hidden);
    scrollDown();
  };
}
function choose(opts, o){
  o = o || {};
  var r = RUN; lastSp = null; lastLn = null;
  return new Promise(function(res, rej){
    setBtn(o.wait || _tui('pick_reply', 'Pick a reply'), false);
    var el;
    if (o.cards){
      // ask / tile / quiz-shaped card list — render with the regular
      // reader's .quiz-option + .opt-letter markup so visuals, letter
      // badges, correct / wrong states and shadows match the reader.
      var inner = opts.map(function(t, i){
        var isEmojiKey = !!(o.keys && o.keys[i]);
        var key = isEmojiKey ? o.keys[i] : 'ABCDEF'[i];
        return '<button class="quiz-option" data-i="'+i+'"><span class="opt-letter '+(isEmojiKey?'em':'')+'">' + key + '</span><span>' + clean(t, o.emoji) + '</span></button>';
      }).join('');
      var own = o.own ? '<button class="quiz-option opt-own" data-own><span class="opt-letter">+</span><span>' + _tui('write_my_own', 'Write my own…') + '</span></button>' : '';
      el = add('<div class="ir-opts ir-quiz-box quiz-options in">' + inner + own + '</div>');
    } else {
      // Chat reply pills — no reader equivalent; keep the IR-only chip style.
      var inner2 = opts.map(function(t, i){ return '<button class="ir-opt rc" data-i="'+i+'">' + clean(t) + '</button>'; }).join('');
      var own2 = o.own ? '<button class="ir-opt rc w" data-own>' + _tui('write_my_own', 'Write my own…') + '</button>' : '';
      el = add('<div class="ir-opts in"><div class="ir-rchips">' + inner2 + own2 + '</div><div class="ir-hint">' + (o.wait || 'Pick a reply') + '</div></div>');
    }
    function done(i, text){
      if (r !== RUN) return rej(ABORT);
      el.remove();
      try {
        if (!o.silent){
          // Strip emoji from the echoed reply bubble. SPEC: emoji stays
          // only on the selectable option, never on the chat-bubble echo
          // of the user's chosen reply. Prototype passed `o.emoji||!!o.keys`
          // which kept emoji; we deliberately diverge here. The key prefix
          // (A/B/C or an emoji glyph in `o.keys[i]`) is intentionally
          // dropped — the echo is just the clean reply text.
          me(text, false)
            .then(function(){ res({ i: i, text: text }); }).catch(rej);
        } else {
          res({ i: i, text: text });
        }
      } catch(e){ rej(e); }
    }
    el.querySelectorAll('[data-i]').forEach(function(b){
      b.onclick = function(){ _irHaptic('answer'); done(+b.dataset.i, opts[+b.dataset.i]); };
    });
    var ow = el.querySelector('[data-own]');
    if (ow){
      ow.onclick = function(){
        _irHaptic('answer');
        var hint = el.querySelector('.ir-hint'); if (hint) hint.remove();
        ow.outerHTML = '<div class="ir-own"><textarea maxlength="120" placeholder="Write here…"></textarea><button class="ir-send" disabled>Send</button></div>';
        var ta = el.querySelector('textarea'), sd = el.querySelector('.ir-send');
        ta.focus();
        ta.oninput = function(){ sd.disabled = !ta.value.trim(); };
        sd.onclick = function(){ done(-1, ta.value.trim()); };
        scrollDown();
      };
    }
  });
}
function patchOf(q){
  var PATCH = (S && S.PATCH) || {};
  return PATCH[S.key + '|' + (q.q || q.stmt || '') + '|' + ((q.opts || [])[q.c] || '')];
}
// Inline hint strip shown on first-wrong attempts of a 2-try quiz.
// Kept as a light cue near the option; resolution feedback renders via
// the new IR-local bottom panel (_fbPanel).
function fb(ok, title /*unused*/, text /*unused*/, why /*unused*/, xp /*unused*/){
  // Small floating hint over the chat — intentionally minimal; the
  // retry-already-signalled option carries the visual.
  var c = chat();
  if (!c) return;
  var old = c.querySelector('.ir-retry-hint');
  if (old) old.remove();
  var el = document.createElement('div');
  el.className = 'ir-retry-hint';
  el.style.cssText = 'margin:8px 2px 0;color:#C0392B;font-weight:800;font-size:calc(13px * var(--text-scale,1))';
  el.textContent = title || '';
  c.appendChild(el);
  scrollDown();
}
// Bottom-sheet feedback panel. IR-local — never touches the app's
// #modal-quiz-feedback.
function _fbPanel(ok, xp, shortText, explanation, correctText, onContinue){
  var isEn = (typeof state !== 'undefined' && state && state.lang === 'en');
  var host = document.getElementById('screen-ireader');
  var panel = document.getElementById('ir-fb-panel');
  if (!host || !panel){ try { onContinue(); } catch(_){} return; }
  var title = ok
    ? (isEn ? 'Exactly!' : 'בדיוק!')
    : (isEn ? 'Not quite' : 'לא בדיוק');
  var titleEl = panel.querySelector('.fb-title'); if (titleEl) titleEl.textContent = title;
  var icEl = panel.querySelector('.fb-ic'); if (icEl) icEl.textContent = ok ? '✓' : '✕';
  var xpEl = panel.querySelector('.fb-xp');
  if (xpEl){
    if (xp && xp > 0){ xpEl.textContent = '+0 XP'; xpEl.hidden = false; }
    else { xpEl.hidden = true; xpEl.textContent = ''; }
  }
  var bodyText = (shortText || '').trim();
  if (!ok && correctText){
    var prefix = isEn
      ? ('Correct answer: ' + correctText + '. ')
      : ('תשובה נכונה: ' + correctText + '. ');
    bodyText = prefix + bodyText;
  }
  var bodyEl = panel.querySelector('.fb-body'); if (bodyEl) bodyEl.textContent = bodyText;
  // Rule: body = short line, Why? = full explanation. Show Why? whenever
  // there IS an explanation (regardless of whether it matches the body
  // line) so users always get the deeper answer when it exists.
  var expl = (explanation || '').trim();
  var whyBtn = panel.querySelector('.fb-why');
  var whyBox = panel.querySelector('.fb-expl');
  if (whyBtn && whyBox){
    if (expl){
      whyBtn.textContent = isEn ? 'Why?' : 'למה?';
      whyBtn.hidden = false;
      whyBox.hidden = true;
      whyBox.textContent = expl;
      whyBtn.onclick = function(){ _irHaptic('answer'); whyBox.hidden = false; whyBtn.hidden = true; };
    } else {
      whyBtn.hidden = true;
      whyBox.hidden = true;
      whyBox.textContent = '';
    }
  }
  var cta = panel.querySelector('.fb-cta');
  if (cta){
    cta.textContent = isEn ? 'Continue' : 'המשך';
    cta.onclick = function(){
      _irHaptic('nav');
      host.classList.remove('fb-open');
      try { document.body.classList.remove('on-ireader-fb-open'); } catch(_){}
      panel.hidden = true;
      panel.classList.remove('ok','no','celebrate');
      // Panel Continue = page Continue: eat the next cont() so the user
      // doesn't have to tap Continue a second time to advance pages.
      _panelAutoNextCont = true;
      try { onContinue(); } catch(_){}
    };
  }
  panel.classList.remove('ok','no','celebrate');
  panel.classList.add(ok ? 'ok' : 'no');
  panel.hidden = false;
  host.classList.add('fb-open');
  try { document.body.classList.add('on-ireader-fb-open'); } catch(_){}
  if (ok){
    // Celebrate: icon pop + panel bounce (CSS), XP count-up, light haptic.
    panel.classList.add('celebrate');
    try {
      if (xp && xp > 0 && xpEl) _irCountUpXp(xpEl, xp);
    } catch(_){}
    try {
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics
          && typeof window.Capacitor.Plugins.Haptics.impact === 'function'){
        window.Capacitor.Plugins.Haptics.impact({ style: 'LIGHT' });
      }
    } catch(_){}
  }
}
// Promise-wrapped panel so tiles/sort/match can `await` a single-tap
// Continue just like quiz() does.
function _fbPanelAwait(ok, xp, shortText, explanation, correctText){
  return new Promise(function(res){ _fbPanel(ok, xp, shortText, explanation, correctText, function(){ res(); }); });
}
// Light haptic for every tap. Routes through the app's _haptic() so the
// state.hapticsEnabled setting (and throttles) are honored. Never throws.
function _irHaptic(kind){
  try {
    if (typeof state !== 'undefined' && state && state.hapticsEnabled === false) return;
    if (typeof window._haptic === 'function'){ window._haptic(kind || 'answer'); return; }
    var Cap = window.Capacitor;
    if (!Cap || typeof Cap.isNativePlatform !== 'function' || !Cap.isNativePlatform()) return;
    var H = Cap.Plugins && Cap.Plugins.Haptics;
    if (H && typeof H.impact === 'function'){ var p = H.impact({ style: 'LIGHT' }); if (p && p.catch) p.catch(function(){}); }
  } catch(_){}
}
// Lower-case the first alpha character of a label when building an auto-
// generated EN heading from Yes/No / bin labels. Skips emoji, whitespace,
// and punctuation at the start so "🧪 Raw consciousness" → "🧪 raw consciousness".
function _lcFirst(s){
  s = String(s || '');
  for (var i = 0; i < s.length; i++){
    var ch = s[i];
    if (ch >= 'A' && ch <= 'Z'){ return s.slice(0,i) + ch.toLowerCase() + s.slice(i+1); }
    if ((ch >= 'a' && ch <= 'z')) return s;
  }
  return s;
}
// XP chip count-up (400 ms, requestAnimationFrame).
function _irCountUpXp(el, target){
  var start = performance.now();
  var dur = 400;
  var prm = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (prm){ el.textContent = '+' + target + ' XP'; return; }
  function step(ts){
    var t = Math.min(1, (ts - start) / dur);
    var v = Math.round(target * t);
    el.textContent = '+' + v + ' XP';
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
async function quiz(q, o){
  o = o || {}; var r = RUN;
  var pt = (!o.opts && patchOf(q)) || {};
  var opts = o.opts || pt.opts || q.opts;
  var c = (pt.c != null && !o.opts) ? pt.c : q.c;
  if (!o.opts || o.imgs){
    if (!q._ord){
      q._ord = opts.map(function(_, i){ return i; });
      for (var i2 = q._ord.length - 1; i2 > 0; i2--){
        var j = Math.floor(Math.random() * (i2 + 1));
        var tmp = q._ord[i2]; q._ord[i2] = q._ord[j]; q._ord[j] = tmp;
      }
    }
    var src = opts, simg = o.imgs;
    opts = q._ord.map(function(i){ return src[i]; });
    if (simg) o = Object.assign({}, o, { imgs: q._ord.map(function(i){ return simg[i]; }) });
    c = q._ord.indexOf(c);
  }
  // Always render the third-person `q` — `q2` (first-person variant from
  // when the question was a thinker bubble) is intentionally ignored now
  // that questions render as a narrator heading.
  var qtext = q.q;
  // Render the question prompt as a full-width heading above the options
  // (NOT as a chat bubble). If a lead-in line is supplied (q.lead or
  // o.lead), print it as a small accent context line above the heading.
  var lead = (q.lead || o.lead || '');
  if (lead) add('<div class="ir-ctx in">' + clean(v(lead)) + '</div>');
  if (qtext) await heading(qtext);
  lastSp = null; lastLn = null;
  return new Promise(function(res, rej){
    setBtn(_tui('pick_answer', 'Pick an answer'), false);
    var el = add('<div class="ir-quiz-box quiz-options in">' + opts.map(function(t, i){
      return '<button class="quiz-option" data-i="'+i+'">' + '<span class="opt-letter">' + 'ABCD'[i] + '</span>' + '<span>' + clean(t) + '</span></button>';
    }).join('') + '</div>');
    var btns = [].slice.call(el.querySelectorAll('.quiz-option'));
    var tries = 0, second = opts.length > 2;
    btns.forEach(function(b, i){
      b.onclick = function(){
        if (r !== RUN) return rej(ABORT);
        if (b.disabled) return;
        _irHaptic('answer');
        var ok = i === c; tries++;
        if (!ok && second && tries === 1){
          // First-wrong: mark that option, nudge inline, allow retry.
          b.disabled = true; b.classList.add('option-wrong');
          fb(false, _tui('try_again_badge', 'Not quite. Try again'), '');
          setBtn(_tui('pick_another', 'Pick another answer'), false);
          return;
        }
        // Final resolution — paint every opt with its state class and
        // route feedback through the shared modal (showQuizExplanation).
        btns.forEach(function(x, jj){
          x.disabled = true;
          if (jj === c) x.classList.add('option-correct');
          else if (jj === i) x.classList.add('option-wrong');
          else if (!x.classList.contains('option-wrong')) x.classList.add('option-faded');
        });
        var xp = ok ? (tries === 1 ? 15 : 5) : 0;
        // Summary medallions count only MAIN-dialogue quiz/tf (exclude
        // Go Deeper). XP is unchanged either way.
        var _curStep = (D && D.steps && D.steps[stepI]) || null;
        var _isDeep = !!(_curStep && _curStep.deep);
        if (!q._g){ q._g = 1; if (!_isDeep){ D.qn++; if (ok && tries === 1){ D.score++; _scoreAdded++; } } if (xp) addXP(xp); }
        var text = clean(pt.short || (ok ? ((q.good && q.good[1]) || '') : (q.bad || '')));
        // Keep why as the raw explanation (q.why). _fbPanel decides
        // whether to surface the Why? pill — it shows the pill whenever
        // explanation is a non-empty string.
        var why = q.why ? clean(q.why) : '';
        var correctTxt = (opts[c] ? String(opts[c]).replace(/<[^>]+>/g, '').trim() : '');
        _fbPanel(ok, xp, text, why, correctTxt, function(){ res(ok); });
      };
    });
  });
}
function result(ok, text){
  lastSp = null; lastLn = null;
  add('<div class="ir-res '+(ok?'ok':'no')+' in" style="font-size:12.5px;font-weight:800;margin:6px 4px 0;text-align:right;color:'+(ok?'#2E9E5B':'#D9534F')+'">' + (ok ? 'Right' : 'Not quite') + (text ? ': ' + text : '') + '</div>');
}

// -------------------------------------------------------------------
// Step kind handlers (ported from prototype K)
// -------------------------------------------------------------------
async function runScript(script){
  for (var i=0;i<script.length;i++){
    var it = script[i];
    if (it.s) await say(it.t, { sp: it.s, img: it.i });
    else if (it.me) await me(it.me);
    else if (it.sys) await sys(it.sys);
    else if (it.paper) await scenario(clean(it.paper[0]), it.paper[1]);
    else if (it.reply){
      var p = await choose(it.reply);
      if (it.key) A[it.key] = clean(it.reply[p.i] || p.text);
      if (it.then && it.then[p.i]) await runScript(it.then[p.i]);
    }
    else if (it.quiz){
      // Force a fresh page before every chat-embedded quiz so the
      // question stands on its own (heading + options only).
      await _qpageBreak();
      await quiz(it.quiz);
      // After the panel's Continue, start a NEW page for any follow-up
      // lines (say / me / sys / reply / quiz) in this script, so the
      // user never sees the quiz page lingering with new content below.
      var hasMore = false;
      for (var j2 = i+1; j2 < script.length; j2++){
        var itj = script[j2];
        if (itj && (itj.s || itj.me || itj.sys || itj.paper || itj.reply || itj.quiz)){ hasMore = true; break; }
      }
      if (hasMore){
        // Fresh page: don't let the panel Continue swallow the cont() the
        // script will issue after its follow-up lines render.
        _panelAutoNextCont = false;
        var ch0 = chat(); if (ch0) ch0.innerHTML = ''; lastSp = null; lastLn = null;
      }
    }
  }
}

var K = {
  async ask(s){
    if (s.key === 'test') A.courageI = A.courageI == null ? 1 : A.courageI;
    // s.say (if present) → the hero bubble (white, 2 px border,
    // radius 20 20 20 6, 18/700) next to the big thinker image.
    if (s.say) await say(s.say, { img: s.img, hero: true });
    // s.q → standalone heading (NOT a bubble, no avatar), full width,
    // 25/800, line-height 1.22, ink.
    if (s.q) await heading(s.q);
    var texts = s.opts.map(function(o){ return o[1]; });
    var p = await choose(texts, { own: true, cards: true, wait: _tui('pick_answer', 'Pick an answer'), keys: s.opts.map(function(o){ return o[0]; }) });
    if (p.i >= 0){ A[s.key] = ['', clean(texts[p.i])]; A[s.key + 'I'] = p.i; }
    else { A[s.key] = ['', p.text]; A[s.key + 'I'] = Math.min(1, s.opts.length - 1); }
    // Match mirror hook — only side effect of ask that outlives the engine.
    try { _mirrorPsyAsk(_ctx.subject, _ctx.dayId, s.key, p.i, texts[p.i] ? ['', clean(texts[p.i])] : ['', p.text], p.i < 0); } catch(_){}
    _saveAnswers();
    if (s.foot) await say(s.foot, { img: s.img });
    await cont();
  },
  async chat(s){
    if (s.tag) await sys(s.tag);
    await runScript(s.script || []);
    if (s.more) more(s.more);
    await cont();
  },
  async source(s){
    if (s.say) await say(s.say, { img: s.img });
    await quote(s.src, s.quote);
    // Lead-in line after the quote ("Now let me show you…") reads as a
    // short accented sentence (19 / 800, subject accent, no bubble
    // background) — see .ir-msg.lead in CSS.
    if (s.after) await say(s.after, { img: s.img, lead: true });
    if (s.more) more(s.more);
    await cont();
  },
  async quiz(s){
    if (s.say) await say(s.say, { img: s.img });
    if (s.scen) await scenario(s.label, s.scen, s.person);
    await pause(200); await quiz(s);
    await cont();
  },
  async info(s){
    if (s.say) await say(s.say, { img: s.img });
    await cards((s.flags || []).map(function(f){ return { color: f[1], label: f[2], text: f[3] }; }));
    if (s.extra) await note(s.extra);
    if (s.more) more(s.more);
    await cont();
  },
  async tiles(s){
    // Classify page: single heading ("Is this …?") + a bold item card
    // per iteration + yes/no options. Feedback routes through the bottom
    // panel (same as quiz), not an inline "Right" line.
    var labs = [s.yes || 'Yes', s.no || 'No']; var right = 0;
    var isEn = (typeof state !== 'undefined' && state && state.lang === 'en');
    var headingTxt = s.q || (isEn
      ? ('Is it ' + _lcFirst(clean(labs[0], true)) + ' or ' + _lcFirst(clean(labs[1], true)) + '?')
      : ('זה ' + clean(labs[0], true) + ' או ' + clean(labs[1], true) + '?'));
    if (s.say) add('<div class="ir-ctx in">' + clean(v(s.say), true) + '</div>');
    for (var i=0;i<s.tiles.length;i++){
      var t = s.tiles[i];
      if (i>0){ var c = chat(); if (c) c.innerHTML = ''; lastSp=null; lastLn=null; if (s.say) add('<div class="ir-ctx in">' + clean(v(s.say), true) + '</div>'); }
      await heading(headingTxt);
      add('<div class="ir-item in">' + clean(t[0], true) + '</div>');
      var p = await choose(labs, { cards: true, emoji: true, wait: _tui('pick_answer', 'Pick an answer') });
      var ok = (p.i === 0) === !!t[1]; if (ok) right++;
      var correctLbl = clean(labs[t[1] ? 0 : 1], true);
      var perItemText = clean((Array.isArray(t) && typeof t[2] === 'string') ? t[2] : '', true);
      var isLast = (i === s.tiles.length - 1);
      var xpChip = (isLast && right === s.tiles.length) ? 10 : 0;
      await _fbPanelAwait(ok, xpChip, perItemText, '', correctLbl);
    }
    // Exclude exercises from summary medallions; XP unchanged.
    if (!s._g){ s._g = 1; if (right === s.tiles.length){ _scoreAdded++; addXP(10); } }
    if (s.after) await say(s.after, { img: s.img });
    await cont();
  },
  async sort(s){
    var bins = s.bins || ['Not in my control','In my control']; var right = 0;
    var isEn = (typeof state !== 'undefined' && state && state.lang === 'en');
    var headingTxt = s.q || (isEn
      ? ('Is this ' + _lcFirst(clean(bins[0], true)) + ' or ' + _lcFirst(clean(bins[1], true)) + '?')
      : ('זה ' + clean(bins[0], true) + ' או ' + clean(bins[1], true) + '?'));
    if (s.say) add('<div class="ir-ctx in">' + clean(v(s.say), true) + '</div>');
    for (var i=0;i<s.items.length;i++){
      var it = s.items[i];
      if (i>0){ var c = chat(); if (c) c.innerHTML = ''; lastSp=null; lastLn=null; if (s.say) add('<div class="ir-ctx in">' + clean(v(s.say), true) + '</div>'); }
      await heading(headingTxt);
      add('<div class="ir-item in">' + clean(it[0] + ' ' + it[1], true) + '</div>');
      var p = await choose(bins, { cards: true, emoji: true, wait: _tui('pick_answer', 'Pick an answer') });
      var ok = p.i === it[2]; if (ok) right++;
      var expl = clean(s.toasts ? (s.toasts[it[2]] || '') : '', true);
      var correctBin = clean(bins[it[2]], true);
      var isLast = (i === s.items.length - 1);
      var xpChip = (isLast && right === s.items.length) ? 15 : 0;
      await _fbPanelAwait(ok, xpChip, expl, '', correctBin);
    }
    // Exclude exercises from summary medallions; XP unchanged.
    if (!s._g){ s._g = 1; if (right === s.items.length){ _scoreAdded++; addXP(15); } }
    if (s.after) await say(s.after, { img: s.img });
    await cont();
  },
  async match(s){
    var bins = s.bins; var right = 0;
    if (s.say) add('<div class="ir-ctx in">' + clean(v(s.say), true) + '</div>');
    for (var i=0;i<s.items.length;i++){
      var it = s.items[i];
      if (i>0){ var c = chat(); if (c) c.innerHTML = ''; lastSp=null; lastLn=null; if (s.say) add('<div class="ir-ctx in">' + clean(v(s.say), true) + '</div>'); }
      await heading(s.q || _tui('match_q','Which one fits?'));
      add('<div class="ir-item in">' + clean(it[0] + ' ' + it[1], true) + (it[2] ? '<br>' + clean(it[2]) : '') + '</div>');
      var p = await choose(bins, { cards: true, emoji: true, wait: _tui('pick_answer', 'Pick an answer') });
      var ok = p.i === it[3]; if (ok) right++;
      var correctBin2 = clean(bins[it[3]], true);
      var isLastM = (i === s.items.length - 1);
      var xpChipM = (isLastM && right === s.items.length) ? 15 : 0;
      await _fbPanelAwait(ok, xpChipM, '', '', correctBin2);
    }
    // Exclude exercises from summary medallions; XP unchanged.
    if (!s._g){ s._g = 1; if (right === s.items.length){ _scoreAdded++; addXP(15); } }
    if (s.after) await say(s.after, { img: s.img });
    await cont();
  },
  async tf(s){
    if (s.stmtTop) await sys(s.stmtTop);
    if (s.scen) await scenario('The claim', s.scen);
    // Statement becomes the item card; quiz() renders the heading.
    if (s.stmt) add('<div class="ir-item in">' + clean(v(s.stmt), true) + '</div>');
    await pause(200);
    await quiz(Object.assign({}, s, { q: s.scen ? 'Does this reflect his view?' : 'True or false?', _ref: s }), { opts: ['True','False'] });
    await cont();
  },
  async cave(s){
    if (s.label) await sys(s.label);
    for (var i=0;i<(s.lines||[]).length;i++) await say(s.lines[i], { sp: D.sp });
    if (s.quiz){ await pause(200); await quiz(s.quiz, { sp: D.sp }); }
    await cont();
  },
  async glass(s){
    await say(s.say, { img: s.img, bold: true });
    var p = await choose(s.walls, { own: true, cards: true, wait: _tui('pick_answer', 'Pick an answer') });
    A[s.key] = clean(p.i >= 0 ? s.walls[p.i] : p.text);
    if (s.after) await say(s.after, { img: s.img });
    await cont();
  },
  async journal(s){
    await say(s.say, { img: s.img });
    await say(s.big, { img: s.img, bold: true });
    lastSp = null; lastLn = null;
    var el = add('<div class="ir-own in" style="margin-top:14px"><textarea maxlength="140" placeholder="' + esc(clean(s.ph || 'Write here…')) + '"></textarea><div class="ir-hint">Optional · up to 140 characters</div></div>');
    var ta = el.querySelector('textarea');
    var r = RUN;
    var b = setBtn('Skip for now', true);
    ta.oninput = function(){ b.textContent = ta.value.trim() ? 'Save my line' : 'Skip for now'; };
    await new Promise(function(res, rej){ b.onclick = function(){ r === RUN ? res() : rej(ABORT); }; });
    var t = ta.value.trim(); el.remove();
    if (t){
      A.journal = t;
      // Persist via the app's journal API so the entry shows up in the
      // user's journal screen (same path the old engine used).
      try {
        if (typeof window._hookJournalSave === 'function'){
          window._hookJournalSave({ kind: 'note', text: t, chapter: _ctx.weekId, day: _ctx.dayId, subject: _ctx.subject, ts: Date.now(), id: 'ir_' + Date.now() });
        }
      } catch(_){}
      _saveAnswers();
      await me(t);
    }
  },
  async react(s){
    await say(s.say, { img: s.img });
    lastSp = null; lastLn = null;
    var el = add('<div class="ir-react in" style="text-align:center;margin-top:18px"><button class="lamp idle" style="width:120px;height:120px;border-radius:50%;border:3px solid var(--line);background:#fff" aria-label="Reaction circle"><span>Tap here<br>to start</span></button><div class="rt" style="margin-top:10px;font-weight:700;color:var(--body)">Then tap again the moment it fills with color</div></div>');
    setBtn('3 tries', false);
    var lamp = el.querySelector('.lamp'), rt = el.querySelector('.rt'); var st='idle', t0=0, timer=null; var resv=[]; var r=RUN;
    var ms = await new Promise(function(res, rej){
      function lab(t){ lamp.querySelector('span').innerHTML = t; }
      function arm(){
        st='wait'; lamp.style.borderColor='var(--mut)'; lab('Wait…'); rt.textContent='Wait for it…';
        timer = setTimeout(function(){ if (r !== RUN) return; st='go'; t0 = performance.now(); lamp.style.background='var(--p)'; lamp.style.borderColor='var(--p)'; lamp.style.color='#fff'; lab('TAP!'); rt.textContent='Now!'; }, (1200 + Math.random()*1800) * Math.max(SPEED, 0.05));
      }
      lamp.onclick = function(){
        if (r !== RUN) return rej(ABORT);
        if (st === 'idle' || st === 'next') arm();
        else if (st === 'wait'){ clearTimeout(timer); st='next'; lamp.style.background='#fff'; lamp.style.borderColor='var(--line)'; lamp.style.color='var(--ink)'; lab('Tap to<br>try again'); rt.textContent='Too early.'; }
        else if (st === 'go'){
          var d = Math.round(performance.now() - t0); resv.push(d);
          lamp.style.background='#fff'; lamp.style.borderColor='var(--line)'; lamp.style.color='var(--ink)';
          lab(resv.length < 3 ? ('Tap for<br>try '+(resv.length+1)) : 'Done');
          if (resv.length < 3){ st='next'; rt.textContent = d+' ms. Tap for the next try.'; }
          else { st='done'; var avg = Math.round(resv.reduce(function(a,x){return a+x},0)/3); rt.innerHTML = 'Average: <b>'+avg+' ms</b>'; res(avg); }
        }
      };
    });
    A.rt = ms; addXP(10);
    if (s.after) await say(typeof s.after === 'function' ? s.after(ms) : s.after, { img: s.img });
    await cont();
  },
  async stream(s){
    await say(s.say, { img: s.img });
    lastSp = null; lastLn = null; var r = RUN;
    var el = add('<div class="ir-chips in" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">' + s.thoughts.map(function(t,i){ return '<button class="chip" data-i="'+i+'" style="border:1.5px solid var(--line);background:#fff;border-radius:99px;padding:9px 14px;font-size:14px;font-weight:700;cursor:pointer">'+clean(t,true)+'</button>'; }).join('') + '</div><div class="ir-hint">Pick as many as you like</div>');
    var chipsEl = el;
    var b = setBtn('Pick at least one', false); var got = [];
    chipsEl.querySelectorAll('.chip').forEach(function(c){
      c.onclick = function(){
        var i = +c.dataset.i;
        var k = got.indexOf(i);
        if (k >= 0){ got.splice(k, 1); c.style.background='#fff'; c.style.color=''; c.style.borderColor='var(--line)'; }
        else { got.push(i); c.style.background='var(--p)'; c.style.color='#fff'; c.style.borderColor='var(--p)'; }
        b.textContent = got.length ? 'Send' : 'Pick at least one';
        b.disabled = !got.length;
      };
    });
    await new Promise(function(res, rej){ b.onclick = function(){ r === RUN ? res() : rej(ABORT); }; });
    var txt = got.map(function(i){ return clean(s.thoughts[i], true); });
    chipsEl.remove(); addXP(10);
    await me(txt.join(' · '), true);
    if (s.after) await say(s.after, { img: s.img });
    await cont();
  },
  async iceberg(s){
    if (s.cap) await sys(s.cap);
    await cards(s.layers.map(function(l){ return { label: l[1], text: l[2] }; }));
    if (s.after) await say(s.after, { sp: D.sp });
    await cont();
  },
  async chain(s){
    await say(s.say, { img: s.img });
    await cards(s.items.map(function(it, i){ return { label: 'STEP ' + (i+1), text: it[1] }; }));
    if (s.after) await say(s.after, { img: s.img });
    await cont();
  },
  async feed(s){
    // Simplified port: a mini-list the user "scrolls" through. Not in pilot days.
    await say(s.say, { img: s.img });
    await cont();
  },
  async faces(s){
    if (s.scen) await scenario(s.label, s.scen);
    await pause(200);
    await quiz(s, { opts: s.faces.map(function(f){ return f[1]; }) });
    await cont();
  },
  async skip(){},
  // intro: chapter 7 finale header + "which one stayed with you most?"
  // Rendered (not handed off) because SPEC says only wrap/reward/week/
  // complete go to the existing screens. Ported from prototype engine.js
  // K.intro at /tmp/old-engine.js equivalent.
  async intro(s){
    var names = []; var subj = _ctx.subject;
    try {
      var data = window['INTERACTIVE_' + subj.toUpperCase() + '_CH1'];
      var daysArr = (data && data.days) || [];
      for (var i = 0; i < Math.min(6, daysArr.length); i++){
        var nm = daysArr[i].cardName || daysArr[i].who;
        if (nm && names.indexOf(nm) < 0) names.push(nm);
      }
    } catch(_){}
    await sys(s && s.label ? s.label : 'Chapter 1 finale');
    lastSp = null; lastLn = null;
    add('<div class="ir-rew in" style="text-align:center;padding:18px 10px"><h2 style="font-size:26px;font-weight:900;margin:6px 0 12px;line-height:1.15">' + names.length + ' thinkers.<br>6 days.<br>One test.</h2></div>');
    await pause(300);
    add('<div class="ir-qq in" style="margin-top:6px">Which one stayed with you most?</div>');
    var p = await choose(names, { label: 'YOUR PICK' });
    A.fav = names[p.i];
    await cont('To the final test');
  },
  // wrap/reward/week/complete: do NOT render — trigger handoff.
  async wrap(){ throw { _handoff: 1 }; },
  async reward(){ throw { _handoff: 1 }; },
  async week(){ throw { _handoff: 1 }; },
  async complete(){ throw { _handoff: 1 }; },
};

// -------------------------------------------------------------------
// Moves (from moves.js) — groups consecutive deep steps as one Go Deeper
// -------------------------------------------------------------------
var _MOVES = {};
function _groupDeeps(out){
  out.forEach(function(s, i){
    if (s.deep && !s._moved){
      var p = out[i-1];
      if (p && p.deep && !p._moved){ s._grp = p._grp; s._follow = true; }
      else s._grp = 'og' + i;
    }
  });
  return out;
}
function _applyMoves(key, idx, steps){
  var m = (_MOVES[key] || {})[idx];
  if (!m) return _groupDeeps(steps.map(function(s){ return Object.assign({}, s); }));
  // Full moves logic not needed for pilot — pilot days don't declare any _MOVES rules.
  return _groupDeeps(steps.map(function(s){ return Object.assign({}, s); }));
}

// -------------------------------------------------------------------
// Pagination (ported from prototype paginate())
// -------------------------------------------------------------------
function _paginate(steps){
  var JOIN = ['source','info','tiles','sort','stream','match','iceberg','chain','react','glass','cave','faces','journal'];
  var Q = ['quiz','tf','ask'];
  var END = ['intro','wrap','reward','week','complete','feed'];
  steps.forEach(function(s, i){
    var p = steps[i-1];
    s._pg = !p || !!s.deep || !!p.deep || !(JOIN.indexOf(s.k) >= 0 && Q.indexOf(p.k) < 0 && END.indexOf(p.k) < 0);
  });
}

// -------------------------------------------------------------------
// Bulb plan — per-page, same intent as regular reader (cut at first quiz page)
// -------------------------------------------------------------------
function _irPagesInfo(steps){
  // Each _pg boundary begins a page. Returns list of first-step indexes.
  var pages = [];
  steps.forEach(function(s, i){ if (s._pg) pages.push(i); });
  return pages;
}
function _irFindPageCutoff(steps, pages){
  // First page whose first step is quiz OR contains a quiz; else floor(0.6 * pages).
  for (var p=0; p<pages.length; p++){
    var start = pages[p], end = (p+1 < pages.length ? pages[p+1] : steps.length);
    for (var i=start; i<end; i++){
      if (steps[i] && steps[i].k === 'quiz') return p;
    }
  }
  return Math.floor(pages.length * 0.6);
}
function _bulbPlanIrDialogue(ctx){
  try {
    if (typeof window._bulbLevel !== 'function') return null;
    if (typeof window._isUserPaidOrTrialNow === 'function' && window._isUserPaidOrTrialNow()) return null;
    var cost = window.BULB_COST_PER_DIALOGUE;
    if (typeof cost !== 'number' || !cost) return null;
    var steps = D && D.steps; if (!steps || !steps.length) return null;
    var pages = _irPagesInfo(steps);
    if (!pages.length) return null;
    var level = window._bulbLevel();
    var bulb = (state && state.bulb) || {};
    var fillType = bulb.fillType === 'refill' ? 'refill' : 'first';
    var capacity = (typeof bulb.capacity === 'number' && bulb.capacity > 0)
      ? bulb.capacity
      : (typeof window._bulbCapacityFor === 'function' ? window._bulbCapacityFor(fillType) : 2.5);
    var dialoguesLeft = level * capacity;
    if (dialoguesLeft >= 1){
      return { cutoffPage: pages.length, perPageDrain: (1 / capacity) / pages.length, planLevel: level, planCapacity: capacity };
    }
    var cutoffPage = _irFindPageCutoff(steps, pages);
    var perPageDrain = cutoffPage > 0 ? (level / cutoffPage) : level;
    return { cutoffPage: cutoffPage, perPageDrain: perPageDrain, planLevel: level, planCapacity: capacity };
  } catch(_) { return null; }
}
function _bulbDrainPage(ctx, currentPageIdx){
  try {
    if (typeof window._bulbLevel !== 'function') return;
    if (!ctx._bulbPlan) ctx._bulbPlan = _bulbPlanIrDialogue(ctx);
    var plan = ctx._bulbPlan; if (!plan) return;
    if (typeof window._bulbDrain === 'function') window._bulbDrain(plan.perPageDrain);
    var atCutoff = currentPageIdx >= plan.cutoffPage && plan.cutoffPage < _irPagesInfo(D.steps).length;
    if (atCutoff && !ctx._bulbPaywalled){
      ctx._bulbPaywalled = true;
      try {
        if (typeof state !== 'undefined' && state){
          state.bulbResume = { subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId, stepIndex: stepI };
          if (typeof saveStateLocal === 'function') saveStateLocal();
        }
      } catch(_){}
      try {
        if (typeof window._bulbShowPaywall === 'function'){
          window._bulbShowPaywall({ variant: 'empty_mid', subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId });
          window._irClose && window._irClose('bulb_empty');
        }
      } catch(_){}
    }
  } catch(_){}
}

// -------------------------------------------------------------------
// Round 13 wrap: append the thinker's closing line to the final chat and
// save takeaways + "going deeper" to the day's journal before handoff.
// Preserved from the previous engine (~1310-1370 in old file).
// -------------------------------------------------------------------
async function _wrapClosingAndJournal(wrapStep){
  // SPEC: in the IR arm, nothing hook-related renders or alters the flow.
  // The previous engine's closing line (`wrapStep.say` appended as a chat
  // bubble) is removed. Only the silent journal writes remain — no UI.
  try {
    if (typeof window._hookJournalSave !== 'function') return;
    var dayKey = _ctx.subject + '-' + _ctx.weekId + '-' + _ctx.dayId;
    if (wrapStep && Array.isArray(wrapStep.items) && wrapStep.items.length){
      var items = wrapStep.items.map(function(it){ return typeof it === 'function' ? it(A) : it; });
      window._hookJournalSave({
        kind: 'takeaways',
        text: items.join('\n'),
        chapter: _ctx.weekId, day: _ctx.dayId, subject: _ctx.subject,
        ts: Date.now(), id: 'ir_takeaways_' + dayKey,
      });
    }
    if (wrapStep && Array.isArray(wrapStep.more) && wrapStep.more.length){
      window._hookJournalSave({
        kind: 'going_deeper',
        text: wrapStep.more.join(' — '),
        chapter: _ctx.weekId, day: _ctx.dayId, subject: _ctx.subject,
        ts: Date.now(), id: 'ir_godeeper_' + dayKey,
      });
    }
  } catch(_){}
}

// Save-answers shim (used after match mirror writes and bulb resume
// stamps). Delegates to the app's saveStateLocal which persists state.
function _saveAnswers(){
  try { if (typeof window.saveStateLocal === 'function') window.saveStateLocal(); } catch(_){}
}

// -------------------------------------------------------------------
// Completion handoff (direct port of js/interactive-reader.js 1744-1826
// as of commit 7bb7cab — do not touch the control-arm summary/card path).
// -------------------------------------------------------------------
function _handoffToLegacy(subject, weekId, dayId){
  // Dialogue complete — drop the resume marker so the next open starts
  // from step 0 cleanly.
  try { localStorage.removeItem('ir_resume_' + subject + '_' + weekId + '_' + dayId); } catch(_){}
  var el = host();
  if (el){ el.classList.remove('active'); el.style.display = 'none'; }
  try { document.body.classList.remove('on-ireader'); } catch(_){}
  try {
    var bb = document.getElementById('reader-btn-bar');
    if (bb){ bb.style.display = ''; bb.innerHTML = ''; }
  } catch(_){}
  try { document.querySelectorAll('[id^="screen-"]').forEach(function(x){ if (x.id !== 'screen-ireader') x.style.display = ''; }); } catch(_){}
  // Seed state.dayQuizFirstTry if the engine filled dqResults.
  try {
    var dqKey = subject + '-' + weekId + '-' + dayId;
    var res = (state.dayQuizResults && state.dayQuizResults[dqKey]) || {};
    var ft  = (state.dayQuizFirstTry && state.dayQuizFirstTry[dqKey]) || {};
    if (Object.keys(ft).length === 0 && Object.keys(res).length > 0){
      state.dayQuizFirstTry = state.dayQuizFirstTry || {};
      state.dayQuizFirstTry[dqKey] = Object.assign({}, res);
    }
  } catch(_){}
  // Record the day's per-quiz score so the legacy quiz_summary medallion
  // row (reads state.dayQuizResults) AND the Accuracy tile
  // (state.dayQuizFirstTry) both reflect IR's run. One synthetic entry
  // per quiz.
  try {
    var dqKey2 = subject + '-' + weekId + '-' + dayId;
    state.dayQuizFirstTry = state.dayQuizFirstTry || {};
    state.dayQuizResults  = state.dayQuizResults  || {};
    if (Array.isArray(state.dayQuizResults)) state.dayQuizResults = {};
    var slot = state.dayQuizFirstTry[dqKey2] || {};
    var rslot = state.dayQuizResults[dqKey2] || {};
    for (var i = 0; i < D.qn; i++){ slot[i] = i < D.score; rslot[i] = i < D.score; }
    state.dayQuizFirstTry[dqKey2] = slot;
    state.dayQuizResults[dqKey2] = rslot;
  } catch(_){}
  try {
    var ch = (typeof getW === 'function') ? getW().find(function(w){ return w && w.id === weekId; }) : null;
    var day = ch && ch.days.find(function(d){ return d && d.id === dayId; });
    var qsIdx = -1;
    if (day && Array.isArray(day.sections)){
      qsIdx = day.sections.findIndex(function(s){ return s && s.type === 'quiz_summary'; });
    }
    if (qsIdx >= 0){
      state.currentSection = qsIdx;
      try { document.body.classList.add('on-reader-v7'); } catch(_){}
      try { document.body.classList.add('reader-editorial'); } catch(_){}
      try { document.body.classList.add('ir-from-interactive'); } catch(_){}
      try { var sr = document.getElementById('screen-reader'); if (sr) sr.classList.add('reader-v7'); } catch(_){}
      if (typeof renderReader === 'function') renderReader();
      if (typeof showScreen === 'function') showScreen('reader');
      try { var rc = document.getElementById('reader-content'); if (rc) rc.scrollTop = 0; } catch(_){}
      try { window.scrollTo(0, 0); } catch(_){}
      try { var ret = document.querySelector('.qs-retry'); if (ret) ret.remove(); } catch(_){}
      // Swap the summary thinker image to the DAY'S thinker (e.g. econ d1
      // = Samuelson, not Smith). Legacy _rdSubjectSlug returns the subject
      // mascot. Preload the candidate and only swap on success; on error
      // keep the original. Socrates has no chibis/hooks/ file but does
      // have an onb-thinkers variant, so prefer that for his id.
      try {
        if (day && day.thinkerId){
          var cel = document.querySelector('#reader-content .qs-cel');
          if (cel){
            var cand = (day.thinkerId === 'socrates')
              ? './images/onb-thinkers/socrates-celebrate.png'
              : './images/chibis/hooks/' + day.thinkerId + '.png';
            var probe = new Image();
            probe.onload = function(){ try { cel.src = cand; } catch(_){} };
            probe.onerror = function(){};
            probe.src = cand;
          }
        }
      } catch(_){}
      // Patch the summary title so counts > 3 don't collapse to
      // "Perfect dialogue!" — the legacy HL table only has slots 0..3.
      try {
        var _correct = D ? (D.score | 0) : 0;
        var _total   = D ? (D.qn | 0) : 0;
        var hl = document.querySelector('#reader-content .qs-hl');
        if (hl && _total >= 1 && _correct < _total){
          var _isEn = (state && state.lang === 'en');
          var _nums = { en: ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight'],
                        he: ['אפס','תשובה נכונה אחת','שתי','שלוש','ארבע','חמש','שש','שבע','שמונה'] };
          var _word = (_correct >= 0 && _correct < 9)
            ? (_isEn ? _nums.en[_correct] : _nums.he[_correct]) : String(_correct);
          hl.innerHTML = _isEn
            ? ('<em>' + _word + '</em> correct ' + (_correct === 1 ? 'answer' : 'answers') + '!')
            : (_correct === 1 ? _word + '!' : '<em>' + _word + '</em> תשובות נכונות!');
        }
      } catch(_){}
      // Scale the medallion row so counts > 3 don't overflow the 390 px
      // viewport. Fixed 86 px tiles become a shared ~328 px budget split
      // across N with 8 px gaps.
      try {
        var _meds = document.querySelectorAll('#reader-content .qs-sum .qs-med');
        if (_meds && _meds.length > 3){
          var _row = _meds[0].parentElement;
          var _budget = 328;
          var _gap = 8;
          var _size = Math.max(44, Math.floor((_budget - (_meds.length - 1) * _gap) / _meds.length));
          if (_row){ _row.style.gap = _gap + 'px'; _row.style.flexWrap = 'nowrap'; }
          for (var _k = 0; _k < _meds.length; _k++){
            _meds[_k].style.width  = _size + 'px';
            _meds[_k].style.height = _size + 'px';
          }
        }
      } catch(_){}
    } else {
      try { document.body.classList.add('on-reader-v7'); } catch(_){}
      if (typeof window.finishDay === 'function') window.finishDay();
    }
  } catch(e) {
    try { if (typeof window.finishDay === 'function') window.finishDay(); } catch(_){}
  }
  _ctx = null; D = null; S = null;
}

// -------------------------------------------------------------------
// Step loop (ported from prototype runStep + advance)
// -------------------------------------------------------------------
async function runStep(){
  var r = ++RUN; var s = D.steps[stepI];
  try { if (window.__CORPUS_DEBUG_BUILD) window._irDebugStepI = stepI; } catch(_){}
  // Persist resume state for every step entry. Captures enough to rebuild
  // score + answered quizzes so the summary medallions and XP match an
  // uninterrupted run exactly — stepIndex, deep-open set, D.qn/D.score,
  // _scoreAdded, state.readerXP, the A answers map, and the set of
  // quiz paths that have already been answered (quiz._g).
  try {
    if (_ctx && _ctx.subject && _ctx.weekId != null && _ctx.dayId != null){
      var _rkey2 = 'ir_resume_' + _ctx.subject + '_' + _ctx.weekId + '_' + _ctx.dayId;
      var _dOpen = {};
      if (D && D.open){ for (var _o in D.open){ if (Object.prototype.hasOwnProperty.call(D.open, _o) && D.open[_o]) _dOpen[_o] = true; } }
      var _answered = {};
      if (D && D.steps){
        D.steps.forEach(function(st, _si){
          if (!st) return;
          if ((st.k === 'quiz' || st.k === 'tf' || st.k === 'tiles' || st.k === 'sort' || st.k === 'match') && st._g){
            _answered['s' + _si] = 1;
          }
          if (st.script){
            st.script.forEach(function(it, _j){
              if (it && it.quiz && it.quiz._g) _answered['s' + _si + '.scr' + _j] = 1;
            });
          }
        });
      }
      localStorage.setItem(_rkey2, JSON.stringify({
        stepIndex: stepI,
        deepOpen: _dOpen,
        qn: D ? (D.qn | 0) : 0,
        score: D ? (D.score | 0) : 0,
        scoreAdded: _scoreAdded | 0,
        readerXP: (state && typeof state.readerXP === 'number') ? state.readerXP : 0,
        A: A || {},
        answered: _answered,
        ts: Date.now()
      }));
    }
  } catch(_){}
  // Handoff kinds take immediate effect without rendering.
  if (!s || K[s.k] === K.wrap || K[s.k] === K.reward || K[s.k] === K.week || K[s.k] === K.complete){
    // Round 13 wrap behaviour: if this is a day 1-6 wrap step, append the
    // thinker's closing line (s.say) as a last bubble to the preceding
    // chat step, and save takeaways (s.items) + "going deeper" (s.more)
    // into the day's journal via _hookJournalSave. Preserved from the
    // previous engine (_wrapClosingLine + _wrapSaveJournal at ~1310-1370).
    try { await _wrapClosingAndJournal(s); } catch(_){}
    _phCap('dialogue_complete', { reader_version: 'interactive', subject: _ctx.subject, week_id: _ctx.weekId, day_id: _ctx.dayId, reason: 'complete' });
    _handoffToLegacy(_ctx.subject, _ctx.weekId, _ctx.dayId); return;
  }
  var fresh = FRESH || s._pg || (s.deep && !s._open);
  FRESH = false;
  // dialogue_page_viewed — fires once per page entry (fresh === true).
  // Matches the old engine's analytics wrap at /tmp/old-engine.js:1625.
  if (fresh){
    var pagesCt = D.steps.filter(function(x){ return !x.deep || x._open; }).length;
    _phCap('dialogue_page_viewed', { reader_version: 'interactive', step_kind: s.k, subject: _ctx.subject, week_id: _ctx.weekId, day_id: _ctx.dayId, page_index: stepI, total_pages: pagesCt });
  }
  if (fresh){ if (chat()) chat().innerHTML = ''; if (feed()) feed().scrollTop = 0; lastSp = null; lastLn = null; }
  clearFb();
  // Progress bar: pct of (position / visible step count). Clamped to
  // never go backwards — when Go Deeper flips a deep step to _open the
  // visible-step list grows, which by itself would drop the fraction and
  // snap the bar near empty. Track the max fraction seen and feed it to
  // the bar instead.
  var vis = D.steps.filter(function(x){ return !x.deep || x._open; });
  var pos = Math.max(0, vis.indexOf(s));
  var pct = 100 * (pos + 0.5) / Math.max(1, vis.length);
  if (!D._maxProgress || pct > D._maxProgress) D._maxProgress = pct;
  var pi = document.querySelector('#screen-ireader .ir-prog-fill'); if (pi) pi.style.width = Math.round(D._maxProgress) + '%';
  // Normal capitalization in the meta row — no .toUpperCase().
  var lEl = document.querySelector('#screen-ireader [data-l]'); if (lEl) lEl.textContent = (s.k==='wrap' ? _tui('summary','Summary') : clean(s.label || ''));
  var wEl = document.querySelector('#screen-ireader [data-w]'); if (wEl) wEl.textContent = clean(D.cardName && !D.finale ? D.cardName : D.who);
  // Back button: render ONLY when a back target exists. display:none
  // (not visibility:hidden) so Continue's flex:1 fills the footer on
  // step 0.
  var backEl = document.querySelector('#screen-ireader .ir-back'); if (backEl) backEl.style.display = stepI > 0 ? '' : 'none';
  setBtn('…', false);

  // Count the current page index (for bulb drain) and drain if this is a
  // page boundary and we're advancing INTO it.
  var pages = _irPagesInfo(D.steps);
  var pageIdx = 0;
  for (var pi2=0; pi2<pages.length; pi2++){ if (pages[pi2] <= stepI) pageIdx = pi2; }
  if (fresh && stepI > 0 && !s.deep) _bulbDrainPage(_ctx, pageIdx);
  if (_ctx._bulbPaywalled) return;

  try {
    if (s.deep && !s._open && s._follow){
      if (D.open[s._grp]) s._open = true;
      else { stepI++; advance(); return; }
    }
    if (s.deep && !s._open){
      var w = whoOf(D.sp);
      // Go Deeper card. Copy strings pulled from the day data when present
      // (s.deepCard), else fall back to the prototype defaults. The
      // footer row is hidden while the card is pending so the disabled
      // CTA doesn't read as broken — the card itself carries Go / Skip.
      var cardText = _goDeeperCard(s, w);
      var el = add(cardText);
      var host2 = document.getElementById('screen-ireader');
      if (host2) host2.classList.add('deep-pending');
      setBtn('Your choice', false);
      var go = await new Promise(function(res, rej){
        el.querySelector('.ir-go').onclick = function(){ r === RUN ? res(true) : rej(ABORT); };
        el.querySelector('.ir-skip').onclick = function(){ r === RUN ? res(false) : rej(ABORT); };
      });
      if (host2) host2.classList.remove('deep-pending');
      if (!go){ if (r === RUN){ stepI++; advance(); } return; }
      // Charge the bulb exactly like a new dialogue would.
      try {
        if (typeof window._bulbLevel === 'function' && typeof window._bulbDrain === 'function'
            && typeof window._isUserPaidOrTrialNow === 'function' && !window._isUserPaidOrTrialNow()){
          var cost = window.BULB_COST_PER_DIALOGUE;
          var before = window._bulbLevel();
          window._bulbDrain(cost);
          if (window._bulbLevel() <= 0){
            if (typeof window._bulbShowPaywall === 'function'){
              state.bulbResume = { subject: _ctx.subject, weekId: _ctx.weekId, dayId: _ctx.dayId, stepIndex: stepI };
              try { if (typeof saveStateLocal === 'function') saveStateLocal(); } catch(_){}
              window._bulbShowPaywall({ variant: 'empty_mid', subject: _ctx.subject, weekId: _ctx.weekId, dayId: _ctx.dayId });
              window._irClose && window._irClose('bulb_empty');
              return;
            }
          }
        }
      } catch(_){}
      s._open = true;
      if (s._grp) D.open[s._grp] = true;
      if (chat()) chat().innerHTML = '';
      lastSp = null; lastLn = null;
      setBtn('…', false);
    }
    await (K[s.k] || K.skip)(s);
    if (r === RUN){ stepI++; advance(); }
  } catch(e){
    if (e && e._handoff){
      _handoffToLegacy(_ctx.subject, _ctx.weekId, _ctx.dayId); return;
    }
    if (e !== ABORT){ console.error(LOG, 'step error', e); throw e; }
  }
}
function advance(){
  if (!D) return;
  if (stepI < D.steps.length) runStep();
  else {
    // Steps exhausted without hitting a wrap — still fire the completion
    // event and route to the legacy summary handoff.
    try { _phCap('dialogue_complete', { reader_version: 'interactive', subject: _ctx.subject, week_id: _ctx.weekId, day_id: _ctx.dayId, reason: 'complete' }); } catch(_){}
    _handoffToLegacy(_ctx.subject, _ctx.weekId, _ctx.dayId);
  }
}

// -------------------------------------------------------------------
// Go Deeper card
// -------------------------------------------------------------------
function _goDeeperCard(s, w){
  var isEn = (typeof state !== 'undefined' && state && state.lang === 'en');
  // HE body mirrors EN: "The part of <thinker>'s story most people never
  // hear." (previous HE text was the _moved variant, but no step in the
  // v2 content flags _moved — the _moved branch is removed).
  // Cost label: the app never shows a numeric bulb cost (its only
  // cost UI is "Each dialogue uses about 40% of the bulb" on the paywall
  // screen), so the Go Deeper button carries no numeric subtitle.
  var eyebrow = isEn ? 'GO DEEPER' : 'צלילה עמוקה';
  var title = clean(s.deep);
  // Use D.who (lang-hydrated day speaker name) rather than the S.CH
  // English-only table — otherwise HE readers see "החלק בסיפור של Wundt"
  // with the English thinker name interpolated into Hebrew copy.
  var whoName = (D && D.who) || (w.name || '');
  var copy = isEn
    ? ('The part of ' + whoName + "'s story most people never hear.")
    : ('החלק בסיפור של ' + whoName + ' שרוב האנשים לא שומעים.');
  var goLabel = isEn ? 'Go deeper' : 'להמשיך לעומק';
  var skip    = isEn ? 'Skip and miss it' : 'לדלג והחמיץ';
  return '<div class="ir-deep in"><span class="ir-av big"><img src="' + (w.src||'') + '" alt=""></span><small>' + eyebrow + '</small><h3>' + title + '</h3><p>' + copy + '</p><button class="ir-go">' + goLabel + '</button><button class="ir-skip">' + skip + '</button></div>';
}

// -------------------------------------------------------------------
// Pick the main speaker for the day (prototype mainSpeaker)
// -------------------------------------------------------------------
function _mainSpeaker(d){
  for (var i=0;i<d.steps.length;i++){
    var s = d.steps[i];
    if (s.script){
      for (var j=0;j<s.script.length;j++){
        var it = s.script[j];
        if (it.s && !OTHER.has(it.s)) return it.s;
      }
    }
  }
  var prefix = (d.home || '').split('-')[0];
  return Object.keys(S.CH).find(function(k){ return (S.CH[k].i || '').startsWith(prefix); }) || Object.keys(S.CH)[0];
}

// -------------------------------------------------------------------
// Subject table (chibi key → name + image slug). Kept minimal for pilot;
// extended per-subject by _buildSubjectTable() below.
// -------------------------------------------------------------------
function _buildSubjectTable(subject){
  // CH: key -> { n: display name, i: default img slug }
  if (subject === 'philosophy'){
    return {
      key: 'philosophy', name: 'Philosophy', face: false,
      CH: {
        soc:   { n: 'Socrates',        i: 'soc-curious' },
        plato: { n: 'Plato',           i: 'plato-curious' },
        rus:   { n: 'Bertrand Russell',i: 'russell-curious' },
        witt:  { n: 'Wittgenstein',    i: 'wittgenstein-curious' },
        marc:  { n: 'Marcus Aurelius', i: 'marcus-curious' },
        friend:{ n: 'A friend',        i: 'friend-talk' },
        critic:{ n: 'The critic',      i: 'critic' },
        laches:{ n: 'Laches',          i: 'laches-confused' },
        nicias:{ n: 'Nicias',          i: 'nicias-confused' },
      },
      PATCH: (window.IR_QUIZ_PATCH || {}),
    };
  }
  if (subject === 'psychology'){
    return {
      key: 'psychology', name: 'Psychology', face: false,
      CH: {
        wundt:  { n: 'Wundt',   i: 'wundt-curious' },
        james:  { n: 'James',   i: 'james-curious' },
        freud:  { n: 'Freud',   i: 'freud-curious' },
        jung:   { n: 'Jung',    i: 'jung-curious' },
        skinner:{ n: 'Skinner', i: 'skinner-curious' },
        rogers: { n: 'Rogers',  i: 'rogers-curious' },
        friend: { n: 'A friend',i: 'friend-talk' },
        critic: { n: 'The critic', i: 'friend-argue' },
      },
      PATCH: (window.IR_QUIZ_PATCH || {}),
    };
  }
  // economics
  return {
    key: 'economics', name: 'Economics', face: false,
    CH: {
      samuelson:{ n: 'Samuelson', i: 'samuelson-curious' },
      smith:    { n: 'Smith',     i: 'smith-curious' },
      marx:     { n: 'Marx',      i: 'marx-curious' },
      keynes:   { n: 'Keynes',    i: 'keynes-curious' },
      friedman: { n: 'Friedman',  i: 'friedman-curious' },
      sen:      { n: 'Sen',       i: 'sen-curious' },
      friend:   { n: 'A friend',  i: 'friend-talk' },
      critic:   { n: 'The critic',i: 'friend-talk' },
    },
    PATCH: (window.IR_QUIZ_PATCH || {}),
  };
}

// -------------------------------------------------------------------
// Host build + public API
// -------------------------------------------------------------------
function _buildHost(subject){
  var el = document.getElementById('screen-ireader');
  if (!el){
    el = document.createElement('div');
    el.id = 'screen-ireader';
    document.body.appendChild(el);
  }
  el.className = 'active subj-' + subject;
  // Header: X · progress bar · bulb. No XP / star pill.
  // Meta row: section label (left) · thinker (right).
  // Feed: chat scroller + "more below" chevron.
  // Footer: Back (removed when not applicable) + Continue.
  // Feedback panel: absolute child of ir-feedwrap, hidden until a quiz
  //   resolves. Not the app's #modal-quiz-feedback — IR-local so no
  //   closeQuizFeedbackModal side-effect fires inside IR's state.
  el.innerHTML = [
    '<div class="ir-app">',
      '<div class="ir-reader">',
        '<div class="ir-top">',
          '<button class="ir-x" aria-label="Close">&#10005;</button>',
          '<div class="ir-prog"><div class="ir-prog-track"><div class="ir-prog-fill"></div></div></div>',
          '<span class="cb-reader-bulb" id="cb-reader-bulb" role="button" tabindex="0" aria-label="Your bulb"></span>',
        '</div>',
        '<div class="ir-meta"><span data-l></span><span data-w></span></div>',
        '<div class="ir-feedwrap">',
          '<div class="ir-feed" id="ir-feed"><div class="ir-chat" id="ir-chat"></div></div>',
          '<button class="ir-below" id="ir-below" hidden aria-label="More below">&#8595;</button>',
          '<section id="ir-fb-panel" hidden role="dialog" aria-live="polite">',
            '<div class="fb-head"><span class="fb-ic" aria-hidden="true"></span><span class="fb-title"></span><span class="fb-xp" hidden></span></div>',
            '<div class="fb-body"></div>',
            '<button type="button" class="fb-why" hidden></button>',
            '<div class="fb-expl" hidden></div>',
            '<button type="button" class="fb-cta"></button>',
          '</section>',
        '</div>',
        '<div class="ir-foot">',
          '<div class="ir-frow">',
            '<button class="ir-back" aria-label="Back" style="display:none">&#8592;</button>',
            '<button class="ir-btn" id="ir-btn" disabled>…</button>',
          '</div>',
        '</div>',
      '</div>',
    '</div>'
  ].join('');
  el.style.display = '';
  try { document.body.classList.add('on-ireader'); } catch(_){}
  // belt + braces: empty any stale legacy btn-bar content
  try { var bb = document.getElementById('reader-btn-bar'); if (bb){ bb.style.display='none'; bb.innerHTML=''; } } catch(_){}
  // hide every other screen-* div
  try { document.querySelectorAll('[id^="screen-"]').forEach(function(x){ if (x.id !== 'screen-ireader') x.style.display='none'; }); } catch(_){}
  // Wrap the reader-bulb renderer so every subsequent call (paid-trial
  // flip, drain-level update, bulb-sheet close rebuild) re-applies the
  // subject tint while IR is open. Must wrap BEFORE the first render.
  try { _irWrapBulbRenderer(); } catch(_){}
  // Mount the bulb (paid or free variant per _cbShouldShowPaidBulb).
  try { if (typeof window._cbRenderReaderBulb === 'function') window._cbRenderReaderBulb(); } catch(_){}
  // Belt + braces: the wrapper also tints, but in case the wrap failed
  // to install (missing renderer at init), tint directly here too.
  try { _irTintBulbBase(subject); } catch(_){}
  // Standalone text-size control (+ over −, floats right). Lives on
  // body so it's not torn down with IR DOM between opens.
  try { _irMountTsControl(); } catch(_){}
  // X button, back button
  // X must always close IR — mid-typing, panel open, Go Deeper card,
  // exercises. iOS webkit routes the first tap in a focused textarea to
  // blur rather than the X's click handler, so listen to both pointerup
  // and click, blur any focused control, raise z-index above every
  // overlay, and call _irClose regardless of app state.
  (function(){
    var xBtn = el.querySelector('.ir-x');
    if (!xBtn) return;
    xBtn.style.position = 'relative';
    xBtn.style.zIndex = '10000';
    function doClose(e){
      try { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); } catch(_){}
      try { if (document.activeElement && typeof document.activeElement.blur === 'function') document.activeElement.blur(); } catch(_){}
      _irHaptic('nav');
      try { window._irClose && window._irClose('user_leave'); } catch(_){}
    }
    xBtn.addEventListener('pointerup', doClose, { capture: true });
    xBtn.addEventListener('click', doClose, { capture: true });
  })();
  var backBtn = el.querySelector('.ir-back');
  backBtn.onclick = function(){
    _irHaptic('nav');
    if (!D) return;
    var k = stepI - 1;
    while (k > 0 && D.steps[k].deep && !D.steps[k]._open) k--;
    while (k > 0 && !D.steps[k]._pg) k--;
    stepI = Math.max(0, k);
    FRESH = true; runStep();
  };
  var fd = el.querySelector('#ir-feed');
  fd.addEventListener('scroll', below, { passive: true });
  el.querySelector('#ir-below').onclick = function(){ fd.scrollTo({ top: fd.scrollHeight, behavior: 'smooth' }); };
  try { el.dir = (state && state.lang === 'he') ? 'rtl' : 'ltr'; } catch(_){}
  return el;
}

// Swap the mounted bulb's base rects (the screw cap) to the subject
// accent. The rest of the bulb SVG — body gradient, lightning bolt,
// outer stroke — stays exactly as _cbBuildBulbSvg (free) or
// _cbBuildPaidBulbSvg (paid/trial) paints it, so any future change to
// the shared asset flows through here untouched.
var _IR_SUBJECT_TINT = {
  philosophy: '#7B4FD4',
  psychology: '#E8853A',
  economics:  '#2F6FDB',
};
function _irTintBulbBase(subject){
  var host = document.getElementById('cb-reader-bulb');
  if (!host) return;
  var svg = host.querySelector('svg');
  if (!svg) return;
  var tint = _IR_SUBJECT_TINT[subject] || '#7B4FD4';
  // Only the two base rects in both bulb SVGs carry rx="5".
  svg.querySelectorAll('rect[rx="5"]').forEach(function(r){ r.setAttribute('fill', tint); });
}
// Wrap window._cbRenderReaderBulb so any re-render (level change,
// paid-trial transition, etc.) re-applies the IR tint while IR is
// active. The wrap runs once per page load; the on-ireader body-class
// guard makes it a no-op outside IR so the regular reader paints the
// original base color.
var _irBulbWrapped = false;
function _irWrapBulbRenderer(){
  if (_irBulbWrapped) return;
  if (typeof window._cbRenderReaderBulb !== 'function') return;
  var orig = window._cbRenderReaderBulb;
  window._cbRenderReaderBulb = function(){
    var r = orig.apply(this, arguments);
    try {
      if (document.body && document.body.classList.contains('on-ireader') && _ctx && _ctx.subject){
        _irTintBulbBase(_ctx.subject);
      }
    } catch(_){}
    return r;
  };
  _irBulbWrapped = true;
}

// Mount the IR text-size control once. Two 44 px round buttons,
// stacked +/-, fixed to the right edge, vertically centered. Idle
// opacity .3, touched opacity 1, fades back after 1.5 s. Drives
// changeTextSize so the regular reader's --text-scale + persisted
// corpus_text_size setting stay the single source of truth.
var _irTsFadeT = null;
function _irMountTsControl(){
  if (document.getElementById('ir-ts')) return;
  var box = document.createElement('div');
  box.id = 'ir-ts';
  // Stroke-only SVG icons — 22 × 22, 3.2 stroke, round caps.
  var plus  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var minus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
  box.innerHTML =
    '<button type="button" id="ir-ts-plus" aria-label="Increase text size">' + plus + '</button>' +
    '<button type="button" id="ir-ts-minus" aria-label="Decrease text size">' + minus + '</button>';
  document.body.appendChild(box);
  function wake(){
    box.classList.add('on');
    if (_irTsFadeT) clearTimeout(_irTsFadeT);
    _irTsFadeT = setTimeout(function(){ box.classList.remove('on'); }, 1500);
  }
  function tap(dir){
    _irHaptic('answer');
    try { if (typeof window.changeTextSize === 'function') window.changeTextSize(dir); }
    catch(_){}
    wake();
  }
  box.querySelector('#ir-ts-plus').onclick  = function(){ tap(1); };
  box.querySelector('#ir-ts-minus').onclick = function(){ tap(-1); };
  box.addEventListener('pointerdown', wake, { passive: true });
  box.addEventListener('touchstart',  wake, { passive: true });
}

window._irOpen = function(subject, weekId, dayId, opts){
  _injectCss();
  opts = opts || {};
  var data = window['INTERACTIVE_' + subject.toUpperCase() + '_CH1'];
  if (!data || !data.days){ console.warn(LOG, 'no data for', subject); throw new Error('no-interactive-data'); }
  var dayIdx = Math.max(0, (dayId|0) - 1);
  if (!data.days[dayIdx] || !Array.isArray(data.days[dayIdx].steps) || !data.days[dayIdx].steps.length){
    console.warn(LOG, 'day missing', subject, dayIdx);
    throw new Error('no-interactive-data');
  }
  // Hydrate HE-primary content through the strings table so EN users see
  // the EN overrides and HE users see the raw strings.
  var lang = (typeof state !== 'undefined' && state && state.lang) || 'he';
  var dayData = _buildDay(subject, dayIdx, lang);
  if (!dayData || !dayData.steps || !dayData.steps.length){
    console.warn(LOG, 'build day failed', subject, dayIdx);
    throw new Error('no-interactive-data');
  }
  _buildHost(subject);
  // Match the regular reader state fields finishDay / dialogue_abandoned expect.
  try { state.currentWeek = weekId; state.currentDay = dayId; state.currentSection = 0; } catch(_){}
  try { state.readerXP = 0; state.correctInRow = 0; state.dayQuizResults = {}; } catch(_){}
  S = _buildSubjectTable(subject);
  D = { t: dayData.t, who: dayData.who, home: dayData.home, card: dayData.card, cardName: dayData.cardName, steps: dayData.steps.map(function(s){ return Object.assign({}, s); }), idx: dayIdx, open: {} };
  D.steps = _applyMoves(subject, dayIdx, D.steps);
  _paginate(D.steps);
  D.sp = _mainSpeaker(D); D.score = 0; D.qn = 0;
  A = {}; _ctx = { subject: subject, weekId: weekId, dayId: dayId, _bulbPlan: null };
  try { if (window._irFast) window._ctx = _ctx; } catch(_){}
  try { window._ctx = _ctx; } catch(_){}
  // Harness hook (debug builds only): expose the hydrated day so tests can
  // click correct quiz options without re-hydrating the content separately.
  try { if (window.__CORPUS_DEBUG_BUILD) window._irDebugD = D; } catch(_){}
  _xpAdded = 0; _scoreAdded = 0;
  stepI = 0; FRESH = true;
  // Resume: if we were paywalled mid-dialogue and the user restored, jump back.
  try {
    var br = state.bulbResume;
    if (br && br.subject === subject && br.weekId === weekId && br.dayId === dayId){
      stepI = Math.min(br.stepIndex || 0, D.steps.length - 1);
      state.bulbResume = null;
      _saveAnswers();
    }
  } catch(_){}
  // Mid-dialogue / mid-Go-Deeper resume via localStorage. Survives X,
  // app background and kill. On restore we jump straight to the saved
  // stepIndex and re-open any Go Deeper group the user had opened, so
  // XP + bulb aren't re-awarded or re-charged (we don't replay earlier
  // steps, we skip to where the user left off).
  try {
    var _rkey = 'ir_resume_' + subject + '_' + weekId + '_' + dayId;
    var _raw = localStorage.getItem(_rkey);
    if (_raw){
      var _r = JSON.parse(_raw);
      if (_r && typeof _r.stepIndex === 'number' && _r.stepIndex > 0 && _r.stepIndex < D.steps.length){
        stepI = _r.stepIndex;
        if (_r.deepOpen && typeof _r.deepOpen === 'object'){
          for (var _gk in _r.deepOpen){ if (Object.prototype.hasOwnProperty.call(_r.deepOpen, _gk)) D.open[_gk] = true; }
          D.steps.forEach(function(st){ if (st && st.deep && st._grp && D.open[st._grp]) st._open = true; });
        }
        // Restore score + XP + answered flags so the summary matches an
        // uninterrupted run and no XP / bulb cost is re-awarded.
        if (typeof _r.qn === 'number') D.qn = _r.qn | 0;
        if (typeof _r.score === 'number') D.score = _r.score | 0;
        if (typeof _r.scoreAdded === 'number') _scoreAdded = _r.scoreAdded | 0;
        if (typeof _r.readerXP === 'number'){ try { state.readerXP = _r.readerXP | 0; } catch(_){} _xpAdded = _r.readerXP | 0; }
        if (_r.A && typeof _r.A === 'object') A = Object.assign(A || {}, _r.A);
        if (_r.answered && typeof _r.answered === 'object'){
          var _ans = _r.answered;
          D.steps.forEach(function(st, _si){
            if (!st) return;
            if (_ans['s' + _si]) st._g = 1;
            if (st.script){
              st.script.forEach(function(it, _j){
                if (it && it.quiz && _ans['s' + _si + '.scr' + _j]) it.quiz._g = 1;
              });
            }
          });
        }
      }
    }
  } catch(_){}
  // SPEC: in the IR arm, no hook mechanism changes the flow. The old
  // engine's "teaser pre-answered step 0" (if state.hookAnswers already
  // held an answer for step 0's ask key, skip step 0 and start at step 1)
  // is removed. Every IR run starts at step 0 and the user answers the
  // opening ask inside the IR engine.
  // Debug jump: honor opts.step for Playwright matrix tests. Clamped to
  // the day's step range. Preserved from /tmp/old-engine.js:1693.
  try {
    if (opts && typeof opts.step === 'number' && isFinite(opts.step) && opts.step >= 0){
      stepI = Math.min(opts.step, Math.max(0, D.steps.length - 1));
    }
  } catch(_){}
  runStep();
};

window._irClose = function(reason){
  // dialogue_abandoned fires when the user exits before completion.
  // Matches the old engine's analytics wrap at /tmp/old-engine.js:1650.
  // 'bulb_empty' is not an abandonment — the paywall drives the next
  // action — so skip the event in that case.
  try {
    if (_ctx && reason !== 'bulb_empty'){
      var pagesCt = D ? D.steps.filter(function(x){ return !x.deep || x._open; }).length : 0;
      _phCap('dialogue_abandoned', { reader_version: 'interactive', subject: _ctx.subject, week_id: _ctx.weekId, day_id: _ctx.dayId, page_index: stepI, total_pages: pagesCt });
    }
  } catch(_){}
  var el = host();
  if (el){ el.classList.remove('active'); el.style.display = 'none'; }
  try { document.body.classList.remove('on-ireader'); } catch(_){}
  try { var bb = document.getElementById('reader-btn-bar'); if (bb){ bb.style.display=''; bb.innerHTML=''; } } catch(_){}
  try { document.querySelectorAll('[id^="screen-"]').forEach(function(x){ if (x.id!=='screen-ireader') x.style.display=''; }); } catch(_){}
  try { if (typeof goHome === 'function') goHome(); } catch(_){}
  _ctx = null; D = null; S = null;
};

// Debug helper for harnesses.
try {
  window._irJumpToStep = function(n){ if (!D || !D.steps || n < 0 || n >= D.steps.length) return; stepI = n; FRESH = true; runStep(); };
} catch(_){}

})();
