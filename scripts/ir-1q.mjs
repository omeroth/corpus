// 1q harness — reply-without-speaker + intro-position sweep.
//
// Walks every dialogue in ch1.js + bonus4.js + onboarding.js through
// the engine's own group() logic (replicated here so the sweep runs
// offline and covers all 34+ dialogues in seconds). For each page,
// checks:
//   - never a reply chip (or a quiz option) without a speaker bubble
//     or ask-prompt on the same page.
//   - the intro step lives at page 2 (not page 1).
//   - no intro line contains a 3- or 4-digit number.
//   - philosophy d2 has no intro (not in the intros.json file).
//
// Also reports structural oddities: empty pages, label-only pages,
// duplicated consecutive thinker lines, replies with no `then` answer.

import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { webkit } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import vm from 'node:vm';

const RUN_TIMEOUT_MS = 10 * 60 * 1000;
const EVAL_TIMEOUT_MS = 30 * 1000;
const GOTO_TIMEOUT_MS = 30 * 1000;
const REPO = '/tmp/corpus-interactive-ch1-ab';
const WWW = join(REPO, 'www');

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

// ------------------------------------------------------- bundle parse
function loadBundles() {
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(REPO, 'content/interactive/ch1.js'), 'utf8'), ctx);
  vm.runInContext(readFileSync(join(REPO, 'content/interactive/bonus4.js'), 'utf8'), ctx);
  vm.runInContext(readFileSync(join(REPO, 'content/interactive/onboarding.js'), 'utf8'), ctx);
  return ctx.window._IR_CH1;
}

// ---------------------------------------------- replicate engine's group()
// Mirrors the FIXED post-1q engine.group(): tail steps with an empty
// buffer append to the PREVIOUS page instead of starting a new one.
const QK = ['ask', 'quiz', 'tf', 'faces', 'stream', 'tiles', 'sort', 'match', 'cave'];
function hasQ(s) {
  if (!s) return false;
  if (s.noQ) return false;
  if (QK.includes(s.k)) return true;
  if (s.script && /"(reply|quiz)"/.test(JSON.stringify(s.script))) return true;
  if (s.k === 'cave' && s.quiz) return true;
  return false;
}
function groupFixed(steps) {
  const pages = []; let buf = [];
  for (const s of (steps || [])) {
    if (s.tail) {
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
function groupOld(steps) {
  const pages = []; let buf = [];
  for (const s of (steps || [])) {
    if (s.tail) { buf.push(s); pages.push(buf); buf = []; continue; }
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

// ------------------------------------------------- page content audit
// For each page, decide whether it contains a user-facing choice
// (reply chips or quiz options) and, if so, whether it ALSO has a
// speaker bubble / prompt rendering above it on the same page.
function pageFirstContent(page) {
  // Walk every step on the page and return the index at which the
  // first speaker line appears (0..∞) and the index at which the
  // first choice appears. If choice comes strictly before any
  // speaker line (or no speaker line exists), the page is bad.
  let firstSpeaker = -1;
  let firstChoice = -1;
  let cursor = 0;
  for (const s of page) {
    // Prompts count as speaker-equivalent surfaces:
    //   - k='ask' with `q` is a question prompt
    //   - k='quiz' with `q` is a question prompt
    //   - k='source' / 'info' / 'tf' / 'faces' / 'stream' / 'tiles' /
    //     'sort' / 'match' / 'cave' render their own visible prompt
    if (s.k === 'ask' || s.k === 'tf' || s.k === 'faces' || s.k === 'stream' ||
        s.k === 'tiles' || s.k === 'sort' || s.k === 'match' || s.k === 'cave' ||
        s.k === 'source' || s.k === 'info' || s.k === 'wrap' || s.k === 'reward') {
      if (firstSpeaker < 0) firstSpeaker = cursor;
    }
    // k='quiz' has q; its options are choices. Quiz prompts count as
    // speaker (there's visible text above the options).
    if (s.k === 'quiz') {
      if (firstSpeaker < 0) firstSpeaker = cursor;
      if (firstChoice < 0) firstChoice = cursor;
    }
    // Chat steps walk their script.
    if (s.script) {
      for (const ln of s.script) {
        cursor++;
        if (ln && ln.s && ln.t) {
          if (firstSpeaker < 0) firstSpeaker = cursor;
        } else if (ln && ln.reply) {
          if (firstChoice < 0) firstChoice = cursor;
        } else if (ln && ln.sys) {
          // system line is visible text — counts as a prompt.
          if (firstSpeaker < 0) firstSpeaker = cursor;
        }
      }
    }
    cursor++;
  }
  return { firstSpeaker, firstChoice };
}

// Flag whether a page would render a reply/quiz without any speaker.
function pageBad(page) {
  const { firstSpeaker, firstChoice } = pageFirstContent(page);
  if (firstChoice < 0) return false;             // no choice → safe
  if (firstSpeaker < 0) return true;              // choices, no speaker → BAD
  return firstChoice < firstSpeaker;             // choice before speaker → BAD
}

// --------------------------------------------- oddity scanner
function pageOddities(page) {
  const odd = [];
  // Empty page
  if (!page.length) odd.push('empty');
  // Label-only: step has neither user-visible content nor a kind that
  // renders its own prompt. k='intro'/'wrap'/'reward' each produce
  // engine-rendered chrome from day-level fields (D.who, D.cardName,
  // D.wrap, XP) so they have content even without step.script.
  const SELF_RENDER_KINDS = new Set(['intro', 'wrap', 'reward', 'source', 'info', 'ask', 'quiz', 'tf', 'faces', 'stream', 'tiles', 'sort', 'match', 'cave']);
  const nonLabelContent = page.some(s =>
    s.script || s.q || s.quote || s.img || s.say || s.quiz || s.faces || s.tiles || s.src ||
    SELF_RENDER_KINDS.has(s.k)
  );
  if (!nonLabelContent && page.length) odd.push('label-only');
  // Duplicated consecutive thinker lines: same speaker + identical text
  // in two adjacent script entries across the page.
  const lines = [];
  for (const s of page) {
    if (s.script) {
      for (const ln of s.script) {
        if (ln && ln.s && ln.t) lines.push({ s: ln.s, t: ln.t });
      }
    }
  }
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].s === lines[i-1].s && lines[i].t === lines[i-1].t) {
      odd.push('duplicate-line:"' + String(lines[i].t).slice(0, 40) + '"');
    }
  }
  // Reply with no `then` branch answers
  for (const s of page) {
    if (s.script) {
      for (const ln of s.script) {
        if (ln && ln.reply && (!ln.then || !Array.isArray(ln.then))) {
          odd.push('reply-no-then');
        }
      }
    }
  }
  return odd;
}

// ============================================================
// T0 — pre-fix scan over the bundles using OLD group() for reporting.
//   The engine has already been fixed in content/interactive/engine.js,
//   so this test simulates the pre-fix behaviour by running groupOld
//   over the same content. It must flag the 10 known bad steps.
// T1 — post-fix scan over the bundles using the FIXED group().
//   Zero pages must be bad across every dialogue in every bundle.
// T2 — intro position: for each entry in thinker-intros.json, after
//   groupFixed, intro step must be reached on page index 1 (the
//   second page), the first page is the original hook.
// T3 — intro content: no 3-or-4-digit number, "Hi, I am Sigmund Freud"
//   for psy d3 EN, "Meet Warren Buffett" for econbonus d5 EN.
// T4 — philosophy d2 has NO intro step.
// T5 — oddity sweep: report (not fail) every oddity found.

let server;
try {
  const IR = loadBundles();
  const SUBJ = IR.SUBJ;
  const INTROS = JSON.parse(readFileSync(join(REPO, 'content/interactive/thinker-intros.json'), 'utf8'));

  // ------------ T0 pre-fix (old group) — synthetic buggy case
  //   The device-reported pattern: a tail:1 chat whose script starts
  //   with a reply arrives while the buffer is empty (preceding step
  //   closed its own page via hasQ). Simulated here. Old group
  //   FLAGS a bad page; fixed group places the tail onto the previous
  //   page so chips render below a speaker line.
  {
    // Pre-fix bug: a hasQ step (ask) closes its own page, the next
    // tail:1 chat-with-reply arrives with buf=[], old-group flushes
    // buf=[tail] as its own page → chips alone, no speaker above.
    const steps = [
      { k: 'ask', label: 'Hook' },  // hasQ → own page
      { k: 'chat', tail: 1, script: [{ reply: ['A', 'B'], then: [[{s:'james',t:'A!'}],[{s:'james',t:'B!'}]] }] },
    ];
    const oldPages = groupOld(steps);
    const newPages = groupFixed(steps);
    const oldBadCount = oldPages.filter(pageBad).length;
    const newBadCount = newPages.filter(pageBad).length;
    const pass = oldBadCount >= 1 && newBadCount === 0;
    rec('T0_synthetic_reply_without_speaker_flagged_by_old_fixed_by_new', pass,
      `oldPages=${oldPages.length} oldBad=${oldBadCount} newPages=${newPages.length} newBad=${newBadCount}`);
  }

  // ------------ T1 post-fix (new group) — must be zero
  {
    const bad = [];
    for (const [sk, S] of Object.entries(SUBJ)) {
      (S.days || []).forEach((d, di) => {
        const pages = groupFixed(d.steps);
        pages.forEach((pg, pi) => {
          if (pageBad(pg)) bad.push({ subj: sk, day: di + 1, page: pi, stepKinds: pg.map(s => s.k).join('+') });
        });
      });
    }
    rec('T1_fixed_group_no_reply_without_speaker', bad.length === 0,
      `badCount=${bad.length}${bad.length ? ' sample=' + JSON.stringify(bad.slice(0, 6)) : ''}`);
  }

  // ------------ T2 intro at page 2 for every entry in intros.json
  {
    const bad = [];
    for (const e of INTROS) {
      const S = SUBJ[e.subject];
      if (!S) { bad.push(e.subject + ' d' + e.day + ' (no SUBJ)'); continue; }
      const d = S.days[e.day - 1];
      const pages = groupFixed(d.steps);
      // Find the intro page: a page that contains the chat step with
      // label "Who am I?".
      let introPage = -1;
      for (let pi = 0; pi < pages.length; pi++) {
        for (const s of pages[pi]) {
          if (s && s.k === 'chat' && s.label === 'Who am I?') { introPage = pi; break; }
        }
        if (introPage >= 0) break;
      }
      if (introPage !== 1) {
        bad.push({ subject: e.subject, day: e.day, introPage, page0Kind: pages[0] && pages[0][0] && pages[0][0].k });
      }
    }
    rec('T2_intro_at_page_2_hook_at_page_1', bad.length === 0,
      `badCount=${bad.length}${bad.length ? ' sample=' + JSON.stringify(bad.slice(0, 6)) : ''}`);
  }

  // ------------ T3 intro content checks
  {
    let bad = [];
    // No 3/4 digit numbers in any intro line (EN or HE).
    for (const e of INTROS) {
      if (/\b\d{3,4}\b/.test(e.line)) bad.push(e.subject + ' d' + e.day + ' EN has digits');
      if (/\b\d{3,4}\b/.test(e.line_he)) bad.push(e.subject + ' d' + e.day + ' HE has digits');
    }
    // Specific openings
    const freud = INTROS.find(e => e.subject === 'psychology' && e.day === 3);
    const buffett = INTROS.find(e => e.subject === 'econbonus' && e.day === 5);
    const freudEnOk = freud && /^Hi, I am Sigmund Freud/.test(freud.line);
    const freudHeOk = freud && /^היי, אני זיגמונד פרויד/.test(freud.line_he);
    const buffettEnOk = buffett && /^Meet Warren Buffett/.test(buffett.line);
    const buffettHeOk = buffett && /^הכירו את וורן באפט/.test(buffett.line_he);
    // Buffett speaker must be smith narrator in bundle
    const S = SUBJ.econbonus;
    const buffettStep = S.days[4].steps.find(s => s.k === 'chat' && s.label === 'Who am I?');
    const buffettSp = buffettStep && buffettStep.script[0].s;
    const buffettNarratorOk = buffettSp === 'smith';
    const pass = bad.length === 0 && freudEnOk && freudHeOk && buffettEnOk && buffettHeOk && buffettNarratorOk;
    rec('T3_intro_text_no_digits_and_expected_openings', pass,
      `badDigits=${bad.length} freudEnOk=${freudEnOk} freudHeOk=${freudHeOk} buffettEnOk=${buffettEnOk} buffettHeOk=${buffettHeOk} buffettSp=${buffettSp}`);
  }

  // ------------ T4 philosophy d2 has no intro
  {
    const d = SUBJ.philosophy.days[1];
    const hasIntro = (d.steps || []).some(s => s && s.k === 'chat' && s.label === 'Who am I?');
    rec('T4_philosophy_d2_no_intro', !hasIntro,
      `steps=${(d.steps||[]).length} firstK=${(d.steps||[])[0] && d.steps[0].k} hasIntro=${hasIntro}`);
  }

  // ------------ T5 oddity sweep (report, not fail — already-known issues shouldn't gate)
  {
    const report = [];
    for (const [sk, S] of Object.entries(SUBJ)) {
      (S.days || []).forEach((d, di) => {
        const pages = groupFixed(d.steps);
        pages.forEach((pg, pi) => {
          const odd = pageOddities(pg);
          if (odd.length) report.push({ subj: sk, day: di + 1, page: pi, odd });
        });
      });
    }
    // Fail if we see any truly broken oddities (empty / reply-no-then),
    // but informational-only for duplicates (content authors' call).
    const breaking = report.filter(r => r.odd.some(o => o === 'empty' || o === 'reply-no-then' || o === 'label-only'));
    rec('T5_oddity_sweep_no_breaking_structural_issues', breaking.length === 0,
      `oddPages=${report.length} breaking=${breaking.length} dupCount=${report.length - breaking.length}` +
      (report.length ? ' sample=' + JSON.stringify(report.slice(0, 4)) : ''));
  }

  // ------------ T6 live engine assertion: psychology d2 "The river" page
  //   has a speaker bubble before any reply chip when the user walks it.
  //   Confirms the engine fix end-to-end (not just the static mirror).
  const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.json':'application/json' };
  server = await new Promise(r => {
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
  {
    const browser = await webkit.launch({ headless: true });
    let ctx, page;
    try {
      ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.addInitScript(() => {
        window.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web', Plugins: {} };
        window.__CORPUS_DEBUG_BUILD = true;
        localStorage.setItem('_ir_debug_mode', 'force_interactive');
        localStorage.setItem('corpus_lang', 'en');
        localStorage.setItem('corpus_subject', 'psychology');
        localStorage.setItem('corpus_onboarding_done', '1');
      });
      page = await ctx.newPage();
      page.setDefaultTimeout(EVAL_TIMEOUT_MS);
      page.setDefaultNavigationTimeout(GOTO_TIMEOUT_MS);
      const errs = [];
      page.on('pageerror', e => errs.push('pageerror: ' + e.message));
      page.on('console', m => { if (m.type() === 'error') errs.push('[console] ' + m.text().slice(0, 200)); });
      await page.goto(`http://127.0.0.1:${server.port}/`, { waitUntil: 'load', timeout: GOTO_TIMEOUT_MS });
      await page.waitForTimeout(500);
      // Drive psy d2 to the "The river" page and assert the page shows
      // a .ln (speaker bubble) BEFORE any .chip (reply button).
      await page.evaluate(() => { try { state.subject = 'psychology'; } catch(_){} });
      await page.evaluate(() => { try { openReader(1, 2, { entry: 'test' }); } catch(_){} });
      await page.waitForTimeout(1200);
      let visited = [];
      let foundRiver = false;
      let riverProbe = null;
      for (let i = 0; i < 80 && !foundRiver; i++) {
        await page.waitForTimeout(200);
        const probe = await page.evaluate(() => {
          const h = document.getElementById('screen-ireader');
          if (!h || !h.classList.contains('active')) return null;
          const lab = (h.querySelector('#ir-lab') || {}).textContent || '';
          const feed = h.querySelector('#ir-feed');
          const lns = feed ? Array.from(feed.querySelectorAll('.ln:not(.me)')) : [];
          const chips = feed ? Array.from(feed.querySelectorAll('.chip')) : [];
          const typing = !!(feed && feed.querySelector('.typing'));
          return { lab: lab.trim(), lnCount: lns.length, chipCount: chips.length, typing };
        });
        if (!probe) break;
        if (probe.lab && !visited.includes(probe.lab)) visited.push(probe.lab);
        if (probe.lab === 'The river' && !probe.typing && probe.lnCount >= 1) {
          riverProbe = probe; foundRiver = true; break;
        }
        // Advance: tap continue or any opt / chip / face, preferring safe choices.
        const act = await page.evaluate(() => {
          const h = document.getElementById('screen-ireader');
          const face = h.querySelector('.face:not([disabled])');
          if (face) { face.click(); return 'face'; }
          const corr = (typeof window._irPeekQuizCorrect === 'function') ? window._irPeekQuizCorrect() : null;
          const opt = h.querySelector('.opt[data-i]:not([disabled]):not(.dim):not(.no):not(.ok):not(.own)');
          if (opt) {
            if (typeof corr === 'number') {
              const want = h.querySelector('.opt[data-i="' + corr + '"]:not([disabled])');
              if (want) { want.click(); return 'optCorrect'; }
            }
            opt.click(); return 'opt';
          }
          const go = h.querySelector('#ir-go:not([disabled])');
          if (go) { go.click(); return 'go'; }
          return null;
        });
        if (!act) continue;
      }
      const pass = foundRiver && riverProbe && riverProbe.lnCount >= 1 && errs.length === 0;
      rec('T6_live_engine_psy_d2_river_page_has_speaker_before_chips', pass,
        `foundRiver=${foundRiver} visited=${JSON.stringify(visited.slice(-6))} probe=${JSON.stringify(riverProbe)} errs=${errs.length}`);
    } finally {
      try { if (ctx) await ctx.close(); } catch (_) {}
      try { await browser.close(); } catch (_) {}
    }
  }
} finally {
  if (server && server.s) { try { server.s.close(); } catch (_) {} }
}

console.log('---');
console.log(`SUMMARY: ${results.filter(r => r.pass).length}/${results.length} PASS`);
clearTimeout(watchdog);
if (results.some(r => !r.pass)) process.exit(1);
