// Extract chapter-1 content from the package's interactive prototype.
//
// Input:  /tmp/ir-pkg/corpus-ir-package/prototype/interactive-dialogues.html
// Output: content/interactive/ch1.js     — window._IR_CH1 = { SUBJ:..., DICT:..., ... };
//         images/interactive/<key>.webp           — resolved images (prototype wins)
//         images/interactive/psy/<key>.webp       — `psychology:<key>` overrides
//
// Why flat:
//   The prototype's IMG is a single flat object keyed by art name (e.g.
//   'soc-curious', 'wundt-curious', 'card-plato'). The engine's IM(k)
//   looks up `IMG[k]` directly for all subjects, with only one exception:
//   when the active subject is `psychology`, it probes IMG['psychology:'+k]
//   first as an override (3 keys today: friend-talk, friend-argue, dana).
//   The flat shape mirrors that model — one file per IMG key, plus a
//   `_psy/` sub-folder for the 3 overrides. We do NOT reuse images from
//   the branch's older subject-folder layout — those were sized for a
//   different engine and may differ pixel-for-pixel; the prototype wins.
//
// Fail-loud rules:
//   HARD refs — must exist in IMG. Missing → extractor errors out.
//     - day.home
//     - CH[k].i
//     - step.img
//     - step.extraSay.img
//     - any `.i` inside a step.script[] line (speaker line optional art)
//   SOFT refs — the engine's appCard() silently falls through home() when
//   missing. We log these as WARN-rows in the report but do not fail.
//     - day.card
//
// Re-runnable: deleting content/interactive/ch1.js and the generated
// images and re-running produces byte-identical output as long as the
// prototype is unchanged.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PKG_HTML_CH1  = '/tmp/ir-pkg/corpus-ir-package/prototype/interactive-dialogues.html';
const PKG_HTML_ONB  = '/tmp/ir-pkg/corpus-ir-package/prototype/onboarding-semi-dialogues.html';
const OUT_JS_CH1       = join(REPO, 'content', 'interactive', 'ch1.js');
const OUT_JS_BONUS4    = join(REPO, 'content', 'interactive', 'bonus4.js');
const OUT_JS_ONBOARDING= join(REPO, 'content', 'interactive', 'onboarding.js');
const IMG_ROOT = join(REPO, 'images', 'interactive');

// Mode selects what subset of SUBJ to pack and where to write.
//   ch1        → SUBJ[philosophy,psychology,economics]   → _IR_CH1
//   bonus4     → SUBJ[philbonus,psybonus,econbonus]      → _IR_BONUS4 (patch)
//   onboarding → SUBJ[t_philosophy,t_psychology,t_economics] from the
//                onboarding-openers prototype → _IR_ONBOARDING (patch)
const MODE = (function () {
  const a = process.argv.find(s => s.startsWith('--mode='));
  return a ? a.slice('--mode='.length) : 'ch1';
})();
if (MODE !== 'ch1' && MODE !== 'bonus4' && MODE !== 'onboarding') {
  throw new Error('extractor: --mode must be ch1, bonus4, or onboarding, got ' + MODE);
}
const CH1_SUBJECTS        = ['philosophy', 'psychology', 'economics'];
const BONUS4_SUBJECTS     = ['philbonus', 'psybonus', 'econbonus'];
const ONBOARDING_SUBJECTS = ['t_philosophy', 't_psychology', 't_economics'];
const SUBJECTS = MODE === 'ch1' ? CH1_SUBJECTS
               : MODE === 'bonus4' ? BONUS4_SUBJECTS
               : ONBOARDING_SUBJECTS;
const OUT_JS   = MODE === 'ch1' ? OUT_JS_CH1
               : MODE === 'bonus4' ? OUT_JS_BONUS4
               : OUT_JS_ONBOARDING;
const PKG_HTML = MODE === 'onboarding' ? PKG_HTML_ONB : PKG_HTML_CH1;
const TOP_LEVEL_REQUIRED = [
  'SUBJ', 'DICT', 'UI', 'TAILS', 'MIDS', 'NEXTCHAT', 'SYSFIX',
  'PATCH', 'ENDR', 'QFIX', 'IMG', 'BULB', 'NEXT', 'OTHER',
  'HAP', 'QK', 'EMO', 'SCALES', 'TICKS', 'PAL', 'PRAISE',
  'FNHE', 'NOTR',
];

// ---------------------------------------------------------------- vm sandbox
function stubEl() {
  const proxy = new Proxy({}, {
    get(_, k) {
      if (k === 'style' || k === 'dataset') return {};
      if (k === 'classList') return { add: () => {}, remove: () => {}, contains: () => false, toggle: () => {} };
      if (k === 'appendChild' || k === 'insertBefore' || k === 'replaceChild') return () => proxy;
      if (k === 'insertAdjacentHTML' || k === 'setAttribute' || k === 'removeAttribute' ||
          k === 'addEventListener' || k === 'removeEventListener' || k === 'remove' ||
          k === 'focus' || k === 'click' || k === 'blur') return () => {};
      if (k === 'querySelector') return () => null;
      if (k === 'querySelectorAll') return () => [];
      if (k === 'scrollTop' || k === 'scrollHeight' || k === 'offsetHeight' || k === 'offsetWidth') return 0;
      if (k === 'firstChild' || k === 'lastChild' || k === 'lastElementChild' ||
          k === 'parentElement' || k === 'parentNode') return null;
      if (k === 'children') return [];
      if (k === 'textContent' || k === 'innerHTML' || k === 'outerHTML' || k === 'value') return '';
      if (k === 'isConnected') return false;
      return undefined;
    },
    set() { return true; },
  });
  return proxy;
}

function extract() {
  const html = readFileSync(PKG_HTML, 'utf8');
  const m = html.match(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('extractor: prototype has no inline <script>');
  let body = m[1];
  const exportSuffix = '\nglobalThis.__EXPORT__={};\n' +
    TOP_LEVEL_REQUIRED.map(k =>
      `try{globalThis.__EXPORT__.${k}=${k};}catch(e){globalThis.__EXPORT__.${k}=null;}`
    ).join('\n') + '\n';
  const replaced = body.replace(/setLang\(LANG\);[^}]*home\(\);\s*\n?\}\s*$/, exportSuffix + '}');
  if (replaced === body) throw new Error('extractor: could not find init block to replace');

  const sandbox = {
    console,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    Math, JSON, Object, Array, Set, Map, String, Number, Boolean, Date, Error, RegExp, Promise, Symbol,
    encodeURI, decodeURI, encodeURIComponent, decodeURIComponent,
    parseInt, parseFloat, isFinite, isNaN,
    navigator: { vibrate: () => {}, audioSession: null },
    document: new Proxy({}, { get(_, k) {
      if (k === 'documentElement') return stubEl();
      if (k === 'body') return stubEl();
      if (k === 'getElementById') return () => stubEl();
      if (k === 'querySelector') return () => stubEl();
      if (k === 'querySelectorAll') return () => [];
      if (k === 'createElement') return () => stubEl();
      if (k === 'addEventListener' || k === 'removeEventListener') return () => {};
      return undefined;
    } }),
    AudioContext: function () {
      this.currentTime = 0; this.state = 'running';
      this.resume = () => {};
      this.createOscillator = () => ({ connect: () => {}, start: () => {}, stop: () => {}, frequency: { value: 0 }, type: 'sine' });
      this.createGain = () => ({ connect: () => {}, gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} } });
      this.destination = {};
    },
    innerWidth: 400, innerHeight: 800,
  };
  sandbox.window = {
    AudioContext: sandbox.AudioContext, webkitAudioContext: sandbox.AudioContext,
    SPD: 1, matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    vibrate: () => {},
  };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(replaced, sandbox, { timeout: 15000, filename: 'prototype.js' });
  const exp = sandbox.__EXPORT__ || {};
  const missing = TOP_LEVEL_REQUIRED.filter(k => exp[k] == null);
  if (missing.length) {
    throw new Error('extractor: top-level identifiers missing from export: ' + missing.join(', '));
  }
  return exp;
}

// ---------------------------------------- collect image refs (hard vs soft)
function collectRefs(SUBJ, keep) {
  const hard = new Set();
  const soft = new Set();
  const pushH = v => { if (typeof v === 'string' && v) hard.add(v); };
  const pushS = v => { if (typeof v === 'string' && v) soft.add(v); };
  for (const sk of Object.keys(SUBJ)) {
    if (keep && !keep.includes(sk)) continue;
    const S = SUBJ[sk];
    for (const ch of Object.values(S.CH || {})) if (ch && typeof ch.i === 'string') pushH(ch.i);
    for (const day of S.days || []) {
      pushH(day.home);
      pushS(day.card);
      for (const step of day.steps || []) walkStep(step, pushH);
    }
  }
  return { hard, soft };
}
function walkStep(node, pushH) {
  if (node == null) return;
  if (typeof node === 'string') return;
  if (Array.isArray(node)) { node.forEach(x => walkStep(x, pushH)); return; }
  if (typeof node !== 'object') return;
  if (typeof node.img === 'string') pushH(node.img);
  if (typeof node.i === 'string') pushH(node.i);  // CH-like + script art
  if (node.extraSay && typeof node.extraSay.img === 'string') pushH(node.extraSay.img);
  for (const k of Object.keys(node)) {
    if (['img', 'i', 's', 't', 'label', 'say', 'q', 'quote', 'src', 'after',
         'key', 'tag', 'ph', 'reply', 'then'].includes(k)) {
      if (k === 'then' || k === 'reply') walkStep(node[k], pushH);
      continue;
    }
    walkStep(node[k], pushH);
  }
}

// --------------------------------------------------------- image resolver
function targetPath(key) {
  if (key.startsWith('psychology:')) return join(IMG_ROOT, 'psy', key.slice('psychology:'.length) + '.webp');
  if (key.startsWith('economics:'))  return join(IMG_ROOT, 'econ', key.slice('economics:'.length) + '.webp');
  return join(IMG_ROOT, key + '.webp');
}
function targetUrl(key) {
  if (key.startsWith('psychology:')) return 'images/interactive/psy/'  + key.slice('psychology:'.length) + '.webp';
  if (key.startsWith('economics:'))  return 'images/interactive/econ/' + key.slice('economics:'.length)  + '.webp';
  return 'images/interactive/' + key + '.webp';
}
function sha(buf) { return createHash('sha256').update(buf).digest('hex'); }

function resolve(key, dataUri, report) {
  const comma = dataUri.indexOf(',');
  const b64 = comma >= 0 ? dataUri.slice(comma + 1) : dataUri;
  const buf = Buffer.from(b64, 'base64');
  const tgt = targetPath(key);
  const row = { key, target: targetUrl(key), bytes: buf.length };
  if (existsSync(tgt)) {
    const existing = readFileSync(tgt);
    if (sha(existing) === sha(buf)) {
      row.status = 'match';
      row.diff_score = 0;
    } else {
      row.status = 'overwritten';
      row.diff_score = Math.abs(buf.length - existing.length);
      writeFileSync(tgt, buf);
    }
  } else {
    mkdirSync(dirname(tgt), { recursive: true });
    writeFileSync(tgt, buf);
    row.status = 'new';
    row.diff_score = 'NEW';
  }
  report.push(row);
  return targetUrl(key);
}

// --------------------------------------------- custom JS literal serializer
function lit(v, seen = new WeakSet()) {
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  const t = typeof v;
  if (t === 'function') return v.toString();
  if (t === 'number' || t === 'boolean') return String(v);
  if (t === 'string') return JSON.stringify(v);
  // Cross-realm safe tag check — the data comes from a vm sandbox, so
  // `v instanceof RegExp` compares against the wrong realm's class.
  const tag = Object.prototype.toString.call(v);
  if (tag === '[object RegExp]') return v.toString();
  if (tag === '[object Set]') return 'new Set(' + lit([...v]) + ')';
  if (tag === '[object Map]') return 'new Map(' + lit([...v]) + ')';
  if (tag === '[object Array]') return '[' + v.map(x => lit(x, seen)).join(',') + ']';
  if (t === 'object') {
    if (seen.has(v)) throw new Error('circular reference in serialization');
    seen.add(v);
    const entries = Object.entries(v).map(([k, x]) => {
      const safeKey = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
      return safeKey + ':' + lit(x, seen);
    });
    return '{' + entries.join(',') + '}';
  }
  throw new Error('extractor: unknown value type ' + t);
}

// ======================================================================== main
(function main() {
  console.log('[extractor] reading', PKG_HTML);
  const data = extract();
  console.log('[extractor] top-level blocks OK (' + TOP_LEVEL_REQUIRED.length + ')');

  const subjFull = data.SUBJ;
  const subj = {};
  for (const k of SUBJECTS) {
    if (!subjFull[k]) throw new Error('extractor: SUBJ missing ' + k);
    subj[k] = subjFull[k];
  }

  // -------------------------------------------------------- thinker intros
  // content/interactive/thinker-intros.json is the source-of-truth list of
  // self-introductions ("Who am I?" chat step prepended to each dialogue).
  // Applied here, BEFORE ref collection + serialization, so a re-extraction
  // always carries them. Scope: ch1 + bonus4 modes; onboarding tastes are
  // intentionally excluded (they already open with the thinker's intro in
  // the Onboarding v5 prototype).
  const INTROS_JSON = join(REPO, 'content', 'interactive', 'thinker-intros.json');
  const introUi = {};
  const introReport = { inserted: 0, skipped: [], chAdded: 0, shifted: [] };
  if (MODE !== 'onboarding' && existsSync(INTROS_JSON)) {
    const intros = JSON.parse(readFileSync(INTROS_JSON, 'utf8'));
    // Dedicated label; every dialogue's intro step uses the same chat
    // label so the engine's step label logic + HE translation path
    // stays uniform.
    introUi['Who am I?'] = 'מי אני?';
    // Narrator key per subject — for living thinkers (speaker='narrator')
    // the intro line is spoken by the subject's narrator/host, not the
    // thinker themselves. These keys match the dominant speaker across
    // each subject's own dialogues: soc for philosophy/philbonus,
    // freud for psychology/psybonus, smith for economics/econbonus.
    // (Verified by counting "s":"<key>" occurrences across each
    // subject's scripts — e.g. econbonus has smith=49 vs b_fama=1.)
    const NARRATOR_SP = {
      philosophy: 'soc',  philbonus: 'soc',
      psychology: 'freud', psybonus: 'freud',
      economics:  'smith', econbonus: 'smith',
    };
    // Idempotency: strip any existing "Who am I?" step at ANY index so
    // re-extraction works whether the prior build placed the intro
    // first (1o/1p) or second (1q onward).
    for (const sk of SUBJECTS) {
      const S = subj[sk];
      if (!S || !S.days) continue;
      for (const d of S.days) {
        d.steps = (d.steps || []).filter(s => !(s && s.k === 'chat' && s.label === 'Who am I?'));
      }
    }
    for (const entry of intros) {
      if (!SUBJECTS.includes(entry.subject)) continue;
      const S = subj[entry.subject];
      const day = (S.days || [])[entry.day - 1];
      if (!day) {
        introReport.skipped.push({ subject: entry.subject, day: entry.day, reason: 'no day' });
        continue;
      }
      // Speaker resolution:
      //   ch1 subjects — the day's main thinker already has a CH entry
      //     keyed by short-name (e.g. CH.soc for Socrates). Match by CH.n.
      //   bonus subjects — bonus days use the base-chapter CH (soc/smith/
      //     wundt) as narrator; their own thinker's avatar lives only in
      //     IMG as `b_<name>`. Add a new per-day CH entry so the intro
      //     step renders the bonus thinker's name + bonus avatar.
      let sKey = null;
      let chEntry = null;
      if (entry.speaker === 'narrator') {
        // Living thinkers are narrated by the subject's host (soc /
        // freud / smith). The bonus CH entries for living thinkers
        // (b_fama, b_buffett, etc.) stay in CH because their avatars
        // appear inside the dialogue body; the INTRO line, however,
        // is not spoken BY them — it introduces them.
        sKey = NARRATOR_SP[entry.subject];
        if (!sKey || !S.CH[sKey]) {
          introReport.skipped.push({ subject: entry.subject, day: entry.day, reason: 'no narrator CH for ' + entry.subject });
          continue;
        }
        chEntry = S.CH[sKey];
        // Still make sure the bonus thinker's CH entry exists so later
        // body references (e.g. b_buffett avatar) resolve. Idempotent.
        if (/bonus/.test(entry.subject)) {
          const bKey = String(day.home || '').trim();
          if (bKey && !S.CH[bKey]) {
            S.CH[bKey] = { n: entry.name, i: day.home };
            introReport.chAdded++;
          }
        }
      } else {
        // speaker === 'self': first-person intro by the dialogue's
        // main thinker. Resolution rules (strict, no fuzzy matching —
        // 1s round fixed psybonus d1 "Daniel Kahneman" landing on
        // CH.friend because "Daniel".includes("Dan")):
        //   1. Exact CH.n === entry.name match.
        //   2. Two name aliases where the ch1 CH shortens the name:
        //      Wittgenstein ("Ludwig Wittgenstein" → CH.witt),
        //      Carl Jung    ("Carl Jung"           → CH.jung).
        //   3. Two bonus days that reuse a ch1 CH entry:
        //      psybonus d4 Skinner  → CH.skinner,
        //      econbonus d2 Keynes  → CH.keynes.
        //   4. Any other bonus-subject day: day.home is the thinker's
        //      own chibi key (b_kahneman, b_mischel, …). Create a CH
        //      entry for that key with the intro name + chibi avatar.
        //   5. No match → THROW. No silent fuzzy fallback.
        const CH1_NAME_ALIASES = {
          philosophy: { 'Ludwig Wittgenstein': 'witt' },
          psychology: { 'Carl Jung': 'jung' },
        };
        const BONUS_CH1_SHARED = {
          psybonus:  { 4: 'skinner' },
          econbonus: { 2: 'keynes'  },
        };
        let resolvedViaAlias = false;
        for (const k of Object.keys(S.CH || {})) {
          if (S.CH[k] && S.CH[k].n === entry.name) { sKey = k; chEntry = S.CH[k]; break; }
        }
        if (!sKey && CH1_NAME_ALIASES[entry.subject] && CH1_NAME_ALIASES[entry.subject][entry.name]) {
          const alias = CH1_NAME_ALIASES[entry.subject][entry.name];
          if (S.CH[alias]) { sKey = alias; chEntry = S.CH[alias]; resolvedViaAlias = true; }
        }
        if (!sKey && BONUS_CH1_SHARED[entry.subject] && BONUS_CH1_SHARED[entry.subject][entry.day]) {
          const shared = BONUS_CH1_SHARED[entry.subject][entry.day];
          if (S.CH[shared]) { sKey = shared; chEntry = S.CH[shared]; }
        }
        if (!sKey && /bonus/.test(entry.subject)) {
          const bKey = String(day.home || '').trim();
          if (!bKey) {
            throw new Error('extractor intros: no day.home for ' + entry.subject + ' d' + entry.day);
          }
          sKey = bKey;
          if (!S.CH[sKey]) {
            S.CH[sKey] = { n: entry.name, i: day.home };
            chEntry = S.CH[sKey];
            introReport.chAdded++;
          } else {
            chEntry = S.CH[sKey];
          }
        }
        if (!sKey) {
          throw new Error('extractor intros: no CH match for ' + entry.subject + ' d' + entry.day + ' "' + entry.name + '" (speaker=self)');
        }
        // Safety net — never allow speaker=self to land on friend /
        // critic (always generic). For named keys, the resolved CH.n
        // must equal the intro name (prevents "Daniel Kahneman" →
        // CH.friend "Dan" or any other name mismatch). A philosophy
        // d1 intro ("Socrates") legitimately resolves to CH.soc with
        // n="Socrates" — this guard passes because name matches.
        if (sKey === 'friend' || sKey === 'critic') {
          throw new Error('extractor intros: speaker=self for ' + entry.subject + ' d' + entry.day + ' "' + entry.name + '" resolved to generic key ' + sKey + ' — refusing (would render as Dan/critic)');
        }
        // Name check: must equal the intended intro name UNLESS the
        // resolution came through an explicit alias (Wittgenstein,
        // Jung — those CH entries deliberately ship with a shorter
        // name than the intros file's full form). Shared-ch1 keys
        // (skinner/keynes) and bonus-day b_* keys both land with the
        // full name so this check applies to them.
        if (!resolvedViaAlias && chEntry && chEntry.n !== entry.name) {
          throw new Error('extractor intros: speaker=self for ' + entry.subject + ' d' + entry.day + ' "' + entry.name + '" resolved to CH.' + sKey + ' with name "' + chEntry.n + '" — name mismatch');
        }
      }
      // Skip if the first step is already a "Who am I?" chat — makes the
      // extractor idempotent even if someone re-runs against a bundle
      // that already carries the intros.
      const first = (day.steps || [])[0];
      if (first && first.k === 'chat' && first.label === 'Who am I?') continue;
      const introStep = {
        k: 'chat',
        label: 'Who am I?',
        script: [{ s: sKey, t: entry.line }],
      };
      // 1q: opening hook first (page 1), intro second (page 2).
      // The hook is always the dialogue's original first step.
      if (day.steps && day.steps.length > 0) {
        day.steps = [day.steps[0], introStep].concat(day.steps.slice(1));
      } else {
        day.steps = [introStep];
      }
      // Remember that this (subject, 0-based-day) got an intro so the
      // TAILS / MIDS key shift below moves every reference to
      // original step index ≥ 1 by +1 to track the new insertion point.
      introReport.shifted.push(entry.subject + ':' + (entry.day - 1));
      // HE registrations. DICT lookups cover both the line itself and the
      // speaker's display name (engine's whoOf renders L(CH[sp].n)).
      // HE translations land in UI (engine's TRS() checks UI before
      // DICT, and the bonus4 patch already merges its own UI into the
      // shared table). Covers both the intro line and the thinker's
      // display name rendered by whoOf → L(CH[sp].n).
      if (entry.line_he)  introUi[entry.line]  = entry.line_he;
      if (entry.name_he)  introUi[entry.name]  = entry.name_he;
      introReport.inserted++;
    }
    // TAILS / MIDS key shift. Prototype keys reference original step
    // indices (subject:dayIdx:stepIdx[:line]). Inserting our intro at
    // step index 1 shifts every original step index ≥ 1 by +1. For
    // each (subject, dayIdx) that got an intro, rewrite matching keys
    // so TAILS[...:ix+1] = old TAILS[...:ix] (ix ≥ 1). Keys with ix=0
    // are untouched (none observed in practice; defensive if any
    // appear). Processed on descending step indices so we never
    // overwrite a key that hasn't moved yet.
    const shiftTargets = new Set(introReport.shifted);
    function shiftIntroKeys(dict, keyShape) {
      // keyShape = 'tail'  (subject:day:step)  or
      //            'mids'  (subject:day:step:line)
      const keys = Object.keys(dict || {});
      // Group keys by (subject:day) prefix so we only process targets.
      const byPrefix = new Map();
      for (const k of keys) {
        const parts = k.split(':');
        if (parts.length < 3) continue;
        const sub = parts[0], dayIdx = parts[1];
        const prefix = sub + ':' + dayIdx;
        if (!shiftTargets.has(prefix)) continue;
        if (!byPrefix.has(prefix)) byPrefix.set(prefix, []);
        byPrefix.get(prefix).push({ k, parts });
      }
      for (const [, items] of byPrefix) {
        // Sort descending on step index so the rewrite never clobbers
        // an unprocessed entry.
        items.sort((a, b) => Number(b.parts[2]) - Number(a.parts[2]));
        for (const { k, parts } of items) {
          const step = Number(parts[2]);
          if (!(step >= 1)) continue;  // only shift ≥1; 0 stays put
          const newParts = parts.slice();
          newParts[2] = String(step + 1);
          const newK = newParts.join(':');
          dict[newK] = dict[k];
          delete dict[k];
        }
      }
    }
    shiftIntroKeys(data.TAILS, 'tail');
    shiftIntroKeys(data.MIDS,  'mids');
    console.log('[extractor] thinker-intros: inserted=' + introReport.inserted +
      ' chAdded=' + introReport.chAdded +
      ' shiftedKeys=' + shiftTargets.size +
      (introReport.skipped.length ? ' skipped=' + JSON.stringify(introReport.skipped) : ''));
  } else if (MODE !== 'onboarding') {
    console.log('[extractor] thinker-intros: ' + INTROS_JSON + ' not found — no intros injected');
  }

  // HARD + SOFT ref collection and fail-loud on HARD misses.
  const { hard, soft } = collectRefs(subj, SUBJECTS);
  const imgKeys = new Set(Object.keys(data.IMG));
  const missing = [];
  for (const r of hard) {
    if (!imgKeys.has(r) && !imgKeys.has('psychology:' + r) && !imgKeys.has('economics:' + r)) {
      missing.push(r);
    }
  }
  if (missing.length) {
    throw new Error('extractor: HARD image refs not found in IMG: ' + missing.join(', '));
  }
  const softMissing = [];
  for (const r of soft) {
    if (!imgKeys.has(r) && !imgKeys.has('psychology:' + r) && !imgKeys.has('economics:' + r)) {
      softMissing.push(r);
    }
  }
  console.log('[extractor] walked SUBJ: hard=' + hard.size + ' soft=' + soft.size +
              ' · hard refs all present in IMG' +
              (softMissing.length ? ' · soft missing: ' + softMissing.join(',') : ''));

  // Resolve every IMG entry actually used by the 3 ch1 subjects.
  const used = new Set();
  for (const r of hard) used.add(r);
  for (const r of soft) used.add(r);
  // Also include psychology overrides for any hard ref.
  for (const r of hard) {
    const p = 'psychology:' + r;
    if (imgKeys.has(p)) used.add(p);
  }

  const report = [];
  const imgMap = {};
  for (const key of Object.keys(data.IMG).sort()) {
    const unprefixed = key.startsWith('psychology:') ? key.slice('psychology:'.length)
                    : key.startsWith('economics:')  ? key.slice('economics:'.length)
                    : key;
    if (!used.has(key) && !used.has(unprefixed)) continue;  // skip bonus4-only keys etc.
    imgMap[key] = resolve(key, data.IMG[key], report);
  }

  // Warn-row for soft misses
  for (const r of softMissing) {
    report.push({ key: r, target: '(none)', status: 'soft-miss', diff_score: '-', bytes: 0 });
  }

  let header, body;
  if (MODE === 'ch1') {
    header = `// AUTO-GENERATED by scripts/interactive/extract-from-prototype.mjs --mode=ch1
// Source: /tmp/ir-pkg/corpus-ir-package/prototype/interactive-dialogues.html
// Do not edit by hand — re-run the extractor after any prototype change.
//
// Exposes window._IR_CH1 for the game-style engine. Images are URL
// references into images/interactive/. No base64 is shipped.
`;
    const payload = {
      SUBJ:      subj,
      DICT:      data.DICT,
      // Merge thinker-intro HE translations ("Who am I?" + per-intro
      // line + per-thinker name) after prototype data so re-extraction
      // keeps them stable without touching the prototype HTML.
      UI:        Object.assign({}, data.UI, introUi),
      TAILS:     data.TAILS,
      MIDS:      data.MIDS,
      NEXTCHAT:  data.NEXTCHAT,
      SYSFIX:    data.SYSFIX,
      PATCH:     data.PATCH,
      ENDR:      data.ENDR,
      QFIX:      data.QFIX,
      IMG:       imgMap,
      BULB:      data.BULB,
      NEXT:      data.NEXT,
      OTHER:     data.OTHER,
      HAP:       data.HAP,
      QK:        data.QK,
      EMO:       data.EMO,
      SCALES:    data.SCALES,
      TICKS:     data.TICKS,
      PAL:       data.PAL,
      PRAISE:    data.PRAISE,
      FNHE:      data.FNHE,
      NOTR:      data.NOTR,
    };
    body = 'window._IR_CH1 = ' + lit(payload) + ';\n';
  } else {
    // bonus4 / onboarding mode: emit a self-executing patch that extends
    // _IR_CH1 with the mode's SUBJ entries + any mode-specific UI/IMG
    // additions. Loaded after ch1.js so the shared tables are in place.
    const isOnb = MODE === 'onboarding';
    const subjPrefixes = SUBJECTS.map(k => k + ':');
    const filterByPrefix = (obj) => {
      const out = {};
      for (const k of Object.keys(obj || {})) {
        if (subjPrefixes.some(p => k.startsWith(p))) out[k] = obj[k];
      }
      return out;
    };
    header = `// AUTO-GENERATED by scripts/interactive/extract-from-prototype.mjs --mode=${MODE}
// Source: ${PKG_HTML}
// Do not edit by hand — re-run the extractor after any prototype change.
//
// Patches window._IR_CH1 with ${isOnb ? 'the three onboarding taste subjects (t_philosophy / t_psychology / t_economics)' : 'the three bonus4 subjects (philbonus / psybonus / econbonus)'} + any
// subject-specific UI / IMG / TAILS / MIDS / QFIX / SYSFIX / PATCH
// entries. Exposes window.${isOnb ? '_IR_ONBOARDING_READY' : '_IR_BONUS4_READY'}=true when the patch has
// been applied.
`;
    const patch = {
      SUBJ:     subj,
      UI:       data.UI || {},
      // Thinker-intro UI entries ride as an explicit override block so
      // they ALWAYS win over any pre-existing ch1 UI (the prototype's
      // own NEXTCHAT copy sometimes carries an older HE spelling of a
      // name — e.g. "ריצ'רד תאלר" vs the intro file's "ריצ'רד ת'יילר").
      // The bonus4 loader at the bottom of this function applies this
      // block via a straight Object.assign so the authoritative
      // intros.json value wins.
      INTRO_UI: introUi,
      TAILS:    filterByPrefix(data.TAILS),
      MIDS:     filterByPrefix(data.MIDS),
      QFIX:     filterByPrefix(data.QFIX),
      SYSFIX:   data.SYSFIX || {},
      PATCH:    data.PATCH  || {},
      NEXTCHAT: data.NEXTCHAT || {},
      IMG:      imgMap,
    };
    const readyFlag = isOnb ? '_IR_ONBOARDING_READY' : '_IR_BONUS4_READY';
    const logName   = isOnb ? 'onboarding' : 'bonus4';
    body = '(function(){\n' +
           '  var D = window._IR_CH1;\n' +
           '  if (!D) { try { console.error("[IR] ' + logName + ' loaded before ch1"); } catch(_){} return; }\n' +
           '  var P = ' + lit(patch) + ';\n' +
           '  Object.assign(D.SUBJ, P.SUBJ);\n' +
           '  Object.assign(D.TAILS, P.TAILS);\n' +
           '  Object.assign(D.MIDS, P.MIDS);\n' +
           '  Object.assign(D.QFIX, P.QFIX);\n' +
           '  Object.assign(D.IMG, P.IMG);\n' +
           '  // UI, SYSFIX, PATCH, NEXTCHAT are prototype-wide; only assign unknown keys so\n' +
           '  // ch1-defined entries win when the two prototypes disagree on a translation.\n' +
           '  for (var k in P.UI)       { if (!(k in D.UI))       D.UI[k]       = P.UI[k]; }\n' +
           '  if (P.INTRO_UI) { for (var k in P.INTRO_UI) { D.UI[k] = P.INTRO_UI[k]; } }\n' +
           '  for (var k in P.SYSFIX)   { if (!(k in D.SYSFIX))   D.SYSFIX[k]   = P.SYSFIX[k]; }\n' +
           '  for (var k in P.PATCH)    { if (!(k in D.PATCH))    D.PATCH[k]    = P.PATCH[k]; }\n' +
           '  for (var k in P.NEXTCHAT) { if (!(k in D.NEXTCHAT)) D.NEXTCHAT[k] = P.NEXTCHAT[k]; }\n' +
           '  window.' + readyFlag + ' = true;\n' +
           '})();\n';
  }
  mkdirSync(dirname(OUT_JS), { recursive: true });
  writeFileSync(OUT_JS, header + body, 'utf8');
  const size = Buffer.byteLength(header + body);
  console.log('[extractor] wrote', OUT_JS, '(' + size.toLocaleString() + ' bytes)');

  // Report
  const pad = (s, n) => String(s == null ? '' : s).padEnd(n).slice(0, n);
  console.log('');
  console.log('IMAGE REPORT');
  console.log(pad('key', 30) + pad('target', 46) + pad('status', 14) + pad('diff_score', 12) + pad('bytes', 8));
  console.log('-'.repeat(30 + 46 + 14 + 12 + 8));
  for (const r of report) {
    console.log(pad(r.key, 30) + pad(r.target, 46) + pad(r.status, 14) + pad(r.diff_score, 12) + pad(r.bytes, 8));
  }
  const counts = { match: 0, new: 0, overwritten: 0, 'soft-miss': 0 };
  report.forEach(r => counts[r.status] = (counts[r.status] || 0) + 1);
  console.log('---');
  console.log(`match=${counts.match} new=${counts.new} overwritten=${counts.overwritten} soft-miss=${counts['soft-miss']} · total=${report.length}`);
})();
