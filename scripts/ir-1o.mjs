// 1o harness — thinker intros.
//
// Every interactive dialogue in content/interactive/thinker-intros.json
// must open with a chat step labeled "Who am I?" / "מי אני?" whose
// first script line is the thinker's self-intro in the active language,
// spoken by that dialogue's main thinker (by name + avatar). Dialogues
// NOT in the file (philosophy d2, chapter summaries/review, onboarding
// tastes) must stay untouched.
//
//   T1  psychology d3 (Freud) EN  — "Who am I?" first bubble by Freud
//   T2  psychology d3 (Freud) HE  — same, HE line, HE display name
//   T3  econbonus  d5 (Buffett) EN — intro + b_buffett avatar
//   T4  econbonus  d5 (Buffett) HE — intro + HE display name
//   T5  philosophy d2 — NO intro step (first step stays k='ask')
//   T6  Bundle structure sweep: every entry in thinker-intros.json
//       lands as an intro step in its target day; every HE translation
//       present in UI; no em-dash in any intro-step string.
//
// Shared static server, 30s per page call, try/finally close, 10-min watchdog.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import vm from 'node:vm';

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

const REPO = '/tmp/corpus-interactive-ch1-ab';
const WWW = join(REPO, 'www');
const INTROS = JSON.parse(readFileSync(join(REPO, 'content/interactive/thinker-intros.json'), 'utf8'));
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

async function openSession(serverPort, { lang='en', subject='philosophy' } = {}) {
  const browser = await webkit.launch({ headless: true });
  let ctx, page;
  try {
    ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(({ l, sb }) => {
      window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
      window.__CORPUS_DEBUG_BUILD = true;
      localStorage.setItem('_ir_debug_mode', 'force_interactive');
      localStorage.setItem('corpus_lang', l);
      localStorage.setItem('corpus_subject', sb);
      localStorage.setItem('corpus_onboarding_done', '1');
    }, { l: lang, sb: subject });
    page = await ctx.newPage();
    page.setDefaultTimeout(EVAL_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(GOTO_TIMEOUT_MS);
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 240)); });
    await page.goto(`http://127.0.0.1:${serverPort}/`, { waitUntil: 'load', timeout: GOTO_TIMEOUT_MS });
    await page.waitForTimeout(500);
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

async function openDialogueAndProbeFirstBubble(page, subject, weekId, dayId, lang) {
  await safeEval(page, (sb) => { try { state.subject = sb; } catch(_){} }, subject, 'seed-subject');
  await safeEval(page, (l) => { try { setAppLang(l); } catch(_){} }, lang, 'seed-lang');
  await safeEval(page, (arg) => {
    try { openReader(arg.w, arg.d, { entry: 'test' }); } catch(_){}
  }, { w: weekId, d: dayId }, 'open-reader');
  // Wait for engine host active.
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(150);
    const ready = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      return !!(h && h.classList.contains('active'));
    });
    if (ready) break;
  }
  // 1q: the intro lives on page 2. Advance past page 1 (the opening
  // hook, k='ask') by clicking the first ask option. The ask step
  // renders options via .opt buttons.
  for (let i = 0; i < 20; i++) {
    const advanced = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      const lab = (h.querySelector('#ir-lab') || {}).textContent || '';
      if (lab === 'Who am I?' || lab === 'מי אני?') return 'onIntro';
      const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
      if (opt) { opt.click(); return 'tappedOpt'; }
      const go = h.querySelector('#ir-go:not([disabled])');
      if (go) { go.click(); return 'tappedGo'; }
      return null;
    });
    if (advanced === 'onIntro') break;
    await page.waitForTimeout(250);
  }
  // Settle typing animation on the intro page before snapping.
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(150);
    const ready = await safeEval(page, () => {
      const h = document.getElementById('screen-ireader');
      if (!h || !h.classList.contains('active')) return false;
      const lab = (h.querySelector('#ir-lab') || {}).textContent || '';
      if (lab !== 'Who am I?' && lab !== 'מי אני?') return false;
      const msg = h.querySelector('#ir-feed .ln .msg');
      const typing = h.querySelector('.typing');
      return !typing && !!(msg && (msg.textContent || '').trim().length >= 25);
    });
    if (ready) break;
  }
  return await safeEval(page, () => {
    const h = document.getElementById('screen-ireader');
    // Engine label element is #ir-lab (meta row); legacy [data-l] is
    // the classic-reader selector and doesn't exist inside the engine.
    const lab = h && h.querySelector('#ir-lab');
    const labelText = lab ? (lab.textContent || '').trim() : null;
    const whoEls = h && h.querySelectorAll('#ir-feed .who');
    const firstWho = whoEls && whoEls[0] ? (whoEls[0].textContent || '').trim() : null;
    const firstMsg = h && h.querySelector('#ir-feed .ln .msg');
    const firstText = firstMsg ? (firstMsg.textContent || '').trim() : null;
    const firstImg = h && h.querySelector('#ir-feed .ln img');
    const firstSrc = firstImg ? (firstImg.getAttribute('src') || '') : null;
    return { labelText, firstWho, firstText, firstSrc };
  }, null, 'probe');
}

let server;
try {
  server = await startServer();

  // ===== T1 + T2: psychology d3 (Freud) =====
  const freudEntry = INTROS.find(e => e.subject === 'psychology' && e.day === 3);
  for (const lang of ['en', 'he']) {
    let s;
    try {
      s = await openSession(server.port, { lang, subject: 'psychology' });
      const probe = await openDialogueAndProbeFirstBubble(s.page, 'psychology', 1, 3, lang);
      const labelOk = lang === 'en' ? probe.labelText === 'Who am I?' : probe.labelText === 'מי אני?';
      const nameOk = lang === 'en'
        ? /^(Sigmund )?Freud$/i.test(probe.firstWho || '')
        : /פרויד/.test(probe.firstWho || '');
      // v3 content: first-person opener, no year digits anywhere.
      const textOk = lang === 'en'
        ? /^Hi, I am Sigmund Freud/.test(probe.firstText || '')
        : /^היי, אני זיגמונד פרויד/.test(probe.firstText || '');
      const noDigits = !/\b\d{3,4}\b/.test(probe.firstText || '');
      const imgOk = /freud/i.test(probe.firstSrc || '');
      const pass = labelOk && nameOk && textOk && noDigits && imgOk && s.errs.length === 0;
      rec(`T${lang === 'en' ? 1 : 2}_psychology_d3_freud_intro_${lang}`, pass,
        `label="${probe.labelText}" who="${probe.firstWho}" text="${(probe.firstText||'').slice(0,60)}" img=${probe.firstSrc} labelOk=${labelOk} nameOk=${nameOk} textOk=${textOk} imgOk=${imgOk} errs=${s.errs.length}`);
    } catch (e) {
      rec(`T${lang === 'en' ? 1 : 2}_psychology_d3_freud_intro_${lang}`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ===== T3 + T4: econbonus d5 (Buffett) =====
  const buffettEntry = INTROS.find(e => e.subject === 'econbonus' && e.day === 5);
  for (const lang of ['en', 'he']) {
    let s;
    try {
      s = await openSession(server.port, { lang, subject: 'economics' });
      const probe = await openDialogueAndProbeFirstBubble(s.page, 'economics', 'bonusEcon4', 5, lang);
      const labelOk = lang === 'en' ? probe.labelText === 'Who am I?' : probe.labelText === 'מי אני?';
      // v2 content (speaker='narrator'): the intro line is spoken by
      // the economics narrator (Smith), NOT by Buffett. First bubble
      // starts with "Meet Warren Buffett" / "הכירו את וורן באפט",
      // name header reads "Adam Smith" / "אדם סמית", avatar is Smith's.
      const narratorWhoOk = lang === 'en'
        ? /^Adam Smith$/.test(probe.firstWho || '')
        : /אדם סמית/.test(probe.firstWho || '');
      const notLivingWho = !/Buffett|באפט/.test(probe.firstWho || '');
      const textOk = lang === 'en'
        ? /^Meet Warren Buffett/.test(probe.firstText || '')
        : /^הכירו את וורן באפט/.test(probe.firstText || '');
      const imgOk = /smith/i.test(probe.firstSrc || '');
      const noDigits = !/\b\d{3,4}\b/.test(probe.firstText || '');
      const pass = labelOk && narratorWhoOk && notLivingWho && textOk && noDigits && imgOk && s.errs.length === 0;
      rec(`T${lang === 'en' ? 3 : 4}_econbonus_d5_buffett_narrator_intro_${lang}`, pass,
        `label="${probe.labelText}" who="${probe.firstWho}" text="${(probe.firstText||'').slice(0,60)}" img=${probe.firstSrc} labelOk=${labelOk} narratorWhoOk=${narratorWhoOk} notLivingWho=${notLivingWho} textOk=${textOk} imgOk=${imgOk} errs=${s.errs.length}`);
    } catch (e) {
      rec(`T${lang === 'en' ? 3 : 4}_econbonus_d5_buffett_intro_${lang}`, false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ===== T5: philosophy d2 — NO intro step =====
  {
    let s;
    try {
      s = await openSession(server.port, { lang: 'en', subject: 'philosophy' });
      // Probe the content bundle directly rather than drive the engine
      // (philosophy d2 opens with k='ask' which doesn't paint '.ln .msg'
      // at all — nothing for the engine-driven probe to settle on).
      const d2 = await safeEval(s.page, async () => {
        try { await _irEnsureLoaded('ch1'); } catch(_) {}
        const S = window._IR_CH1 && window._IR_CH1.SUBJ && window._IR_CH1.SUBJ.philosophy;
        const d = S && S.days[1];
        const step0 = d && d.steps[0];
        return { k: step0 && step0.k, label: step0 && step0.label };
      }, null, 'T5-probe');
      const pass = d2.k === 'ask' && d2.label !== 'Who am I?' && s.errs.length === 0;
      rec('T5_philosophy_d2_no_intro', pass,
        `k=${d2.k} label=${d2.label} errs=${s.errs.length}`);
    } catch (e) {
      rec('T5_philosophy_d2_no_intro', false, `THROW ${String(e.message||e).slice(0,160)}`);
    } finally {
      await closeSession(s);
    }
  }

  // ===== T6: Bundle structure sweep over all 32 entries =====
  {
    try {
      const ch1Src = readFileSync(join(REPO, 'content/interactive/ch1.js'), 'utf8');
      const bonus4Src = readFileSync(join(REPO, 'content/interactive/bonus4.js'), 'utf8');
      const ctx = { window: { _IR_CH1: null }, console };
      vm.createContext(ctx);
      vm.runInContext(ch1Src, ctx);
      vm.runInContext(bonus4Src, ctx);
      const SUBJ = ctx.window._IR_CH1.SUBJ;
      const UI = ctx.window._IR_CH1.UI;
      let okCount = 0;
      const bad = [];
      let emDashCount = 0;
      // Narrator-not-living check. Six v2 entries are speaker='narrator'
      // (living thinkers). Each must be spoken by the subject's host
      // (soc/freud/smith), NOT by the thinker themselves.
      const expectedNarrator = { philosophy:'soc', philbonus:'soc', psychology:'freud', psybonus:'freud', economics:'smith', econbonus:'smith' };
      let narratorEntries = 0, narratorOk = 0;
      const narratorFails = [];
      const ALIAS_NAME_OK = { witt: /Wittgenstein/, jung: /Jung/ };
      for (const e of INTROS) {
        const S = SUBJ[e.subject];
        if (!S) { bad.push(e.subject + ' d' + e.day + ' (no SUBJ)'); continue; }
        const d = S.days[e.day - 1];
        // 1q: intro lives at step index 1 (hook at 0).
        const s0 = d && d.steps && d.steps[1];
        const line = s0 && s0.script && s0.script[0];
        const spCH = line && S.CH[line.s];
        const lblOk = s0 && s0.k === 'chat' && s0.label === 'Who am I?';
        const txtOk = line && line.t === e.line;
        // 1s strict speaker/image rules for speaker=self:
        //   - speaker key is NOT friend/critic (would render as Dan)
        //   - speaker key is NOT the narrator for this subject
        //     (unless entry is speaker=narrator, handled separately)
        //   - CH[line.s].n === entry.name (exact), with two explicit
        //     ch1 aliases (witt → Wittgenstein / jung → Carl Gustav Jung)
        //   - image is the thinker's chibi (b_* for bonus, or a ch1
        //     chibi key like skinner/keynes/freud/socrates)
        const narratorForSubject = { philosophy:'soc', philbonus:'soc', psychology:'freud', psybonus:'freud', economics:'smith', econbonus:'smith' }[e.subject];
        let speakerStrictOk = true;
        if (e.speaker === 'self') {
          // friend/critic are always generic. The narrator key is
          // allowed only when the narrator IS the day's thinker
          // (philosophy d1 Socrates, psychology d3 Freud, economics
          // d2 Smith) — detected via CH[sKey].n === entry.name.
          const narratorIsSelf = (line && line.s === narratorForSubject && spCH && spCH.n === e.name);
          if (line && (line.s === 'friend' || line.s === 'critic' || (line.s === narratorForSubject && !narratorIsSelf))) speakerStrictOk = false;
          const alias = ALIAS_NAME_OK[line && line.s];
          const chName = spCH && spCH.n;
          const nameExactOk = chName === e.name;
          const nameAliasOk = alias && alias.test(e.name) && alias.test(chName);
          if (!nameExactOk && !nameAliasOk) speakerStrictOk = false;
          // Image sanity: CH.i must be a non-empty string.
          if (!spCH || !spCH.i || typeof spCH.i !== 'string') speakerStrictOk = false;
        } else {
          // narrator: speaker key MUST be the subject's narrator
          speakerStrictOk = line && line.s === narratorForSubject;
          if (spCH && spCH.n === e.name) speakerStrictOk = false; // living thinker must not speak
        }
        const hasImg = spCH && spCH.i && typeof spCH.i === 'string' && spCH.i.length > 0;
        const heLineOk = UI[e.line] === e.line_he;
        const heNameOk = UI[e.name] === e.name_he;
        if (lblOk && txtOk && hasImg && heLineOk && heNameOk && speakerStrictOk) okCount++;
        else bad.push(e.subject + ' d' + e.day + ' lblOk=' + lblOk + ' txtOk=' + txtOk + ' hasImg=' + hasImg + ' heLineOk=' + heLineOk + ' heNameOk=' + heNameOk + ' speakerStrictOk=' + speakerStrictOk + ' sKey=' + (line && line.s) + ' spN=' + (spCH && spCH.n));
        if (e.speaker === 'narrator') {
          narratorEntries++;
          const expected = expectedNarrator[e.subject];
          const sameAsLiving = spCH && spCH.n === e.name;
          const matchesNarrator = line && line.s === expected;
          if (matchesNarrator && !sameAsLiving) narratorOk++;
          else narratorFails.push(e.subject + ' d' + e.day + ' sp=' + (line && line.s) + ' spName=' + (spCH && spCH.n) + ' expected=' + expected);
        }
        // em-dash scan on intro step strings
        const walk = (v) => {
          if (typeof v === 'string' && v.includes('—')) emDashCount++;
          else if (Array.isArray(v)) v.forEach(walk);
          else if (v && typeof v === 'object') Object.values(v).forEach(walk);
        };
        walk(s0);
      }
      // "Who am I?" label HE translation.
      const heWhoAmI = UI['Who am I?'] === 'מי אני?';
      const narratorAllOk = narratorEntries === 6 && narratorOk === 6;
      const pass = okCount === INTROS.length && bad.length === 0 && emDashCount === 0 && heWhoAmI && narratorAllOk;
      rec('T6_all_32_entries_with_he_no_em_dash_and_narrators_not_living', pass,
        `okCount=${okCount}/${INTROS.length} heWhoAmI=${heWhoAmI} emDashes=${emDashCount} narratorOk=${narratorOk}/${narratorEntries} narratorFails=${JSON.stringify(narratorFails)} bad=${JSON.stringify(bad).slice(0, 200)}`);
    } catch (e) {
      rec('T6_all_32_entries_land_with_he_and_no_em_dash', false, `THROW ${String(e.message||e).slice(0,160)}`);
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
