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
