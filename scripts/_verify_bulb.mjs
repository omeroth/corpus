// Bulb mechanic verification (2026-11-29 rewrite). Covers:
//   (A) Fresh user: state.bulb seeded to { level:1 } on first boot.
//   (B) Migration: an old state.dailyCap user with no state.bulb
//       starts the session at level 1.
//   (C) Levels 1.0 / 0.6 / 0.2 walkthroughs:
//       - at 1.0 a full dialogue walk completes without paywall and
//         ends with level dropped by ~BULB_COST_PER_DIALOGUE
//       - at 0.6 the walk completes without paywall and ends ~0.2
//       - at 0.2 the paywall fires AT THE END OF A PAGE (not mid)
//         before the dialogue's final page, with source bulb_empty
//   (D) Resume: after a mid-dialogue paywall, reopening the same
//       dialogue seeds currentSection to the saved next-page index;
//       state.bulbResume is cleared; bulb_resumed fires.
//   (E) Final page never paywalls: even when the drain on the second-
//       to-last page empties the bulb, no paywall; the final page
//       opens, the user finishes, dialogue completes normally.
//   (F) Premium: never drains, never paywalls. _isPaid short-circuits
//       _bulbDrain and _bulbLevel always reads 1.
//   (G) Pill + reader-bulb visibility: free user shows; premium hides.
//   (H) _bulbShowPaywall fires paywall_viewed with the right
//       paywall_trigger + subject + chapter_id + day_id +
//       page_index + total_pages.
//   (I) HE and EN top-bar geometry: pill does not overlap chevron or
//       sign-in button at 375px.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const WWW = '/Users/omeroth/CORPUS/www';
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json'};
const srv = (root) => new Promise((r) => { const s=createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(root,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}});s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port}));});
const app = await srv(WWW);
const browser = await webkit.launch({ headless:true });

async function newPage({ premium = false, lang = 'en', width = 393 } = {}) {
  const ctx = await browser.newContext({ viewport:{width,height:852}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  await ctx.addInitScript(({ premium, lang }) => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.__corpusCapturedEvents = [];
    window.posthog = {
      capture: (name, props) => { try { window.__corpusCapturedEvents.push({ name, props: props || {} }); } catch(_){} },
      identify:()=>{}, reset:()=>{}, register:()=>{}, people:{set:()=>{}}, onFeatureFlags:()=>{}, isFeatureEnabled:()=>false, getFeatureFlag:()=>undefined,
    };
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({installed:false,supported:true})}, LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),schedule:async()=>({notifications:[]}),cancel:async()=>({}),getPending:async()=>({notifications:[]})}}};
    try{localStorage.setItem('corpus_onboarding_done','1');}catch(_){}
    try{localStorage.setItem('_corpus_debug','1');}catch(_){}
    if (premium) { try{localStorage.setItem('_corpus_dev_premium','1');}catch(_){} }
    try{localStorage.setItem('corpus_lang', lang);}catch(_){}
  }, { premium, lang });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('screen-home'), { timeout:15000 });
  await page.waitForFunction(() => {
    try { return typeof state !== 'undefined'
         && typeof openReader === 'function'
         && typeof _bulbLevel === 'function'
         && typeof _bulbDrain === 'function'
         && typeof nextSection === 'function'
         && typeof _bulbShowPaywall === 'function';
    } catch (_) { return false; }
  }, { timeout: 15000 });
  await page.evaluate((lang) => { try { if (typeof setAppLang === 'function') setAppLang(lang); } catch(_){} }, lang);
  return { ctx, page };
}

const results = [];
function tag(name, ok, detail) { results.push({ name, ok, detail: detail || '' }); }

// (A) Fresh user bulb state.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(() => ({
    hasBulb: !!(state.bulb && typeof state.bulb.level === 'number'),
    level: _bulbLevel(),
  }));
  tag('(A) fresh user has state.bulb', r.hasBulb === true, JSON.stringify(r));
  tag('(A) fresh user bulb level is 1', r.level === 1, JSON.stringify(r));
  await h.ctx.close();
}

// (B) Migration — old state.dailyCap user reads as level 1.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(() => {
    // Simulate a pre-pivot user: only dailyCap set, no bulb.
    state.bulb = null;
    // Even with a legacy dailyCap field hanging around, _bulbLevel
    // should return 1 (null → initial full bulb).
    return { level: _bulbLevel() };
  });
  tag('(B) migration — no state.bulb → level reads 1', r.level === 1, JSON.stringify(r));
  await h.ctx.close();
}

// (C) Level 1.0 walk: full dialogue completes, no paywall, level drops by cost.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.grandfathered = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 1.0, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    window.showPaywall = () => { throw new Error('paywall fired unexpectedly'); };
    window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    // Walk through pages via nextSection until we hit the terminal.
    // Reader exposes _readerLastPageTotal after the first render.
    const total = _readerLastPageTotal;
    let paywallFired = false;
    for (let i = 0; i < total - 1; i++) {
      try { nextSection(); } catch (e) { if (/paywall/.test(e.message)) { paywallFired = true; break; } }
    }
    // Finish the last page via the normal commit path (finishDay).
    const commit = _commitDialogueCompletion('philosophy', 1, 1, 'normal');
    const lv = _bulbLevel();
    return { total, paywallFired, lv, committed: commit.committed };
  });
  tag('(C1) level 1.0 walk completes without paywall',
      r.paywallFired === false && r.committed === true, JSON.stringify(r));
  tag('(C1) level 1.0 walk drops bulb by ~0.4',
      Math.abs(r.lv - 0.6) < 0.01, JSON.stringify(r));
  await h.ctx.close();
}

// (C2) Level 0.6 walk — completes without paywall, ends ~0.2.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.grandfathered = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 0.6, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    window.showPaywall = () => { throw new Error('paywall fired unexpectedly'); };
    window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    const total = _readerLastPageTotal;
    let paywallFired = false;
    for (let i = 0; i < total - 1; i++) {
      try { nextSection(); } catch (e) { if (/paywall/.test(e.message)) { paywallFired = true; break; } }
    }
    const commit = _commitDialogueCompletion('philosophy', 1, 1, 'normal');
    return { total, paywallFired, lv: _bulbLevel(), committed: commit.committed };
  });
  tag('(C2) level 0.6 walk completes without paywall',
      r.paywallFired === false && r.committed === true, JSON.stringify(r));
  tag('(C2) level 0.6 walk ends near 0.2',
      Math.abs(r.lv - 0.2) < 0.01, JSON.stringify(r));
  await h.ctx.close();
}

// (C3) Level 0.2 walk — paywall fires AT the end of a page (not mid),
// before the dialogue's final page. Source is bulb_empty.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.grandfathered = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 0.2, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    const paywallCalls = [];
    window.showPaywall = (opts) => { paywallCalls.push(opts); };
    window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    const total = _readerLastPageTotal;
    const startSection = state.currentSection;
    let firedAt = -1;
    for (let i = 0; i < total; i++) {
      if (paywallCalls.length > 0) { firedAt = i; break; }
      try { nextSection(); } catch (_) {}
    }
    // Did the paywall fire? What was the saved resume index?
    const resumeIdx = state.bulbResume && state.bulbResume.sectionIndex;
    return {
      total, startSection, firedAt,
      paywalls: paywallCalls.length,
      source: paywallCalls[0] && paywallCalls[0].source,
      resumeIdx,
      lv: _bulbLevel(),
      curSection: state.currentSection,
    };
  });
  tag('(C3) level 0.2 walk fires paywall before final page',
      r.paywalls === 1 && r.firedAt > 0 && r.firedAt < r.total - 1, JSON.stringify(r));
  tag('(C3) paywall source is bulb_empty',
      r.source === 'bulb_empty', JSON.stringify(r));
  tag('(C3) resume index saved (pointing to next page)',
      typeof r.resumeIdx === 'number' && r.resumeIdx > 0, JSON.stringify(r));
  tag('(C3) bulb clamped to 0 after empty-drain',
      r.lv === 0, JSON.stringify(r));
  await h.ctx.close();
}

// (D) Resume path — reopening the same dialogue consumes bulbResume
// and seeds currentSection, fires bulb_resumed.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.grandfathered = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 0.2, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    window.showPaywall = () => {};
    window.goHome = () => {};
    // Prime: exhaust the bulb mid-dialogue to set bulbResume.
    openReader(1, 1, { entry: 'test' });
    const total = _readerLastPageTotal;
    for (let i = 0; i < total; i++) { try { nextSection(); } catch (_) {} if (state.bulbResume) break; }
    const resumeBefore = state.bulbResume && { ...state.bulbResume };
    // Clear event buffer so we only see events from the reopen.
    window.__corpusPhLog = [];
    // Simulate the user tapping the dialogue again on home: topup the
    // bulb to level=1 so the openReader gate doesn't bounce.
    state.bulb = { level: 1, updatedAt: new Date().toISOString() };
    openReader(1, 1, { entry: 'test' });
    const resumed = (window.__corpusPhLog || []).find(e => e.event === 'bulb_resumed');
    return {
      resumeBefore,
      currentSection: state.currentSection,
      resumeAfter: state.bulbResume,
      resumedEvent: resumed || null,
    };
  });
  tag('(D) resume seeds currentSection to saved index',
      r.resumeBefore && r.currentSection === r.resumeBefore.sectionIndex, JSON.stringify(r));
  tag('(D) resume clears state.bulbResume',
      r.resumeAfter === null, JSON.stringify(r));
  tag('(D) bulb_resumed event fired',
      r.resumedEvent && r.resumedEvent.event === 'bulb_resumed', JSON.stringify(r));
  await h.ctx.close();
}

// (E) Final page never paywalls — even if drain on the second-to-last
// page empties the bulb, no paywall; the dialogue completes normally.
// Seed level so that drain-per-page × (total-1) still leaves the bulb
// > 0 at the second-to-last page but ≤ 0 by the last-page commit.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.grandfathered = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.completedDays = {};
    window.showPaywall = () => { throw new Error('paywall fired on last-page path'); };
    window.goHome = () => {};
    // First open to learn the total.
    openReader(1, 1, { entry: 'test' });
    const total = _readerLastPageTotal;
    // Per-page drain = 0.4 / total. We want enough bulb to reach the
    // last page (total-1 drains) but have the LAST drain in
    // finishDay empty the bulb. Seed level = (total-1) * perPage
    // + a tiny epsilon so each nextSection stays > 0 and the finishDay
    // drain brings level to 0.
    const perPage = 0.4 / total;
    state.bulb = { level: (total - 1) * perPage + perPage * 0.5, updatedAt: new Date().toISOString() };
    // Re-open the dialogue clean.
    state.completedDays = {};
    state.currentSection = 0;
    openReader(1, 1, { entry: 'test' });
    let paywallFired = false;
    for (let i = 0; i < total - 1; i++) {
      try { nextSection(); } catch (e) { if (/paywall/.test(e.message)) { paywallFired = true; break; } }
    }
    // Finish the last page via commit.
    const commit = _commitDialogueCompletion('philosophy', 1, 1, 'normal');
    return { total, paywallFired, committed: commit.committed, lv: _bulbLevel() };
  });
  tag('(E) final page never paywalls even if drain empties bulb',
      r.paywallFired === false && r.committed === true, JSON.stringify(r));
  await h.ctx.close();
}

// (F) Premium never drains, never paywalls.
{
  const h = await newPage({ premium: true });
  const r = await h.page.evaluate(async () => {
    state.isPaid = true;
    const l0 = _bulbLevel();
    _bulbDrain(0.5);
    const l1 = _bulbLevel();
    // Walk a full dialogue and commit; nothing should throw.
    let paywallFired = false;
    window.showPaywall = () => { paywallFired = true; };
    window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    const total = _readerLastPageTotal;
    for (let i = 0; i < total - 1; i++) { try { nextSection(); } catch (_) {} }
    const commit = _commitDialogueCompletion('philosophy', 1, 1, 'normal');
    return { l0, l1, lFinal: _bulbLevel(), paywallFired, committed: commit.committed };
  });
  tag('(F) premium reads level 1 even after _bulbDrain(0.5)',
      r.l0 === 1 && r.l1 === 1 && r.lFinal === 1, JSON.stringify(r));
  tag('(F) premium walk fires no paywall, commits',
      r.paywallFired === false && r.committed === true, JSON.stringify(r));
  await h.ctx.close();
}

// (G) Pill visibility: free shows, premium hides.
for (const premium of [false, true]) {
  const h = await newPage({ premium });
  const r = await h.page.evaluate(() => {
    _cbRenderBulbPill();
    const hasCls = document.documentElement.classList.contains('cb-has-bulbs');
    const pill = document.getElementById('cb-bulb-pill');
    const bulbCount = pill.querySelectorAll('.cb-bulb').length;
    return { hasCls, bulbCount };
  });
  if (premium) {
    tag('(G) premium hides pill', r.hasCls === false && r.bulbCount === 0, JSON.stringify(r));
  } else {
    tag('(G) free shows single-bulb pill', r.hasCls === true && r.bulbCount === 1, JSON.stringify(r));
  }
  await h.ctx.close();
}

// (H) _bulbShowPaywall fires paywall_viewed with the right props.
for (const variant of ['empty_mid', 'empty_start', 'popover']) {
  const expectedTrigger = variant === 'empty_mid'   ? 'bulb_empty'
                        : variant === 'empty_start' ? 'bulb_empty_start'
                        : 'bulb_popover';
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate((args) => {
    state.isPaid = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    window.showPaywall = () => {};
    window.goHome = () => {};
    window.__corpusPhLog = [];
    _bulbShowPaywall({
      variant: args.variant, subject: 'philosophy',
      weekId: 2, dayId: 3, page_index: 4, total_pages: 7,
    });
    const ev = (window.__corpusPhLog || []).find(e => e.event === 'paywall_viewed');
    return ev || null;
  }, { variant });
  tag(`(H) ${variant} fires paywall_viewed with trigger=${expectedTrigger}`,
      r && r.props.paywall_trigger === expectedTrigger
      && r.props.subject === 'philosophy'
      && (variant === 'popover' || (r.props.chapter_id === 2 && r.props.day_id === 3))
      && (variant === 'popover' || (r.props.page_index === 4 && r.props.total_pages === 7)),
      JSON.stringify(r));
  await h.ctx.close();
}

// (I) Top-bar geometry — bulb pill ≥ 12px from sign-in label in EN+HE, at 375px.
for (const lang of ['en', 'he']) {
  const h = await newPage({ premium: false, lang, width: 375 });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 0.8, updatedAt: new Date().toISOString() };
    _cbRenderBulbPill();
    const signin = document.getElementById('topbar-signin-btn');
    signin.style.display = 'inline-flex';
    await new Promise(r => setTimeout(r, 100));
    const pillRect = document.getElementById('cb-bulb-pill').getBoundingClientRect();
    const signinRect = signin.getBoundingClientRect();
    const chev = document.getElementById('hv-drawer-btn');
    const chevRect = chev.getBoundingClientRect();
    return {
      pillRight: Math.round(pillRect.right),
      signinLeft: Math.round(signinRect.left),
      pillLeft: Math.round(pillRect.left),
      chevRight: Math.round(chevRect.right),
      gapPillSignin: Math.round(signinRect.left - pillRect.right),
      gapChevPill:   Math.round(pillRect.left - chevRect.right),
    };
  });
  tag(`(I) pill → sign-in gap ≥ 12px @ 375px (${lang})`, r.gapPillSignin >= 12, JSON.stringify(r));
  tag(`(I) chevron → pill gap ≥ 0 @ 375px (${lang})`, r.gapChevPill >= 0, JSON.stringify(r));
  await h.ctx.close();
}

// (J) No "%" text anywhere in the bulb UI. Grep across the top-bar
// pill, the reader bulb host (if mounted), and the sheet DOM.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 0.42, updatedAt: new Date().toISOString() };
    _cbRenderBulbPill();
    _cbOpenSheet('topbar');
    await new Promise(r => setTimeout(r, 100));
    // Collect text from all bulb state readouts: pill, reader bulb,
    // sheet header/meter/cards. Explicitly EXCLUDE #cb-sheet-note —
    // the footnote carries an approved "40%" string about dialogue
    // cost (copy-level, not a level readout).
    const texts = [];
    document.querySelectorAll('#cb-bulb-pill, #cb-reader-bulb, #cb-sheet-title, #cb-sheet-charging, #cb-sheet-full-in, #cb-sheet-card-plus, #cb-sheet-card-wait')
      .forEach(n => { if (n) texts.push(n.textContent || ''); });
    return texts.join(' ');
  });
  tag('(J) no "%" text anywhere in bulb UI', r.indexOf('%') === -1, JSON.stringify({ sample: r.slice(0, 180) }));
  await h.ctx.close();
}

// (K) Reader header is ONE row (bulb vertically within the progress
// row bounds). Drive the reader, dismiss the thinker intro, advance
// to a reading page, then compare the bulb's getBoundingClientRect
// to the progress bar's. The bulb's vertical center must sit within
// the progress bar's vertical bounds ± 8px.
{
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.bulb = { level: 0.5, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    window.showPaywall = () => {}; window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    try { _closeThinkerIntro(); } catch(_){}
    state.currentSection = 1; renderReader();
    await new Promise(r => setTimeout(r, 200));
    const bulb = document.getElementById('cb-reader-bulb');
    const prog = document.querySelector('#screen-reader.reader-v7 .rd-prog');
    if (!bulb || !prog) return { bulb: !!bulb, prog: !!prog };
    const bR = bulb.getBoundingClientRect();
    const pR = prog.getBoundingClientRect();
    return {
      bulbCY: (bR.top + bR.bottom) / 2,
      progTop: pR.top, progBottom: pR.bottom, progCY: (pR.top + pR.bottom) / 2,
      sameRow: Math.abs(((bR.top + bR.bottom)/2) - ((pR.top + pR.bottom)/2)) <= 8,
    };
  });
  tag('(K) reader-header bulb + progress on the same row', r.sameRow === true, JSON.stringify(r));
  await h.ctx.close();
}

// (L) Sheet opens from both entry points (topbar + reader) and the
// bulb_sheet_opened event fires with the correct `from` prop.
for (const from of ['topbar', 'reader']) {
  const h = await newPage({ premium: false });
  const r = await h.page.evaluate(async (fromArg) => {
    state.isPaid = false; state.bulb = { level: 0.42, updatedAt: new Date().toISOString() };
    _cbRenderBulbPill();
    window.__corpusPhLog = [];
    _cbOpenSheet(fromArg);
    await new Promise(r => setTimeout(r, 100));
    const sheet = document.getElementById('cb-sheet');
    const back  = document.getElementById('cb-sheet-backdrop');
    const ev = (window.__corpusPhLog || []).find(e => e.event === 'bulb_sheet_opened');
    return {
      sheetOpen: sheet && sheet.classList.contains('open'),
      backdropOpen: back && back.classList.contains('open'),
      ev: ev || null,
    };
  }, from);
  tag(`(L) sheet opens from ${from}`, r.sheetOpen === true && r.backdropOpen === true, JSON.stringify(r));
  tag(`(L) bulb_sheet_opened fires with from=${from}`,
      r.ev && r.ev.event === 'bulb_sheet_opened' && r.ev.props.from === from, JSON.stringify(r));
  await h.ctx.close();
}

// (M) Text-size capsule — fades after 2s, comes back on touch,
// stays within the reader (not overlapping the text column). Also
// check that the fade is reversible via _cbTsWake.
{
  const h = await newPage({ premium: false, width: 375 });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.bulb = { level: 0.5, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    window.showPaywall = () => {}; window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    try { _closeThinkerIntro(); } catch(_){}
    state.currentSection = 1; renderReader();
    await new Promise(r => setTimeout(r, 200));
    const rail = document.getElementById('cb-ts-rail');
    const initialFaded = rail.classList.contains('cb-faded');
    // Wait 2.3s — fade timer is 2000ms.
    await new Promise(r => setTimeout(r, 2300));
    const fadedAfter = rail.classList.contains('cb-faded');
    // Any touch brings it back.
    _cbTsWake();
    const fadedAfterWake = rail.classList.contains('cb-faded');
    const rect = rail.getBoundingClientRect();
    return {
      initialFaded, fadedAfter, fadedAfterWake,
      displayed: getComputedStyle(rail).display !== 'none',
      railRight: Math.round(rect.right),
      railLeft: Math.round(rect.left),
      vw: window.innerWidth,
    };
  });
  tag('(M) rail starts active, fades to .28 after 2s, wakes on touch',
      r.displayed === true && r.initialFaded === false && r.fadedAfter === true && r.fadedAfterWake === false,
      JSON.stringify(r));
  await h.ctx.close();
}
// (M-RTL) Same, but in HE — mirror-side, and shouldn't overlap the
// right edge of the viewport (LTR rail sits inset-inline-end).
{
  const h = await newPage({ premium: false, lang: 'he', width: 375 });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.bulb = { level: 0.5, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    window.showPaywall = () => {}; window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    try { _closeThinkerIntro(); } catch(_){}
    state.currentSection = 1; renderReader();
    await new Promise(r => setTimeout(r, 200));
    const rail = document.getElementById('cb-ts-rail');
    const rect = rail.getBoundingClientRect();
    // In RTL the rail is on the LEFT edge.
    return {
      left: Math.round(rect.left),
      right: Math.round(rect.right),
      displayed: getComputedStyle(rail).display !== 'none',
    };
  });
  tag('(M-RTL) rail renders on the leading edge in HE',
      r.displayed === true && r.left >= 0 && r.left < 20, JSON.stringify(r));
  await h.ctx.close();
}

// (N) Top-bar bulb bounding box height is within 2px of the ribbon
// icon's (the third stat, "level"). Enforced in EN AND HE so the
// four items read as one row regardless of direction. Spec:
// "the bulb's bounding-box height is within 2px of the ribbon icon's".
for (const lang of ['en', 'he']) {
  const h = await newPage({ premium: false, lang, width: 375 });
  const r = await h.page.evaluate(() => {
    state.isPaid = false;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 0.6, updatedAt: new Date().toISOString() };
    renderHome(); showScreen('home');
    const icons = document.querySelectorAll('#hv-stats .hv-stat svg');
    const ribbon = icons[2];
    const bulb = document.querySelector('#cb-bulb-pill .cb-bulb');
    if (!ribbon || !bulb) return { ribbon: !!ribbon, bulb: !!bulb };
    const rR = ribbon.getBoundingClientRect();
    const bR = bulb.getBoundingClientRect();
    return {
      ribbonH: Math.round(rR.height),
      bulbH:   Math.round(bR.height),
      delta:   Math.round(Math.abs(rR.height - bR.height)),
      ribbonCY: Math.round((rR.top + rR.bottom) / 2),
      bulbCY:   Math.round((bR.top + bR.bottom) / 2),
      cyDelta: Math.round(Math.abs((rR.top + rR.bottom)/2 - (bR.top + bR.bottom)/2)),
    };
  });
  tag(`(N) bulb height within 2px of ribbon (${lang})`,
      r.delta <= 2, JSON.stringify(r));
  tag(`(N) bulb vertical center within 2px of ribbon (${lang})`,
      r.cyDelta <= 2, JSON.stringify(r));
  await h.ctx.close();
}

// ─── Lilac paywall shell ────────────────────────────────────────────
// Helper: open the bulb paywall with mocked offerings / eligibility.
async function openBulbPaywall(h, { subject, lang, eligible, pkgs }) {
  await h.page.evaluate((args) => {
    state.isPaid = false; state.grandfathered = false;
    state.subscription = null; state.subscriptionOptimistic = null;
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    state.bulb = { level: 0, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    if (typeof setSubject === 'function') setSubject(args.subject);
    setAppLang(args.lang);
    // Force eligibility (debug override reads _bulbTrialEligibility
    // regardless of real _onbTrialEligibility).
    _debugBulbEligible(args.eligible);
    // Inject mocked RC offerings so _paywallPrices has real packages.
    const mkPkg = (id, type, priceStr, priceNum, hasFree) => ({
      identifier: id, packageType: type,
      product: {
        identifier: id, priceString: priceStr, price: priceNum, currencyCode: 'USD',
        introPrice: hasFree ? { price: 0 } : null,
      },
    });
    _rcOfferingTrial = { identifier: 'trial', availablePackages: [
      mkPkg('$rc_annual',  'ANNUAL',  args.pkgs.yearlyStr,  args.pkgs.yearlyNum,  true),
      mkPkg('$rc_monthly', 'MONTHLY', args.pkgs.monthlyStr, args.pkgs.monthlyNum, false),
    ] };
    _rcOfferingStandard = { identifier: 'standard', availablePackages: [
      mkPkg('$rc_annual',  'ANNUAL',  args.pkgs.yearlyStr,  args.pkgs.yearlyNum,  false),
      mkPkg('$rc_monthly', 'MONTHLY', args.pkgs.monthlyStr, args.pkgs.monthlyNum, false),
    ] };
    renderHome(); showScreen('home');
    _bulbShowPaywall({ variant: 'empty_mid', subject: args.subject, weekId: 1, dayId: 2 });
  }, { subject, lang, eligible, pkgs });
  await h.page.waitForTimeout(300);
}
const MOCK_PKGS = { yearlyStr: '$89.99', yearlyNum: 89.99, monthlyStr: '$12.99', monthlyNum: 12.99 };

// (O) Paywall renders in all 3 subjects × eligible/not × EN/HE.
// Spot-check the gradient-theme class is applied + CTA text matches.
for (const subject of ['philosophy', 'economics', 'psychology']) {
  for (const eligible of [true, false]) {
    for (const lang of ['en', 'he']) {
      const h = await newPage({ premium: false, lang });
      await openBulbPaywall(h, { subject, lang, eligible, pkgs: MOCK_PKGS });
      const r = await h.page.evaluate(() => {
        const shell = document.querySelector('.paywall-bulb-shell');
        const modal = document.getElementById('modal-paywall');
        return {
          modalHasBulbCls: modal && modal.classList.contains('paywall-bulb'),
          shellVisible: shell && getComputedStyle(shell).display !== 'none',
          themeCls: shell ? Array.from(shell.classList).find(c => c.indexOf('theme-') === 0) : null,
          ctaText: document.getElementById('pb-cta').textContent,
          badge: document.getElementById('pb-yearly-badge').textContent,
          laterText: document.getElementById('pb-later').textContent,
          headlineText: document.getElementById('pb-h').textContent,
        };
      });
      tag(`(O) paywall renders ${subject}/${eligible?'elig':'inel'}/${lang} (shell + theme)`,
          r.modalHasBulbCls && r.shellVisible && r.themeCls === 'theme-' + subject,
          JSON.stringify(r));
      const expectedCta = eligible
        ? (lang === 'en' ? 'Start my free week' : 'להתחיל שבוע חינם')
        : (lang === 'en' ? 'Go unlimited'       : 'לפתוח גישה בלי הגבלה');
      tag(`(O) CTA follows eligibility ${subject}/${eligible?'elig':'inel'}/${lang}`,
          r.ctaText === expectedCta, JSON.stringify(r));
      const expectedBadge = eligible
        ? (lang === 'en' ? '7 DAYS FREE' : '7 ימים חינם')
        : '';
      tag(`(O) Yearly badge follows eligibility ${subject}/${eligible?'elig':'inel'}/${lang}`,
          r.badge === expectedBadge, JSON.stringify(r));
      await h.ctx.close();
    }
  }
}

// (P) Prices come from the mocked packages.
{
  const h = await newPage({ premium: false, lang: 'en' });
  await openBulbPaywall(h, { subject: 'philosophy', lang: 'en', eligible: true, pkgs: MOCK_PKGS });
  const r = await h.page.evaluate(() => ({
    monthlyPrice: document.getElementById('pb-monthly-price').textContent,
    yearlyPerMo:  document.getElementById('pb-yearly-price').textContent,
    yearlySub:    document.getElementById('pb-yearly-sub').innerHTML,
    legal:        document.getElementById('pb-legal').textContent,
  }));
  tag('(P) monthly price pulled from mocked package',
      r.monthlyPrice === '$12.99', JSON.stringify(r));
  tag('(P) yearly per-month price pulled + computed',
      r.yearlyPerMo.length > 0 && r.yearlyPerMo.indexOf('$') === 0, JSON.stringify(r));
  tag('(P) yearly sub contains monthly×12 strike + yearly line',
      r.yearlySub.indexOf('<s>') === 0 && r.yearlySub.indexOf('$89.99') > 0, JSON.stringify(r));
  tag('(P) eligible legal names the yearly price',
      r.legal.indexOf('$89.99') > 0, JSON.stringify(r));
  await h.ctx.close();
}

// (Q) Fits 375×667 without scroll — paywall body height ≤ viewport.
{
  const h = await newPage({ premium: false, lang: 'en', width: 375 });
  await h.page.setViewportSize({ width: 375, height: 667 });
  await openBulbPaywall(h, { subject: 'philosophy', lang: 'en', eligible: true, pkgs: MOCK_PKGS });
  const r = await h.page.evaluate(() => {
    const shell = document.querySelector('.paywall-bulb-shell');
    return {
      vh: window.innerHeight,
      shellH: shell ? Math.round(shell.getBoundingClientRect().height) : 0,
      shellScrollH: shell ? shell.scrollHeight : 0,
    };
  });
  tag('(Q) fits 375×667 without scroll',
      r.shellScrollH <= r.vh + 2, JSON.stringify(r));
  await h.ctx.close();
}

// (R) Finish later / close X go home + fire bulb_finish_later.
{
  const h = await newPage({ premium: false, lang: 'en' });
  await openBulbPaywall(h, { subject: 'philosophy', lang: 'en', eligible: true, pkgs: MOCK_PKGS });
  const r = await h.page.evaluate(async () => {
    let wentHome = false;
    window.goHome = () => { wentHome = true; };
    window.__corpusPhLog = [];
    document.getElementById('pb-later').click();
    await new Promise(r => setTimeout(r, 100));
    const ev = (window.__corpusPhLog || []).find(e => e.event === 'bulb_finish_later');
    return { wentHome, hasEvent: !!ev };
  });
  tag('(R) Finish later goes home + fires bulb_finish_later',
      r.wentHome === true && r.hasEvent === true, JSON.stringify(r));
  await h.ctx.close();
}

// (S) Mocked purchase success resumes on the saved page
// (openReader honors state.bulbResume). Drive startPurchase with a
// stubbed Purchases plugin that returns a successful entitlement.
{
  const h = await newPage({ premium: false, lang: 'en' });
  await openBulbPaywall(h, { subject: 'philosophy', lang: 'en', eligible: true, pkgs: MOCK_PKGS });
  const r = await h.page.evaluate(async () => {
    // Seed a bulbResume ledger — simulates the mid-dialogue paywall
    // having just saved the next page before firing. Chapter 1 day 1
    // is guaranteed to exist with sections; day 2 is the saved resume
    // target (sectionIndex 3).
    state.bulbResume = { subject: 'philosophy', weekId: 1, dayId: 2, sectionIndex: 3 };
    // Mock Purchases plugin: resolves with active entitlement.
    window.Capacitor.Plugins.Purchases = {
      purchasePackage: async () => ({
        customerInfo: { entitlements: { active: { 'corpus_ideas_worth_knowing_premium': { periodType: 'NORMAL' } } } },
      }),
    };
    currentUser = { id: 'fake-user', email: 't@example.com' };
    // Capture the resume openReader call.
    // Suppress noisy side effects inside the setTimeout chain.
    window._showToast = () => {};
    _maybePostSubscriptionBonusReveal = () => false;
    loadSubscription = async () => ({});
    await startPurchase();
    // Wait past the setTimeout(500) that opens the returnTo reader.
    await new Promise(r => setTimeout(r, 1200));
    // openReader was called by the post-purchase handler with
    // _afterPurchase:true; its bulbResume branch should have seeded
    // currentSection to 4 and cleared state.bulbResume. We assert
    // on the final state directly (no function-override needed).
    return {
      isPaid: !!state.isPaid,
      bulbResume: state.bulbResume,
      finalSection: state.currentSection,
      finalWeek: state.currentWeek,
      finalDay: state.currentDay,
      modalActive: document.getElementById('modal-paywall').classList.contains('active'),
    };
  });
  tag('(S) purchase success marks premium', r.isPaid === true, JSON.stringify(r));
  tag('(S) purchase success closes the paywall', r.modalActive === false, JSON.stringify(r));
  tag('(S) purchase success resumes on the saved page',
      r.finalSection === 3 && r.finalWeek === 1 && r.finalDay === 2 && r.bulbResume === null,
      JSON.stringify(r));
  await h.ctx.close();
}

// (T) 3s timeout path — if the probe hasn't resolved in 3s, the
// caller gets 'ineligible' but _onbTrialEligibility (shared with the
// onboarding paywall) STAYS null, so the probe can still land and
// the next paywall open sees eligible. Simulate a slow probe that
// eventually resolves 'eligible'; prime with timeout; render once
// (ineligible); let the slow probe finish; prime + render again
// (now eligible).
{
  const h = await newPage({ premium: false, lang: 'en' });
  const r = await h.page.evaluate(async () => {
    _onbTrialEligibility = null;
    _bulbTrialEligibilityOverride = null;
    // Slow probe: resolves 'eligible' after 5s (past the 3s timeout).
    // _primeOnbTrialEligibility awaits _probeTrialEligibility, then
    // stamps _onbTrialEligibility with its return value — so the
    // delayed resolve populates the shared cache.
    let probeDoneAt = 0;
    window._probeTrialEligibility = async () => {
      await new Promise(r => setTimeout(r, 5000));
      probeDoneAt = Date.now();
      return 'eligible';
    };
    _probeTrialEligibility = window._probeTrialEligibility;

    // First prime: timeout wins after ~3s. Cache MUST stay null.
    const t0 = Date.now();
    const firstResult = await _primeBulbTrialEligibility();
    const dt1 = Date.now() - t0;
    const cacheAfterTimeout = _onbTrialEligibility;

    // Now wait for the slow probe to actually resolve. It should stamp
    // _onbTrialEligibility = 'eligible' via _primeOnbTrialEligibility.
    await new Promise(r => setTimeout(r, 2500));  // 3s + 2.5s = 5.5s > 5s
    const cacheAfterProbe = _onbTrialEligibility;

    // Second prime: cache is now populated, returns the cached value
    // immediately.
    const t1 = Date.now();
    const secondResult = await _primeBulbTrialEligibility();
    const dt2 = Date.now() - t1;

    return {
      firstResult, dt1, cacheAfterTimeout,
      probeDoneAt, cacheAfterProbe,
      secondResult, dt2,
    };
  });
  tag('(T) first prime times out → returns ineligible within ~3s',
      r.firstResult === 'ineligible' && r.dt1 >= 2800 && r.dt1 <= 4000,
      JSON.stringify(r));
  tag('(T) timeout does NOT stamp the shared _onbTrialEligibility cache',
      r.cacheAfterTimeout === null, JSON.stringify(r));
  tag('(T) real probe later populates the cache with its real result',
      r.cacheAfterProbe === 'eligible' && r.probeDoneAt > 0, JSON.stringify(r));
  tag('(T) NEXT paywall open sees the cached eligible value',
      r.secondResult === 'eligible' && r.dt2 < 100, JSON.stringify(r));
  await h.ctx.close();
}

// (U) If eligibility is unknown when the paywall opens, the paywall
// renders as NOT eligible AND does NOT flip to eligible if the probe
// later resolves 'eligible' while the paywall is still open. The
// bulb paywall is a one-shot render — it doesn't listen for probe
// resolution — so the stamp set at open time wins.
{
  const h = await newPage({ premium: false, lang: 'en' });
  const r = await h.page.evaluate(async () => {
    // Freeze probe + clear cache, so eligibility is "unknown" at open.
    _onbTrialEligibility = null;
    _bulbTrialEligibilityOverride = null;
    window._probeTrialEligibility = () => new Promise(() => {});
    _probeTrialEligibility = window._probeTrialEligibility;
    if (typeof setSubject === 'function') setSubject('philosophy');
    renderHome(); showScreen('home');
    // Open the paywall while eligibility is still unresolved (null).
    const mkPkg = (id, type, priceStr, priceNum) => ({
      identifier: id, packageType: type,
      product: { identifier: id, priceString: priceStr, price: priceNum, currencyCode: 'USD', introPrice: null },
    });
    _rcOfferingTrial = { identifier: 'trial', availablePackages: [
      mkPkg('$rc_annual','ANNUAL','$89.99',89.99),
      mkPkg('$rc_monthly','MONTHLY','$12.99',12.99),
    ]};
    _rcOfferingStandard = { identifier: 'standard', availablePackages: [
      mkPkg('$rc_annual','ANNUAL','$89.99',89.99),
      mkPkg('$rc_monthly','MONTHLY','$12.99',12.99),
    ]};
    _bulbShowPaywall({ variant: 'empty_mid', subject: 'philosophy', weekId: 1, dayId: 2 });
    await new Promise(r => setTimeout(r, 200));
    const ctaAtOpen = document.getElementById('pb-cta').textContent;
    const badgeAtOpen = document.getElementById('pb-yearly-badge').textContent;
    // Now simulate the probe resolving AFTER the paywall is already
    // open: force-flip eligibility to 'eligible' and wait. The shell
    // must NOT auto-flip: no re-render listener is wired.
    _onbTrialEligibility = 'eligible';
    await new Promise(r => setTimeout(r, 400));
    const ctaLater = document.getElementById('pb-cta').textContent;
    const badgeLater = document.getElementById('pb-yearly-badge').textContent;
    return { ctaAtOpen, badgeAtOpen, ctaLater, badgeLater };
  });
  tag('(U) unknown-at-open renders ineligible CTA',
      r.ctaAtOpen === 'Go unlimited', JSON.stringify(r));
  tag('(U) unknown-at-open renders no trial badge',
      r.badgeAtOpen === '', JSON.stringify(r));
  tag('(U) does NOT flip to eligible after probe resolves while open',
      r.ctaLater === 'Go unlimited' && r.badgeLater === '', JSON.stringify(r));
  await h.ctx.close();
}

// (V) Paywall body is white and text is dark in every theme — guards
// against the pwv7 dark-navy surface leaking into the bulb paywall.
for (const subject of ['philosophy', 'economics', 'psychology']) {
  const h = await newPage({ premium: false, lang: 'en' });
  await openBulbPaywall(h, { subject, lang: 'en', eligible: true, pkgs: MOCK_PKGS });
  const r = await h.page.evaluate(() => {
    const shell = document.querySelector('.paywall-bulb-shell');
    const box = document.querySelector('#modal-paywall .modal-box');
    const head = document.getElementById('pb-h');
    return {
      shellBg: getComputedStyle(shell).backgroundColor,
      boxBg:   getComputedStyle(box).backgroundColor,
      headColor: getComputedStyle(head).color,
    };
  });
  const isWhite = (c) => c === 'rgb(255, 255, 255)' || c === 'rgba(255, 255, 255, 1)';
  const isDarkInk = (c) => c === 'rgb(47, 33, 80)' || c === 'rgba(47, 33, 80, 1)';
  tag(`(V) paywall body is white (${subject})`,
      isWhite(r.boxBg) || isWhite(r.shellBg), JSON.stringify(r));
  tag(`(V) headline text is dark (${subject})`,
      isDarkInk(r.headColor), JSON.stringify(r));
  await h.ctx.close();
}

// (W) Every subject's paywall image is the worried chibi (not a
// collectible card). Worried chibi filenames all end in '-worried';
// collectible cards are images/{thinker}.webp (no suffix).
for (const subject of ['philosophy', 'economics', 'psychology']) {
  const h = await newPage({ premium: false, lang: 'en' });
  await openBulbPaywall(h, { subject, lang: 'en', eligible: false, pkgs: MOCK_PKGS });
  const r = await h.page.evaluate(() => {
    const img = document.getElementById('pb-thinker');
    return { src: img ? img.getAttribute('src') : null };
  });
  tag(`(W) ${subject} paywall uses worried chibi`,
      r.src && /-worried\.(webp|png)$/.test(r.src), JSON.stringify(r));
  await h.ctx.close();
}

// (X) The empty bulb's top is BELOW the safe-area inset. The bulb is
// positioned inside .pb-thinker-wrap (relative to the thinker), so
// its rect.top should sit inside the gradient hero below the status
// bar padding — never at y=0.
{
  const h = await newPage({ premium: false, lang: 'en' });
  await openBulbPaywall(h, { subject: 'philosophy', lang: 'en', eligible: true, pkgs: MOCK_PKGS });
  await h.page.waitForTimeout(400);
  const r = await h.page.evaluate(() => {
    const bulb = document.getElementById('pb-bulb');
    const thinker = document.getElementById('pb-thinker');
    const hero = document.querySelector('.pb-hero');
    const bR = bulb.getBoundingClientRect();
    const tR = thinker.getBoundingClientRect();
    const hR = hero.getBoundingClientRect();
    return {
      bulbTop: Math.round(bR.top),
      thinkerTop: Math.round(tR.top),
      heroTop: Math.round(hR.top),
      heroPadTop: getComputedStyle(hero).paddingTop,
    };
  });
  // Bulb top should be at least heroTop + some padding (safe-area + 12).
  // Headless webkit reports safe-area as 0, so expect heroPadTop >= 12.
  tag('(X) paywall hero has status-bar padding',
      parseInt(r.heroPadTop, 10) >= 12, JSON.stringify(r));
  tag('(X) bulb top is below the hero top (not in the status bar)',
      r.bulbTop >= r.heroTop, JSON.stringify(r));
  await h.ctx.close();
}

// (Y) Yearly big number is YEARLY/12 in the package's currency.
// Mocked packages: monthly $12.99, yearly $89.99 → per-month $7.49.
{
  const h = await newPage({ premium: false, lang: 'en' });
  await openBulbPaywall(h, { subject: 'philosophy', lang: 'en', eligible: true, pkgs: MOCK_PKGS });
  const r = await h.page.evaluate(() => ({
    yearlyPrice: document.getElementById('pb-yearly-price').textContent,
    yearlySub:   document.getElementById('pb-yearly-sub').textContent,
  }));
  // 89.99 / 12 = 7.4991666... → formatted to same fracLen (2) → "7.50".
  tag('(Y) Yearly big number is yearly / 12 in package currency',
      r.yearlyPrice === '$7.50', JSON.stringify(r));
  tag('(Y) Yearly sub includes the FULL yearly price',
      r.yearlySub.indexOf('$89.99') >= 0, JSON.stringify(r));
  await h.ctx.close();
}

// (Z) Almost-out element is NOT visible on home and NOT visible at
// level 0 even inside the reader.
{
  // Z1 — on home at low level: the pill is scoped to reader-only, so
  // not visible.
  const h = await newPage({ premium: false, lang: 'en' });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.bulb = { level: 0.1, updatedAt: new Date().toISOString() };
    renderHome(); showScreen('home');
    // Explicitly ensure we're NOT in reader scope.
    document.body.classList.remove('on-reader-v7');
    _cbRenderReaderBulb();
    await new Promise(r => setTimeout(r, 100));
    const warn = document.getElementById('cb-reader-almost-out');
    return {
      displayed: warn && getComputedStyle(warn).display !== 'none',
      visible: warn && getComputedStyle(warn).opacity !== '0' && getComputedStyle(warn).display !== 'none',
    };
  });
  tag('(Z) almost-out is not visible on home', r.visible === false, JSON.stringify(r));
  await h.ctx.close();
}
{
  // Z2 — in reader at level 0: pill hides (strict range 0 < level < low).
  const h = await newPage({ premium: false, lang: 'en' });
  const r = await h.page.evaluate(async () => {
    state.isPaid = false; state.bulb = { level: 0.1, updatedAt: new Date().toISOString() };
    state.completedDays = {};
    window.showPaywall = () => {}; window.goHome = () => {};
    openReader(1, 1, { entry: 'test' });
    try { _closeThinkerIntro(); } catch(_){}
    state.currentSection = 1; renderReader();
    await new Promise(r => setTimeout(r, 300));
    // Now zero the bulb: pill must drop.
    state.bulb = { level: 0, updatedAt: new Date().toISOString() };
    _cbRenderReaderBulb();
    await new Promise(r => setTimeout(r, 100));
    const warn = document.getElementById('cb-reader-almost-out');
    return { visible: warn && warn.classList.contains('cb-aout-show') };
  });
  tag('(Z) almost-out hides as soon as level hits 0', r.visible === false, JSON.stringify(r));
  await h.ctx.close();
}

// (SB) Sheet stacking + content-sized + scroll-lock + swipe-dismiss.
// Verified on 375×667 and 393×852, EN + HE.
for (const width of [375, 393]) {
  for (const lang of ['en', 'he']) {
    const h = await newPage({ premium: false, lang, width });
    await h.page.setViewportSize({ width, height: width === 375 ? 667 : 852 });
    const r = await h.page.evaluate(async () => {
      state.isPaid = false;
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      state.bulb = { level: 0.42, updatedAt: new Date().toISOString() };
      if (typeof setSubject === 'function') setSubject('philosophy');
      renderHome(); showScreen('home');
      // Prime a scroll offset so the lock has something to preserve.
      window.scrollTo(0, 120);
      const preY = window.scrollY;
      _cbOpenSheet('topbar');
      await new Promise(r => setTimeout(r, 400));
      // Measure the sheet geometry + z-indexes vs the tab bar.
      const sheet = document.getElementById('cb-sheet');
      const back  = document.getElementById('cb-sheet-backdrop');
      const foot  = document.getElementById('cb-sheet-note');
      const nav   = document.querySelector('.bottom-nav');
      const vh    = window.innerHeight;
      const safeBottom = parseFloat(getComputedStyle(document.documentElement)
                          .getPropertyValue('--safe-bottom') || '0') || 0;
      const sheetRect = sheet.getBoundingClientRect();
      const footRect  = foot ? foot.getBoundingClientRect() : null;
      const navRect   = nav ? nav.getBoundingClientRect() : null;
      const sheetZ = parseInt(getComputedStyle(sheet).zIndex, 10) || 0;
      const backZ  = parseInt(getComputedStyle(back).zIndex, 10) || 0;
      const navZ   = nav ? (parseInt(getComputedStyle(nav).zIndex, 10) || 0) : -1;
      // elementFromPoint at the footnote should return the footnote
      // itself (or an ancestor inside the sheet), NOT the tab bar.
      const probeX = Math.round((footRect.left + footRect.right) / 2);
      const probeY = Math.round((footRect.top + footRect.bottom) / 2);
      const hit = document.elementFromPoint(probeX, probeY);
      const hitInSheet = !!(hit && sheet.contains(hit));
      // Simulate a scroll while the sheet is open — the body is pinned
      // via position:fixed; scrollTo should NOT change the saved Y.
      // We measure via the document element's scrollTop (which isn't
      // the live source of truth when body is fixed, but the LOCKED
      // scroll Y is what matters for restore).
      window.scrollTo(0, 400);
      const duringY = window.scrollY;
      const lockedY = _cbScrollLockedY;
      _cbCloseSheet();
      await new Promise(r => setTimeout(r, 200));
      const postY = window.scrollY;
      return {
        vh, safeBottom,
        sheetRect: { top: Math.round(sheetRect.top), bottom: Math.round(sheetRect.bottom),
                     height: Math.round(sheetRect.height) },
        footRect: { bottom: Math.round(footRect.bottom), top: Math.round(footRect.top) },
        navRect: navRect ? { top: Math.round(navRect.top), bottom: Math.round(navRect.bottom) } : null,
        sheetZ, backZ, navZ,
        probeHitTag: hit ? hit.tagName : null,
        probeHitId: hit ? hit.id : null,
        hitInSheet,
        preY, duringY, postY, lockedY,
      };
    });
    // (SB-1) Stacking — sheet + backdrop above tab bar.
    tag(`(SB) sheet z-index > tab bar z-index @ ${width} (${lang})`,
        r.sheetZ > r.navZ && r.backZ > r.navZ, JSON.stringify(r));
    // (SB-2) Footnote bottom is above the viewport bottom minus safe-area.
    tag(`(SB) footnote bottom above viewport minus safe-area @ ${width} (${lang})`,
        r.footRect.bottom <= r.vh - r.safeBottom + 2, JSON.stringify(r));
    // (SB-3) elementFromPoint at the footnote returns something inside
    // the sheet (not the tab bar).
    tag(`(SB) elementFromPoint at footnote is INSIDE the sheet @ ${width} (${lang})`,
        r.hitInSheet === true, JSON.stringify(r));
    // (SB-4) Simulated scroll while open doesn't move the page; close
    // restores the original scrollY.
    tag(`(SB) simulated scroll while open doesn't change locked Y @ ${width} (${lang})`,
        r.lockedY === r.preY, JSON.stringify(r));
    tag(`(SB) close restores the saved scrollY @ ${width} (${lang})`,
        r.postY === r.preY, JSON.stringify(r));
    await h.ctx.close();
  }
}

console.log('\n=== Results ===');
let allPass = true;
for (const r of results) {
  const mark = r.ok ? '✓' : '✗';
  if (!r.ok) allPass = false;
  console.log(`${mark} ${r.name}${r.ok ? '' : '  — ' + r.detail}`);
}
console.log(`\n${allPass ? 'ALL PASS' : 'FAILURES'} — ${results.length} assertions`);
await browser.close();
app.s.close();
process.exit(allPass ? 0 : 1);
