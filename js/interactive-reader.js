/* === Interactive Reader (lifted engine) ===
 * Rewritten 2026-12-08. Engine lifted from prototypes/econ-ch1.html (base) +
 * prototypes/psy-ch1.html + prototypes/phil-ch1.html. CSS scoped under
 * #screen-ireader. Data walked from window.INTERACTIVE_<SUBJECT>_CH1 with
 * {tmpl}/{cond}/{fn} compiled into functions the engine's v() can call.
 * Images resolved to images/interactive/<subject>/<key>.webp.
 *
 * The engine is intentionally close to verbatim. Divergences from the prototype
 * are limited to:
 *   - _runEngine wraps the body in a function, so $ / $$ / phone are passed in.
 *   - home() is replaced with ctx.onFinish() — no "day path" screen here.
 *   - nextStep / render are wrapped for analytics + bulb drain.
 *   - The MutationObserver for back-button scaffolding is scoped to #ir-phone.
 *   - Modal #stay / #leave bind to ctx.onFinish via the x-out flow.
 */
(function(){
  'use strict';
  var LOG='[IR]';
  var _cssInjected=false, _ctx=null;

  window._interactiveEnabled=function(subject,weekId){
    if(!subject||weekId!==1)return false;
    if(subject!=='philosophy'&&subject!=='psychology'&&subject!=='economics')return false;
    try{if(localStorage.getItem('_corpus_interactive')==='1')return true}catch(_){}
    try{if(window.posthog&&typeof posthog.getFeatureFlag==='function'){if(posthog.getFeatureFlag('interactive-ch1')==='test')return true}}catch(_){}
    return false;
  };
  window._debugInteractive=function(on,opts){
    try{if(on)localStorage.setItem('_corpus_interactive','1');else localStorage.removeItem('_corpus_interactive')}catch(_){}
    console.log(LOG,'flag =',on?'ON':'OFF');
    if(opts&&opts.goTo&&typeof window.openReader==='function'){
      try{if(opts.goTo.subject&&typeof window.setSubject==='function')window.setSubject(opts.goTo.subject);
        window.openReader(opts.goTo.weekId||1,opts.goTo.dayId||1);}catch(e){console.warn(LOG,'goTo failed',e);}
    }
  };

  function _phCap(evt,props){
    // Auto-stamp A/B variant on every IR event so dashboards can slice
    // IR vs regular-reader paths uniformly. The IR engine only runs on
    // the interactive arm so this is deterministically 'interactive',
    // but we read it through _irResolveVariant so a lock reflects the
    // actual assignment_source (flag / debug / timeout) accurately.
    try{
      var _p = props || {};
      if(typeof window._irResolveVariant==='function' && _p.subject){
        var v = window._irResolveVariant(_p.subject);
        if(v && v.variant && _p.variant==null) _p.variant = v.variant;
        if(v && v.source  && _p.assignment_source==null) _p.assignment_source = v.source;
      }
      if(typeof window._phCapture==='function')window._phCapture(evt,_p);
      else if(window.posthog&&typeof posthog.capture==='function')posthog.capture(evt,_p);
    }catch(_){}
  }
  function _answersFor(subject,dayIdx){
    // One answer object per subject+chapter (not per day) so the day-7 week
    // recap can read day 1–6 answers. The `dayIdx` arg is kept for API
    // compatibility but unused. On first access we migrate any pre-existing
    // per-day `<subject>:ch1:d<N>` buckets by merging them into `<subject>:ch1`
    // and then deleting the stale keys.
    try{if(typeof state==='undefined'||!state)return {};
      state.hookAnswers=state.hookAnswers||{};
      state.hookAnswers._interactive=state.hookAnswers._interactive||{};
      var ns=state.hookAnswers._interactive;
      var k=subject+':ch1';
      ns[k]=ns[k]||{};
      // Migrate legacy per-day keys.
      var prefix=k+':d';
      Object.keys(ns).forEach(function(oldK){
        if(oldK.indexOf(prefix)!==0)return;
        var payload=ns[oldK];
        if(payload&&typeof payload==='object'){
          for(var p in payload)if(Object.prototype.hasOwnProperty.call(payload,p)){
            if(!(p in ns[k]))ns[k][p]=payload[p];
          }
        }
        delete ns[oldK];
      });
      return ns[k];}catch(_){return {}}
  }
  function _saveAnswers(){try{if(typeof window.saveStateLocal==='function')saveStateLocal()}catch(_){}}

  // --- match mirroring --------------------------------------------------
  // The IR ch1 asks don't share keys or option indices with the production
  // hook table (content/hooks-psy-eco.js), so computeThinkerMatch — which
  // iterates state.hookAnswers keyed by production askKey — would see zero
  // tagged touches from an interactive-arm user. _mirrorPsyAsk maps the
  // approved subset of IR psychology asks onto the production shape so
  // both arms can produce a first match.
  //
  // Approved mapping (round 2026-12-20):
  //   d0 (Wundt)  hook1 → psy_measure   { 0→0, 1→2, 2→1 }  (clean trichotomy)
  //   d1 (James)  mind  → psy_stream    { 0→0, 1→1, 2→null }  (IR[2] "didn't notice" has no mirror)
  //   d2 (Freud)  auto  → psy_aware     { 0→0, 1→1, 2→2 }  (clean on ends, fuzzy middle)
  //
  // NOT MAPPED and intentionally so: IR d1 stream picker (no option index),
  // IR d3 myth, IR d3 arch, IR d5 love (semantic mismatch with psy_story /
  // psy_told). IR d4 Skinner has no ask at all.
  //
  // TODO — expand when Skinner, Rogers or Jung get match content: add
  // tagged psy_phone/psy_drive-equivalent asks to IR d4/d5, and a tagged
  // arch-or-myth ask to IR d3 that lines up with a production key. Without
  // those, the interactive arm under-represents those three thinkers in
  // match outputs (acceptable per decision log; excluded from A/B readouts).
  var _PSY_MIRROR = {
    hook1: { prod: 'psy_measure', map: [0, 2, 1] },
    mind:  { prod: 'psy_stream',  map: [0, 1, null] },
    auto:  { prod: 'psy_aware',   map: [0, 1, 2] },
  };
  function _mirrorPsyAsk(subject, dayId, irKey, irIndex, irOptLabel, written) {
    try {
      if (subject !== 'psychology') return;
      if (typeof state === 'undefined' || !state) return;
      var m = _PSY_MIRROR[irKey];
      if (!m) return;
      state.hookAnswers = state.hookAnswers || {};
      // Write-in path: store a text-only entry with i:-1 / written:true.
      // Production untagged entries never carry a lean so this is a no-op
      // for match scoring; keep it anyway so the opening-chat journal and
      // other hookAnswer-consuming surfaces see a real entry.
      if (written) {
        state.hookAnswers[m.prod] = {
          i: -1, text: String((irOptLabel && irOptLabel[1]) || irOptLabel || ''),
          written: true, day: '1-' + dayId, at: new Date().toISOString(),
        };
        _saveAnswers(); return;
      }
      var prodIdx = m.map[irIndex];
      if (prodIdx == null) return; // IR option has no clean prod equivalent
      // Resolve the production option label so the journal + ask-recall
      // callback surfaces have readable text to show. HOOK_OPTIONS keys
      // are the single source of truth for display strings.
      var optLabel = '';
      try {
        var prodOpts = (window.HOOK_OPTIONS && window.HOOK_OPTIONS[m.prod]) || null;
        if (prodOpts && prodOpts[prodIdx]) {
          var isEn = (state.lang === 'en');
          optLabel = String((isEn ? prodOpts[prodIdx].en : prodOpts[prodIdx].he) || '');
        }
      } catch (_) {}
      state.hookAnswers[m.prod] = {
        i: prodIdx, text: optLabel, written: false,
        day: '1-' + dayId, at: new Date().toISOString(),
      };
      _saveAnswers();
    } catch (e) {
      try { console.warn('[IR] _mirrorPsyAsk failed', e); } catch (_) {}
    }
  }

  // -------------------- CSS --------------------
  var _CSS="/* host — IR is a screen in the stack, not an overlay. See CLAUDE.md z-index map: regular screens carry no z-index, they rely on body class toggles + display. IR follows the same model, with body.on-ireader hiding topbar/bottom-nav/stats so it fills the viewport without painting over higher-priority layers (modals, celebration queue, status bar). Prior z:1000 broke the z-role contract. */\n#screen-ireader{position:fixed !important;inset:0 !important;display:none;flex-direction:column;overflow:hidden;background:#fff;padding:0;}\n#screen-ireader.active{display:flex;}\nbody.on-ireader .topbar,body.on-ireader #topbar,body.on-ireader .corpus-topbar,body.on-ireader #corpus-topbar,body.on-ireader .stats-subheader,body.on-ireader .stats-subheader-legacy,body.on-ireader .bottom-nav,body.on-ireader .drawer-toggle-btn,body.on-ireader .reader-topbar,body.on-ireader .hv-subject-sheet,body.on-ireader #reader-btn-bar,body.on-ireader .reader-btn-bar,body.on-ireader #section-dots{display:none !important;}\n#screen-ireader .phone{width:100%;height:100%;max-height:none;min-height:0;border-radius:0;box-shadow:none;background:#fff;position:relative;overflow:hidden;isolation:isolate;}\n#screen-ireader{color-scheme:light;--p:#E8853A;--pd:#C0631E;--pl:#FFF3E8;--pl2:#FFE8D4;--ink:#3B1F0E;--body:#5C4636;--mut:#B38B6D;--line:#F0E2D6;--ok:#58CC02;--okd:#46A302;--okbg:#E9FBD9;--okt:#2E7D0F;--no:#E5533D;--nod:#A83A2A;--nobg:#FFF1EE;--not:#B3261E;--gold:#FFC93C;--goldd:#B88A00}\n#screen-ireader *{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}\n#screen-ireader,#screen-ireader{height:100%}\n#screen-ireader{margin:0;background:#fff;font:16px/1.5 Rubik,Nunito,system-ui,sans-serif;color:var(--ink);padding:0;overflow-x:clip}\n#screen-ireader .cap{display:none}\n#screen-ireader .cap small{display:block;font-weight:700;color:var(--mut);font-size:13px}\n\n@media(max-width:520px){#screen-ireader{padding:0}\n#screen-ireader .cap{display:none}\n#screen-ireader .phone{width:100%;height:100vh;height:100dvh;max-height:none;min-height:0;border-radius:0;box-shadow:none}\n}\n#screen-ireader .view{position:absolute;inset:0;display:flex;flex-direction:column;background:#fff}\n#screen-ireader .view.enter{animation:vin .42s cubic-bezier(.2,.8,.2,1) both}\n#screen-ireader .view.leave{animation:vout .3s ease both;pointer-events:none}\n@keyframes vin{from{transform:translateX(36px);opacity:0}to{transform:none;opacity:1}}\n@keyframes vout{to{transform:translateX(-36px);opacity:0}}\n#screen-ireader button{font-family:inherit}\n#screen-ireader :focus-visible{outline:3px solid var(--gold);outline-offset:2px}\n#screen-ireader .top{padding:calc(14px + env(safe-area-inset-top)) 18px 0;flex:none;position:relative;z-index:3;background:inherit}\n#screen-ireader .bar{display:flex;align-items:center;gap:10px}\n#screen-ireader .x{width:44px;height:44px;margin-left:-10px;border:0;background:none;font-size:22px;color:#C4A894;cursor:pointer;border-radius:12px}\n#screen-ireader .prog{flex:1;height:14px;border-radius:8px;background:#F7ECE3;overflow:hidden;position:relative}\n#screen-ireader .prog i{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(90deg,#F5A86A,var(--p));border-radius:8px;transition:width .6s cubic-bezier(.3,1.4,.5,1)}\n#screen-ireader .prog i::after{content:\"\";position:absolute;left:8px;right:8px;top:3px;height:4px;border-radius:3px;background:rgba(255,255,255,.35)}\n#screen-ireader .xpill{display:flex;align-items:center;gap:4px;background:#FFF6E0;color:var(--goldd);font-weight:900;font-size:14px;border-radius:999px;padding:4px 10px;min-width:62px;justify-content:center;transition:transform .2s}\n#screen-ireader .xpill.bump{animation:bump .5s}\n@keyframes bump{40%{transform:scale(1.25)}}\n#screen-ireader .sub{display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;color:var(--mut);margin-top:6px;letter-spacing:.3px}\n#screen-ireader .main{flex:1;overflow-y:auto;overflow-x:hidden;padding:12px 18px 24px;scroll-behavior:smooth;position:relative}\n#screen-ireader .foot{flex:none;padding:14px 18px calc(22px + env(safe-area-inset-bottom));border-top:1px solid #F1EDF8;background:#fff;position:relative;z-index:3}\n#screen-ireader .view.dark .foot:not(.ok):not(.no){background:#1a120c;border-color:#33241a}\n#screen-ireader .foot.ok{background:var(--okbg);border-color:transparent;animation:up .35s cubic-bezier(.2,.9,.3,1.2)}\n#screen-ireader .foot.no{background:var(--nobg);border-color:transparent;animation:up .35s cubic-bezier(.2,.9,.3,1.2)}\n@keyframes up{from{transform:translateY(40px)}}\n#screen-ireader .fbt{font-weight:900;font-size:1.0588em;display:flex;justify-content:space-between;align-items:center;gap:10px}\n#screen-ireader .fbt .ic{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#fff;margin-right:8px;font-size:0.9412em}\n#screen-ireader .foot.ok .fbt{color:var(--okt)}\n#screen-ireader .foot.no .fbt{color:var(--not)}\n#screen-ireader .fbx{font-size:0.8529em;line-height:1.45;margin:6px 0 12px}\n#screen-ireader .foot.ok .fbx{color:#2E5D14}\n#screen-ireader .foot.no .fbx{color:#7A2E22}\n#screen-ireader .btn{width:100%;border:0;border-radius:16px;padding:15px;font-weight:900;font-size:0.9412em;letter-spacing:1px;color:#fff;background:var(--p);box-shadow:0 5px 0 var(--pd);cursor:pointer;min-height:54px;transition:transform .08s,box-shadow .08s,background .2s}\n#screen-ireader .btn:active:not([disabled]){transform:translateY(4px);box-shadow:0 1px 0 var(--pd)}\n#screen-ireader .btn[disabled]{background:#F7ECE3;color:#D6BBA6;box-shadow:0 5px 0 #EADBCD;cursor:default}\n#screen-ireader .foot.ok .btn{background:var(--ok);box-shadow:0 5px 0 var(--okd)}\n#screen-ireader .foot.no .btn{background:var(--no);box-shadow:0 5px 0 var(--nod)}\n#screen-ireader .btn.gold{background:var(--gold);color:var(--ink);box-shadow:0 5px 0 var(--goldd)}\n#screen-ireader .ghost{display:block;width:100%;margin-top:8px;border:0;background:none;font-weight:800;font-size:0.8824em;color:var(--mut);cursor:pointer;min-height:40px}\n#screen-ireader h2{font-size:1.3529em;line-height:1.22;margin:6px 0 12px;font-weight:900;text-wrap:balance}\n#screen-ireader h2 em{font-style:normal;color:var(--p)}\n#screen-ireader h3{font-size:1.0882em;line-height:1.3;margin:16px 0 4px;font-weight:900}\n#screen-ireader p{margin:8px 0;color:var(--body);font-size:0.9706em}\n#screen-ireader .lead{color:var(--p);font-weight:900;font-size:1.0294em;margin-top:12px;line-height:1.35}\n#screen-ireader .tag{display:inline-block;background:var(--pl2);color:var(--p);font-weight:900;font-size:0.6471em;letter-spacing:1.4px;padding:5px 10px;border-radius:8px}\n#screen-ireader .tag.src{background:#FFF6E0;color:#B8860B}\n#screen-ireader .note{font-size:0.7353em;color:var(--mut);font-weight:700;margin-top:6px}\n#screen-ireader .fade{animation:fin .45s ease both}\n@keyframes fin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\n#screen-ireader .th{display:flex;gap:10px;align-items:flex-end;margin:2px 0 12px}\n#screen-ireader .th .ch{height:104px;flex:none;transform-origin:50% 100%;animation:breathe 3.2s ease-in-out infinite}\n@keyframes breathe{50%{transform:scaleY(1.025) scaleX(.99)}}\n#screen-ireader .bub{flex:1;border:2px solid var(--line);border-radius:20px 20px 20px 6px;padding:12px 14px;font-weight:800;font-size:0.9706em;line-height:1.35;background:#fff;align-self:center;position:relative;animation:fin .4s .1s ease both}\n#screen-ireader .opt{display:flex;gap:12px;align-items:center;width:100%;text-align:left;border:2px solid var(--line);border-radius:16px;padding:13px 15px;font-weight:800;font-size:0.9412em;line-height:1.3;color:var(--ink);margin-top:10px;box-shadow:0 4px 0 var(--line);background:#fff;cursor:pointer;transition:transform .1s,box-shadow .1s,border-color .15s,background .15s;animation:fin .4s ease both}\n#screen-ireader .opt:active:not([disabled]){transform:translateY(3px);box-shadow:0 1px 0 var(--line)}\n#screen-ireader .opt .k{flex:none;width:30px;height:30px;border:2px solid var(--line);border-radius:9px;display:grid;place-items:center;font-size:0.7647em;color:var(--mut);transition:.15s}\n#screen-ireader .opt .e{font-size:1.2941em;flex:none}\n#screen-ireader .opt.sel{border-color:var(--p);background:var(--pl);box-shadow:0 4px 0 var(--p);animation:pick .3s}\n#screen-ireader .opt.sel .k{border-color:var(--p);color:var(--p)}\n#screen-ireader .opt.ok{border-color:var(--ok);background:var(--okbg);box-shadow:0 4px 0 var(--ok);animation:pick .35s}\n#screen-ireader .opt.ok .k{background:var(--ok);border-color:var(--ok);color:#fff}\n#screen-ireader .opt.no{border-color:var(--no);background:var(--nobg);box-shadow:0 4px 0 var(--no);animation:shake .45s}\n#screen-ireader .opt.no .k{background:var(--no);border-color:var(--no);color:#fff}\n#screen-ireader .opt.dim{opacity:.55}\n#screen-ireader .opt[disabled]{cursor:default}\n@keyframes pick{40%{transform:scale(1.03)}}\n@keyframes shake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}\n#screen-ireader .row2{display:flex;gap:10px}\n#screen-ireader .row2 .opt{justify-content:center;text-align:center}\n#screen-ireader .chat{display:flex;flex-direction:column;gap:7px;margin-top:6px}\n#screen-ireader .ln{display:flex;gap:8px;align-items:flex-end;animation:pop .38s cubic-bezier(.2,.9,.3,1.3) both}\n#screen-ireader .ln .av{height:52px;flex:none;width:44px;object-fit:contain;object-position:bottom}\n#screen-ireader .ln .av.hid{visibility:hidden}\n#screen-ireader .msg{max-width:262px;background:var(--pl);border-radius:20px 20px 20px 6px;padding:10px 14px;font-weight:700;font-size:0.9412em;line-height:1.4;color:var(--ink)}\n#screen-ireader .ln.me{justify-content:flex-end}\n#screen-ireader .ln.me .msg{background:var(--p);color:#fff;border-radius:20px 20px 6px 20px}\n#screen-ireader .who{font-size:0.6471em;font-weight:900;letter-spacing:1.2px;margin:8px 0 -3px 52px;animation:fin .3s both}\n#screen-ireader .typing{display:inline-flex;gap:5px;padding:14px 16px}\n#screen-ireader .typing span{width:8px;height:8px;border-radius:50%;background:#D3A584;animation:dot 1.1s infinite}\n#screen-ireader .typing span:nth-child(2){animation-delay:.15s}\n#screen-ireader .typing span:nth-child(3){animation-delay:.3s}\n@keyframes dot{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-6px);opacity:1}}\n@keyframes pop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}\n#screen-ireader .chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:8px}\n#screen-ireader .chip{border:2px solid var(--p);color:var(--p);background:#fff;border-radius:999px;padding:10px 16px;font-weight:900;font-size:0.8824em;cursor:pointer;min-height:44px;box-shadow:0 3px 0 #F4D2B6;animation:pop .35s both}\n#screen-ireader .chip:active{transform:translateY(2px);box-shadow:none}\n#screen-ireader .hint{font-size:0.7059em;color:var(--mut);font-weight:800;text-align:center;margin-top:6px}\n#screen-ireader .cast{display:flex;justify-content:center;gap:14px;margin:12px 0 2px}\n#screen-ireader .cast div{text-align:center;font-size:0.7059em;font-weight:900;color:var(--body);animation:pop .4s both}\n#screen-ireader .cast img{height:92px;display:block;margin:0 auto 2px}\n#screen-ireader .qcard{margin-top:14px;padding-top:14px;border-top:2px dashed var(--line);animation:fin .4s both}\n#screen-ireader .qcard .q{font-weight:900;font-size:1.0588em;line-height:1.3}\n#screen-ireader .sc{border:2px solid var(--line);border-radius:18px;padding:14px;font-size:0.9118em;line-height:1.5;color:var(--ink);background:#FBFAFE}\n#screen-ireader .quote{border-left:5px solid var(--gold);background:#FFFBF0;border-radius:6px 16px 16px 6px;padding:14px 16px;font-style:italic;font-weight:700;font-size:1em;line-height:1.5;margin-top:10px;color:#3a2a10}\n#screen-ireader .quote .w{opacity:0;animation:fin .35s forwards}\n#screen-ireader .more{width:100%;margin-top:12px;border:2px dashed #F0C9A8;border-radius:14px;padding:12px 14px;font-weight:900;font-size:0.8824em;color:var(--p);background:#fff;display:flex;justify-content:space-between;align-items:center;cursor:pointer;min-height:48px;text-align:left}\n#screen-ireader .more.open{border-style:solid;border-color:var(--p);background:var(--pl)}\n#screen-ireader .more .pm{transition:transform .25s}\n#screen-ireader .more.open .pm{transform:rotate(45deg)}\n#screen-ireader .exp{overflow:hidden;max-height:0;transition:max-height .45s ease}\n#screen-ireader .exp.open{max-height:600px}\n#screen-ireader .poll{position:relative;border:2px solid var(--line);border-radius:14px;padding:12px 14px;margin-top:8px;font-weight:800;overflow:hidden}\n#screen-ireader .poll b{position:absolute;inset:0 auto 0 0;background:var(--pl2);width:0;transition:width 1s cubic-bezier(.2,.8,.2,1)}\n#screen-ireader .poll.me{border-color:var(--p)}\n#screen-ireader .poll.me b{background:#FFDCC0}\n#screen-ireader .poll span{position:relative;display:flex;justify-content:space-between;gap:8px}\n#screen-ireader .li{display:flex;gap:12px;align-items:flex-start;font-weight:800;margin-top:12px;animation:fin .45s both}\n#screen-ireader .li b{flex:none;width:28px;height:28px;border-radius:50%;background:var(--p);color:#fff;display:grid;place-items:center;font-size:0.8235em}\n#screen-ireader .stats{display:flex;gap:8px;margin-top:14px}\n#screen-ireader .stat{flex:1;border:2px solid var(--line);border-radius:14px;padding:9px 4px;text-align:center;font-weight:900;font-size:1.0588em;background:#fff}\n#screen-ireader .stat small{display:block;font-size:0.6176em;color:var(--mut);letter-spacing:1px}\n#screen-ireader .next{margin-top:16px;border-radius:18px;background:linear-gradient(135deg,var(--ink),var(--pd));color:#fff;padding:14px 15px;display:flex;gap:12px;align-items:center;animation:fin .5s .5s both}\n#screen-ireader .next img{height:66px}\n#screen-ireader .next small{display:block;font-size:0.6471em;letter-spacing:1.5px;color:#F2CDB0;font-weight:900}\n#screen-ireader .flag{display:flex;gap:12px;align-items:center;border:2px solid var(--line);border-radius:16px;padding:12px;margin-top:10px;animation:fin .45s both}\n#screen-ireader .flag .dot{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:1.2941em;flex:none}\n#screen-ireader .flag b{display:block}\n#screen-ireader .flag span{font-size:0.8235em;color:var(--body)}\n#screen-ireader .tile{position:relative;height:58px;margin-top:10px;perspective:700px;cursor:pointer;border:0;background:none;width:100%;padding:0}\n#screen-ireader .tile .in{position:absolute;inset:0;transition:transform .55s cubic-bezier(.3,1.3,.5,1);transform-style:preserve-3d}\n#screen-ireader .tile.on .in{transform:rotateX(180deg)}\n#screen-ireader .tile .f,#screen-ireader .tile .b{position:absolute;inset:0;backface-visibility:hidden;border-radius:14px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;font-weight:800;font-size:0.9118em;border:2px solid var(--line);background:#fff;box-shadow:0 4px 0 var(--line);color:var(--ink)}\n#screen-ireader .tile .b{transform:rotateX(180deg)}\n#screen-ireader .tile .b.y{border-color:var(--ok);background:var(--okbg);box-shadow:0 4px 0 var(--ok)}\n#screen-ireader .tile .b.n{border-color:var(--no);background:var(--nobg);box-shadow:0 4px 0 var(--no)}\n#screen-ireader .sorter{position:relative;height:214px;margin-top:10px}\n#screen-ireader .scard{position:absolute;left:50%;top:6px;width:230px;margin-left:-115px;height:120px;border-radius:20px;background:#fff;border:2px solid var(--line);box-shadow:0 10px 24px rgba(120,60,20,.14),0 4px 0 var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:1.0588em;text-align:center;padding:10px;transition:transform .45s cubic-bezier(.3,.9,.4,1),opacity .45s}\n#screen-ireader .scard .em{font-size:2em}\n#screen-ireader .scard.gl{transform:translate(-150px,70px) rotate(-18deg) scale(.4);opacity:0}\n#screen-ireader .scard.gr{transform:translate(150px,70px) rotate(18deg) scale(.4);opacity:0}\n#screen-ireader .scard.in{animation:cin .4s cubic-bezier(.2,.9,.3,1.3)}\n@keyframes cin{from{transform:translateY(-30px) scale(.85);opacity:0}}\n#screen-ireader .bins{display:flex;gap:10px;position:absolute;left:0;right:0;bottom:0}\n#screen-ireader .bin{flex:1;border:3px dashed;border-radius:18px;padding:10px 6px;text-align:center;font-weight:900;font-size:0.7647em;letter-spacing:.5px;min-height:64px;cursor:pointer;background:#fff;transition:transform .12s}\n#screen-ireader .bin:active{transform:scale(.97)}\n#screen-ireader .bin.l{border-color:#E5533D;color:#C0392B;background:#FFF6F4}\n#screen-ireader .bin.r{border-color:#58A62C;color:#3C7D17;background:#F3FCEC}\n#screen-ireader .bin .n{font-size:1.2941em;display:block}\n#screen-ireader .bin.hit{animation:pick .35s}\n#screen-ireader .big2{display:flex;gap:12px;margin-top:16px}\n#screen-ireader .big2 .opt{flex:1;justify-content:center;font-size:1.1765em;padding:20px 10px}\n#screen-ireader .stmt{background:var(--ink);color:#fff;border-radius:20px;padding:18px;text-align:center;font-weight:900;font-size:1.1176em;line-height:1.3}\n#screen-ireader .stmt small{display:block;font-size:0.6471em;letter-spacing:1.5px;color:#F2CDB0;margin-bottom:6px}\n#screen-ireader .prison{position:relative;margin-top:8px;padding:16px;border-radius:24px;background:linear-gradient(180deg,#EEF5FF,#F8FBFF);border:3px dashed #B9D4F5}\n#screen-ireader .panes{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n#screen-ireader .pane{position:relative;height:84px;border-radius:14px;border:2px solid #A9C8EE;background:linear-gradient(135deg,rgba(255,255,255,.95),rgba(205,225,250,.55));box-shadow:inset 0 0 0 4px rgba(255,255,255,.6),0 4px 0 #C8DBF4;font-weight:900;font-size:0.8235em;color:var(--ink);display:grid;place-items:center;text-align:center;padding:8px;cursor:pointer;overflow:hidden}\n#screen-ireader .pane::before{content:\"\";position:absolute;top:-40%;left:-60%;width:40%;height:180%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.9),transparent);transform:rotate(20deg);animation:glint 3.6s infinite}\n#screen-ireader .pane:nth-child(2)::before{animation-delay:.9s}\n#screen-ireader .pane:nth-child(3)::before{animation-delay:1.8s}\n#screen-ireader .pane:nth-child(4)::before{animation-delay:2.7s}\n@keyframes glint{0%,60%{left:-60%}100%{left:130%}}\n#screen-ireader .pane svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n#screen-ireader .pane svg path{fill:none;stroke:#5A6E8C;stroke-width:1.6;stroke-dasharray:160;stroke-dashoffset:160;animation:draw .5s forwards}\n#screen-ireader .pane.cr{animation:shake .4s;border-color:var(--p);background:linear-gradient(135deg,#FFF3E8,#E4DCF7)}\n@keyframes draw{to{stroke-dashoffset:0}}\n#screen-ireader .me-fig{text-align:center;margin-top:8px}\n#screen-ireader .me-fig img{height:86px}\n#screen-ireader .faces{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}\n#screen-ireader .face{border:2px solid var(--line);border-radius:16px;background:#fff;padding:8px 4px 6px;text-align:center;font-weight:900;font-size:0.7647em;cursor:pointer;box-shadow:0 4px 0 var(--line);transition:.15s}\n#screen-ireader .face img{height:84px;display:block;margin:0 auto 2px}\n#screen-ireader .face.ok{border-color:var(--ok);background:var(--okbg);box-shadow:0 4px 0 var(--ok);animation:pick .35s}\n#screen-ireader .face.no{border-color:var(--no);background:var(--nobg);box-shadow:0 4px 0 var(--no);animation:shake .45s}\n#screen-ireader .paper{background:#FBF3DF;border:2px solid #E3D2A6;border-radius:14px;padding:14px 16px;transform:rotate(-1deg);box-shadow:0 10px 18px rgba(120,90,30,.14);font-family:\"Caveat Brush\",cursive;color:#5A4520;font-size:1.2941em;line-height:1.3}\n#screen-ireader .paper small{display:block;font-family:Nunito;font-weight:900;font-size:0.6471em;letter-spacing:1.3px;color:#9A7A3A;margin-bottom:6px}\n#screen-ireader textarea.jr{width:100%;min-height:92px;border:2px solid var(--line);border-radius:16px;padding:12px 14px;font-family:\"Caveat Brush\",cursive;font-size:1.2941em;color:var(--ink);resize:none;background:#FFFDF7;margin-top:10px}\n#screen-ireader textarea.jr:focus{outline:none;border-color:var(--p)}\n#screen-ireader .scene{position:relative;height:300px;margin:4px -18px 10px;overflow:hidden}\n#screen-ireader .cave{background:#120a12}\n#screen-ireader .cave .wall{position:absolute;inset:0 0 110px;background:radial-gradient(60% 80% at 50% 110%,rgba(255,140,40,.35),transparent 70%),radial-gradient(30px 20px at 20% 30%,rgba(255,255,255,.04),transparent),radial-gradient(40px 26px at 75% 22%,rgba(255,255,255,.05),transparent),radial-gradient(50px 30px at 55% 60%,rgba(0,0,0,.25),transparent),linear-gradient(180deg,#24161f,#3a2430 80%,#2a1820);border-bottom:2px solid #1a0f14}\n#screen-ireader .cave .glow{position:absolute;inset:0;background:radial-gradient(70% 90% at 50% 120%,rgba(255,170,70,.45),transparent 70%);animation:flick 2.2s infinite;mix-blend-mode:screen}\n@keyframes flick{0%,100%{opacity:.75}20%{opacity:1}35%{opacity:.6}55%{opacity:.95}75%{opacity:.7}}\n#screen-ireader .shadows{position:absolute;left:0;right:0;top:34px;height:120px}\n#screen-ireader .sh{position:absolute;bottom:0;left:0;height:118px;fill:#0a0508;opacity:.85;filter:blur(1.6px);animation:walk 11s linear infinite}\n#screen-ireader .pup{position:absolute;bottom:118px;left:0;height:40px;fill:#8a5a32;animation:walk 11s linear infinite}\n@keyframes walk{from{transform:translateX(-140px)}to{transform:translateX(440px)}}\n#screen-ireader .sh.b,#screen-ireader .pup.b{animation-delay:-3.7s}\n#screen-ireader .sh.c,#screen-ireader .pup.c{animation-delay:-7.4s}\n#screen-ireader .parapet{position:absolute;left:0;right:0;bottom:92px;height:28px;background:linear-gradient(180deg,#3b2618,#24160d);box-shadow:0 -2px 0 #4e321e}\n#screen-ireader .cave .floor{position:absolute;left:0;right:0;bottom:0;height:92px;background:linear-gradient(180deg,#1d1009,#0c0604)}\n#screen-ireader .pris{position:absolute;bottom:108px;display:flex;gap:8px;left:50%;transform:translateX(-50%);z-index:2}\n#screen-ireader .pris img{height:78px;filter:brightness(0);opacity:.92}\n#screen-ireader .pris .you{position:relative}\n#screen-ireader .pris .you::after{content:\"\";position:absolute;top:-22px;left:50%;transform:translateX(-50%);font:900 11px Nunito;letter-spacing:1px;color:#FFC93C;background:rgba(0,0,0,.5);padding:1px 7px;border-radius:999px}\n#screen-ireader .pris .free{filter:none;opacity:1}\n#screen-ireader .fire{position:absolute;bottom:14px;left:50%;width:90px;height:80px;margin-left:-45px;z-index:3}\n#screen-ireader .fire i{position:absolute;bottom:8px;left:50%;border-radius:50% 50% 45% 45%/60% 60% 40% 40%;transform-origin:50% 100%;filter:blur(2px);mix-blend-mode:screen}\n#screen-ireader .fire i:nth-child(1){width:60px;height:72px;margin-left:-30px;background:radial-gradient(circle at 50% 80%,#ffcf4a,#ff7b1c 55%,rgba(200,40,10,0) 72%);animation:fl 1s infinite alternate}\n#screen-ireader .fire i:nth-child(2){width:40px;height:54px;margin-left:-26px;background:radial-gradient(circle at 50% 80%,#fff3b0,#ffb238 50%,rgba(255,120,20,0) 72%);animation:fl 1.3s .2s infinite alternate}\n#screen-ireader .fire i:nth-child(3){width:34px;height:46px;margin-left:-4px;background:radial-gradient(circle at 50% 80%,#fff3b0,#ffa62b 50%,rgba(255,120,20,0) 72%);animation:fl 1.1s .4s infinite alternate}\n@keyframes fl{0%{transform:scale(1,1) skewX(0)}50%{transform:scale(.92,1.08) skewX(4deg)}100%{transform:scale(1.05,.95) skewX(-4deg)}}\n#screen-ireader .logs{position:absolute;bottom:4px;left:50%;width:84px;height:16px;margin-left:-42px;background:linear-gradient(90deg,#3a210f,#5a3518,#3a210f);border-radius:8px;z-index:3}\n#screen-ireader .ember{position:absolute;bottom:60px;width:4px;height:4px;border-radius:50%;background:#ffb347;z-index:3;animation:rise 2.6s linear infinite;opacity:0}\n@keyframes rise{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),-140px);opacity:0}}\n#screen-ireader .marks{position:absolute;bottom:190px;left:50%;transform:translateX(-50%);display:flex;gap:40px;z-index:4}\n#screen-ireader .marks span{font-size:1.2941em;animation:bob 1.2s ease-in-out infinite}\n#screen-ireader .marks span:nth-child(2){animation-delay:.3s}\n@keyframes bob{50%{transform:translateY(-6px)}}\n#screen-ireader .light{background:linear-gradient(180deg,#9fd6ff 0%,#d9f0ff 45%,#fff6d8 70%,#c8ec9a 70.5%,#9fd36d 100%)}\n#screen-ireader .sun{position:absolute;top:26px;left:50%;width:120px;height:120px;margin-left:-60px;border-radius:50%;background:radial-gradient(circle,#fff 0 30%,#fff3a0 46%,rgba(255,230,120,.0) 70%)}\n#screen-ireader .rays{position:absolute;top:-64px;left:50%;width:300px;height:300px;margin-left:-150px;background:repeating-conic-gradient(rgba(255,240,170,.55) 0 8deg,transparent 8deg 20deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 20%,transparent 66%);mask:radial-gradient(circle,#000 20%,transparent 66%);animation:spin 26s linear infinite}\n@keyframes spin{to{transform:rotate(360deg)}}\n#screen-ireader .hill{position:absolute;bottom:0;border-radius:50% 50% 0 0}\n#screen-ireader .tree{position:absolute;bottom:60px;right:34px;width:70px;height:110px}\n#screen-ireader .blind{position:absolute;bottom:22px;left:50%;height:150px;margin-left:-60px;z-index:2;animation:squint 2.4s ease-in-out infinite;transform-origin:50% 100%}\n@keyframes squint{50%{transform:rotate(-2deg) scale(.98)}}\n#screen-ireader .bloom{position:absolute;inset:0;background:#fff;animation:bloom 1.6s ease-out forwards;z-index:5;pointer-events:none}\n@keyframes bloom{0%{opacity:1}100%{opacity:0}}\n#screen-ireader .bird{position:absolute;top:70px;font-size:0.8235em;color:#3a4a5a;animation:fly 9s linear infinite}\n@keyframes fly{from{left:-30px}to{left:110%}}\n#screen-ireader .scenecap{position:absolute;left:12px;bottom:10px;z-index:6;font:900 11px Nunito;letter-spacing:1.4px;color:#fff;background:rgba(0,0,0,.45);padding:4px 9px;border-radius:999px}\n#screen-ireader .home{background:linear-gradient(180deg,#F7F3FF,#fff 40%)}\n#screen-ireader .hhead{padding:calc(20px + env(safe-area-inset-top)) 20px 6px}\n#screen-ireader .hhead .t{display:flex;justify-content:space-between;align-items:center}\n#screen-ireader .hhead h1{font-size:1.5294em;margin:4px 0 0;line-height:1.1}\n#screen-ireader .hhead .sub2{color:var(--mut);font-weight:800;font-size:0.8235em}\n#screen-ireader .pillrow{display:flex;gap:8px}\n#screen-ireader .pill{background:#fff;border:2px solid var(--line);border-radius:999px;padding:4px 10px;font-weight:900;font-size:0.8235em}\n#screen-ireader .path{position:relative;padding:10px 0 40px}\n#screen-ireader .node{display:grid;grid-template-columns:1fr 84px 1fr;align-items:center;gap:8px;margin:18px 0;padding:0 14px}\n#screen-ireader .nb{position:relative;display:grid;place-items:center}\n#screen-ireader .nimg{height:96px;justify-self:center}\n#screen-ireader .nbtn{width:76px;height:70px;border-radius:50%;border:0;background:var(--p);box-shadow:0 7px 0 var(--pd);color:#fff;font-size:1.5294em;cursor:pointer;position:relative;transition:transform .1s}\n#screen-ireader .nbtn:active{transform:translateY(5px);box-shadow:0 2px 0 var(--pd)}\n#screen-ireader .node.done .nbtn{background:var(--gold);box-shadow:0 7px 0 var(--goldd);color:var(--ink)}\n#screen-ireader .node.cur .nbtn::after{content:\"\";position:absolute;inset:-9px;border-radius:50%;border:4px solid rgba(232,133,58,.35);animation:ring 1.6s ease-out infinite}\n@keyframes ring{from{transform:scale(.9);opacity:1}to{transform:scale(1.25);opacity:0}}\n#screen-ireader .nlab{font-weight:900;font-size:0.8235em;line-height:1.25;max-width:150px}\n#screen-ireader .nlab small{display:block;color:var(--mut);font-size:0.7059em;letter-spacing:.5px}\n#screen-ireader .start{position:absolute;top:-30px;left:50%;transform:translateX(-50%);background:#fff;border:2px solid var(--line);color:var(--p);font-weight:900;font-size:0.7059em;letter-spacing:1px;padding:4px 10px;border-radius:10px;white-space:nowrap;animation:bob 1.4s infinite}\n#screen-ireader .reward{background:radial-gradient(120% 70% at 50% 20%,#C0631E,#3B1F0E)}\n#screen-ireader .reward .main{text-align:center;color:#fff}\n#screen-ireader .reward .foot{background:transparent;border:0}\n#screen-ireader .flip{width:212px;height:380px;margin:10px auto 0;perspective:1000px;cursor:pointer;border:0;background:none;padding:0;display:block;position:relative}\n#screen-ireader .flip .in{position:relative;width:100%;height:100%;transition:transform .9s cubic-bezier(.3,1.2,.4,1);transform-style:preserve-3d}\n#screen-ireader .flip.on .in{transform:rotateY(180deg)}\n#screen-ireader .flip .f,#screen-ireader .flip .b{position:absolute;inset:0;backface-visibility:hidden;border-radius:16px;overflow:hidden}\n#screen-ireader .flip .f{background:repeating-linear-gradient(45deg,#E8853A 0 14px,#D0702A 14px 28px);border:6px solid var(--gold);display:grid;place-items:center;font-size:3.7647em;color:var(--gold);font-weight:900;box-shadow:0 20px 40px rgba(0,0,0,.35);animation:hover 2s ease-in-out infinite}\n@keyframes hover{50%{transform:translateY(-6px) rotate(-1deg)}}\n#screen-ireader .flip .b{transform:rotateY(180deg);background-size:cover;background-position:center;box-shadow:0 20px 40px rgba(0,0,0,.45)}\n#screen-ireader .flip .b::after{content:\"\";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%);transform:translateX(-100%)}\n#screen-ireader .flip.on .b::after{animation:shine 1.4s .8s ease-out}\n@keyframes shine{to{transform:translateX(100%)}}\n#screen-ireader .reward .stat{background:rgba(255,255,255,.12);border:0;color:#fff}\n#screen-ireader .reward .stat small{color:#F2CDB0}\n#screen-ireader .fan{position:relative;height:250px;margin-top:14px}\n#screen-ireader .fan img{position:absolute;left:50%;top:10px;width:120px;margin-left:-60px;border-radius:10px;box-shadow:0 12px 24px rgba(0,0,0,.4);transform-origin:50% 120%;opacity:0;animation:deal .6s cubic-bezier(.2,.9,.3,1.2) forwards}\n@keyframes deal{from{opacity:0;transform:translateY(60px) rotate(0)}to{opacity:1;transform:rotate(var(--r)) translateX(var(--x))}}\n#screen-ireader .burst{position:absolute;width:8px;height:8px;border-radius:2px;pointer-events:none;z-index:50;animation:burst .8s cubic-bezier(.1,.7,.3,1) forwards}\n@keyframes burst{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}\n#screen-ireader .fly{position:absolute;z-index:60;font-weight:900;color:var(--goldd);background:#FFF6E0;border-radius:999px;padding:3px 10px;font-size:0.8235em;pointer-events:none;transition:transform .8s cubic-bezier(.5,-.3,.3,1),opacity .8s}\n#screen-ireader .confetti{position:absolute;top:-12px;width:9px;height:14px;z-index:40;pointer-events:none;animation:fall linear forwards}\n@keyframes fall{to{transform:translate(var(--x),860px) rotate(var(--r))}}\n#screen-ireader .toast{position:absolute;left:20px;right:20px;bottom:150px;background:var(--ink);color:#fff;border-radius:14px;padding:12px 14px;font-weight:800;font-size:0.8824em;text-align:center;opacity:0;transform:translateY(10px);transition:.3s;pointer-events:none;z-index:70}\n#screen-ireader .toast.on{opacity:1;transform:none}\n#screen-ireader .modal{position:absolute;inset:0;background:rgba(30,20,60,.5);display:flex;align-items:flex-end;z-index:80;opacity:0;pointer-events:none;transition:opacity .25s}\n#screen-ireader .modal.on{opacity:1;pointer-events:auto}\n#screen-ireader .sheet{background:#fff;width:100%;border-radius:26px 26px 0 0;padding:22px 20px calc(26px + env(safe-area-inset-bottom));text-align:center;transform:translateY(100%);transition:transform .35s cubic-bezier(.2,.9,.3,1)}\n#screen-ireader .modal.on .sheet{transform:none}\n#screen-ireader .sheet h3{margin:0 0 4px;font-size:1.1765em}\n#screen-ireader .sheet img{height:110px}\n#screen-ireader .btn,#screen-ireader .chip,#screen-ireader .tag,#screen-ireader .sub,#screen-ireader .who,#screen-ireader .start,#screen-ireader small{letter-spacing:0!important}\n#screen-ireader[dir=rtl] .msg{border-radius:20px 20px 6px 20px}\n#screen-ireader[dir=rtl] .ln.me .msg{border-radius:20px 20px 20px 6px}\n#screen-ireader[dir=rtl] .bub{border-radius:20px 20px 6px 20px}\n#screen-ireader[dir=rtl] .who{margin:8px 52px -3px 0}\n#screen-ireader[dir=rtl] .x{margin-left:0;margin-right:-10px}\n#screen-ireader[dir=rtl] .opt,#screen-ireader[dir=rtl] .more{text-align:right}\n#screen-ireader[dir=rtl] .prog i,#screen-ireader[dir=rtl] .poll b{left:auto;right:0}\n#screen-ireader[dir=rtl] .quote{border-left:0;border-right:5px solid var(--gold);border-radius:16px 6px 6px 16px}\n#screen-ireader[dir=rtl] .scene,#screen-ireader[dir=rtl] .sorter,#screen-ireader[dir=rtl] .fan{direction:ltr}\n#screen-ireader[dir=rtl] .scard,#screen-ireader[dir=rtl] .bin{direction:rtl}\n#screen-ireader .paper{font-family:\"Amatic SC\",cursive;font-size:1.7647em;font-weight:700}\n#screen-ireader textarea.jr{font-family:\"Amatic SC\",cursive;font-size:1.6471em;font-weight:700}\n#screen-ireader h2,#screen-ireader .bub,#screen-ireader .opt,#screen-ireader .msg{font-weight:700}\n#screen-ireader h2{font-weight:800}\n@media(prefers-reduced-motion:reduce){#screen-ireader *,#screen-ireader *::before,#screen-ireader *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}\n}\n#screen-ireader .cave2{background:#120a12 center/cover no-repeat}\n#screen-ireader .cave2 .shadows{top:56px}\n#screen-ireader .cave2 .sh{opacity:.72}\n#screen-ireader .cave2 .pris{bottom:18px}\n#screen-ireader .cave2 .pris img{height:84px}\n#screen-ireader .cave2 .marks{bottom:140px}\n#screen-ireader .fireglow{position:absolute;left:-10%;right:-10%;bottom:-40px;height:170px;background:radial-gradient(50% 60% at 50% 100%,rgba(255,150,50,.6),rgba(255,120,30,.16) 60%,transparent 75%);mix-blend-mode:screen;animation:flick 1.8s infinite;z-index:1;pointer-events:none}\n#screen-ireader .cave2 .ember{bottom:6px}\n#screen-ireader .light2{background:#bfe6ff center/cover no-repeat}\n#screen-ireader .sunpulse{position:absolute;left:20%;top:20%;width:180px;height:180px;margin:-90px 0 0 -90px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,240,.95),rgba(255,240,180,.35) 45%,transparent 70%);animation:breathe 2.4s ease-in-out infinite;mix-blend-mode:screen;pointer-events:none}\n#screen-ireader .light2 .blind{left:40%}\n#screen-ireader .prison2{position:relative;margin:8px -18px 0;aspect-ratio:2400/1792;background:center/cover no-repeat;overflow:hidden}\n#screen-ireader .prison2 .panes{position:absolute;left:23.9%;right:23.9%;top:17.6%;bottom:18.7%;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:0;direction:ltr;z-index:2}\n#screen-ireader .prison2 .pane{height:auto;border:0;border-radius:0;background:transparent;box-shadow:none;padding:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;position:relative;margin:0}\n#screen-ireader .prison2 .pane span{position:relative;z-index:1;background:rgba(255,255,255,.9);border-radius:10px;padding:5px 7px;font-weight:900;font-size:0.7353em;line-height:1.25;color:var(--ink);box-shadow:0 2px 8px rgba(40,60,100,.2);max-width:100%;unicode-bidi:plaintext;transition:transform .2s}\n#screen-ireader .prison2 .pane:hover span{transform:scale(1.04)}\n#screen-ireader .prison2 .pane:nth-child(3){justify-content:flex-start;align-items:flex-end}\n#screen-ireader .prison2 .pane:nth-child(4){justify-content:flex-end;align-items:flex-end}\n#screen-ireader .prison2 .pane:nth-child(3) span,#screen-ireader .prison2 .pane:nth-child(4) span{max-width:72%}\n#screen-ireader .prison2 .pane.cr{background:rgba(255,255,255,.28);border:0;animation:shake .4s}\n#screen-ireader .prison2 .pane.cr span{background:var(--gold)}\n#screen-ireader .prison2 .pane svg path{stroke:#fff;stroke-width:2.4;filter:drop-shadow(0 0 1px #234)}\n#screen-ireader .inme{position:absolute;left:50%;bottom:19%;height:37%;transform:translateX(-50%);z-index:1;pointer-events:none}\n#screen-ireader .frow{display:flex;gap:10px;align-items:stretch}\n#screen-ireader .frow .btn{flex:1}\n#screen-ireader .back{flex:none;width:56px;border:2px solid var(--line);border-radius:16px;background:#fff;color:var(--ink);font-size:1.2941em;font-weight:900;cursor:pointer;box-shadow:0 5px 0 var(--line)}\n#screen-ireader .back:active{transform:translateY(3px);box-shadow:0 2px 0 var(--line)}\n#screen-ireader .foot.ok .back,#screen-ireader .foot.no .back{background:rgba(255,255,255,.7)}\n#screen-ireader .own{margin-top:10px}\n#screen-ireader .ownb{width:100%;border:2px dashed var(--line);border-radius:16px;background:#fff;padding:12px;font-weight:800;font-size:0.8824em;color:var(--mut);cursor:pointer}\n#screen-ireader .own textarea{display:none;width:100%;margin-top:8px;border:2px solid var(--p);border-radius:14px;padding:10px 12px;font:600 16px Rubik,sans-serif;min-height:70px;resize:none;color:var(--ink);box-sizing:border-box}\n#screen-ireader .own.on .ownb{border-color:var(--p);color:var(--p);border-style:solid}\n#screen-ireader .own.on textarea{display:block}\n#screen-ireader .lab{position:relative;margin:12px 0 4px;border-radius:22px;background:linear-gradient(180deg,#3B2416,#24150c);padding:18px 14px 14px;text-align:center;color:#FDE3CC;box-shadow:inset 0 -6px 0 rgba(0,0,0,.25)}\n#screen-ireader .metro{position:absolute;top:14px;left:16px;width:34px;height:48px;background:#8A5A2B;clip-path:polygon(30% 0,70% 0,100% 100%,0 100%);border-radius:4px}\n#screen-ireader .metro i{position:absolute;left:50%;bottom:6px;width:3px;height:38px;margin-left:-1.5px;background:#FDE3CC;transform-origin:50% 100%;animation:tick 1s ease-in-out infinite alternate}\n@keyframes tick{from{transform:rotate(-28deg)}to{transform:rotate(28deg)}}\n#screen-ireader .lamp{width:132px;height:132px;border-radius:50%;border:6px solid #5a3a22;background:radial-gradient(circle at 40% 35%,#6b5446,#3a2a20);margin:4px auto 10px;display:block;cursor:pointer;transition:background .08s,box-shadow .08s;box-shadow:0 6px 0 #1a0f08}\n#screen-ireader .lamp.wait{background:radial-gradient(circle at 40% 35%,#5a4a40,#2e221a);animation:breathe 1.2s infinite}\n#screen-ireader .lamp.on{background:radial-gradient(circle at 40% 35%,#FFF6C8,#FFC93C 55%,#F29A2E);box-shadow:0 0 50px 16px rgba(255,201,60,.55),0 6px 0 #1a0f08}\n#screen-ireader .lamp.early{background:radial-gradient(circle at 40% 35%,#ff9b8a,#E5533D);animation:shake .45s}\n#screen-ireader .rt{font-weight:800;font-size:0.8824em;min-height:22px}\n#screen-ireader .rt b{color:var(--gold);font-size:1.1765em}\n#screen-ireader .trials{display:flex;gap:8px;justify-content:center;margin-top:10px}\n#screen-ireader .trials span{min-width:64px;border-radius:999px;padding:4px 10px;background:rgba(255,255,255,.08);font:900 13px Nunito;color:#B38B6D}\n#screen-ireader .trials span.on{background:var(--gold);color:var(--ink);animation:pop .3s}\n#screen-ireader .river{position:relative;height:178px;margin:12px -18px 6px;overflow:hidden;background:linear-gradient(180deg,#BFE6FF,#5BB8E8 70%,#3A93C9)}\n#screen-ireader .wv{position:absolute;left:-50%;right:-50%;height:40px;top:40px;background:radial-gradient(30px 8px at 50% 50%,rgba(255,255,255,.45),transparent 70%) 0 0/90px 40px;animation:flow 6s linear infinite;opacity:.7}\n#screen-ireader .wv.w2{top:100px;animation-duration:9s;opacity:.5}\n#screen-ireader .wv.w3{top:150px;animation-duration:7s;opacity:.4}\n@keyframes flow{to{transform:translateX(-90px)}}\n#screen-ireader .tht{position:absolute;right:-220px;white-space:nowrap;border:0;border-radius:999px;background:#fff;color:var(--ink);font-weight:800;font-size:0.8235em;padding:8px 13px;box-shadow:0 4px 12px rgba(0,60,100,.25);cursor:pointer;animation:drift 8s linear forwards}\n@keyframes drift{from{transform:translateX(0)}to{transform:translateX(calc(-100vw - 260px))}}\n#screen-ireader[dir=rtl] .tht{direction:rtl}\n#screen-ireader .tht.got{animation:none!important;transform:scale(1.3)!important;opacity:0;transition:.3s}\n#screen-ireader .river.calm .tht{opacity:.35;pointer-events:none}\n#screen-ireader .rban{height:150px;margin:-4px -18px 10px;background:center/cover no-repeat;border-radius:0 0 22px 22px}\n#screen-ireader .rd .rp{margin-top:12px;animation:fin .45s both}\n#screen-ireader .rp p{margin:0;font-size:0.9706em;line-height:1.6;color:var(--body)}\n#screen-ireader .rp p b{color:var(--ink);font-weight:800}\n#screen-ireader .rp.it{border:2px solid var(--line);border-radius:16px;padding:10px 13px;background:#fff;box-shadow:0 3px 0 var(--line)}\n#screen-ireader .rp.av{display:flex;gap:10px;align-items:flex-start;border:2px solid var(--line);border-radius:16px;padding:8px 10px;background:#fff}\n#screen-ireader .rp.av img{height:72px;flex:none}\n#screen-ireader .rdots{display:flex;gap:5px;justify-content:center;margin:16px 0 4px}\n#screen-ireader .rdots i{width:7px;height:7px;border-radius:50%;background:var(--line);transition:background .2s}\n#screen-ireader .rdots i.on{background:var(--p)}\n#screen-ireader .rpx{margin-top:12px;font-size:0.9412em;line-height:1.6;color:var(--body);animation:fin .45s both}\n#screen-ireader .rpx b{color:var(--ink)}\n#screen-ireader .lab2{margin:12px -18px 4px;border-radius:0;padding:0;aspect-ratio:2400/1792;background:#24150c center/cover no-repeat;overflow:hidden}\n#screen-ireader .lab2 .lamp{position:absolute;left:50%;top:15%;width:104px;height:104px;margin:0 0 0 -52px;border:5px solid #B07A3A;box-shadow:0 0 0 3px rgba(0,0,0,.35),0 8px 18px rgba(0,0,0,.5);z-index:2}\n#screen-ireader .lab2 .lamp.on{box-shadow:0 0 60px 22px rgba(255,201,60,.6),0 0 0 3px rgba(0,0,0,.35)}\n#screen-ireader .labglow{position:absolute;inset:0;background:radial-gradient(45% 55% at 50% 30%,rgba(255,200,90,.55),transparent 70%);opacity:0;transition:opacity .08s;mix-blend-mode:screen;pointer-events:none;z-index:1}\n#screen-ireader .lab2:has(.lamp.on) .labglow{opacity:1}\n#screen-ireader .labinfo{position:absolute;left:0;right:0;bottom:0;padding:30px 12px 12px;background:linear-gradient(180deg,transparent,rgba(20,10,4,.88) 45%);z-index:2}\n#screen-ireader .ice.ice2{height:470px;background-color:#0b1a2e;background-position:center 45%;background-size:100% auto;background-repeat:no-repeat}\n#screen-ireader .ice2 .ray{top:112px;height:220px;opacity:.6;animation:sway 6s ease-in-out infinite alternate}\n#screen-ireader .ice2 .ray.r2{animation-delay:-3s}\n@keyframes sway{to{transform:skewX(8deg) translateX(20px)}}\n#screen-ireader .wl2{position:absolute;left:0;right:0;top:109px;height:4px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);background-size:50% 100%;background-repeat:no-repeat;animation:shine2 4s linear infinite;opacity:.7}\n@keyframes shine2{from{background-position:-50% 0}to{background-position:150% 0}}\n#screen-ireader .fog{position:absolute;left:0;right:0;background:rgba(7,20,38,.9);transition:opacity .9s ease;display:flex;align-items:center;justify-content:center;z-index:2}\n#screen-ireader .fog span{font:900 54px Nunito;color:rgba(255,255,255,.12)}\n#screen-ireader .fog.f1{top:113px;height:122px;-webkit-mask:linear-gradient(180deg,#000 85%,transparent)}\n#screen-ireader .fog.f2{top:226px;bottom:0;background:rgba(4,12,24,.94)}\n#screen-ireader .ice2.d1 .f1,#screen-ireader .ice2.d2 .f2{opacity:0;pointer-events:none}\n#screen-ireader .ice2 .lay.l0{top:74px}\n#screen-ireader .ice2 .lay.l1{top:156px}\n#screen-ireader .ice2 .lay.l2{top:330px}\n#screen-ireader .bbl{position:absolute;bottom:-10px;width:8px;height:8px;border-radius:50%;border:1.5px solid rgba(255,255,255,.6);z-index:3;animation:bubup 5s linear infinite;opacity:0}\n@keyframes bubup{0%{transform:translateY(0);opacity:0}15%{opacity:.8}100%{transform:translateY(-340px);opacity:0}}\n#screen-ireader .river{height:240px;background:#8ecfc9 center/cover no-repeat}\n#screen-ireader .river .wv{opacity:.25}\n#screen-ireader .caught{display:flex;flex-wrap:wrap;gap:6px;min-height:8px}\n#screen-ireader .cg{background:var(--pl2);color:var(--ink);border-radius:999px;padding:6px 11px;font-weight:800;font-size:0.7941em;animation:pop .35s both}\n#screen-ireader .ice{position:relative;height:352px;margin:4px -18px 8px;overflow:hidden;background:#123}\n#screen-ireader .ice .sky{position:absolute;left:0;right:0;top:0;height:92px;background:linear-gradient(180deg,#9ED8FF,#DDF2FF)}\n#screen-ireader .sun2{position:absolute;top:14px;left:26px;width:38px;height:38px;border-radius:50%;background:#FFD75E;box-shadow:0 0 24px #FFE9A0}\n#screen-ireader .ice .sea{position:absolute;left:0;right:0;top:92px;bottom:0;background:linear-gradient(180deg,#3F9AD6 0%,#1E5F99 35%,#0E2F55 70%,#061527);transition:filter .6s}\n#screen-ireader .ray{position:absolute;top:0;left:20%;width:40px;height:140px;background:linear-gradient(180deg,rgba(255,255,255,.18),transparent);transform:skewX(-14deg)}\n#screen-ireader .ray.r2{left:62%;width:26px}\n#screen-ireader .berg{position:absolute;left:50%;top:10px;width:240px;margin-left:-120px;height:330px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))}\n#screen-ireader .berg path{transition:fill .6s,opacity .6s}\n#screen-ireader .berg .p0{fill:#F4FBFF}\n#screen-ireader .berg .p1{fill:#7FB6D9;opacity:.35}\n#screen-ireader .berg .p2{fill:#3A6E99;opacity:.25}\n#screen-ireader .ice.d1 .berg .p1{fill:#BFE3F7;opacity:.95}\n#screen-ireader .ice.d2 .berg .p2{fill:#7FA9CC;opacity:.9}\n#screen-ireader .wl{position:absolute;left:0;right:0;top:91px;height:3px;background:repeating-linear-gradient(90deg,#fff 0 10px,transparent 10px 18px);opacity:.75}\n#screen-ireader .lay{position:absolute;z-index:4;right:12px;display:flex;align-items:center;gap:6px;border:2px solid rgba(255,255,255,.6);background:rgba(10,30,55,.55);color:#fff;border-radius:999px;padding:6px 12px 6px 10px;font-weight:900;font-size:0.7647em;cursor:pointer;backdrop-filter:blur(2px)}\n#screen-ireader .lay.l0{top:40px;background:rgba(255,255,255,.85);color:var(--ink);border-color:#fff}\n#screen-ireader .lay.l1{top:130px}\n#screen-ireader .lay.l2{top:250px}\n#screen-ireader .lay.nx{box-shadow:0 0 0 0 rgba(255,201,60,.8);animation:pulse2 1.4s infinite;border-color:var(--gold)}\n#screen-ireader .lay.on{background:var(--gold);color:var(--ink);border-color:var(--gold);animation:pop .3s}\n@keyframes pulse2{70%{box-shadow:0 0 0 12px rgba(255,201,60,0)}100%{box-shadow:0 0 0 0 rgba(255,201,60,0)}}\n#screen-ireader .feed{position:relative;margin:12px auto 6px;width:220px;height:300px;border-radius:30px;background:#111;padding:10px;box-shadow:0 14px 30px rgba(0,0,0,.3)}\n#screen-ireader .fv{position:relative;width:100%;height:100%;border-radius:22px;overflow:hidden}\n#screen-ireader .vid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;text-align:center;padding:16px;transition:transform .35s cubic-bezier(.3,.9,.4,1),opacity .35s}\n#screen-ireader .vid.in{animation:vup .35s cubic-bezier(.3,.9,.4,1)}\n#screen-ireader .vid.out{transform:translateY(-100%);opacity:.4}\n@keyframes vup{from{transform:translateY(100%)}}\n#screen-ireader .ve{font-size:3.7647em;filter:drop-shadow(0 4px 8px rgba(0,0,0,.2))}\n#screen-ireader .vt{font-weight:900;font-size:0.8824em;text-shadow:0 1px 3px rgba(0,0,0,.35)}\n#screen-ireader .vid.win .ve{animation:bump .5s .2s}\n#screen-ireader .like{position:absolute;bottom:14px;left:14px;font:900 14px Nunito;background:rgba(0,0,0,.3);border-radius:999px;padding:4px 10px;animation:pop .4s .15s both}\n#screen-ireader .swipe{position:absolute;bottom:-22px;left:50%;transform:translateX(-50%);border:0;border-radius:999px;background:var(--p);color:#fff;font-weight:900;font-size:0.9412em;padding:12px 26px;box-shadow:0 5px 0 var(--pd);cursor:pointer}\n#screen-ireader .swipe:active{transform:translateX(-50%) translateY(3px);box-shadow:0 2px 0 var(--pd)}\n#screen-ireader .swipe:disabled{background:#B3A79C;box-shadow:0 5px 0 #8f857c}\n#screen-ireader .fstat{display:flex;justify-content:center;gap:18px;margin-top:34px;font-weight:800;color:var(--body)}\n#screen-ireader .fstat b{color:var(--p)}\n#screen-ireader .mstage{position:relative;height:150px;margin-top:10px}\n#screen-ireader .mcard{position:absolute;left:50%;top:4px;width:250px;margin-left:-125px;min-height:126px;border-radius:20px;background:#fff;border:2px solid var(--line);box-shadow:0 10px 24px rgba(120,60,20,.14),0 4px 0 var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10px 14px;transition:transform .35s,opacity .35s}\n#screen-ireader .mcard .em{font-size:2em}\n#screen-ireader .mcard b{font-size:1.0588em;color:var(--ink)}\n#screen-ireader .mcard small{color:var(--body);font-weight:700;font-size:0.7941em;line-height:1.3}\n#screen-ireader .mcard.in{animation:cin .4s cubic-bezier(.2,.9,.3,1.3)}\n#screen-ireader .mcard.gone{transform:translateY(60px) scale(.4);opacity:0}\n#screen-ireader .mbins{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n#screen-ireader .mbin{border:3px dashed var(--p);border-radius:16px;background:var(--pl);color:var(--pd);font-weight:900;font-size:0.8235em;min-height:58px;cursor:pointer}\n#screen-ireader .mbin.hit{animation:pick .35s}#screen-ireader .chain .cl{display:flex;gap:10px;align-items:center;border:2px solid var(--line);border-radius:14px;padding:10px 12px;background:#fff;animation:pop .35s both;color:var(--ink)}\n#screen-ireader .chain .cl .e{font-size:1.2941em}\n#screen-ireader .chain .ar{text-align:center;font-size:0.8235em;margin:3px 0;animation:fin .3s both}\n#screen-ireader .chain .cl.loop{border-color:var(--no);background:var(--nobg)}\n#screen-ireader .chain .cl.loop .e{display:inline-block;animation:spin 2s linear infinite}\n\n/* subject theme tokens override --p family */\n#screen-ireader.subj-philosophy{--p:#7B4FD4;--pd:#5A36A8;--pl:#F3EEFF;--pl2:#E5DAFF;--ink:#2A1266;--body:#4A3380;--mut:#9E8AC4;--line:#E5DEF4;background:radial-gradient(1200px 700px at 50% -10%,#F3EEFF,#E1D4FB);}\n#screen-ireader.subj-psychology{--p:#E8853A;--pd:#C0631E;--pl:#FFF3E8;--pl2:#FFE8D4;--ink:#3B1F0E;--body:#5C4636;--mut:#B38B6D;--line:#F0E2D6;background:radial-gradient(1200px 700px at 50% -10%,#FFF3E8,#FBE3CF);}\n#screen-ireader.subj-economics{--p:#2F6FDB;--pd:#1C4FA8;--pl:#EEF4FF;--pl2:#E0EBFF;--ink:#0E2A52;--body:#3B4B63;--mut:#7F93B3;--line:#DDE6F2;background:radial-gradient(1200px 700px at 50% -10%,#EEF4FF,#D6E4F8);}\n";
  // Reading-size defaults (17/19/13) + 90-150% user scale applied to the
  // body/options/questions/quotes/takeaways/labels/step counter. Dark theme
  // and font-control widget CSS also appended here.
  _CSS += "\n/* ---- reading size + scale: applied once on .main/.foot so EVERY ---- */\n"
    + "/* ---- IR reading text inherits via em. Top-bar + step counter stay fixed. ---- */\n"
    + "#screen-ireader{--ir-fs:1}\n"
    + "#screen-ireader .main,#screen-ireader .foot{font-size:calc(17px * var(--ir-fs));line-height:1.5}\n"
    + "/* reading-text subtypes scaled relative to the inherited root */\n"
    + "#screen-ireader .bub,#screen-ireader .msg,#screen-ireader .opt,#screen-ireader .chip,#screen-ireader .rp p,#screen-ireader .rpx,#screen-ireader .rp,#screen-ireader .cg,#screen-ireader .lead,#screen-ireader .fbx,#screen-ireader .fbt,#screen-ireader .sc,#screen-ireader .scard,#screen-ireader .stmt,#screen-ireader .mcard b,#screen-ireader .mcard small,#screen-ireader .mbin,#screen-ireader .bin,#screen-ireader .cl,#screen-ireader .cl b,#screen-ireader .paper,#screen-ireader .paper small,#screen-ireader .flag b,#screen-ireader .flag span,#screen-ireader .pane span,#screen-ireader .tile .f,#screen-ireader .tile .b,#screen-ireader .tile,#screen-ireader .vt,#screen-ireader .fstat,#screen-ireader .face,#screen-ireader .li,#screen-ireader .li b,#screen-ireader .rt,#screen-ireader .trials span,#screen-ireader .scenecap,#screen-ireader .rban,#screen-ireader .lay,#screen-ireader .tht,#screen-ireader p,#screen-ireader textarea.jr{font-size:1em;line-height:1.5}\n"
    + "#screen-ireader h2,#screen-ireader .qcard .q,#screen-ireader .q,#screen-ireader .bub.ask{font-size:1.18em;line-height:1.3;font-weight:800}\n"
    + "#screen-ireader .quote{font-size:1em;line-height:1.5;font-style:italic}\n"
    + "/* labels/small text scale with the root too (but a step smaller) */\n"
    + "#screen-ireader .who,#screen-ireader .hint,#screen-ireader .note,#screen-ireader .tag,#screen-ireader small,#screen-ireader .fbt{font-size:0.82em}\n"
    + "/* top bar + step counter stay fixed (don't scale with --ir-fs) */\n"
    + "#screen-ireader .top,#screen-ireader .sub,#screen-ireader .xpill,#screen-ireader .ir-bulb{font-size:13px;line-height:1.3}\n"
    + "#screen-ireader .opt{word-break:break-word;overflow-wrap:anywhere}\n"
    + "/* force inner inline-styled spans/ems/bs to inherit instead of hard px */\n"
    + "#screen-ireader .main b,#screen-ireader .main em,#screen-ireader .main mark,#screen-ireader .main span,#screen-ireader .foot b,#screen-ireader .foot em,#screen-ireader .foot span{font-size:inherit}\n"
    + "/* restore emphasis inside IR bubbles/quotes/plain lines so key phrases stand out */\n"
    + "#screen-ireader .bub b,#screen-ireader .msg b,#screen-ireader .quote b,#screen-ireader .rp p b,#screen-ireader .fbx b,#screen-ireader .lead b,#screen-ireader .q b,#screen-ireader .rpx b{color:var(--p);font-weight:900}\n"
    + "#screen-ireader .bub em,#screen-ireader .msg em,#screen-ireader .quote em,#screen-ireader .rp p em,#screen-ireader .fbx em,#screen-ireader .lead em,#screen-ireader .q em{color:var(--p);font-style:italic;font-weight:800}\n"
    + "#screen-ireader .bub mark,#screen-ireader .msg mark,#screen-ireader .quote mark,#screen-ireader .rp p mark{background:#FFF3B0;color:var(--ink);padding:0 3px;border-radius:3px}\n"
    + "/* floating font-size buttons: default .35 so they never hide text. */\n"
    + "/* On touch/press they jump to 1 and stay full for 2s after the last tap, */\n"
    + "/* then fade back to .35. Scrolling keeps them at .35 — never obscuring content. */\n"
    + "#ir-fs-ctrl{position:fixed;top:50%;right:12px;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px;z-index:1050;opacity:.35;transition:opacity .35s ease}\n"
    + "html[dir=rtl] #ir-fs-ctrl{right:auto;left:12px}\n"
    + "#ir-fs-ctrl.on{opacity:1}\n"
    + "/* TRY AGAIN hidden on IR-completed quiz_summary (would re-enter old reader quiz) */\n"
    + "body.ir-from-interactive .qs-retry{display:none !important}\n"
    + "/* Round 16 — remove 48px end padding. Keep .main / .foot symmetric. */\n"
    + "/* +/- buttons stay floating at the screen edge and may overlap content. */\n"
    + "#screen-ireader .main,#screen-ireader .foot{padding-inline-start:18px;padding-inline-end:18px}\n"
    + "#screen-ireader .foot{padding-top:14px;padding-bottom:calc(22px + env(safe-area-inset-bottom))}\n"
    + "/* Full-bleed elements (lab scenes, image stages, image banners, scenes). */\n"
    + "/* Use width:100vw + margin-inline:calc(50% - 50vw) so they always span */\n"
    + "/* exactly the viewport width in both LTR and RTL, no horizontal scroll. */\n"
    + "#screen-ireader .scene,#screen-ireader .lab2,#screen-ireader .sorter,#screen-ireader .fan,#screen-ireader .prison2,#screen-ireader .ice,#screen-ireader .river,#screen-ireader .rban{width:100vw !important;max-width:100vw !important;margin-inline:calc(50% - 50vw) !important}\n"
    + "/* Match step: card + bins stack cleanly, no absolute heights, no clipping */\n"
    + "#screen-ireader .mstage{position:static !important;height:auto !important;min-height:0;margin-top:10px;display:flex;justify-content:center}\n"
    + "#screen-ireader .mcard{position:static !important;left:auto;top:auto;margin:0 auto !important;width:min(260px,80%);min-height:112px;height:auto}\n"
    + "#screen-ireader .mbins{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px;padding:0 4px}\n"
    + "#screen-ireader .mbin{min-height:72px;padding:10px 6px;display:flex;align-items:center;justify-content:center;text-align:center;overflow:visible;line-height:1.2;overflow-wrap:break-word;word-break:normal}\n"
    + "/* Tiles step — bug-2 fix. */\n"
    + "/* Before tap: [emoji + label] on one row with 'Tap' at the end. */\n"
    + "/* After tap (.b face): LABEL stays on top, verdict chip on its own line. */\n"
    + "/* Logical properties so the layout mirrors in HE. break-word, never break-all. */\n"
    + "#screen-ireader .tile{display:block;position:relative;margin-top:10px;min-height:64px;height:auto;perspective:700px}\n"
    + "#screen-ireader .tile .f{display:flex;align-items:center;justify-content:space-between;text-align:start;padding:12px 14px;gap:10px;flex-direction:row}\n"
    + "#screen-ireader .tile .f > :first-child{flex:1;min-width:0;text-align:start;white-space:normal;overflow-wrap:break-word;word-break:normal}\n"
    + "#screen-ireader .tile .f > :last-child{flex:none;margin-inline-start:auto}\n"
    + "#screen-ireader .tile .b{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;text-align:start;padding:10px 14px;gap:6px}\n"
    + "#screen-ireader .tile .b > :first-child{flex:none;width:100%;min-width:0;text-align:start;white-space:normal;overflow-wrap:break-word;word-break:normal}\n"
    + "#screen-ireader .tile .b > :last-child{flex:none;align-self:flex-start;background:rgba(0,0,0,.04);border-radius:999px;padding:4px 10px;font-weight:900;font-size:0.82em;margin-inline-start:0}\n"
    + "/* Sort step: label never collapses. Match step cards same. Catch-all. */\n"
    + "#screen-ireader .scard,#screen-ireader .mcard{min-width:0;overflow-wrap:break-word;word-break:normal}\n"
    + "#screen-ireader .scard b,#screen-ireader .mcard b{min-width:0;overflow-wrap:break-word;word-break:normal}\n"
    + "#screen-ireader .big2 .opt{min-width:0;overflow-wrap:break-word;word-break:normal}\n"
    + "#screen-ireader .opt{word-break:normal;overflow-wrap:break-word}\n"
    + "#ir-fs-ctrl button{width:28px;height:28px;border-radius:50%;border:0;background:#fff;color:#7B4FD4;font-weight:900;font-size:17px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(40,20,90,.2);padding:0;display:grid;place-items:center}\n"
    + "html.theme-dark #ir-fs-ctrl button, html.ir-theme-dark #ir-fs-ctrl button{background:#2b2640;color:#C9B5FF;box-shadow:0 2px 8px rgba(0,0,0,.5)}\n"
    + "#ir-fs-ctrl button:active{transform:scale(.94)}\n"
    + "/* ---- dark theme ---- */\n"
    + "#screen-ireader.ir-dark{color-scheme:dark;background:#16131f}\n"
    + "#screen-ireader.ir-dark .phone,#screen-ireader.ir-dark .view,#screen-ireader.ir-dark .foot{background:#16131f;color:#E8E3F2}\n"
    + "#screen-ireader.ir-dark{--ink:#E8E3F2;--body:#CFC7DE;--mut:#8B82A3;--line:#3a3352;--p:var(--p);--pl:#26203a;--pl2:#2f2846;--okbg:#1d3524;--okt:#9fe5a2;--nobg:#3a1f1f;--not:#f3a69a}\n"
    + "#screen-ireader.ir-dark .opt,#screen-ireader.ir-dark .tile .f,#screen-ireader.ir-dark .bub,#screen-ireader.ir-dark .sc,#screen-ireader.ir-dark .flag,#screen-ireader.ir-dark .more{background:#26203a;border-color:#3a3352;color:#E8E3F2;box-shadow:0 4px 0 #1f1a30}\n"
    + "#screen-ireader.ir-dark .msg{background:#26203a;color:#E8E3F2}\n"
    + "#screen-ireader.ir-dark .ln.me .msg{background:#EF9A4C;color:#16131f}\n"
    + "#screen-ireader.ir-dark .prog{background:#2a2440}\n"
    + "#screen-ireader.ir-dark .btn[disabled]{background:#2a2440;color:#5a527a;box-shadow:0 5px 0 #1a1530}\n"
    + "#screen-ireader.ir-dark .chip{background:#26203a;color:#EF9A4C;border-color:#EF9A4C;box-shadow:0 3px 0 #1f1a30}\n"
    + "#screen-ireader.ir-dark .quote{background:#241e38;color:#F2D29A;border-left-color:var(--gold)}\n"
    + "#screen-ireader.ir-dark .foot{border-top-color:#3a3352}\n"
    + "#screen-ireader.ir-dark .stat{background:#26203a;color:#E8E3F2;border-color:#3a3352}\n"
    + "#screen-ireader.ir-dark .paper{background:#2b2342;color:#E8E3F2;border-color:#3a3352}\n"
    + "#screen-ireader.ir-dark .back{background:#26203a;color:#E8E3F2;border-color:#3a3352;box-shadow:0 5px 0 #1f1a30}\n"
    + "#screen-ireader.ir-dark .ownb{background:#26203a;color:#CFC7DE;border-color:#3a3352}\n"
    + "/* IR screens 8/9/10/11 under modal-complete also take the dark theme */\n"
    + "html.ir-theme-dark #modal-complete .dc-stats-screen,html.ir-theme-dark #modal-complete .dc-thinker-screen,html.ir-theme-dark #screen-teaser{background:#16131f;color:#E8E3F2}\n"
    + "html.ir-theme-dark #modal-complete .dc-metric{background:#26203a;color:#E8E3F2;border-color:#3a3352}\n"
    + "html.ir-theme-dark #screen-teaser .hook-chip{background:#26203a;color:#EF9A4C;border-color:#EF9A4C}\n"
    + "/* ---- bulb icon on IR top bar (uses the app's .cb-bulb SVG) ---- */\n"
    + "#screen-ireader .ir-bulb{display:inline-block;width:28px;height:28px;flex:none;cursor:pointer}\n"
    + "";

  function _injectCss(){
    if(_cssInjected)return; _cssInjected=true;
    var s=document.createElement('style'); s.id='ir-css'; s.textContent=_CSS;
    document.head.appendChild(s);
  }

  // ---- Reading-size (floating +/- buttons, persisted, fade-on-scroll) ----
  function _irFsInit(){
    if(document.getElementById('ir-fs-ctrl'))return;
    var ctrl=document.createElement('div'); ctrl.id='ir-fs-ctrl';
    var plus =document.createElement('button'); plus.textContent='+';  plus.setAttribute('aria-label','Increase text size');
    var minus=document.createElement('button'); minus.textContent='−'; minus.setAttribute('aria-label','Decrease text size');
    ctrl.appendChild(plus); ctrl.appendChild(minus);
    document.body.appendChild(ctrl);
    // Persist (state.irFontScale OR localStorage fallback)
    function load(){
      try{if(state&&typeof state.irFontScale==='number')return state.irFontScale}catch(_){}
      try{var v=parseFloat(localStorage.getItem('_corpus_ir_fs'));if(v>=0.9&&v<=1.5)return v}catch(_){}
      return 1.0;
    }
    // Persistence: localStorage only. The engine previously also mirrored
    // to state.irFontScale + saveStateLocal(), but _irFsInit fires at
    // DOMContentLoaded — BEFORE the app's loadState() has restored the
    // user's saved state from localStorage. A save at that moment writes
    // the empty default `state` back, overwriting a mid-chapter user's
    // progress. Dropping the state mirror avoids the race entirely; the
    // localStorage key is authoritative for this UI preference.
    function save(v){
      try{localStorage.setItem('_corpus_ir_fs',String(v))}catch(_){}
      try{if(typeof state!=='undefined'&&state){state.irFontScale=v}}catch(_){}
    }
    function apply(v){
      v = Math.max(0.9, Math.min(1.5, Math.round(v*100)/100));
      var host=document.getElementById('screen-ireader');
      if(host) host.style.setProperty('--ir-fs', String(v));
      save(v);
      return v;
    }
    var cur = load();
    apply(cur);
    // Touch-boost: default .35 → 1 for 2s after the last tap, then fade back.
    var boostT=null;
    function boost(){
      ctrl.classList.add('on');
      clearTimeout(boostT);
      boostT=setTimeout(function(){ctrl.classList.remove('on')},2000);
    }
    minus.onclick=function(){cur = apply(cur - 0.1); boost();};
    plus.onclick =function(){cur = apply(cur + 0.1); boost();};
    // Any touch/press on the control (even outside the buttons) also boosts.
    ctrl.addEventListener('touchstart', boost, {passive:true});
    ctrl.addEventListener('pointerdown', boost, {passive:true});
    // Show when IR is active
    function syncVis(){
      var ir=document.getElementById('screen-ireader');
      ctrl.style.display = (ir && ir.classList.contains('active')) ? '' : 'none';
    }
    syncVis();
    new MutationObserver(syncVis).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']});
    // Scrolling does NOT boost — the buttons stay at .35 while you read.
    // RTL edge via html[dir]
    try{
      var dir=document.documentElement.getAttribute('dir');
      if(dir==='rtl'){ctrl.style.left='8px';ctrl.style.right='auto'}
    }catch(_){}
  }
  try{
    if(document.readyState==='complete'||document.readyState==='interactive')_irFsInit();
    else document.addEventListener('DOMContentLoaded', _irFsInit);
  }catch(_){}

  // (Removed in round 8: _irShowStarsOverlay, _irInjectIrChibi, ir-style
  // observer, chibi-availability map, and the on-reader-v7 force.
  // End-of-day chain now delegates entirely to the released old reader via
  // the day's quiz_summary section — see onFinish.)
  function _irRemovedPlaceholder(){ return; }
  if(false){
  function _irShowStarsOverlay_removed(subject, weekId, dayId, onContinue){
    try{
      var raw = window['INTERACTIVE_'+subject.toUpperCase()+'_CH1'];
      var day = raw && raw.days && raw.days.find(function(d){return d.id===dayId}) || raw.days[dayId-1];
      var isEn = (typeof state!=='undefined' && state.lang==='en');
      var dqKey = subject+'-'+weekId+'-'+dayId;
      var ft = (state.dayQuizFirstTry && state.dayQuizFirstTry[dqKey]) || {};
      var vals = Object.values(ft);
      var total = Math.max(vals.length, 1);
      var correct = vals.filter(Boolean).length;
      var stars = Math.min(3, Math.round((correct/total)*3));
      // Happy chibi — derive the day's main thinker from day.home (slug like
      // "wundt-curious" or "freud-worried") since content/interactive/* uses
      // image slugs. Images live under images/interactive/<subject>/<slug>-<mood>.webp.
      var home = day && day.home || '';
      var slug = String(home).toLowerCase().replace(/-(celebrate|curious|happy|plead|point|sleep|wave|worried).*$/,'');
      if(!slug){ slug = String(day && (day.thinker||day.thinkerId||'')).toLowerCase(); }
      // Map engine slugs to the onb-thinkers filename slugs.
      var onbSlug = ({ soc:'socrates' })[slug] || slug;
      // Fallback chain: onb-thinkers/<slug>-happy.png → interactive/<subj>/<slug>-happy.webp
      // → interactive/<subj>/<slug>-curious.webp. onerror advances through it.
      var chibiUrl = 'images/onb-thinkers/'+onbSlug+'-happy.png';
      var chibiFallbacks = [
        'images/interactive/'+subject+'/'+slug+'-happy.webp',
        'images/interactive/'+subject+'/'+slug+'-curious.webp',
      ];
      // Expose last-used chibi path on window for the stats-logging table.
      window._irChibiLog = window._irChibiLog || [];
      window._irChibiLog.push({ subject:subject, day:dayId, thinker:onbSlug, tried:chibiUrl, fallbacks:chibiFallbacks });
      var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/></svg>';
      var medsHtml = '';
      for(var i=0;i<3;i++){
        var on = i<stars;
        medsHtml += '<span class="qs-med'+(on?' qs-on':'')+'" aria-label="star '+(i+1)+', '+(on?'earned':'empty')+'">'+STAR+'</span>';
      }
      var headlines = isEn
        ? {0:'Dialogue <em>complete!</em>',1:'<em>One</em> correct answer!',2:'<em>Two</em> correct answers!',3:'<em>Perfect</em> dialogue!'}
        : {0:'הדיאלוג <em>הושלם!</em>',1:'תשובה נכונה <em>אחת!</em>',2:'<em>שתי</em> תשובות נכונות!',3:'דיאלוג <em>מושלם!</em>'};
      var hl = headlines[Math.min(correct,3)] || headlines[0];
      var subhead = isEn
        ? (stars===3 ? 'Every question, answered right.' : (correct>0 ? correct+' sharp answer'+(correct>1?'s':'')+' this round.' : 'Another idea to keep.'))
        : (stars===3 ? 'כל השאלות נענו נכון.' : (correct>0 ? correct+' תשובות חדות בסבב הזה' : 'עוד רעיון לקחת איתך.'));
      // Spec: happy chibi ~120px top, 3 star coins, headline "<word> dialogue!"
      // with the first word in orange #EF9A4C, subline, orange full-width CTA.
      // All strings resolve through window.INTERACTIVE_STRINGS (strings-*.json).
      var S = (window.INTERACTIVE_STRINGS && window.INTERACTIVE_STRINGS[isEn?'en':'he']) || {};
      var rating = stars===3 ? 'perfect' : (stars===2 ? 'great' : 'good');
      var firstWord = S['ir.stars.word_'+rating] || rating;
      var hlRest = S['ir.stars.hl_rest'] || ' dialogue!';
      var thinkerLabel = (window.THINKERS_EN && window.THINKERS_EN[onbSlug]) || (window.THINKERS && window.THINKERS[onbSlug]) || (onbSlug.charAt(0).toUpperCase()+onbSlug.slice(1));
      var subTmpl = stars===3 ? (S['ir.stars.sub_perfect']||'') : (S['ir.stars.sub_partial']||'');
      var subline = subTmpl.replace('{thinker}', thinkerLabel).replace('{correct}', String(correct)).replace('{total}', String(total));
      var cta = S['ir.stars.cta'] || 'CONTINUE';
      var existing = document.getElementById('ir-stars-overlay');
      if(existing) existing.remove();
      var el = document.createElement('div');
      el.id='ir-stars-overlay';
      var dark = document.documentElement.classList.contains('theme-dark') || document.documentElement.classList.contains('ir-theme-dark');
      el.style.cssText='position:fixed;inset:0;z-index:1400;display:flex;flex-direction:column;align-items:stretch;background:'+(dark?'#16131f':'#F8F5FF')+';padding:calc(20px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom));font-family:DM Sans,Rubik,Nunito,system-ui,sans-serif;color:'+(dark?'#E8E3F2':'#2A1266')+'';
      if(isEn) el.setAttribute('dir','ltr'); else el.setAttribute('dir','rtl');
      el.innerHTML =
        '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">'
        + '<img class="qs-cel" data-fallbacks=\''+JSON.stringify(chibiFallbacks)+'\' src="./'+chibiUrl+'" alt="" aria-hidden="true" style="width:120px;height:120px;object-fit:contain" onerror="(function(img){var fb=JSON.parse(img.dataset.fallbacks||\'[]\');if(fb.length){img.src=\'./\'+fb.shift();img.dataset.fallbacks=JSON.stringify(fb);}else{img.onerror=null;img.style.visibility=\'hidden\';}console.log(\'[IR chibi]\',img.src);})(this)" onload="console.log(\'[IR chibi used]\',this.src)">'
        + '<div class="qs-meds" style="display:flex;gap:12px;justify-content:center;margin-top:4px">'+medsHtml+'</div>'
        + '<h2 class="qs-hl" style="text-align:center;font-size:1.6471em;margin:4px 0;color:'+(dark?'#E8E3F2':'#2A1266')+';font-weight:900"><span style="color:#EF9A4C">'+firstWord+'</span>'+hlRest+'</h2>'
        + '<p class="qs-sl" style="text-align:center;font-size:1em;line-height:1.5;color:'+(dark?'#CFC7DE':'#4A3380')+';margin:0 12px">'+subline+'</p>'
        + '</div>'
        + '<button class="qs-cta" style="width:100%;border:0;border-radius:16px;padding:16px;font-weight:900;font-size:0.8824em;letter-spacing:1px;color:#fff;background:#EF9A4C;box-shadow:0 5px 0 #C9792E;cursor:pointer;min-height:54px;margin-top:12px">'+cta+'</button>';
      // Stars CSS might not be in scope — inline a minimal shim
      var css = document.createElement('style');
      css.textContent = '#ir-stars-overlay .qs-med{width:48px;height:48px;display:inline-grid;place-items:center;border-radius:50%;background:'+(dark?'#2a2440':'#F0E2D6')+';color:'+(dark?'#5a527a':'#B38B6D')+';box-shadow:0 3px 0 '+(dark?'#1a1530':'#D9C5B0')+';transition:all .3s}'
        + '#ir-stars-overlay .qs-med.qs-on{background:#F2C94C;color:#fff;box-shadow:0 3px 0 #C9A635;animation:irStarPop .5s cubic-bezier(.34,1.56,.64,1)}'
        + '#ir-stars-overlay .qs-med svg{width:30px;height:30px}'
        + '@keyframes irStarPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}'
        + '#ir-stars-overlay .qs-cta:active{transform:translateY(3px);box-shadow:0 2px 0 #C9792E}';
      el.appendChild(css);
      document.body.appendChild(el);
      var btn = el.querySelector('.qs-cta');
      btn.onclick = function(){
        try{el.remove()}catch(_){}
        if(typeof onContinue==='function') onContinue();
      };
      console.log('[IR] stars overlay shown: stars='+stars+' correct='+correct+'/'+total, 'thinker='+slug);
    }catch(e){
      console.warn(LOG,'_irShowStarsOverlay failed',e);
      if(typeof onContinue==='function') onContinue();
    }
  }
  // Known happy chibi availability: scanned images/onb-thinkers/<slug>-happy.png.
  // Only these three exist today; everyone else falls back to -celebrate.png.
  window._irHappyAvailable = { socrates:true, freud:true, smith:true };

  // Inject (or re-apply) the IR happy chibi into dc-stats-screen (9) and
  // dc-thinker-screen (10), reading the chibi path from modal-complete's
  // data-ir-chibi attribute. Runs multiple times (debounced via class
  // check) so the app's internal re-renders don't wipe it.
  function _irInjectIrChibi(){
    var mc = document.getElementById('modal-complete');
    if(!mc || !mc.classList.contains('ir-style')) return;
    var url = mc.getAttribute('data-ir-chibi') || '';
    var fb = (function(){try{return JSON.parse(mc.getAttribute('data-ir-chibi-fallbacks')||'[]')}catch(_){return[]}})();
    if(!url) return;
    var dcStats = document.getElementById('dc-stats-screen');
    if(dcStats && !dcStats.querySelector('.ir-chibi')){
      var img = document.createElement('img');
      img.className='ir-chibi';
      img.src='./'+url;
      img.alt=''; img.setAttribute('aria-hidden','true');
      img.dataset.fallbacks = JSON.stringify(fb);
      img.onerror = function(){
        var _fb=JSON.parse(img.dataset.fallbacks||'[]');
        if(_fb.length){ img.src='./'+_fb.shift(); img.dataset.fallbacks=JSON.stringify(_fb); }
        else{ img.onerror=null; img.style.visibility='hidden'; }
      };
      img.onload=function(){console.log('[IR chibi used]', img.src)};
      dcStats.insertBefore(img, dcStats.firstChild);
    }
    var dcThinker = document.getElementById('dc-thinker-screen');
    if(dcThinker && !dcThinker.querySelector('.ir-card-head')){
      var isEn = state && state.lang === 'en';
      var thinker = mc.getAttribute('data-ir-thinker') || '';
      var thinkerLabel = (window.THINKERS_EN && window.THINKERS_EN[thinker])
                      || (window.THINKERS && window.THINKERS[thinker])
                      || (thinker.charAt(0).toUpperCase()+thinker.slice(1));
      var S = (window.INTERACTIVE_STRINGS && window.INTERACTIVE_STRINGS[isEn?'en':'he']) || {};
      var eye = S['ir.card.eye'] || 'NEW CARD';
      var youMet = (S['ir.card.you_met'] || 'You met {thinker}!').replace('{thinker}', thinkerLabel);
      var sub = S['ir.card.sub'] || 'A new thinker joins you';
      var head = document.createElement('div');
      head.className='ir-card-head';
      head.innerHTML = '<div class="ir-card-eye">'+eye+'</div>'
        + '<h2 class="ir-card-title">'+youMet+'</h2>'
        + '<div class="ir-card-sub">'+sub+'</div>';
      dcThinker.insertBefore(head, dcThinker.firstChild);
    }
  }

  // Chibi + card-head injection runs off a MutationObserver on modal-complete
  // so the first render of dc-stats-screen or dc-thinker-screen triggers it
  // immediately — no setTimeout chains. Also clears ir-style + on-reader-v7
  // when the modal closes so the next non-IR open paints with the default.
  try{
    var _mc = document.getElementById('modal-complete');
    if(_mc){
      new MutationObserver(function(){
        if(!_mc.classList.contains('ir-style')) return;
        if(_mc.classList.contains('active')){
          // Inject whenever either screen appears in the subtree.
          try{ _irInjectIrChibi(); }catch(_){}
        } else {
          _mc.classList.remove('ir-style');
          _mc.removeAttribute('data-ir-chibi');
          _mc.removeAttribute('data-ir-chibi-fallbacks');
          _mc.removeAttribute('data-ir-thinker');
          // Only clear on-reader-v7 if WE added it — old-reader users may
          // have had it as the real reader-scope class.
          if(_mc.getAttribute('data-ir-had-v7')==='0'){
            try{ document.body.classList.remove('on-reader-v7'); }catch(_){}
          }
          _mc.removeAttribute('data-ir-had-v7');
          var dcStats = document.getElementById('dc-stats-screen');
          var dcThinker = document.getElementById('dc-thinker-screen');
          if(dcStats){ var c=dcStats.querySelector('.ir-chibi'); if(c)c.remove(); }
          if(dcThinker){ var h=dcThinker.querySelector('.ir-card-head'); if(h)h.remove(); }
        }
      }).observe(_mc, { subtree:true, childList:true, attributes:true, attributeFilter:['class','style'] });
    }
  }catch(_){}
  }  // end if(false) — removed in round 8

  // ---- IR dark theme follower: mirror html.theme-dark → #screen-ireader.ir-dark ----
  function _irThemeSync(){
    var ir=document.getElementById('screen-ireader');
    if(!ir)return;
    var dark = document.documentElement.classList.contains('theme-dark')
            || document.documentElement.getAttribute('data-theme')==='dark';
    ir.classList.toggle('ir-dark', !!dark);
    document.documentElement.classList.toggle('ir-theme-dark', !!dark);
  }
  try{
    _irThemeSync();
    new MutationObserver(_irThemeSync).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']});
  }catch(_){}

  // -------------------- IMG resolver --------------------

  // Build + inject a synthetic DIALOGUE_HOOKS entry for the just-completed
  // day (keyed `<subject>-<week>-<dayId>`) whose `.tease` previews the next
  // interactive day: title, speaker thinker, opening ask bubble + chips.
  // finishDay's own `_hookShouldEnqueueTeaser` reads this and queues the
  // teaser via `window._hookPendingTeaser`; the celebration queue drains
  // it after dc-stats + (optional) thinker-card.
  //
  // Also registers the next thinker in HOOK_SPEAKERS + the chip set in
  // HOOK_OPTIONS so _hookChat renders them without touching the shipped
  // content/hooks.js tables. Keys are prefixed `_ir_` to avoid collision.
  //
  // No `callback` field is added → `_hookShowCallbackScreen` ("One more
  // thing") naturally skips. If the next day isn't interactive, returns
  // null and the normal hook (if any) takes over unchanged.
  function _irInjectSyntheticTeaser(subject, weekId, justFinishedDayId){
    try{
      var raw = window['INTERACTIVE_'+subject.toUpperCase()+'_CH1'];
      if(!raw || !raw.days) return null;
      var nextIdx = justFinishedDayId; // dayId is 1-based → next day index is dayId
      var nextDay = raw.days[nextIdx];
      if(!nextDay) return null;
      // Need DIALOGUE_HOOKS globals; the hook deps are checked by
      // _hooksActive() + bail if any missing.
      if(!window.DIALOGUE_HOOKS) window.DIALOGUE_HOOKS = {};
      if(!window.HOOK_SPEAKERS) window.HOOK_SPEAKERS = {};
      if(!window.HOOK_OPTIONS) window.HOOK_OPTIONS = {};

      var strs = window.INTERACTIVE_STRINGS || {};
      function pick(id, fallback){
        var he = (strs.he && strs.he[id]) || fallback;
        var en = (strs.en && strs.en[id]) || he;
        return { he: he, en: en };
      }

      // Speaker: register the next day's "who" under a unique _ir_ key so
      // the HE/EN name + chibi all come from our data.
      var speakerKey = '_ir_' + subject + '_d' + nextIdx;
      var whoHe = (nextDay.who) || '';
      var whoEn = (strs.en && strs.en[subject+'.d'+nextIdx+'.who']) || whoHe;
      var homeImg = nextDay.home;
      var chibi = homeImg ? ('images/interactive/'+subject+'/'+homeImg+'.webp') : '';
      window.HOOK_SPEAKERS[speakerKey] = { he: whoHe, en: whoEn, chibi: chibi };

      // The opening step (we assume index 0 is ask with .q .opts .key).
      var s0 = nextDay.steps && nextDay.steps[0];
      if(!s0 || s0.k !== 'ask' || !s0.opts || !s0.key) {
        // No ask-shaped opener — build a minimal non-interactive tease
        // (title + one speaker line, no chips).
        var titleT = pick(subject+'.d'+nextIdx+'.t', nextDay.t);
        var introT = pick(subject+'.d'+nextIdx+'.s0.say', (s0 && s0.say) || '');
        var dKey = subject + '-' + weekId + '-' + justFinishedDayId;
        window.DIALOGUE_HOOKS[dKey] = Object.assign({}, window.DIALOGUE_HOOKS[dKey] || {}, {
          _irSynthetic: true,
          tease: {
            title: titleT,
            chat: [ { s: speakerKey, he: introT.he, en: introT.en } ],
            lock: pick(subject+'.d'+justFinishedDayId+'.nextHook', ''),
            images: chibi ? [chibi] : [],
            next: subject + '-' + weekId + '-' + (justFinishedDayId + 1),
          }
        });
        return dKey;
      }

      var titleT = pick(subject+'.d'+nextIdx+'.t', nextDay.t);
      var sayT   = pick(subject+'.d'+nextIdx+'.s0.say', s0.say || '');
      var qT     = pick(subject+'.d'+nextIdx+'.s0.q', s0.q || '');

      // Chips come from s0.opts (array of [emoji, text]). Register them
      // in HOOK_OPTIONS under a per-day key. Option text through strings
      // for each index.
      var optsKey = '_ir_opts_' + subject + '_d' + nextIdx;
      window.HOOK_OPTIONS[optsKey] = (s0.opts || []).map(function(o, i){
        var id = subject + '.d' + nextIdx + '.s0.opts.' + i + '.1';
        var he = (strs.he && strs.he[id]) || (Array.isArray(o) ? o[1] : String(o));
        var en = (strs.en && strs.en[id]) || he;
        return { he: he, en: en };
      });

      var dKey = subject + '-' + weekId + '-' + justFinishedDayId;
      window.DIALOGUE_HOOKS[dKey] = Object.assign({}, window.DIALOGUE_HOOKS[dKey] || {}, {
        _irSynthetic: true,
        tease: {
          title: titleT,
          chat: [
            { s: speakerKey, he: sayT.he, en: sayT.en },
            { s: speakerKey, he: qT.he, en: qT.en },
            { ask: s0.key, options: optsKey, write: true }
          ],
          lock: pick(subject+'.d'+justFinishedDayId+'.nextHook', ''),
          images: chibi ? [chibi] : [],
          next: subject + '-' + weekId + '-' + (justFinishedDayId + 1),
        }
      });
      return dKey;
    }catch(e){ console.warn(LOG, 'synthetic teaser build failed', e); return null; }
  }

  function _makeIMG(subject){
    return new Proxy({}, {
      get:function(_,key){
        if(typeof key!=='string')return undefined;
        return 'images/interactive/'+subject+'/'+key+'.webp';
      }
    });
  }

  // -------------------- CH speaker registries --------------------
  // Names come from INTERACTIVE_STRINGS under char.<subject>.<key>; only
  // the image key, color, and bg stay in code.
  var CH_META_BY_SUBJECT={
    philosophy:{
      // Keys MUST match chat `{s:'...'}` ids in the extracted data, which
      // mirror prototypes/phil-ch1.html's CH table (not the day-cover `-curious`
      // variants). `rus`/`marc` vs `russell`/`marcus` and `laches`/`nicias`
      // were missing; bubble() threw on day 2 Laches dialogue.
      soc:   {i:'soc-happy',        c:'#7B4FD4',bg:'#F3EEFF'},
      plato: {i:'plato-point',      c:'#7B4FD4',bg:'#F3EEFF'},
      rus:   {i:'russell-point',    c:'#7B4FD4',bg:'#F3EEFF'},
      witt:  {i:'witt-point',       c:'#7B4FD4',bg:'#F3EEFF'},
      marc:  {i:'marcus-curious',   c:'#7B4FD4',bg:'#F3EEFF'},
      laches:{i:'laches-confident', c:'#C0392B',bg:'#FDECEA'},
      nicias:{i:'nicias-confident', c:'#2E7CE2',bg:'#EAF2FD'},
      friend:{i:'friend-argue',     c:'#2E7CE2',bg:'#EAF2FD'},
      // Round 14 — critic pointed to friend-argue since no critic.webp exists.
      critic:{i:'friend-argue',   c:'#6B5F87',bg:'#F1EEF6'}
    },
    psychology:{
      wundt:{i:'wundt-happy',c:'#C0631E',bg:'#FFF1E4'},
      james:{i:'james-curious',c:'#C0631E',bg:'#FFF1E4'},
      freud:{i:'freud-happy',c:'#C0631E',bg:'#FFF1E4'},
      jung:{i:'jung-curious',c:'#C0631E',bg:'#FFF1E4'},
      skinner:{i:'skinner-happy',c:'#C0631E',bg:'#FFF1E4'},
      rogers:{i:'rogers-curious',c:'#C0631E',bg:'#FFF1E4'},
      friend:{i:'friend-talk',c:'#2E7CE2',bg:'#EAF2FD'},
      critic:{i:'friend-argue',c:'#6B5F87',bg:'#F1EEF6'},
      classic:{i:'freud-curious',c:'#6B5F87',bg:'#F1EEF6'},
      behav:{i:'skinner-curious',c:'#6B5F87',bg:'#F1EEF6'}
    },
    economics:{
      samuelson:{i:'samuelson-curious',c:'#1C4FA8',bg:'#EEF4FF'},
      smith:{i:'smith-curious',c:'#1C4FA8',bg:'#EEF4FF'},
      marx:{i:'marx-curious',c:'#1C4FA8',bg:'#EEF4FF'},
      keynes:{i:'keynes-curious',c:'#1C4FA8',bg:'#EEF4FF'},
      friedman:{i:'friedman-curious',c:'#1C4FA8',bg:'#EEF4FF'},
      sen:{i:'sen-curious',c:'#1C4FA8',bg:'#EEF4FF'},
      friend:{i:'friend-talk',c:'#2E7CE2',bg:'#EAF2FD'},
      // economics has no friend-argue.webp; use friend-talk (only variant available).
      critic:{i:'friend-talk',c:'#6B5F87',bg:'#F1EEF6'}
    }
  };
  function _buildCH(subject){
    var meta=CH_META_BY_SUBJECT[subject]||{};
    var out={};
    for(var k in meta)if(Object.prototype.hasOwnProperty.call(meta,k)){
      var m=meta[k];
      var n=_str('char.'+subject+'.'+k);
      out[k]={n:n||k,i:m.i,c:m.c,bg:m.bg};
    }
    return out;
  }
  var CH_BY_SUBJECT=new Proxy({},{get:function(_,s){return _buildCH(String(s))}});

  // -------------------- Translation --------------------
  function _str(key){
    try{
      var lang=(typeof state!=='undefined'&&state&&state.lang)||'he';
      var tbl=window.INTERACTIVE_STRINGS&&window.INTERACTIVE_STRINGS[lang];
      if(tbl&&tbl[key]!=null)return tbl[key];
      // Fall back to HE so the engine never renders a blank chrome string
      var he=window.INTERACTIVE_STRINGS&&window.INTERACTIVE_STRINGS.he;
      if(he&&he[key]!=null)return he[key];
    }catch(_){}
    return null;
  }
  // T(id, vars) for engine chrome — resolves ui.<id> and substitutes {vars}.
  function _tui(id,vars){
    var s=_str('ui.'+id); if(s==null)return '';
    if(vars)s=String(s).replace(/\{(\w+)\}/g,function(m,k){return vars[k]==null?m:String(vars[k])});
    return s;
  }
  function _esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  // -------------------- Data: compile tmpl/cond/fn --------------------
  function _compileTmpl(tmpl){
    var escaped=tmpl.replace(/\\/g,'\\\\').replace(/`/g,'\\`');
    var src=escaped.replace(/\{\{([^}]+)\}\}/g, function(_,e){return '${'+e+'}'});
    try{return new Function('A','esc','return `'+src+'`')}
    catch(e){console.warn(LOG,'tmpl compile failed:',tmpl); return function(){return tmpl}}
  }
  function _compileCond(src){
    try{return new Function('A','esc','return ('+src+')')}
    catch(e){console.warn(LOG,'cond compile failed:',src); return function(){return false}}
  }
  function _compileFn(src){
    try{
      var m=src.match(/^\s*A\s*=>\s*([\s\S]*)$/);
      var body=m?m[1]:src;
      return new Function('A','esc','return ('+body+')');
    }catch(e){console.warn(LOG,'fn compile failed:',src); return function(){return ''}}
  }
  function _walkBuild(val,path,lang){
    if(val==null)return val;
    if(typeof val==='string'){
      if(lang==='he')return val;
      var tr=_str(path); return (tr!=null&&tr!=='')?tr:val;
    }
    if(Array.isArray(val))return val.map(function(v,i){return _walkBuild(v,path+'.'+i,lang)});
    if(typeof val==='object'){
      if(typeof val.tmpl==='string'){
        var raw=val.tmpl;
        if(lang!=='he'){var tr=_str(path); if(tr==null||tr==='')tr=_str(path+'.tmpl'); if(tr!=null&&tr!=='')raw=tr}
        var f=_compileTmpl(raw);
        return function(A){try{return f(A||{}, _esc)}catch(e){return ''}};
      }
      if(typeof val.cond==='string'){
        // Strings exporter keys branches as `<path>.cond.then` / `.cond.else`,
        // not `<path>.then` / `<path>.else`. Match that.
        var tV=_walkBuild(val.then,path+'.cond.then',lang);
        var eV=_walkBuild(val.else,path+'.cond.else',lang);
        var c=_compileCond(val.cond);
        return function(A){
          var pick;
          try{pick=c(A||{}, _esc)?tV:eV}catch(_){pick=eV}
          return typeof pick==='function'?pick(A):pick;
        };
      }
      if(typeof val.fn==='string'){
        // EN translation path: strings-en.json may carry a replacement fn body
        // at `<path>.fn` or the bare `<path>`. Without this, Hebrew string
        // literals inside the fn body bypass the string table entirely.
        var fnBody=val.fn;
        if(lang!=='he'){
          var tr=_str(path+'.fn'); if(tr==null||tr==='')tr=_str(path);
          if(tr!=null&&tr!=='')fnBody=tr;
        }
        var fn=_compileFn(fnBody);
        return function(A){try{return fn(A||{}, _esc)}catch(e){return ''}};
      }
      var out={};
      for(var k in val)if(Object.prototype.hasOwnProperty.call(val,k)){
        out[k]=_walkBuild(val[k],path+'.'+k,lang);
      }
      return out;
    }
    return val;
  }
  function _buildDays(subject,lang){
    var pack=null;
    if(subject==='philosophy')pack=window.INTERACTIVE_PHILOSOPHY_CH1;
    else if(subject==='psychology')pack=window.INTERACTIVE_PSYCHOLOGY_CH1;
    else if(subject==='economics')pack=window.INTERACTIVE_ECONOMICS_CH1;
    if(!pack||!Array.isArray(pack.days))return null;
    return pack.days.map(function(day,i){
      var base=subject+'.d'+i;
      var o={};
      ['t','who','home','card','cardName','cardLevel'].forEach(function(f){
        if(day[f]!=null)o[f]=_walkBuild(day[f],base+'.'+f,lang);
      });
      o.steps=(day.steps||[]).map(function(step,j){
        var sp=base+'.s'+j;
        var outStep={k:step.k};
        for(var key in step){if(key==='k')continue;
          outStep[key]=_walkBuild(step[key],sp+'.'+key,lang);
        }
        return outStep;
      });
      return o;
    });
  }

  // -------------------- Host --------------------
  function _buildHost(subject){
    var el=document.getElementById('screen-ireader');
    if(!el){
      el=document.createElement('div'); el.id='screen-ireader';
      el.innerHTML=
        '<div class="phone" id="ir-phone">'+
          '<div class="toast" id="ir-toast"></div>'+
          '<div class="modal" id="ir-modal"><div class="sheet"><img id="ir-mimg" alt=""><h3></h3><p></p><button class="btn" id="ir-stay"></button><button class="ghost" id="ir-leave"></button></div></div>'+
        '</div>';
      document.body.appendChild(el);
    }
    var isEn=(typeof state!=='undefined'&&state&&state.lang==='en');
    var sheet=el.querySelector('#ir-modal .sheet, #modal .sheet');
    if(sheet){
      sheet.querySelector('h3').textContent=_tui('exit_title');
      sheet.querySelector('p').textContent=_tui('exit_body');
      sheet.querySelector('button.btn').textContent=_tui('exit_stay');
      sheet.querySelector('button.ghost').textContent=_tui('exit_leave');
    }
    // Clear phone content other than toast + modal + anchoring divs
    var phoneEl=el.querySelector('#ir-phone, #phone');
    [].slice.call(phoneEl.children).forEach(function(c){
      if(c.id==='ir-toast'||c.id==='toast'||c.id==='ir-modal'||c.id==='modal')return;
      c.remove();
    });
    // Normalize ids to the ones the engine expects.
    var remap=[['ir-phone','phone'],['ir-toast','toast'],['ir-modal','modal'],['ir-mimg','mimg'],['ir-stay','stay'],['ir-leave','leave']];
    remap.forEach(function(p){var n=el.querySelector('#'+p[0]);if(n)n.id=p[1]});
    el.className=''; el.classList.add('active','subj-'+subject);
    // Hide the main app chrome (topbar / bottom-nav / stats-subheader /
    // drawer-toggle) while IR is active. Keeps IR as a screen in the
    // stack rather than an overlay, per CLAUDE.md z-index map.
    try { document.body.classList.add('on-ireader'); } catch(_){}
    // Belt + braces: the IR's completion handoff mounts the legacy
    // reader's "Complete Dialogue ✓" footer into #reader-btn-bar at
    // the end of the previous day. That bar is a sibling of #screen-*
    // elements, so the `[id^="screen-"]` hide below doesn't touch it.
    // On the next day's IR open the stale button would still be
    // visible on top of IR's first step. Hide + empty it defensively
    // in addition to the CSS rule above, so a dropped class cascade
    // (text-size change, theme switch) can't resurface the button.
    try {
      var _bb = document.getElementById('reader-btn-bar');
      if (_bb) { _bb.style.display = 'none'; _bb.innerHTML = ''; }
    } catch(_){}
    // After an IR day handoff we left the host hidden via inline
    // style="display:none". className='' does NOT clear the inline
    // display, so the next openReader → _irOpen would attach .active to
    // an invisible host. Clear the inline display + any leftover
    // reader-v7/ir-from-interactive/reader-editorial body classes from
    // the previous day's end chain so the new IR day renders cleanly.
    try{ el.style.display=''; }catch(_){}
    try{ document.body.classList.remove('on-reader-v7','reader-editorial','ir-from-interactive'); }catch(_){}
    // Also close any modals/screens left over from the previous handoff.
    try{ var _mc=document.getElementById('modal-complete'); if(_mc) _mc.classList.remove('active'); }catch(_){}
    try{ var _sr=document.getElementById('screen-reader'); if(_sr){ _sr.classList.remove('reader-v7','active'); _sr.style.display='none'; } }catch(_){}
    // Mirror the app's dark mode onto the IR shell on every open so the
    // theme-dark class set after boot still applies.
    try{
      var _d = document.documentElement.classList.contains('theme-dark')
            || document.documentElement.classList.contains('dark')
            || document.documentElement.getAttribute('data-theme')==='dark';
      el.classList.toggle('ir-dark', !!_d);
      document.documentElement.classList.toggle('ir-theme-dark', !!_d);
    }catch(_){}
    el.dir=isEn?'ltr':'rtl';
    // Delegated image-error fallback. If an img inside #screen-ireader fails
    // to load (missing asset, bad slug), swap src to the main-tree portrait
    // at images/<slug>.webp where <slug> is the basename stripped of mood
    // suffixes (-curious/-point/etc). Prevents broken-image boxes from ever
    // showing. One-shot per <img> via data-ir-fallback to avoid loops.
    try {
      el.addEventListener('error', function (ev) {
        var t = ev && ev.target;
        if (!t || t.tagName !== 'IMG' || t.dataset.irFallback) return;
        t.dataset.irFallback = '1';
        var src = t.getAttribute('src') || '';
        // images/interactive/<subject>/<slug>-<mood>.webp → extract slug
        var m = src.match(/images\/interactive\/[^\/]+\/([^\/]+?)(?:-(?:celebrate|curious|happy|plead|point|sleep|wave|worried|confident|confused|argue|talk))?\.webp$/);
        if (!m) return;
        var slug = m[1];
        // Map engine slugs to main-tree filenames.
        var mainSlug = ({ soc:'socrates', marc:'marcus-aurelius', rus:'russell', witt:'wittgenstein', card_soc:'socrates' })[slug] || slug;
        t.src = 'images/' + mainSlug + '.webp';
      }, true);
    } catch (_) {}
    return el;
  }

  // -------------------- Bulb drain --------------------
  // Planned cutoff mirroring _bulbPlanDialogue in the regular reader:
  //   - If level * capacity >= 1 this dialogue fits on the remaining
  //     credit → drain evenly across every step, no mid-dialogue cutoff.
  //   - Otherwise cut at the first quiz step; if there's no quiz, at
  //     floor(0.6 * totalSteps); never inside a chat sequence (advance
  //     past consecutive chats to the next boundary). Drain is sized so
  //     level hits exactly 0 at the planned step, and the paywall fires
  //     on the advance INTO that step.
  // Plan is computed once per dialogue open and cached on ctx._bulbPlan.
  function _irFindCutoff(steps, totalSteps) {
    var firstQuizIdx = -1;
    for (var i = 0; i < steps.length; i++) {
      if (steps[i] && steps[i].k === 'quiz') { firstQuizIdx = i; break; }
    }
    var idx = (firstQuizIdx >= 0) ? firstQuizIdx : Math.floor(totalSteps * 0.6);
    // Never interrupt a chat sequence — advance past consecutive chats.
    while (idx < totalSteps && steps[idx] && steps[idx].k === 'chat') idx++;
    return idx;
  }
  function _bulbPlanIrDialogue(ctx) {
    try {
      if (typeof window._bulbLevel !== 'function') return null;
      if (typeof window._isUserPaidOrTrialNow === 'function' && _isUserPaidOrTrialNow()) return null;
      var cost = window.BULB_COST_PER_DIALOGUE;
      if (typeof cost !== 'number' || !cost) return null;
      var totalSteps = ctx.totalSteps || 0;
      if (totalSteps <= 0) return null;
      var steps = (ctx.DAYS && ctx.DAYS[ctx.dayIdx] && ctx.DAYS[ctx.dayIdx].steps) || [];
      var level = _bulbLevel();
      var bulb = (state && state.bulb) || {};
      var fillType = bulb.fillType === 'refill' ? 'refill' : 'first';
      var capacity = (typeof bulb.capacity === 'number' && bulb.capacity > 0)
                     ? bulb.capacity
                     : (typeof window._bulbCapacityFor === 'function' ? window._bulbCapacityFor(fillType) : 2.5);
      var dialoguesLeft = level * capacity;
      if (dialoguesLeft >= 1) {
        // Enough credit to finish — drain the full 1/capacity evenly across
        // every step, no mid-dialogue paywall for this dialogue.
        return { cutoffIdx: totalSteps, cutoffStepKind: null, perStepDrain: (1 / capacity) / totalSteps, planLevel: level, planCapacity: capacity };
      }
      // Tight credit — plan the cutoff.
      var cutoffIdx = _irFindCutoff(steps, totalSteps);
      var perStepDrain = cutoffIdx > 0 ? (level / cutoffIdx) : level;
      return {
        cutoffIdx: cutoffIdx,
        cutoffStepKind: steps[cutoffIdx] ? steps[cutoffIdx].k : null,
        perStepDrain: perStepDrain,
        planLevel: level,
        planCapacity: capacity,
      };
    } catch (_) { return null; }
  }
  function _bulbDrainStep(ctx) {
    try {
      if (typeof window._bulbLevel !== 'function') return;
      if (!ctx._bulbPlan) ctx._bulbPlan = _bulbPlanIrDialogue(ctx);
      var plan = ctx._bulbPlan;
      if (!plan) return;
      if (typeof window._bulbDrain === 'function') window._bulbDrain(plan.perStepDrain);
      // Paywall fires on the advance INTO the planned cutoff step. The
      // regular reader fires exactly the same way (bulb hits 0 at depth).
      var atCutoff = (ctx.stepIndex >= plan.cutoffIdx) && (plan.cutoffIdx < ctx.totalSteps);
      if (atCutoff && !ctx._bulbPaywalled) {
        ctx._bulbPaywalled = true;
        try {
          if (typeof state !== 'undefined' && state) {
            state.bulbResume = { subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId, stepIndex: ctx.stepIndex };
            _saveAnswers();
          }
        } catch (_) {}
        try {
          if (typeof window._bulbShowPaywall === 'function') {
            _bulbShowPaywall({ variant: 'empty_mid', subject: ctx.subject, weekId: ctx.weekId, dayId: ctx.dayId });
            window._irClose && _irClose('bulb_empty');
          }
        } catch (_) {}
      }
    } catch (_) {}
  }

  // -------------------- Engine (lifted) --------------------
  function _runEngine(ctx){
    var host=ctx.host;
    var DAYS=ctx.DAYS, IMG=ctx.IMG, CH=ctx.CH, A=ctx.A;
    var scope=host;
    var $=function(s,r){return (r||scope).querySelector(s)};
    var $$=function(s,r){return [].slice.call((r||scope).querySelectorAll(s))};
    var phone=$('#phone');
    var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
    var SPEED=1;
    // window._irFast: debug fast mode. All engine waits + typing settle
    // to zero so playthrough tests can advance without race conditions.
    var wait=function(ms){try{if(window._irFast)return Promise.resolve()}catch(_){};return new Promise(function(r){setTimeout(r,ms*SPEED)})};
    var G={xp:0,streak:0,done:new Set()};
    var v=function(x){return typeof x==='function'?x(A):x};
    var cur=ctx.dayIdx;

var view=null, D=null, step=0, dayScore=0, dayQ=0, dayXP=0;
function mount(html,cls=''){
  const old=view; const el=document.createElement('div'); el.className='view enter '+cls; el.innerHTML=html; phone.appendChild(el); view=el;
  if(old){old.classList.add('leave');setTimeout(()=>old.remove(),320)}
  return el;
}
function header(label){
  // When the teaser answered step 0, we skip it on open — stepOffset shifts the
  // counter so the user sees "Step 1 of N-offset", not "Step 2 of N".
  // Also exclude 'wrap' and 'reward' steps from the total so the final
  // non-wrap step reads "Step N of N" — wrap is no longer rendered for IR
  // days and auto-advances into the end chain. Day 7 has no wrap and 'reward'
  // is a no-op anyway; filtering is safe across all days.
  const offset = (ctx.stepOffset|0);
  const _skipKinds = { wrap:1, reward:1 };
  const _totalCountable = D.steps.filter(function(st){return !_skipKinds[st&&st.k];}).length;
  const n = Math.max(1, _totalCountable - offset);
  const _curCountable = D.steps.slice(0, step+1).filter(function(st){return !_skipKinds[st&&st.k];}).length;
  const cur = Math.max(1, _curCountable - offset);
  const pct = Math.min(100, Math.max(0, Math.round((cur-1) / n * 100)));
  // Bulb pill: uses the app's own .cb-bulb SVG, same geometry (28×28) as the
  // home top-bar indicator. Icon-only, no percentage text — the yellow fill
  // + lightning visually reflects the level via _cbSetLevel on the next tick.
  var _bulbHtml = '<span class="ir-bulb cb-bulb" data-bulb></span>';
  return `<div class="top"><div class="bar"><button class="x" data-x aria-label="${_tui('close')}">✕</button><div class="prog"><i style="width:${pct}%"></i></div>${_bulbHtml}<div class="xpill" data-xp dir="ltr">⭐ ${G.xp}</div></div><div class="sub"><span>${label||_tui('step_counter',{n:cur,total:n})}</span><span>${D.who}</span></div></div>`;
}
function screen(label,body,cls){
  const el=mount(header(label)+`<div class="main">${body}</div><div class="foot"></div>`,cls);
  $('[data-x]',el).onclick=()=>{$('#mimg').src=IMG[D.home];$('#modal').classList.add('on')};
  // Mount the app's bulb SVG into the IR top-bar slot and set its level.
  // Round 14 — also wire the app's own click handler (_cbEnsureBulbHandler)
  // so tapping the IR bulb opens the same subscription sheet the app's home
  // header bulb opens. After closing it, the user returns to the same IR
  // step (the sheet is a modal overlay; the IR view behind it is untouched).
  try{
    var _bslot = $('[data-bulb]', el);
    if(_bslot){
      if(typeof window._cbMountBulbInto==='function') window._cbMountBulbInto(_bslot);
      if(typeof window._bulbLevel==='function' && typeof window._cbSetLevel==='function'){
        window._cbSetLevel(_bslot, window._bulbLevel());
      }
      if(typeof window._cbEnsureBulbHandler==='function'){
        window._cbEnsureBulbHandler(_bslot, 'ireader');
      }
    }
  }catch(_){}
  const offset = (ctx.stepOffset|0);
  const total = Math.max(1, D.steps.length - offset);
  const pct = Math.min(100, Math.max(0, Math.round(((step+1) - offset) / total * 100)));
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const i=$('.prog i',el);if(i)i.style.width=pct+'%'}));
  const main=$('.main',el);
  main.addEventListener('click',()=>{SPEED=.25;clearTimeout(main._sp);main._sp=setTimeout(()=>SPEED=1,1500)});
  return {el,main,foot:$('.foot',el)};
}
function th(img,text){return `<div class="th"><img class="ch" src="${IMG[img]}" alt=""><div class="bub">${text}</div></div>`}
function setFoot(foot,label,on,fn,extra=''){
  foot.className='foot';foot.innerHTML=extra+`<button class="btn" ${on?'':'disabled'}>${label}</button>`;
  const b=$('.btn',foot);b.onclick=fn||nextStep;return b;
}
function fill(s){return s.replace(/\{\{([\w-]+)\}\}/g,(m,k)=>IMG[k]||'')}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2000)}
function burst(target,colors=['#58CC02','#FFC93C','#2F6FDB','#2E7CE2','#FF6B9E']){
  const r=target.getBoundingClientRect(),p=phone.getBoundingClientRect();
  for(let i=0;i<16;i++){const d=document.createElement('i');d.className='burst';const a=Math.random()*Math.PI*2,dist=50+Math.random()*60;
   d.style.cssText=`left:${r.left-p.left+r.width*(.2+Math.random()*.6)}px;top:${r.top-p.top+r.height/2}px;background:${colors[i%colors.length]};--x:${Math.cos(a)*dist}px;--y:${Math.sin(a)*dist-20}px;--r:${Math.random()*360}deg`;
   phone.appendChild(d);setTimeout(()=>d.remove(),900)}
}
function flyXP(from,amt){
  // Credit XP to state.readerXP so finishDay / _showDcStats read a real
  // total. G.xp + dayXP are local engine counters for the animation only;
  // persistent credit must land on state.readerXP.
  try{
    if(typeof state!=='undefined'&&state){
      if(typeof state.readerXP!=='number')state.readerXP=0;
      var _xpB=state.readerXP; state.readerXP+=amt;
      console.log('[IR] xp flyXP', _xpB, '→', state.readerXP, 'amt=+'+amt);
    }
  }catch(_){}
  const pill=$('[data-xp]',view);if(!pill){G.xp+=amt;dayXP+=amt;return}
  const r=from.getBoundingClientRect(),p=phone.getBoundingClientRect(),t=pill.getBoundingClientRect();
  const f=document.createElement('div');f.className='fly';f.dir='ltr';f.textContent='+'+amt+' XP';
  f.style.left=(r.right-p.left-80)+'px';f.style.top=(r.top-p.top)+'px';phone.appendChild(f);
  requestAnimationFrame(()=>{f.style.transform=`translate(${t.left-r.right+80}px,${t.top-r.top}px) scale(.6)`;f.style.opacity='.2'});
  setTimeout(()=>{f.remove();G.xp+=amt;dayXP+=amt;pill.textContent='⭐ '+G.xp;pill.classList.remove('bump');void pill.offsetWidth;pill.classList.add('bump')},800);
}
function confetti(n=60){
  const cs=['#FFC93C','#2F6FDB','#58CC02','#FF6B9E','#2E7CE2','#fff'];
  for(let i=0;i<n;i++){const c=document.createElement('i');c.className='confetti';c.style.cssText=`left:${Math.random()*100}%;background:${cs[i%cs.length]};--x:${(Math.random()-.5)*160}px;--r:${Math.random()*900}deg;animation-duration:${1.6+Math.random()*1.6}s;animation-delay:${Math.random()*.4}s;border-radius:${Math.random()>.5?'50%':'2px'}`;phone.appendChild(c);setTimeout(()=>c.remove(),3800)}
}
// graded question: buttons array, correct index; returns promise
function grade(btns,c,q,foot,onDone){
  let tries=0;const second=btns.length>2;
  btns.forEach((b,i)=>b.onclick=()=>{
    if(b.disabled)return;const ok=i===c;tries++;
    if(!ok&&second&&tries===1){b.disabled=true;b.classList.add('no');b.style.animation='shake .45s';
      foot.className='foot no';foot.innerHTML='<div class="fbt"><span><span class="ic">🔁</span>'+_tui('try_again_badge')+'</span></div><button class="btn" disabled>'+_tui('pick_another')+'</button>';return}
    btns.forEach((x,j)=>{x.disabled=true;if(j===c)x.classList.add('ok');else if(j===i)x.classList.add('no');else if(!x.classList.contains('no'))x.classList.add('dim')});
    dayQ++;if(ok){if(tries===1)dayScore++;burst(b);flyXP(b,tries===1?15:7)}
    // Mirror the old reader's XP table (index.html ~56885) so finishDay /
    // _commitDialogueCompletion read the correct per-dialogue total via
    // state.readerXP. First-try correct = +15, second-try correct = +7,
    // 3-in-a-row streak bonus = +10 (resets on any first-try miss).
    try{
      if(typeof state!=='undefined'&&state){
        if(typeof state.readerXP!=='number')state.readerXP=0;
        // XP credit itself lives in flyXP (single source of truth). The
        // non-quiz steps also flyXP, so routing all grants through one
        // function keeps the number on the IR star counter equal to
        // state.readerXP at wrap. Here we only track streak + dqResults.
        var _xpNow=state.readerXP;
        console.log('[IR] xp grade-quiz-tally', _xpNow, 'dayQ='+dayQ, 'ok='+ok, 'tries='+tries);
        if(ok&&tries===1){
          state.correctInRow=(state.correctInRow||0)+1;
          if(state.correctInRow===3){ var _xpB2=state.readerXP; state.readerXP+=10; console.log('[IR] xp streak-bonus', _xpB2, '→', state.readerXP); }
        } else { state.correctInRow=0; }
        // Record per-question result so finishDay's accuracy calculation
        // (via _commitDialogueCompletion at index.html ~46422) picks it up.
        var _dqKey = String(ctx.subject)+'-'+String(ctx.weekId)+'-'+String(ctx.dayId);
        if(!state.dayQuizResults||typeof state.dayQuizResults!=='object')state.dayQuizResults={};
        if(!state.dayQuizResults[_dqKey])state.dayQuizResults[_dqKey]={};
        if(!state.dayQuizFirstTry||typeof state.dayQuizFirstTry!=='object')state.dayQuizFirstTry={};
        if(!state.dayQuizFirstTry[_dqKey])state.dayQuizFirstTry[_dqKey]={};
        var _qIdx = dayQ - 1; // dayQ was just incremented
        state.dayQuizResults[_dqKey][_qIdx] = !!ok;
        // dayQuizFirstTry reflects only the first-try correctness
        if(!(_qIdx in state.dayQuizFirstTry[_dqKey])){
          state.dayQuizFirstTry[_dqKey][_qIdx] = (ok && tries===1);
        }
      }
    }catch(_){}
    feedback(foot,ok,ok?(tries===1?q.good[0]:_tui('correct_second')):_tui('not_quite'),ok?q.good[1]:q.bad,onDone);
    if(ok&&tries>1){const x=$('.xpill',foot);if(x)x.textContent='+7 XP'}
  });
}
function prevStep(){if(!D)return;step=Math.max(0,step-1);render()}
function ensureBack(){$$('.view:not(.leave) .foot').forEach(f=>{const v=f.closest('.view');if(!D||!v.querySelector('.top')||f.querySelector('.back'))return;const b=f.querySelector('.btn');if(!b)return;
  const row=document.createElement('div');row.className='frow';b.before(row);const bk=document.createElement('button');bk.className='back';bk.setAttribute('aria-label',_tui('back'));bk.textContent=(state&&state.lang==='he')?'→':'←';bk.onclick=prevStep;if(step===0)bk.style.display='none';row.append(bk,b)})}
new MutationObserver(function(){ensureBack()}).observe(phone,{childList:true,subtree:true});
function feedback(foot,ok,title,text,fn){
  foot.className='foot '+(ok?'ok':'no');
  foot.innerHTML=`<div class="fbt"><span><span class="ic">${ok?'✅':'💡'}</span>${title}</span>${ok?'<span class="xpill" dir="ltr">+15 XP</span>':''}</div><div class="fbx">${text}</div><button class="btn">${_tui('continue')}</button>`;
  $('.btn',foot).onclick=fn||nextStep;
}
function optHTML(list,abc,start=0){return list.map((o,i)=>`<button class="opt" style="animation-delay:${(start+i)*70}ms" data-i="${i}">${abc?`<span class="k">${_tui('opt_letters')[i]||''}</span><span>${o}</span>`:`<span class="e">${o[0]}</span><span>${o[1]}</span>`}</button>`).join('')}
// Preserve inline HTML tags (<b>, <em>, <mark>, <span>) while still animating
// word by word. We tokenize into tag-literal runs and text runs; text runs
// split on whitespace and each word gets its own animated .w span. A tag
// that straddles multiple words (e.g. <b>the unexamined life</b>) wraps all
// the wrapped word-spans so the bold/italic/colour applies cleanly.
function quoteHTML(t){
  var out=''; var i=0; var wi=0; var s=String(t||'');
  while(i<s.length){
    if(s.charCodeAt(i)===60){ // '<'
      var end=s.indexOf('>', i);
      if(end===-1){ out+=s.slice(i); break; }
      out+=s.slice(i, end+1);
      i=end+1;
    } else {
      var j=i;
      while(j<s.length && s.charCodeAt(j)!==60) j++;
      var seg=s.slice(i, j);
      var parts=seg.split(/(\s+)/);
      for(var k=0;k<parts.length;k++){
        var p=parts[k];
        if(/^\s+$/.test(p)) out+=p;
        else if(p){ out+='<span class="w" style="animation-delay:'+(wi*28)+'ms">'+p+'</span>'; wi++; }
      }
      i=j;
    }
  }
  return '"'+out+'"';
}
function moreHTML(m,open){return `<button class="more ${open?'open':''}" data-more><span>${m[0]}</span><span class="pm">＋</span></button><div class="exp ${open?'open':''}"><p style="font-size:0.8824em">${m[1]}</p></div>`}
function bindMore(el){$$('[data-more]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();b.classList.toggle('open');b.nextElementSibling.classList.toggle('open');setTimeout(()=>b.scrollIntoView({block:'nearest',behavior:'smooth'}),200)})}

/* ---------------- chat engine ---------------- */
async function runChat(main,box,foot,script,done){
  let last=null;
  const scroll=()=>main.scrollTo({top:main.scrollHeight,behavior:'smooth'});
  // Defensive against speakers not in CH_META_BY_SUBJECT. A missing id used
  // to throw synchronously inside the async loop and freeze the chat with
  // no visible error (device bug: day 2 Laches). Log loudly and render the
  // bubble with a neutral style so content bugs stay traceable.
  const bubble=async(sp,text,img)=>{
    var c=CH[sp];
    if(!c){
      console.error('[IR] unknown speaker', sp, '— CH keys:', Object.keys(CH||{}));
      c={n:String(sp||'?'),i:'friend-talk',c:'#6B5F87',bg:'#F1EEF6'};
    }
    const showWho=last!==sp;
    // Round 14 — iMessage/WhatsApp avatar rule: the avatar only sits next to
    // the LAST bubble of a same-speaker run. When this speaker spoke the
    // previous bubble too, hide the previous bubble's avatar (CSS .av.hid →
    // visibility:hidden, preserves layout column) so this NEW bubble carries
    // the avatar. The name label stays only on the first bubble of each run.
    if(!showWho){
      var _prevAvs=box.querySelectorAll('.ln:not(.me) .av');
      var _prevAv=_prevAvs[_prevAvs.length-1];
      if(_prevAv) _prevAv.classList.add('hid');
    }
    last=sp;
    if(showWho)box.insertAdjacentHTML('beforeend',`<div class="who" style="color:${c.c}">${c.n}</div>`);
    const ln=document.createElement('div');ln.className='ln';
    ln.innerHTML=`<img class="av" src="${IMG[img||c.i]}" alt=""><div class="msg" style="background:${c.bg}"><span class="typing"><span></span><span></span><span></span></span></div>`;
    box.appendChild(ln);scroll();
    await wait(Math.min(2800,Math.max(1300,800+(text||'').length*22)));
    const m=$('.msg',ln);m.style.animation='pop .3s both';m.innerHTML=text||'';scroll();
    await wait(380);
  };
  const run=async items=>{
    for(const it of items){
      if(it.s) await bubble(it.s,it.t,it.i);
      else if(it.me){last='me';box.insertAdjacentHTML('beforeend',`<div class="ln me"><div class="msg">${esc(it.me)}</div></div>`);scroll();await wait(650)}
      else if(it.sys){box.insertAdjacentHTML('beforeend',`<div class="hint fade" style="margin:8px 0">${it.sys}</div>`);scroll();await wait(800)}
      else if(it.paper){box.insertAdjacentHTML('beforeend',`<div class="paper fade" style="margin:10px 6px"><small>${it.paper[0]}</small>${it.paper[1]}</div>`);scroll();await wait(900)}
      else if(it.reply){
        const wrap=document.createElement('div');wrap.className='chips';
        wrap.innerHTML=it.reply.map((r,i)=>`<button class="chip" style="animation-delay:${i*80}ms">${esc(r)}</button>`).join('');
        box.appendChild(wrap);box.insertAdjacentHTML('beforeend','<div class="hint" data-h>'+_tui('pick_reply')+'</div>');scroll();
        const i=await new Promise(res=>$$('.chip',wrap).forEach((b,j)=>b.onclick=()=>res(j)));
        wrap.remove();$('[data-h]',box)?.remove();
        if(it.key){A[it.key]=it.reply[i]}
        last='me';box.insertAdjacentHTML('beforeend',`<div class="ln me"><div class="msg">${esc(it.reply[i])}</div></div>`);scroll();await wait(500);
        if(it.then&&it.then[i]) await run(it.then[i]);
      }
      else if(it.quiz){
        const q=it.quiz;const qc=document.createElement('div');qc.className='qcard';
        qc.innerHTML=`<div class="q">${q.q}</div>`+optHTML(q.opts,true);box.appendChild(qc);scroll();
        foot.innerHTML='<button class="btn" disabled>'+_tui('pick_answer')+'</button>';
        grade($$('.opt',qc),q.c,q,foot);return 'quiz';
      }
    }
  };
  var r;
  try{
    r=await run(script);
  }catch(e){
    // Any content error (missing speaker, bad reply branch, etc.) bubbles
    // here. Log it, surface an inline fallback line so the user sees SOMETHING
    // happened, and force-enable Continue so the dialogue never freezes.
    console.error('[IR] runChat threw —',e&&e.message,e);
    try{box.insertAdjacentHTML('beforeend','<div class="hint fade" style="margin:8px 0">…</div>');scroll()}catch(_){}
    try{setFoot(foot,_tui('continue'),true)}catch(_){try{foot.innerHTML='<button class="btn">'+_tui('continue')+'</button>';$('.btn',foot).onclick=nextStep}catch(_){}}
    r='error';
  }
  if(r!=='quiz')done();
}

/* ---------------- step renderers ---------------- */
const R={
ask(s){
  const {main,foot}=screen(s.label,th(s.img,v(s.say))+(s.q?`<h2 ${s.center?'style="text-align:center;font-size:1.6471em;margin:14px 0"':''}>${v(s.q)}</h2>`:'')+optHTML(s.opts)+(s.foot?`<p class="lead" data-f style="display:none">${s.foot}</p>`:''));
  const b=setFoot(foot,s.btn||_tui('continue'),false);
  const showF=()=>{const f=$('[data-f]',main);if(f&&f.style.display==='none'){f.style.display='';f.classList.add('fade');setTimeout(()=>f.scrollIntoView({block:'nearest',behavior:'smooth'}),100)}};
  $$('.opt',main).forEach((o,i)=>o.onclick=()=>{$$('.opt',main).forEach(x=>x.classList.remove('sel'));$('.own',main)?.classList.remove('on');o.classList.add('sel');A[s.key]=s.opts[i];A[s.key+'I']=i;b.disabled=false;showF();_mirrorPsyAsk(_ctx&&_ctx.subject,_ctx&&_ctx.dayId,s.key,i,s.opts[i],false)});
  const last=$$('.opt',main).pop();
  if(last){last.insertAdjacentHTML('afterend','<div class="own"><button class="ownb">'+_tui("write_my_own")+'</button><textarea maxlength="120" placeholder="'+_tui("type_here")+'" aria-label="'+_tui("my_answer")+'"></textarea></div>');
    const ow=$('.own',main),ta=$('textarea',ow);
    $('.ownb',ow).onclick=()=>{$$('.opt',main).forEach(x=>x.classList.remove('sel'));ow.classList.add('on');b.disabled=!ta.value.trim();setTimeout(()=>ta.focus(),50)};
    ta.oninput=()=>{const t=ta.value.trim();b.disabled=!t;if(t){A[s.key]=['✍️',t];A[s.key+'I']=Math.min(1,s.opts.length-1);showF();_mirrorPsyAsk(_ctx&&_ctx.subject,_ctx&&_ctx.dayId,s.key,-1,['✍️',t],true)}}}
},
poll(s){
  const me=A[s.key+'I'];
  const rows=s.rows.map(([i,pc])=>{const o=DAYS[0].steps[0].opts[i];return `<div class="poll ${i===me?'me':''}"><b data-w="${pc}"></b><span><span>${o[0]} ${o[1]}${i===me?' · <b style="position:static;background:none;color:var(--p)">'+_tui('you_label')+'</b>':''}</span><span>${pc}%</span></span></div>`}).join('');
  const {main,foot}=screen(s.label,th(s.img,s.say)+rows+`<div class="note">${_tui('sample_numbers')}</div><p style="margin-top:14px" class="fade">${s.text}</p><div class="lead fade" style="animation-delay:.5s">${s.lead}</div>`);
  setTimeout(()=>$$('.poll > b',main).forEach(b=>b.style.width=b.dataset.w+'%'),250);
  setFoot(foot,s.btn,true);
},
chat(s){
  const castH=s.cast?`<div class="cast">${s.cast.map((c,i)=>`<div style="animation-delay:${i*150}ms"><img src="${IMG[c]}" alt="">${s.castN[i]}</div>`).join('')}</div>`:'';
  const {main,foot}=screen(s.label,(s.tag?`<span class="tag">${s.tag}</span>`:'')+castH+`<div class="chat"></div><div data-mr></div>`);
  // Round 14 — "Skip this part" button removed. Every chat step runs to end.
  foot.innerHTML=`<button class="btn" disabled>${'…'}</button>`;
  runChat(main,$('.chat',main),foot,s.script,()=>{
    if(s.more){$('[data-mr]',main).innerHTML=moreHTML(s.more);bindMore(main)}
    setFoot(foot,_tui('continue'),true);
  });
},
source(s){
  const {main,foot}=screen(s.label||_tui('the_source'),th(s.img,s.say)+(s.pre?`<p>${s.pre}</p>`:'')+`<span class="tag src">${s.src}</span><div class="quote">${quoteHTML(s.quote)}</div>`+(s.quote2?`<div class="quote">${quoteHTML(s.quote2)}</div>`:'')+(s.after?`<p class="fade" style="animation-delay:1.2s">${s.after}</p>`:'')+(s.lead?`<div class="lead fade" style="animation-delay:1.4s">${s.lead}</div>`:'')+(s.more?moreHTML(s.more):''));
  bindMore(main);setFoot(foot,s.btn||_tui('continue'),true);
},
quiz(s){
  const top=s.person?`<div class="th"><img class="ch" src="${IMG[s.person]}" alt="" style="height:130px"><div class="sc fade">${s.scen}</div></div>`:th(s.img,v(s.say));
  const {main,foot}=screen(s.label,top+`<h2 style="font-size:1.1765em">${s.q}</h2>`+optHTML(s.opts,true));
  foot.innerHTML='<button class="btn" disabled>'+_tui('pick_answer')+'</button>';
  grade($$('.opt',main),s.c,s,foot);
},
cave(s){
  const sceneIn=(back)=>`<div class="scene cave cave2" style="background-image:url(${IMG['bg-cave']})"><div class="glow"></div>
   <div class="shadows">${shapes('sh')}</div>
   <div class="pris">${back?`<img src="${IMG['prisoner-chained']}" alt=""><img src="${IMG['prisoner-chained']}" alt=""><img class="free" src="${IMG['prisoner-blinded']}" alt="" style="height:100px;margin-top:-22px">`:`<img src="${IMG['prisoner-chained']}" alt=""><span class="you" data-you><img src="${IMG['prisoner-chained']}" alt=""></span><img src="${IMG['prisoner-chained']}" alt="">`}</div>
   ${back?'<div class="marks"><span>❓</span><span>😠</span></div>':''}
   <div class="fireglow"></div>${embers()}<div class="scenecap">${back?_tui('back_in_cave'):_tui('cave')}</div></div>`;
  const sceneOut=`<div class="scene light light2" style="background-image:url(${IMG['bg-out']})"><div class="sunpulse"></div>
   <img class="blind" src="${IMG['prisoner-blinded']}" alt=""><div class="bloom"></div><div class="scenecap" style="background:rgba(0,0,0,.25)">${_tui('outside')}</div></div>`;
  const dark=s.scene!=='out';
  const {el,main,foot}=screen(s.label,(dark?sceneIn(s.scene==='back'):sceneOut)+`<div class="chat"></div>`);
  if(dark){el.style.background='#0d1626';$('.top',el).style.background='#0d1626';$('.sub',el).style.color='#8A9CB8';$('.x',el).style.color='#8A9CB8';$('.prog',el).style.background='#1f2f4d';$('.main',el).style.color='#E0EBFF';el.classList.add('dark')}
  foot.innerHTML='<button class="btn" disabled>…</button>';
  // Inject the "You" label on the center prisoner via JS so the text flows
  // through the string table instead of a hardcoded CSS content:"אתם".
  try{var youEl=el.querySelector('[data-you]');if(youEl){var lbl=document.createElement('span');lbl.className='you-lbl';lbl.textContent=_tui('you_label');youEl.appendChild(lbl);}}catch(_){}
  runChat(main,$('.chat',main),foot,[...s.lines.map(t=>({s:'plato',t})),{quiz:s.quiz}],()=>{});
  if(dark){const fix=new MutationObserver(()=>{$$('.qcard .q',main).forEach(q=>q.style.color='#fff');$$('.opt',main).forEach(o=>{if(!o.classList.contains('ok')&&!o.classList.contains('no')){o.style.background='#16233b';o.style.color='#E0EBFF';o.style.borderColor='#2a3d60';o.style.boxShadow='0 4px 0 #2a3d60'}else{o.style.cssText=''}});$$('.who',main).forEach(w=>w.style.color='#8FB3F0')});fix.observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}
},
info(s){
  const {main,foot}=screen(s.label,th(s.img,s.say)+s.flags.map((f,i)=>`<div class="flag" style="animation-delay:${i*150}ms"><div class="dot" style="background:${f[1]}">${f[0]}</div><div><b>${f[2]}</b><span>${f[3]}</span></div></div>`).join('')+(s.extra||'')+(s.more?moreHTML(s.more):''));
  bindMore(main);setFoot(foot,_tui('continue'),true);
},
tiles(s){
  const {main,foot}=screen(s.label||_tui('image_test'),th(s.img,s.say)+s.tiles.map((t,i)=>`<button class="tile" style="animation:fin .4s ${i*80}ms both"><div class="in"><div class="f"><span>${t[0]}</span><span style="color:var(--mut)">${_tui('tap_hint')}</span></div><div class="b ${t[1]?'y':'n'}"><span>${t[0]}</span><span>${t[1]?(s.yes||_tui('tiles_draws_fact')):(s.no||_tui('tiles_draws_none'))}</span></div></div></button>`).join('')+`<p class="rpx" data-a style="display:none">${s.after}</p>`);
  const b=setFoot(foot,_tui('continue'),false);let n=0;
  $$('.tile',main).forEach(t=>t.onclick=()=>{if(t.classList.contains('on'))return;t.classList.add('on');n++;if(n===s.tiles.length){const a=$('[data-a]',main);a.style.display='';a.classList.add('fade');b.disabled=false;flyXP(b,10);setTimeout(()=>a.scrollIntoView({block:'nearest',behavior:'smooth'}),150)}});
},
glass(s){
  const {main,foot}=screen(s.label||_tui('glass_prison'),th(s.img,s.say)+`<div class="prison2" style="background-image:url(${IMG['bg-glass']})"><div class="panes">${s.walls.map(w=>`<button class="pane"><span>${w}</span></button>`).join('')}</div><img class="inme" src="${IMG['dana']}" alt=""></div><p class="lead" data-a style="display:none">${s.after}</p>`);
  const b=setFoot(foot,_tui('continue'),false);
  $$('.pane',main).forEach((p,i)=>p.onclick=()=>{if($('.pane.cr',main))return;p.classList.add('cr');A[s.key]=s.walls[i];
    p.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M50 30 L20 5 M50 30 L85 8 M50 30 L95 40 M50 30 L62 58 M50 30 L12 50 M50 30 L30 28 L22 18 M50 30 L70 24"/></svg>');
    burst(p,['#BFD9F7','#ffffff','#2F6FDB']);const a=$('[data-a]',main);a.style.display='';a.classList.add('fade');b.disabled=false;setTimeout(()=>a.scrollIntoView({block:'nearest',behavior:'smooth'}),200)});
},
sort(s){
  const {main,foot}=screen(s.label||_tui('sort'),th(s.img,s.say)+`<div class="sorter"><div data-card></div><div class="bins"><button class="bin l" data-b="0"><span class="n" data-n0>0</span>${s.bins?s.bins[0]:_tui('not_my_control')}</button><button class="bin r" data-b="1"><span class="n" data-n1>0</span>${s.bins?s.bins[1]:_tui('in_my_control')}</button></div></div><div class="hint" data-hint>${_tui('sort_tap_where')}</div><p class="lead" data-a style="display:none">${s.after}</p>`);
  foot.innerHTML='<button class="btn" disabled>'+_tui('sort_all_six')+'</button>';
  let k=0,right=0;const cnt=[0,0];
  const show=()=>{const it=s.items[k];$('[data-card]',main).innerHTML=`<div class="scard in"><span class="em">${it[0]}</span>${it[1]}</div>`};
  show();
  $$('.bin',main).forEach(bn=>bn.onclick=()=>{
    if(k>=s.items.length||main._b)return;const it=s.items[k],pick=+bn.dataset.b,card=$('.scard',main);
    if(pick!==it[2]){card.style.animation='shake .45s';setTimeout(()=>card.style.animation='',460);bn.style.animation='shake .45s';setTimeout(()=>bn.style.animation='',460);toast(s.toasts?s.toasts[it[2]]:(it[2]?_tui('in_control_you'):_tui('out_of_control')));return}
    right++;main._b=1;setTimeout(()=>main._b=0,400);card.classList.add(pick?'gr':'gl');cnt[pick]++;$(`[data-n${pick}]`,main).textContent=cnt[pick];bn.classList.remove('hit');void bn.offsetWidth;bn.classList.add('hit');k++;
    setTimeout(()=>{if(k<s.items.length)show();else{$('[data-card]',main).innerHTML='<div class="scard in" style="border-color:var(--ok)"><span class="em">'+(s.doneEm||'🧘')+'</span>'+_tui('all_sorted')+'</div>';$('[data-hint]',main).remove();dayQ++;dayScore++;
      foot.className='foot ok';foot.innerHTML=`<div class="fbt"><span><span class="ic">✅</span>${_tui("six_of_six")}</span><span class="xpill" dir="ltr">+15 XP</span></div><div class="fbx">${s.after}</div><button class="btn">${_tui('continue')}</button>`;$('.btn',foot).onclick=nextStep;burst($('.scard',main));flyXP($('.scard',main),15)}},380);
  });
},
tf(s){
  const top=s.pair?`<div style="display:flex;justify-content:center;align-items:flex-end;gap:16px;margin:4px 0 12px"><img src="${IMG[s.pair[0]]}" style="height:110px" alt=""><span style="font-size:1.6471em;margin-bottom:30px">🤝</span><img src="${IMG[s.pair[1]]}" style="height:110px" alt=""></div>`:'';
  const {main,foot}=screen(s.label||_tui('true_false_title'),top+`<div class="stmt fade"><small>${s.stmtTop}</small>${s.stmt}</div>`+(s.scen?`<p style="margin-top:14px;font-weight:800;color:var(--ink)">${_tui('reflects_view')}</p><div class="sc fade">${s.scen}</div>`:'')+`<div class="big2"><button class="opt">${_tui('tf_yes')}</button><button class="opt">${_tui('tf_no')}</button></div>`);
  foot.innerHTML='<button class="btn" disabled>'+_tui('true_or_not')+'</button>';
  grade($$('.big2 .opt',main),s.c,s,foot);
},
journal(s){
  const {main,foot}=screen(s.label||_tui('your_turn'),th(s.img,v(s.say))+`<div class="stmt fade">${s.big}</div><textarea class="jr" placeholder="${s.ph}" maxlength="140" aria-label="${_tui('your_journal_line')}"></textarea><div class="note">${_tui('journal_note')}</div>`);
  const ta=$('textarea',main);
  const b=setFoot(foot,_tui('skip_for_now'),true,()=>{if(ta.value.trim()){A.journal=ta.value.trim();toast(_tui('saved_to_journal'))}nextStep()});
  b.classList.add('gold');b.style.background='#EAF0F8';b.style.color='var(--ink)';b.style.boxShadow='0 5px 0 #D3DEEE';
  ta.oninput=()=>{const has=ta.value.trim().length>0;b.textContent=has?_tui('save_to_journal'):_tui('skip_for_now');b.style.cssText=has?'':'background:#EAF0F8;color:var(--ink);box-shadow:0 5px 0 #D3DEEE'};
},
wrap(s){
  // Round 13 — wrap screen removed for days 1–6. Instead:
  //   1. Append the thinker's closing line (s.say) as a last bubble to the
  //      PREVIOUS step's view, spoken by the same thinker (from s.img).
  //   2. Save the takeaways (s.items) and "going deeper" (s.more) into the
  //      day's journal via the app's _hookJournalSave API — one entry only,
  //      no new screen, so the data is readable later.
  //   3. Auto-advance to ctx.onFinish('complete') → v7 quiz_summary chain.
  // Day 7 (chapter summary) has no wrap step and is untouched; the 'complete'
  // renderer handles it. The progress bar also now excludes wrap + reward so
  // the final non-wrap step reads "Step N of N" instead of "N of N+2".
  try{
    // Resolve the thinker speaker key from s.img (e.g. "soc-celebrate" → "soc").
    // Falls back to the day's main thinker (day.home) if img is missing.
    var _imgSlug = (s.img||D.home||'').toString();
    var _speaker = _imgSlug.split('-')[0];
    var _meta = (CH && CH[_speaker]) || null;
    var _bubbleHtml = '';
    if(_meta){
      var _nm = _meta.n || _speaker;
      var _bg = _meta.bg || '#F1EEF6';
      var _col = _meta.c || '#6B5F87';
      var _av = IMG[s.img] || IMG[_meta.i];
      _bubbleHtml =
        '<div class="who" style="color:'+_col+'">'+_nm+'</div>' +
        '<div class="ln"><img class="av" src="'+_av+'" alt="">' +
        '<div class="msg" style="background:'+_bg+'">'+(s.say||'')+'</div></div>';
    }
    // Append to the current view's .chat (if it has one) or the .main.
    var _mainEl = view && view.querySelector('.main');
    var _chatEl = view && view.querySelector('.chat');
    if(_bubbleHtml){
      if(_chatEl) _chatEl.insertAdjacentHTML('beforeend', _bubbleHtml);
      else if(_mainEl){
        // No .chat → append a fresh bubble row at the end of the main area
        // so the wrap line still shows up as "the thinker's closing beat".
        _mainEl.insertAdjacentHTML('beforeend', '<div class="chat">' + _bubbleHtml + '</div>');
      }
      // Scroll into view so the closing line is visible.
      try{ _mainEl && _mainEl.scrollTo({top:_mainEl.scrollHeight,behavior:'smooth'}); }catch(_){}
    }
  }catch(e){ console.warn(LOG,'wrap bubble append failed',e); }

  // Save wrap.items (takeaways) + wrap.more ("going deeper") into the day's
  // journal via the app's _hookJournalSave. Writes exactly once per day.
  try{
    if(typeof window._hookJournalSave==='function'){
      var _takeaways = (s.items||[]).map(function(f){
        try{ return typeof f==='function' ? f(A) : String(f); }catch(_){ return ''; }
      }).filter(Boolean);
      var _moreText = '';
      if(s.more){
        if(Array.isArray(s.more)){
          var _mTitle = s.more[0] ? String(s.more[0]) : '';
          var _mBody  = s.more[1] ? String(s.more[1]) : '';
          _moreText = _mTitle ? (_mTitle + ': ' + _mBody) : _mBody;
        } else {
          _moreText = String(s.more);
        }
      }
      var _parts = [];
      if(_takeaways.length) _parts.push(_takeaways.map(function(t,i){return (i+1)+'. '+t;}).join('\n'));
      if(_moreText) _parts.push('\n' + _moreText);
      var _text = _parts.join('\n');
      if(_text){
        window._hookJournalSave({
          kind:'takeaways',
          text:_text,
          // day field is the dialogue key format used by other journal
          // entries (see index.html:72669), so the journal UI can list this
          // under the correct dialogue.
          day: ctx.subject+'-'+ctx.weekId+'-'+ctx.dayId,
          chapter: ctx.weekId,
          subject: ctx.subject,
          ts: Date.now(),
          id: 'ir_wrap_'+ctx.subject+'_'+ctx.weekId+'_'+ctx.dayId
        });
      }
    }
  }catch(e){ console.warn(LOG,'wrap journal save failed',e); }

  // Auto-advance to end chain. Short delay so the appended bubble visibly
  // settles before the handoff/stars screen replaces the view.
  setTimeout(function(){ try{ ctx.onFinish('complete'); }catch(e){ try{ nextStep(); }catch(_){} } }, 650);
},
reward(){
  // No-op: the app's dc-stats + thinker card + hook teaser chain owns the
  // end-of-day. Engine just advances; home() → ctx.onFinish('complete') →
  // finishDay() → dc-stats → card → _hookShowTeaser (via celebration queue).
  nextStep();
},
chain(s){
  const {main,foot}=screen(s.label,th(s.img,s.say)+`<div class="chain"></div><p class="rpx" data-a style="display:none">${s.after}</p>`);
  const box=$('.chain',main);let k=0;
  const add=()=>{const it=s.items[k];box.insertAdjacentHTML('beforeend',(k?'<div class="ar">⬇️</div>':'')+`<div class="cl"><span class="e">${it[0]}</span><b>${it[1]}</b></div>`);k++;setTimeout(()=>box.lastElementChild.scrollIntoView({block:'nearest',behavior:'smooth'}),60)};
  const go=()=>{if(k<s.items.length){add();if(k===s.items.length){box.insertAdjacentHTML('beforeend','<div class="ar">⬇️</div><div class="cl loop"><span class="e">🔁</span><b>'+_tui('and_so_on')+'</b></div>');const a=$('[data-a]',main);a.style.display='';a.classList.add('fade');flyXP(a,10);setFoot(foot,_tui('continue'),true);setTimeout(()=>a.scrollIntoView({block:'nearest',behavior:'smooth'}),150)}}};
  add();setFoot(foot,_tui('what_happens_next'),true,go);
},
read(s){
  const head=(s.banner?`<div class="rban" style="background-image:url(${IMG[s.banner]})"></div>`:'')+(s.img?th(s.img,`<b>${s.title}</b>`):`<h2 style="margin:6px 0 4px">${s.title}</h2>`);
  const {main,foot}=screen(s.label,head+`<div class="rd"></div><div class="rdots">${s.ps.map(()=>'<i></i>').join('')}</div>`);
  const box=$('.rd',main);let i=0;
  const isItem=p=>/^(<b>)?\d\./.test(p)||/^<b>[^<]{1,24}<\/b>\s*—/.test(p);
  const show=()=>{const p=s.ps[i];const av=s.avs&&s.avs[i];
    box.insertAdjacentHTML('beforeend',`<div class="rp ${isItem(p)?'it':''} ${av?'av':''}">${av?`<img src="${IMG[av]}" alt="">`:''}<p>${p}</p></div>`);
    $$('.rdots i',main).forEach((d,j)=>d.classList.toggle('on',j<=i));i++;
    const el=box.lastElementChild;setTimeout(()=>el.scrollIntoView({block:'nearest',behavior:'smooth'}),60)};
  show();
  // Round 14 — "Skip this part" button removed from read step too.
  const b=setFoot(foot,_tui('continue'),true,()=>{if(i<s.ps.length){show()}else nextStep()},'');
},
react(s){
  const {main,foot}=screen(s.label,th(s.img,s.say)+`<div class="lab lab2" style="background-image:url(${IMG['bg-lab']})"><div class="labglow"></div><button class="lamp" data-l aria-label="${_tui('lamp')}"></button><div class="labinfo"><div class="rt" data-rt>${_tui('react_tap_start')}</div><div class="trials">${[0,1,2].map(i=>`<span data-t${i}>…</span>`).join('')}</div></div></div><p class="lead" data-a style="display:none"></p>`);
  const b=setFoot(foot,_tui('continue'),false);
  const lamp=$('[data-l]',main),rt=$('[data-rt]',main);let st='idle',t0=0,tm=null,n=0;const res=[];
  const arm=()=>{st='wait';lamp.className='lamp wait';rt.textContent=_tui('wait_for_light');var _delay=window._irFast?10:(1100+Math.random()*1900);tm=setTimeout(()=>{st='go';lamp.className='lamp on';t0=performance.now();rt.textContent=_tui('now_bang')},_delay)};
  lamp.onclick=e=>{e.stopPropagation();
    if(st==='idle'||st==='next'){arm();return}
    if(st==='wait'){clearTimeout(tm);lamp.className='lamp early';rt.textContent=_tui('too_early');st='next';return}
    if(st==='go'){const ms=Math.round(performance.now()-t0);res.push(ms);const c=$(`[data-t${n}]`,main);c.textContent=ms;c.classList.add('on');n++;lamp.className='lamp';burst(lamp);
      if(n<3){st='next';rt.textContent=_tui('ms_try_next',{n:ms})}
      else{st='done';const avg=Math.round(res.reduce((a,x)=>a+x,0)/3);A.rt=avg;rt.innerHTML=_tui('average_ms',{avg:avg});const a=$('[data-a]',main);a.innerHTML=s.after(avg);a.style.display='';a.classList.add('fade');b.disabled=false;flyXP(lamp,10);setTimeout(()=>a.scrollIntoView({block:'nearest',behavior:'smooth'}),150)}}
  };
},
stream(s){
  const {main,foot}=screen(s.label,th(s.img,s.say)+`<div class="river" style="background-image:url(${IMG['bg-river']})"><div class="wv"></div><div class="wv w2"></div><div class="wv w3"></div></div><div class="caught" data-c></div><p class="rpx" data-a style="display:none">${s.after}</p>`);
  foot.innerHTML='<button class="btn" disabled>'+_tui('catch_three')+'</button>';
  const river=$('.river',main);let k=0,lane=0;const got=[];
  const spawn=()=>{if(got.length>=3||!river.isConnected)return;const t=s.thoughts[k++%s.thoughts.length];const e=document.createElement('button');e.className='tht';e.textContent=t;e.style.top=(62+(lane++%4)*38)+'px';e.style.animationDuration=(7+Math.random()*2.5)+'s';river.appendChild(e);
    e.onclick=ev=>{ev.stopPropagation();if(got.length>=3||e.classList.contains('got'))return;got.push(t);e.classList.add('got');burst(e,['#E8853A','#FFC93C','#5BB8E8','#fff']);$('[data-c]',main).insertAdjacentHTML('beforeend',`<span class="cg">${esc(t)}</span>`);setTimeout(()=>e.remove(),350);
      if(got.length===3){A[s.key]=got;river.classList.add('calm');const a=$('[data-a]',main);a.style.display='';a.classList.add('fade');setFoot(foot,_tui('continue'),true);flyXP(a,10);setTimeout(()=>a.scrollIntoView({block:'nearest',behavior:'smooth'}),150)}else $('.btn',foot).textContent=_tui('stream_more')+' '+(3-got.length)};
    e.addEventListener('animationend',()=>e.remove());setTimeout(spawn,1000)};
  spawn();setTimeout(spawn,500);
},
iceberg(s){
  const {main,foot}=screen(s.label,`<div class="ice ice2" style="background-image:url(${IMG['bg-ice']})"><i class="ray"></i><i class="ray r2"></i><div class="fog f1"><span>?</span></div><div class="fog f2"><span>?</span></div>${[12,24,71,83,64,30].map((x,i)=>`<i class="bbl" style="left:${x}%;animation-delay:${i*0.9}s;animation-duration:${4+i%3}s"></i>`).join('')}
   ${s.layers.map((l,i)=>`<button class="lay l${i} ${i?'':'nx'}" data-i="${i}"><span class="e">${l[0]}</span><b>${i?'?':l[1]}</b></button>`).join('')}<div class="scenecap">${s.cap}</div></div>
   <div class="hint" data-hint>${s.say}</div><div data-info></div><p class="lead" data-a style="display:none">${s.after}</p>`);
  const b=setFoot(foot,_tui('continue'),false);const ice=$('.ice',main);let k=0;
  $$('.lay',main).forEach((L,i)=>L.onclick=e=>{e.stopPropagation();if(i!==k){L.style.animation='shake .45s';setTimeout(()=>L.style.animation='',460);return}
    const l=s.layers[i];L.classList.remove('nx');L.classList.add('on');$('b',L).textContent=l[1];ice.classList.add('d'+i);burst(L,['#BFE6FF','#fff','#E8853A']);
    $('[data-info]',main).insertAdjacentHTML('beforeend',`<div class="flag"><div class="dot" style="background:${['#7CC4EA','#2E7CB8','#13283F'][i]}">${l[0]}</div><div><b>${l[1]}</b><span>${l[2]}</span></div></div>`);
    k++;const nx=$$('.lay',main)[k];if(nx)nx.classList.add('nx');
    if(k===s.layers.length){$('[data-hint]',main).remove();const a=$('[data-a]',main);a.style.display='';a.classList.add('fade');b.disabled=false;flyXP(L,10)}
    setTimeout(()=>main.scrollTo({top:main.scrollHeight,behavior:'smooth'}),120)});
},
feed(s){
  const GOOD=[['😂',_tui('feed_good_0'),'#FFB347'],['🤣',_tui('feed_good_1'),'#FF8A65'],['🥹',_tui('feed_good_2'),'#F6A5C0'],['🔥',_tui('feed_good_3'),'#FF7043']];
  const MEH=[['😐',_tui('feed_meh_0'),'#B0AFC2'],['🥱',_tui('feed_meh_1'),'#A9C7A0'],['😶',_tui('feed_meh_2'),'#9DB4C8'],['🙄',_tui('feed_meh_3'),'#C2B0D6'],['😑',_tui('feed_meh_4'),'#A7A7A7'],['🫤',_tui('feed_meh_5'),'#C9B79C']];
  const {main,foot}=screen(s.label,th(s.img,s.say)+`<div class="feed"><div class="fv" data-v><div class="vid" style="background:#C9B79C"><span class="ve">▶️</span><span class="vt">${_tui('feed_hint')}</span></div></div><button class="swipe" data-s>${_tui('feed_scroll_btn')}</button></div><div class="fstat"><span>📱 <b data-n>0</b> ${_tui('feed_scrolls_label')}</span><span>😂 <b data-h>0</b> ${_tui('feed_goods_label')}</span></div><p class="lead" data-a style="display:none"></p>`);
  foot.innerHTML='<button class="btn" disabled>'+_tui('feed_scroll_min')+'</button>';
  let n=0,h=0,dry=0;const v=$('[data-v]',main),sw=$('[data-s]',main);
  const stop=()=>{A.scrolls=n;A.hits=h;sw.disabled=true;sw.textContent=_tui('feed_stopped');const a=$('[data-a]',main);a.innerHTML=(h===1?_tui('feed_summary_one',{n:n}):_tui('feed_summary_many',{n:n,h:h}));a.style.display='';a.classList.add('fade');setFoot(foot,_tui('continue'),true);setTimeout(()=>a.scrollIntoView({block:'nearest',behavior:'smooth'}),150)};
  sw.onclick=e=>{e.stopPropagation();n++;const win=dry>=3||(dry>=1&&Math.random()<.35);const it=win?GOOD[h%GOOD.length]:MEH[Math.floor(Math.random()*MEH.length)];if(win){h++;dry=0}else dry++;
    const old=$('.vid:not(.out)',v);old.classList.add('out');setTimeout(()=>old.remove(),360);
    v.insertAdjacentHTML('beforeend',`<div class="vid in ${win?'win':''}" style="background:${it[2]}"><span class="ve">${it[0]}</span><span class="vt">${it[1]}</span>${win?'<span class="like">❤️ +1</span>':''}</div>`);
    $('[data-n]',main).textContent=n;$('[data-h]',main).textContent=h;
    if(win){burst($('.vid.in:last-child',v),['#FF4B6E','#FFC93C','#fff']);if(navigator.vibrate)navigator.vibrate(30)}
    if(n>=8&&!foot.querySelector('[data-stop]')){foot.innerHTML='<button class="btn" data-stop>'+_tui('feed_stop_here')+'</button>';$('[data-stop]',foot).onclick=stop}
    if(n>=30)stop();
  };
},
match(s){
  const {main,foot}=screen(s.label,th(s.img,s.say)+`<div class="mstage"><div data-card></div></div><div class="mbins">${s.bins.map((x,i)=>`<button class="mbin" data-b="${i}">${x}</button>`).join('')}</div><div class="hint" data-hint>${_tui('match_tap_archetype')}</div><div data-done></div>`);
  foot.innerHTML=_tui('match_all_n',{n:s.items.length}).replace(/^/,'<button class="btn" disabled>').replace(/$/,'</button>');
  let k=0;const show=()=>{const it=s.items[k];$('[data-card]',main).innerHTML=`<div class="mcard in"><span class="em">${it[0]}</span><b>${it[1]}</b><small>${it[2]}</small></div>`};show();
  $$('.mbin',main).forEach(bn=>bn.onclick=e=>{e.stopPropagation();if(k>=s.items.length||main._b)return;const it=s.items[k],pick=+bn.dataset.b,card=$('.mcard',main);
    if(pick!==it[3]){card.style.animation='shake .45s';setTimeout(()=>card.style.animation='',460);toast(_tui('match_try_again'));return}
    main._b=1;setTimeout(()=>main._b=0,400);card.classList.add('gone');bn.classList.remove('hit');void bn.offsetWidth;bn.classList.add('hit');
    $('[data-done]',main).insertAdjacentHTML('beforeend',`<div class="li fade"><b>${it[0]}</b><div>${it[1]} · <span style="color:var(--p)">${s.bins[pick]}</span></div></div>`);k++;
    setTimeout(()=>{if(k<s.items.length)show();else{$('[data-card]',main).innerHTML='<div class="mcard in" style="border-color:var(--ok)"><span class="em">🗺️</span><b>'+_tui('match_hero_journey')+'</b></div>';$('[data-hint]',main).remove();dayQ++;dayScore++;
      foot.className='foot ok';foot.innerHTML=`<div class="fbt"><span><span class="ic">✅</span>${_tui("n_of_n",{n:s.items.length})}</span><span class="xpill" dir="ltr">+15 XP</span></div><button class="btn">${_tui("continue")}</button>`;$('[data-done]',main).insertAdjacentHTML('beforeend',`<div class="rpx fade">${s.after}</div>`);$('.btn',foot).onclick=nextStep;setTimeout(()=>main.scrollTo({top:main.scrollHeight,behavior:'smooth'}),100);burst($('.mcard',main));flyXP($('.mcard',main),15)}},380)});
},
intro(s){
  // Subject-agnostic intro: pulls thinker list + per-subject copy from ctx.finale.intro.
  const F=(ctx.finale&&ctx.finale.intro)||{thinkers:[],tintName:'#DCE8FB'};
  const T=(F.thinkers||[]).map(function(t){return [t.img, _str(t.nameId)||'']});
  var tint=F.tintName||'#DCE8FB';
  var head=(F.headerId?_str(F.headerId):'')||_tui('intro_chapter_end');
  var summ=(F.summaryId?_str(F.summaryId):'')||_tui('intro_summary');
  var ask =(F.stuckWithId?_str(F.stuckWithId):'')||_tui('intro_stuck_with');
  var pick=(F.pickOneId?_str(F.pickOneId):'')||_tui('intro_pick_one');
  var toF =(F.toFinalId?_str(F.toFinalId):'')||_tui('intro_to_final');
  const el=mount(`<div class="main" style="padding-top:calc(30px + env(safe-area-inset-top));text-align:center;color:#fff"><div style="color:var(--gold);font-weight:900;letter-spacing:2px;font-size:0.8235em">${head}</div><h2 style="font-size:1.8824em;color:#fff;margin:10px 0">${summ}</h2>
   <div style="display:flex;justify-content:center;align-items:flex-end;margin-top:14px">${T.map((t,i)=>`<div style="animation:pop .45s ${i*120}ms both;width:58px;font-size:0.6471em;font-weight:800;color:${tint}"><img src="${IMG[t[0]]}" style="height:84px;display:block;margin:0 auto" alt="">${t[1]}</div>`).join('')}</div>
   <div style="background:rgba(255,255,255,.1);border-radius:18px;padding:16px;margin-top:22px"><b>${ask}</b><div class="chips" style="justify-content:center">${T.map(t=>`<button class="chip" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.4);box-shadow:none">${t[1]}</button>`).join('')}</div></div></div>
   <div class="foot" style="background:transparent;border:0"><button class="btn gold" disabled>${pick}</button></div>`,'reward');
  const b=$('.btn',el);
  $$('.chip',el).forEach(c=>c.onclick=()=>{$$('.chip',el).forEach(x=>{x.style.background='transparent';x.style.color='#fff'});c.style.background='var(--gold)';c.style.color='var(--ink)';A.fav=c.textContent;b.disabled=false;b.textContent=toF});
  b.onclick=nextStep;
},
faces(s){
  const {main,foot}=screen(s.label,`<div class="sc fade">${s.scen}</div><h2 style="font-size:1.1765em;margin-top:14px">${s.q}</h2><div class="faces">${s.faces.map(f=>`<button class="face"><img src="${IMG[f[0]]}" alt="">${f[1]}</button>`).join('')}</div>`);
  foot.innerHTML='<button class="btn" disabled>'+_tui('faces_pick_thinker')+'</button>';
  const fs=$$('.face',main);
  fs.forEach((f,i)=>f.onclick=()=>{if(f.disabled)return;const ok=i===s.c;fs.forEach((x,j)=>{x.disabled=true;if(j===s.c)x.classList.add('ok');else if(j===i)x.classList.add('no');else x.style.opacity=.5});dayQ++;if(ok){dayScore++;burst(f);flyXP(f,15)}feedback(foot,ok,ok?s.good[0]:_tui('not_quite'),ok?s.good[1]:s.bad)});
},
week(){
  // Subject-agnostic week recap: rows defined in ctx.finale.week.rows.
  // Each row: {emoji, labelId, (key, path, quote?, suffixId?) | valueId}.
  // Path options: 'idx1' → A[key][1]; 'raw' → A[key]; 'joinDot' → array.join(' · ').
  // When A[key] is missing, we render the fallback (fallbackId if set, else '…').
  const F=(ctx.finale&&ctx.finale.week)||{rows:[]};
  function resolveRow(r){
    if(r.valueId){var lit=_str(r.valueId); return lit!=null?lit:'…'}
    var raw=A[r.key];
    var has=raw!=null && !(Array.isArray(raw)&&raw.length===0) && raw!=='';
    if(!has){var fb=r.fallbackId?_str(r.fallbackId):null; return fb!=null?fb:'…'}
    var v;
    if(r.path==='idx1') v=raw&&raw[1]!=null?raw[1]:'…';
    else if(r.path==='joinDot') v=Array.isArray(raw)?raw.join(' · '):String(raw);
    else v=String(raw);
    if(r.suffixId){var sx=_str(r.suffixId); if(sx)v=String(v)+sx}
    if(r.quote) v='"'+v+'"';
    return v;
  }
  const rows=(F.rows||[]).map(function(r){return [r.emoji, _str(r.labelId)||'', resolveRow(r)]});
  var title=(F.titleId?_str(F.titleId):'')||_tui('week_your_week');
  var sayTxt=(F.sayId?_str(F.sayId):'')||_tui('week_sample_say');
  var sayImg=F.sayImg||'samuelson-curious';
  var tag=(F.tagId?_str(F.tagId):'')||_tui('week_your_econ');
  var note=(F.noteId?_str(F.noteId):'')||_tui('week_fill_days');
  var cta=(F.ctaId?_str(F.ctaId):'')||_tui('week_to_summary');
  const {main,foot}=screen(title,th(sayImg,sayTxt)+`<span class="tag">${tag}</span>`+rows.map((r,i)=>`<div class="flag" style="animation-delay:${i*120}ms;padding:9px 12px"><div class="dot" style="background:var(--pl);width:40px;height:40px">${r[0]}</div><div><span style="font-size:0.6471em;font-weight:900;color:var(--mut);letter-spacing:.5px">${r[1]}</span><b>${esc(r[2])}</b></div></div>`).join('')+`<div class="note">${note}</div>`);
  setFoot(foot,cta,true);
},
complete(){
  G.done.add(6);
  // Subject-agnostic complete: pulls card fan, teaser copy + emoji, next-chapter hook from ctx.finale.complete.
  const F=(ctx.finale&&ctx.finale.complete)||{cards:[],headerEmoji:'🏆',teaserIcon:'💎',tintTeaser:'#BFD2F2'};
  const cards=F.cards||[];
  var head=(F.headerLabelId?_str(F.headerLabelId):'')||_tui('complete_done');
  var title=(F.titleId?_str(F.titleId):'')||_tui('complete_title');
  var finalLbl=(F.finalLabelId?_str(F.finalLabelId):'')||_tui('complete_final_label');
  var xpLbl=(F.xpTotalId?_str(F.xpTotalId):'')||_tui('xp_total');
  var cardsLbl=(F.cardsLabelId?_str(F.cardsLabelId):'')||_tui('complete_cards');
  var tsrLbl=(F.teaserLabelId?_str(F.teaserLabelId):'')||_tui('complete_teaser_label');
  var tsrBody=(F.teaserBodyId?_str(F.teaserBodyId):'')||_tui('complete_teaser_body');
  var cta=(F.ctaId?_str(F.ctaId):'')||_tui('back_to_chapter');
  var tsrIcon=F.teaserIcon||'💎';
  var tsrTint=F.tintTeaser||'#BFD2F2';
  var mid=(cards.length-1)/2; // center the fan for 5 or 6 cards
  const el=mount(`<div class="main" style="padding-top:calc(30px + env(safe-area-inset-top));text-align:center;color:#fff"><div style="color:var(--gold);font-weight:900;letter-spacing:2px;font-size:0.8235em">${head}</div><h2 style="color:#fff;font-size:1.7647em;margin:6px 0">${title}</h2>
   <div class="fan">${cards.map((c,i)=>`<img src="${IMG[c]}" alt="" style="--r:${(i-mid)*11}deg;--x:${(i-mid)*8}px;animation-delay:${.2+i*.15}s;z-index:${i}">`).join('')}</div>
   <div class="stats"><div class="stat">🎯 ${dayScore}/${dayQ}<small>${finalLbl}</small></div><div class="stat">⭐ ${G.xp}<small>${xpLbl}</small></div><div class="stat">🃏 ${cards.length}<small>${cardsLbl}</small></div></div>
   <div style="background:rgba(255,255,255,.12);border-radius:18px;padding:14px;margin-top:16px;display:flex;gap:12px;align-items:center;text-align:left"><div style="font-size:2em">${tsrIcon}</div><div><div style="font-size:0.6471em;letter-spacing:1.5px;color:${tsrTint};font-weight:900">${tsrLbl}</div><b>${tsrBody}</b></div></div></div>
   <div class="foot" style="background:transparent;border:0"><button class="btn gold">${cta}</button></div>`,'reward');
  setTimeout(()=>confetti(90),900);
  // For d7 (chapter summary / finale day) the engine's own card-fan screen
  // is already the chapter-finale moment. Route the CTA through onFinish so
  // the app's released 2.0.9 chain fires: v7 quiz_summary → _showDcStats
  // (with chapter_complete ribbon + chapter bonus) → thinker card → the
  // chapter-complete celebration overlay, then home. Day 7 now matches
  // every other IR day's end-of-day plumbing.
  $('.btn',el).onclick=function(){
    try{ ctx.onFinish('complete'); }catch(e){ console.warn(LOG,'d7 onFinish failed',e); try{ home(); }catch(_){} }
  };
}
};
function countUp(el,to,ms){const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(to*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function shapes(cls){
  const P=[`<svg class="${cls}" viewBox="0 0 80 120" style="width:80px"><circle cx="40" cy="16" r="11"/><path d="M27 32h26l6 50h-9l-4 38h-12l-4-38h-9z"/><path d="M53 36l18-18 6 6-18 20z"/><path d="M62 4h18v16h-18z" transform="rotate(10 70 12)"/></svg>`,
   `<svg class="${cls} b" viewBox="0 0 140 120" style="width:140px"><path d="M20 60c10-14 40-18 70-14 10-14 24-20 34-16l-6 10c6 4 8 10 6 14l-14-2c-2 10-6 18-12 22l4 44h-10l-6-36c-14 4-30 4-44 0l-6 36H26l2-40c-8-4-12-10-8-18z"/></svg>`,
   `<svg class="${cls} c" viewBox="0 0 70 120" style="width:70px"><path d="M22 10h26l-4 14c12 8 18 24 14 44-4 22-14 36-23 36s-19-14-23-36c-4-20 2-36 14-44z"/></svg>`];
  return P.join('');
}
function embers(){let h='';for(let i=0;i<7;i++)h+=`<i class="ember" style="left:${45+Math.random()*10}%;--dx:${(Math.random()-.5)*60}px;animation-delay:${Math.random()*2.6}s"></i>`;return h}

/* flow */
var startDay=function(i){cur=i;D=DAYS[i];step=0;dayScore=0;dayQ=0;dayXP=0;render()};
var render=function(){const s=D.steps[step];R[s.k](s)};
var nextStep=function(){step++;if(step<D.steps.length)render();else home()};
// Debug-only step jump. Exposed when window._irFast===true so test
// harnesses can walk through every step without emulating per-step
// interactions. No-op in release.
try{if(window._irFast){window._irJumpToStep=function(n){if(!D||!D.steps||n<0||n>=D.steps.length)return;step=n;render()}}}catch(_){}
var home=function(){
  D=null;
  const nodes=DAYS.map((d,i)=>{const done=G.done.has(i),curN=!done&&[...Array(i).keys()].every(j=>G.done.has(j));const L=i%2===0;
   const img=`<img src="${IMG[d.home]}" alt="" class="nimg">`,lab=`<div class="nlab" style="text-align:${L?'right':'left'}"><small>${_tui('home_day_label',{n:i+1})}${i<6?' · '+d.who.split(' ').pop().toUpperCase():''}</small>${d.t}</div>`;
   return `<div class="node ${done?'done':''} ${curN?'cur':''}">${L?img:lab}<div class="nb">${curN?'<span class="start">'+_tui('home_start')+'</span>':''}<button class="nbtn" data-d="${i}" aria-label="${_tui('home_day_label',{n:i+1})}">${done?'✓':i===6?'🏆':i+1}</button></div>${L?lab:img}</div>`}).join('');
  const el=mount(`<div class="hhead"><div class="t"><div class="pillrow"><span class="pill">🔥 ${G.streak}</span><span class="pill">⭐ ${G.xp}</span></div><span class="pill" style="color:var(--p)">🃏 ${Math.min(6,G.done.size)}/6</span></div><div class="sub2" style="margin-top:14px">${_tui('home_chapter')}</div><h1>${_tui('home_title')}</h1><div class="sub2">${_tui('home_subtitle')}</div></div><div class="main"><div class="path">${nodes}</div></div>`,'home');
  $$('[data-d]',el).forEach(b=>b.onclick=()=>startDay(+b.dataset.d));
  const c=$('.node.cur',el);if(c)setTimeout(()=>c.scrollIntoView({block:'center',behavior:'smooth'}),300);
}


    // Journal save hook: also persist to app journal
    var _journal=R.journal;
    R.journal=function(s){
      _journal(s);
      // intercept the main nextStep inside journal to also write to app
      try{
        var mainEl=scope.querySelector('.view:last-of-type .main');
        if(mainEl){
          var ta=mainEl.querySelector('textarea');
          var btn=scope.querySelector('.view:last-of-type .foot .btn');
          if(ta&&btn){
            var orig=btn.onclick;
            btn.onclick=function(ev){
              var text=String(ta.value||'').trim();
              if(text&&typeof window._hookJournalSave==='function'){
                try{window._hookJournalSave({kind:'note',text:text,chapter:ctx.weekId,day:ctx.dayId,subject:ctx.subject,ts:Date.now(),id:'ir_'+Date.now()});}catch(_){}
                if(s&&s.key){A[s.key]=text; _saveAnswers()}
              }
              return orig.call(this,ev);
            };
          }
        }
      }catch(_){}
    };

    // Analytics: wrap render for dialogue_page_viewed
    var _origRender=render;
    render=function(){
      try{
        if(D&&D.steps[step])_phCap('dialogue_page_viewed',{reader_version:'interactive',step_kind:D.steps[step].k,subject:ctx.subject,week_id:ctx.weekId,day_id:ctx.dayId,page_index:step,total_pages:D.steps.length});
      }catch(_){}
      _origRender();
    };

    // nextStep: per-step bulb drain + persistence + analytics for question steps.
    var _origNext=nextStep;
    nextStep=function(){
      ctx.stepIndex=(step|0)+1;
      try{_saveAnswers()}catch(_){}
      _bulbDrainStep(ctx);
      if(ctx._aborted||ctx._bulbPaywalled)return;
      step++;
      if(step<D.steps.length)render();
      else home();
    };

    // home() = end of day
    home=function(){ctx.onFinish('complete')};

    // Modal bindings
    var stayB=$('#stay'), leaveB=$('#leave');
    if(stayB)stayB.onclick=function(){$('#modal').classList.remove('on')};
    if(leaveB)leaveB.onclick=function(){
      $('#modal').classList.remove('on');
      _phCap('dialogue_abandoned',{reader_version:'interactive',subject:ctx.subject,week_id:ctx.weekId,day_id:ctx.dayId,page_index:step,total_pages:D?D.steps.length:0});
      ctx.onFinish('user_leave');
    };

    // Kick off at the chosen day + step index
    D=DAYS[ctx.dayIdx]; step=ctx.startAt|0; dayScore=0; dayQ=0; dayXP=0;
    render();
  }

  // -------------------- public API --------------------
  window._irOpen=function(subject,weekId,dayId,opts){
    _injectCss();
    opts=opts||{};
    var lang=(typeof state!=='undefined'&&state&&state.lang)||'he';
    var days=_buildDays(subject,lang);
    if(!days){console.warn(LOG,'no data for',subject);throw new Error('no-interactive-data')}
    var dayIdx=Math.max(0,(dayId|0)-1);
    if(!days[dayIdx]||!Array.isArray(days[dayIdx].steps)||!days[dayIdx].steps.length){
      console.warn(LOG,'day missing',subject,dayIdx);throw new Error('no-interactive-data');
    }
    var host=_buildHost(subject);
    try{document.querySelectorAll('[id^="screen-"]').forEach(function(x){if(x.id!=='screen-ireader')x.style.display='none'})}catch(_){}
    // Match the regular reader: set state.currentWeek / state.currentDay
    // on open. This is what openReader does for the control arm, and
    // finishDay / dialogue_abandoned / _readerLogPageViewed all read
    // these fields. Without them the IR engine's onFinish('complete')
    // handoff is the only point they get set, so finishDay can't be
    // driven by a test harness (or a background flush) that arrives
    // before user-reached completion.
    try{if(typeof state!=='undefined'&&state){state.currentWeek=weekId;state.currentDay=dayId;state.currentSection=0;}}catch(_){}
    // Match the old reader's per-dialogue resets (index.html ~55328) so the
    // Dialogue-Complete XP display reflects ONLY this dialogue's earnings.
    try{if(typeof state!=='undefined'&&state){var _xpR=state.readerXP; state.readerXP=0;state.correctInRow=0;state.dayQuizResults={}; console.log('[IR] xp reset-on-open', _xpR, '→ 0  dqResults cleared');}}catch(_){}
    var A=_answersFor(subject,dayIdx);
    var IMG=_makeIMG(subject);
    var CH=CH_BY_SUBJECT[subject]||{};
    // Per-subject finale: pulled from the raw data (not from _buildDays, which
    // walks `days` only). intro/week/complete renderers read this via ctx.finale.
    var rawData=window['INTERACTIVE_'+subject.toUpperCase()+'_CH1'];
    var finale=(rawData&&rawData.finale)||null;
    var startAt=0, stepOffset=0;
    try{if(typeof state!=='undefined'&&state&&state.bulbResume&&state.bulbResume.subject===subject&&state.bulbResume.weekId===weekId&&state.bulbResume.dayId===dayId){startAt=state.bulbResume.stepIndex||0;state.bulbResume=null;_saveAnswers()}}catch(_){}
    // Debug jump: honor opts.step for Playwright matrix tests. Clamped to the day's step range.
    if(typeof opts.step==='number'&&isFinite(opts.step)&&opts.step>=0){
      var _n=(days[dayIdx].steps||[]).length;
      startAt=Math.min(opts.step,Math.max(0,_n-1));
    }
    // Teaser-already-answered-step-0 path: when the previous day's teaser
    // (the synthetic DIALOGUE_HOOKS entry we injected) asked step 0's
    // question and the user picked a chip, `state.hookAnswers[s0.key]` is
    // set by `_hookStoreAnswer`. Mirror it into A, then skip step 0 and
    // start at step 1 with a counter offset so the progress bar reads
    // "Step 1 of N-1".
    try{
      var _s0 = days[dayIdx] && days[dayIdx].steps && days[dayIdx].steps[0];
      var _hooks = (typeof state!=='undefined'&&state&&state.hookAnswers) || null;
      if(_s0 && _s0.k==='ask' && _s0.key && _hooks && _hooks[_s0.key] && !A[_s0.key] && startAt===0){
        var _ans = _hooks[_s0.key];
        var _idx = (typeof _ans.i==='number' && _ans.i>=0) ? _ans.i : 0;
        var _opt = _s0.opts && _s0.opts[_idx];
        if(_opt){ A[_s0.key] = _opt; A[_s0.key+'I'] = _idx; }
        else if(_ans.text){ A[_s0.key] = ['✍️', _ans.text]; A[_s0.key+'I'] = 0; }
        startAt = 1; stepOffset = 1;
        _saveAnswers();
        console.log('[IR] teaser pre-answered step 0 for', subject, 'd'+dayId, '→ skip to step 1');
      }
    }catch(e){ console.warn(LOG, 'step0 pre-fill failed', e); }
    var ctx={
      subject:subject,weekId:weekId,dayId:dayId,dayIdx:dayIdx,
      DAYS:days,IMG:IMG,CH:CH,A:A,startAt:startAt,stepOffset:stepOffset,finale:finale,
      host:host, _aborted:false,
      totalSteps:(days[dayIdx].steps||[]).length, stepIndex:startAt,
      onFinish:function(reason){
        _phCap('dialogue_complete',{reader_version:'interactive',subject:subject,week_id:weekId,day_id:dayId,reason:reason||'complete'});
        if(reason==='user_leave'){
          host.classList.remove('active'); host.style.display='none';
          try{document.body.classList.remove('on-ireader');}catch(_){}
          try{document.querySelectorAll('[id^="screen-"]').forEach(function(x){if(x.id!=='screen-ireader')x.style.display=''})}catch(_){}
          try{window.goHome&&window.goHome()}catch(_){}
          return;
        }
        // Normal completion: hand off to the app's finishDay so the full
        // dc-stats → thinker card → celebration-queue chain runs with real
        // inputs (XP, accuracy, streak). First inject a synthetic DIALOGUE_HOOKS
        // entry for THIS day whose .tease previews the next interactive day
        // (title, speaker, opening ask + chips) — finishDay's own
        // `_hookShouldEnqueueTeaser` check then queues _hookShowTeaser to drain
        // after the dc-stats + card chain, so the chat-style teaser opens
        // without us wiring the queue by hand.
        try{if(typeof state!=='undefined'&&state){state.currentWeek=weekId;state.currentDay=dayId}}catch(_){}
        // Skip the synthetic-teaser inject on the IR arm. _hookShouldEnqueueTeaser
        // is gated on _interactiveEnabled and will return false for this day
        // regardless, so the teaser can't fire — no reason to populate the
        // DIALOGUE_HOOKS entry. Leaves the hook table clean + saves a few ms.
        // Mark this day as IR-completed so _hookCallbackNeeded skips the
        // "One more thing" callback screen even when _hooksTester is on.
        try{window._irLastCompletedKey = subject+'-'+weekId+'-'+dayId}catch(_){}
        var preXP=0;try{preXP=(state&&state.readerXP)||0}catch(_){}
        try{
          var _dqk = subject+'-'+weekId+'-'+dayId;
          var _ft = (state.dayQuizFirstTry&&state.dayQuizFirstTry[_dqk])||{};
          var _ftVals = Object.values(_ft);
          var _acc = _ftVals.length ? Math.round((_ftVals.filter(Boolean).length/_ftVals.length)*100) : null;
          console.log('[IR] stats xp='+preXP, 'acc='+(_acc==null?'n/a':_acc+'%'), 'dayQ='+_ftVals.length, 'firstTry='+JSON.stringify(_ft), '→ finishDay()');
        }catch(_){console.log('[IR] stats (log failed)','→ finishDay()')}
        // Hand off to the released 2.0.9 end-of-day chain: open the old
        // reader at the day's `quiz_summary` section so its "Perfect
        // dialogue! / COMPLETE DIALOGUE" screen renders with our seeded
        // dayQuizResults/dayQuizFirstTry/readerXP, then the user's tap on
        // Complete Dialogue runs finishDay normally (dc-stats → thinker
        // card → next-dialogue hook). Nothing custom overlays here.
        host.classList.remove('active'); host.style.display='none';
        try{document.querySelectorAll('[id^="screen-"]').forEach(function(x){if(x.id!=='screen-ireader')x.style.display=''})}catch(_){}
        // CRITICAL — reverse the IR's btn-bar clamp before the handoff's
        // renderReader() paints into it.
        //
        // In _buildHost we clamp #reader-btn-bar to inline display:none
        // + emptied innerHTML (and body.on-ireader hides it via !important
        // CSS) so the previous day's stale "Complete Dialogue ✓" can't
        // leak onto IR's first step (2bb5a7f). But the quiz_summary
        // screen the handoff opens below NEEDS this bar to carry its
        // own "Perfect dialogue → Complete Dialogue" CTA. Without this
        // restore the user lands on a summary with no button and is
        // stuck (reported on device: philosophy d3 after 2bb5a7f).
        //
        // Must happen BEFORE renderReader() so it paints into a visible
        // bar. body.on-ireader removal is also required so the !important
        // CSS rule doesn't override the inline style we're resetting.
        try{ document.body.classList.remove('on-ireader'); }catch(_){}
        try{
          var _bb = document.getElementById('reader-btn-bar');
          if(_bb){ _bb.style.display = ''; _bb.innerHTML = ''; }
        }catch(_){}
        try{
          // Accuracy harness: v7 _showDcStats reads state.dayQuizFirstTry[dqKey]
          // for the Accuracy tile. Make sure that key is set exactly from the
          // IR grade() results and nothing bleeds in from an old day. If there
          // are dqResults entries but no dqFirstTry entries (rare — e.g. a
          // dialogue completed in a prior session with only results saved), seed
          // dqFirstTry from dqResults so the Accuracy tile doesn't fall back
          // through the dqResults branch.
          try{
            var _dqKey = subject+'-'+weekId+'-'+dayId;
            var _res = (state.dayQuizResults && state.dayQuizResults[_dqKey]) || {};
            var _ft = (state.dayQuizFirstTry && state.dayQuizFirstTry[_dqKey]) || {};
            if(Object.keys(_ft).length===0 && Object.keys(_res).length>0){
              state.dayQuizFirstTry = state.dayQuizFirstTry || {};
              state.dayQuizFirstTry[_dqKey] = Object.assign({}, _res);
              console.log('[IR] seeded dayQuizFirstTry from dayQuizResults for', _dqKey);
            }
          }catch(_){}
          var _ch = (typeof getW==='function') ? getW().find(function(w){return w&&w.id===weekId}) : null;
          var _day = _ch && _ch.days.find(function(d){return d&&d.id===dayId});
          var _qsIdx = -1;
          if(_day && Array.isArray(_day.sections)){
            _qsIdx = _day.sections.findIndex(function(s){return s&&s.type==='quiz_summary'});
          }
          if(_qsIdx>=0){
            state.currentSection = _qsIdx;
            // v7 scope: 2.0.9's openReader unconditionally adds these; the
            // whole dc-stats / thinker-card / COMPLETE DIALOGUE / NEW CARD
            // chain reads body.on-reader-v7 + #screen-reader.reader-v7. We
            // bypass openReader to jump straight to quiz_summary, so set
            // them manually. The app's exit paths (closeCompleteModal, goHome,
            // reader back) still clear them.
            try{ document.body.classList.add('on-reader-v7'); }catch(_){}
            try{ document.body.classList.add('reader-editorial'); }catch(_){}
            try{ var _sr=document.getElementById('screen-reader'); if(_sr) _sr.classList.add('reader-v7'); }catch(_){}
            // Flag this handoff as IR so the TRY AGAIN button on quiz_summary
            // can be suppressed — tapping it would route the user into the
            // old reader's quiz sections, which is wrong for IR days. (The
            // released "Perfect" path already hides the button, so suppressing
            // it on non-perfect IR days matches that behavior.)
            try{ document.body.classList.add('ir-from-interactive'); }catch(_){}
            if(typeof renderReader==='function') renderReader();
            if(typeof showScreen==='function') showScreen('reader');
            // Scroll to top so the v7 chibi/stars are not cut by a stale
            // scroll offset carried over from the IR view.
            try{ var _rc=document.getElementById('reader-content'); if(_rc) _rc.scrollTop=0; }catch(_){}
            try{ window.scrollTo(0,0); }catch(_){}
            // Remove the TRY AGAIN button from the rendered quiz_summary.
            try{ var _ret=document.querySelector('.qs-retry'); if(_ret) _ret.remove(); }catch(_){}
            console.log('[IR] handoff to old reader v7 quiz_summary at section', _qsIdx, '(TRY AGAIN hidden)');
          } else {
            // No quiz_summary in content → fall straight to finishDay (which
            // also reads on-reader-v7). Set it defensively.
            try{ document.body.classList.add('on-reader-v7'); }catch(_){}
            console.warn(LOG,'no quiz_summary section found — calling finishDay directly');
            if(typeof window.finishDay==='function') window.finishDay();
          }
        }catch(e){
          console.warn(LOG,'handoff failed',e);
          try{ if(typeof window.finishDay==='function') window.finishDay(); }catch(_){}
        }
      }
    };
    _ctx=ctx;
    try{if(window._irFast)window._ctx=ctx}catch(_){}
    try{_runEngine(ctx)}catch(e){
      console.error(LOG,'engine failed',e);
      host.classList.remove('active'); host.style.display='none';
      try{document.querySelectorAll('[id^="screen-"]').forEach(function(x){if(x.id!=='screen-ireader')x.style.display=''})}catch(_){}
      throw e;
    }
  };

  window._irClose=function(reason){
    var host=document.getElementById('screen-ireader');
    if(host){host.classList.remove('active'); host.style.display='none'}
    try{document.body.classList.remove('on-ireader');}catch(_){}
    if(_ctx)_ctx._aborted=true;
    _ctx=null;
    try{document.querySelectorAll('[id^="screen-"]').forEach(function(x){if(x.id!=='screen-ireader')x.style.display=''})}catch(_){}
  };

})();
