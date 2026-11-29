// Daily-cap verification (2026-11-29 rev: ch1 counts too).
// Covers:
//   (a) 3rd first-time regular-dialogue open fires daily_limit paywall
//       in any chapter — including a sequence that is all ch1
//   (b) ch1 completions bump the counter
//   (c) re-opening / re-completing an already-completed dialogue never
//       counts and is never blocked
//   (d) day-0 preamble is never blocked, even when cap is exhausted
//   (e) premium / dev-premium is never capped
//   (f) counter resets on a new local day
//   (g) bonus chapters still paywalled for free users and don't bump
// Runs the battery in both setAppLang('en') and setAppLang('he').
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json'};
const srv = (root) => new Promise((r) => { const s=createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(root,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}});s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port}));});
const app = await srv(WWW);
const browser = await webkit.launch({ headless:true });

async function newPage({ premium = false, lang = 'en' } = {}) {
  const ctx = await browser.newContext({ viewport:{width:393,height:852}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  await ctx.addInitScript(({ premium, lang }) => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.posthog = { capture:()=>{}, identify:()=>{}, reset:()=>{}, register:()=>{}, people:{set:()=>{}}, onFeatureFlags:()=>{}, isFeatureEnabled:()=>false, getFeatureFlag:()=>undefined };
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({installed:false,supported:true})}, LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),schedule:async()=>({notifications:[]}),cancel:async()=>({}),getPending:async()=>({notifications:[]})}}};
    try{localStorage.setItem('corpus_onboarding_done','1');}catch(_){}
    try{localStorage.setItem('_corpus_debug','1');}catch(_){}
    if (premium) {
      try{localStorage.setItem('_corpus_dev_premium','1');}catch(_){}
    }
    try{localStorage.setItem('corpus_lang', lang);}catch(_){}
  }, { premium, lang });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${app.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('screen-home'), { timeout:15000 });
  await page.waitForFunction(() => {
    try { return typeof state !== 'undefined' && typeof dayKey === 'function' && typeof openReader === 'function' && typeof _dailyCapRemaining === 'function' && typeof _commitDialogueCompletion === 'function'; }
    catch (_) { return false; }
  }, { timeout: 15000 });
  await page.evaluate((lang) => { try { if (typeof setAppLang === 'function') setAppLang(lang); } catch(_){} }, lang);
  return { ctx, page };
}

const results = [];
function tag(name, ok, detail) { results.push({ name, ok, detail: detail || '' }); }

async function runCase(lang) {
  console.log(`\n=== lang=${lang} ===`);

  // (a) + (b) — 3 ch1 first-time completions: 1 + 2 land, 3rd is blocked.
  // The test deliberately stays in chapter 1 to prove the new rule.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      const _spCalls = [];
      window.showPaywall = function (opts) { _spCalls.push(opts); };
      window.goHome = function () {};
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: null, count: 0 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      // Open and complete ch1 d1.
      openReader(1, 1, { entry: 'test' });
      const p1 = _spCalls.length;
      _commitDialogueCompletion('philosophy', 1, 1, 'normal');
      // Open and complete ch1 d2.
      openReader(1, 2, { entry: 'test' });
      const p2 = _spCalls.length;
      _commitDialogueCompletion('philosophy', 1, 2, 'normal');
      const capAfterTwo = JSON.parse(JSON.stringify(state.dailyCap));
      // Third ch1 open — should fire daily_limit paywall.
      _spCalls.length = 0;
      openReader(1, 3, { entry: 'test' });
      const p3 = { count: _spCalls.length, source: _spCalls[0] && _spCalls[0].source, headline: _spCalls[0] && _spCalls[0].contextHeadline };
      return { p1, p2, capAfterTwo, p3 };
    });
    tag(`(b) ch1 d1 first open not blocked (${lang})`, r.p1 === 0, JSON.stringify(r));
    tag(`(b) ch1 d2 open still allowed under cap (${lang})`, r.p2 === 0, JSON.stringify(r));
    tag(`(b) ch1 completions bump counter to 2 (${lang})`, r.capAfterTwo && r.capAfterTwo.count === 2, JSON.stringify(r));
    const expectedHeadline = (lang === 'en')
      ? "You've reached today's 2 free ideas."
      : "הגעת ל2 הרעיונות החינמיים של היום.";
    tag(`(a) 3rd ch1 open fires daily_limit paywall (${lang})`,
        r.p3.count === 1 && r.p3.source === 'daily_limit' && r.p3.headline === expectedHeadline,
        JSON.stringify(r.p3));
    await h.ctx.close();
  }

  // (a-cross) — 1 ch1 completion + 1 ch2 completion → 3rd (any chapter)
  // triggers daily_limit. Proves the counter is a total across chapters.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      const _spCalls = [];
      window.showPaywall = function (opts) { _spCalls.push(opts); };
      window.goHome = function () {};
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: null, count: 0 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      _commitDialogueCompletion('philosophy', 1, 1, 'normal');
      _commitDialogueCompletion('philosophy', 2, 1, 'normal');
      const capCross = JSON.parse(JSON.stringify(state.dailyCap));
      _spCalls.length = 0;
      openReader(3, 1, { entry: 'test' });
      return { capCross, cross3: { count: _spCalls.length, source: _spCalls[0] && _spCalls[0].source } };
    });
    tag(`(a-cross) ch1 + ch2 completions bump counter to 2 (${lang})`, r.capCross.count === 2, JSON.stringify(r));
    tag(`(a-cross) 3rd open in a different chapter fires daily_limit (${lang})`,
        r.cross3.count === 1 && r.cross3.source === 'daily_limit', JSON.stringify(r.cross3));
    await h.ctx.close();
  }

  // (c) Re-opening / re-committing an already-completed ch1 dialogue
  //     never fires the paywall and never bumps the counter.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      const _spCalls = [];
      window.showPaywall = function (opts) { _spCalls.push(opts); };
      window.goHome = function () {};
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: null, count: 0 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      _commitDialogueCompletion('philosophy', 1, 1, 'normal');
      _commitDialogueCompletion('philosophy', 1, 2, 'normal');
      const capBefore = JSON.parse(JSON.stringify(state.dailyCap));
      // Re-open the ch1 d1 dialogue the user already completed. Must
      // not fire paywall AND the counter must not bump even on a
      // re-commit attempt.
      _spCalls.length = 0;
      openReader(1, 1, { entry: 'test' });
      const paywallsAfterReopen = _spCalls.length;
      const commit = _commitDialogueCompletion('philosophy', 1, 1, 'normal');
      const capAfter = JSON.parse(JSON.stringify(state.dailyCap));
      return { capBefore, capAfter, paywallsAfterReopen, commitOk: commit.committed };
    });
    tag(`(c) re-open completed ch1 d1 is not blocked (${lang})`, r.paywallsAfterReopen === 0, JSON.stringify(r));
    tag(`(c) re-completion does not bump counter (${lang})`,
        r.capBefore.count === 2 && r.capAfter.count === 2 && r.commitOk === false, JSON.stringify(r));
    await h.ctx.close();
  }

  // (d) Day 0 preamble guard is defensive. Current regular-chapter
  //     content doesn't ship any day with id=0 (ch1..ch7 all start at
  //     day 1; only bonus chapters have a day 0, which is premium-
  //     gated separately). The guard still matters for any future
  //     content that reintroduces day-0 thinker-intros, so we inject
  //     one into ch1's days[] on the fly and drive openReader +
  //     _commitDialogueCompletion through it with the cap exhausted.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      const _spCalls = [];
      window.showPaywall = function (opts) { _spCalls.push(opts); };
      window.goHome = function () {};
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count: 2 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      // Inject a synthetic day 0 into ch1.
      const ch1 = getW('philosophy').find(w => w && w.id === 1);
      const day0Existed = ch1.days.some(d => d && d.id === 0);
      if (!day0Existed) {
        ch1.days.unshift({ id: 0, title: 'preamble', titleEn: 'preamble', sections: [] });
      }
      _spCalls.length = 0;
      openReader(1, 0, { entry: 'test' });
      const day0Paywalls = _spCalls.length;
      const capBeforeTry = JSON.parse(JSON.stringify(state.dailyCap));
      _commitDialogueCompletion('philosophy', 1, 0, 'normal');
      const capAfterTry = JSON.parse(JSON.stringify(state.dailyCap));
      return { day0Paywalls, capBeforeTry, capAfterTry };
    });
    tag(`(d) day-0 open never blocked even at cap (${lang})`,
        r.day0Paywalls === 0, JSON.stringify(r));
    tag(`(d) day-0 commit never bumps counter (${lang})`,
        r.capBeforeTry.count === r.capAfterTry.count, JSON.stringify(r));
    await h.ctx.close();
  }

  // (e) Premium is never blocked.
  {
    const h = await newPage({ premium: true, lang });
    const r = await h.page.evaluate(() => {
      const _spCalls = [];
      window.showPaywall = function (opts) { _spCalls.push(opts); };
      window.goHome = function () {};
      state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count: 99 };
      state.completedDays = {};
      _spCalls.length = 0;
      openReader(1, 1, { entry: 'test' });
      openReader(2, 1, { entry: 'test' });
      openReader(3, 2, { entry: 'test' });
      openReader('bonus2', 0, { entry: 'test' });
      const remaining = _dailyCapRemaining();
      return { paywallsFired: _spCalls.length, remaining };
    });
    tag(`(e) premium never blocked (regular + bonus, cap=99) (${lang})`,
        r.paywallsFired === 0 && r.remaining === Infinity, JSON.stringify(r));
    await h.ctx.close();
  }

  // (f) Counter resets when the local date changes.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      state.isPaid = false; state.grandfathered = false;
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      const yesterday = (() => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return d.toLocaleDateString('en-CA');
      })();
      state.dailyCap = { date: yesterday, count: 2 };
      const remBefore = _dailyCapRemaining();
      _dailyCapBump();
      return { remBefore, dailyCapAfterBump: state.dailyCap };
    });
    tag(`(f) stale date → remaining resets to cap on read (${lang})`, r.remBefore === 2, JSON.stringify(r));
    tag(`(f) bump resets stale date AND re-counts from 1 (${lang})`,
        r.dailyCapAfterBump && r.dailyCapAfterBump.count === 1, JSON.stringify(r));
    await h.ctx.close();
  }

  // (g) Bonus chapter still paywalled for free; bonus attempt never
  //     bumps the counter.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      const _spCalls = [];
      window.showPaywall = function (opts) { _spCalls.push(opts); };
      window.goHome = function () {};
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: null, count: 0 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      _spCalls.length = 0;
      openReader('bonus2', 0, { entry: 'test' });
      const canAccessBonus = canAccessWeek('philosophy', 'bonus2');
      return {
        paywallSource: _spCalls[0] && _spCalls[0].source,
        canAccessBonus,
        capAfter: JSON.parse(JSON.stringify(state.dailyCap)),
      };
    });
    tag(`(g) bonus chapter still gated by paywall for free (${lang})`,
        r.canAccessBonus === false && r.paywallSource === 'lesson-tap', JSON.stringify(r));
    tag(`(g) bonus attempt did NOT bump counter (${lang})`, r.capAfter.count === 0, JSON.stringify(r));
    await h.ctx.close();
  }
}

// End-of-reader "next" path — 1 ch1 completion primed, open + complete
// a ch1 d2, then tap next. Because ch1 now counts, the 2nd completion
// lands count=2 and the subsequent next-dialogue openReader must fire
// the daily_limit paywall.
{
  const h = await newPage({ premium: false, lang: 'en' });
  const r = await h.page.evaluate(() => {
    const _spCalls = [];
    window.showPaywall = function (opts) { _spCalls.push(opts); };
    window.goHome = function () {};
    state.isPaid = false; state.grandfathered = false; state.subscription = null;
    state.subscriptionOptimistic = null;
    state.completedDays = state.completedDays || {};
    state.completedDays[dayKey(1, 1, 'philosophy')] = true;
    state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count: 1 };
    try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
    _spCalls.length = 0;
    openReader(1, 2, { entry: 'test' });
    const afterOpen = { paywalls: _spCalls.length, cap: JSON.parse(JSON.stringify(state.dailyCap)) };
    state.currentWeek = 1; state.currentDay = 2;
    const commit = _commitDialogueCompletion('philosophy', 1, 2, 'normal');
    const afterCommit = { committed: commit.committed, cap: JSON.parse(JSON.stringify(state.dailyCap)) };
    const next = getNextLessonInfo();
    _spCalls.length = 0;
    if (next.hasNext) openReader(next.weekId, next.dayId, { entry: 'reveal_next' });
    const afterNext = {
      hasNext: next.hasNext,
      next: next.hasNext ? { week: next.weekId, day: next.dayId } : null,
      paywalls: _spCalls.length,
      source:  _spCalls[0] && _spCalls[0].source,
      headline:_spCalls[0] && _spCalls[0].contextHeadline,
    };
    return { afterOpen, afterCommit, afterNext };
  });
  tag(`end-of-reader: opening ch1 d2 under cap doesn't fire paywall`, r.afterOpen.paywalls === 0, JSON.stringify(r.afterOpen));
  tag(`end-of-reader: ch1 completion bumps cap 1→2`,
      r.afterCommit.committed === true && r.afterCommit.cap.count === 2, JSON.stringify(r.afterCommit));
  tag(`end-of-reader: tap "next" after cap-exhausting ch1 commit fires daily_limit`,
      r.afterNext.hasNext === true && r.afterNext.paywalls === 1 && r.afterNext.source === 'daily_limit',
      JSON.stringify(r.afterNext));
  await h.ctx.close();
}

await runCase('en');
await runCase('he');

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
