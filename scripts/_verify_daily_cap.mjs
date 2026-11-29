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

// ─── Bulbs + daily_limit paywall + mid-chapter paywall removal ────────
async function runBulbBattery(lang) {
  console.log(`\n=== bulbs lang=${lang} ===`);
  // (h) Bulbs render 2 → 1 → 0 as free user completes two ch1 dialogues.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(async () => {
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: null, count: 0 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      _cbRenderBulbPill();
      const pill = document.getElementById('cb-bulb-pill');
      const two = { on: pill.querySelectorAll('.cb-bulb.on').length,
                    off: pill.querySelectorAll('.cb-bulb.off').length,
                    visible: document.documentElement.classList.contains('cb-has-bulbs') };
      _commitDialogueCompletion('philosophy', 1, 1, 'normal');
      _cbRenderBulbPill();
      const one = { on: pill.querySelectorAll('.cb-bulb.on').length,
                    off: pill.querySelectorAll('.cb-bulb.off').length };
      _commitDialogueCompletion('philosophy', 1, 2, 'normal');
      _cbRenderBulbPill();
      const zero = { on: pill.querySelectorAll('.cb-bulb.on').length,
                     off: pill.querySelectorAll('.cb-bulb.off').length };
      return { two, one, zero };
    });
    tag(`(h) 2 bulbs lit on fresh free user (${lang})`,
        r.two.visible === true && r.two.on === 2 && r.two.off === 0, JSON.stringify(r));
    tag(`(h) 1 bulb lit after 1 completion (${lang})`,
        r.one.on === 1 && r.one.off === 1, JSON.stringify(r));
    tag(`(h) 0 bulbs lit after 2 completions (${lang})`,
        r.zero.on === 0 && r.zero.off === 2, JSON.stringify(r));
    await h.ctx.close();
  }
  // (i) Premium hides the pill entirely.
  {
    const h = await newPage({ premium: true, lang });
    const r = await h.page.evaluate(() => {
      _cbRenderBulbPill();
      return {
        hasCls: document.documentElement.classList.contains('cb-has-bulbs'),
        pillInner: document.getElementById('cb-bulb-pill').innerHTML.length,
      };
    });
    tag(`(i) premium hides bulb pill (${lang})`,
        r.hasCls === false && r.pillInner === 0, JSON.stringify(r));
    await h.ctx.close();
  }
  // (j) New-day relight: yesterday had count=2, today renders 2 bulbs on.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(async () => {
      state.isPaid = false; state.grandfathered = false;
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      const yesterday = (() => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return d.toLocaleDateString('en-CA');
      })();
      state.dailyCap = { date: yesterday, count: 2 };
      // First render stamps the "last rendered" ledger using
      // _dailyCapRemaining(), which already returns 2 (stale date
      // zeroes the count). So we seed _cbLastRendered manually to the
      // exhausted-yesterday state and then call render — this is the
      // boot-after-midnight path.
      _cbLastRendered = { date: yesterday, remaining: 0 };
      const pill = document.getElementById('cb-bulb-pill');
      // Put the pill in the yesterday-exhausted state (two off bulbs).
      pill.innerHTML = '';
      for (let i = 0; i < 2; i++) {
        const s = document.createElement('span');
        s.className = 'cb-bulb off';
        pill.appendChild(s);
      }
      _cbRenderBulbPill();
      // Relight is staggered via setTimeout(fn, 0) then setTimeout(fn, 450).
      // Wait a tick so the first slot's .waking + .on land before we read.
      await new Promise(r => setTimeout(r, 50));
      const slots = pill.querySelectorAll('.cb-bulb');
      return {
        slot0Wake: slots[0].classList.contains('waking') || slots[0].classList.contains('on'),
        slotCount: slots.length,
        remaining: _dailyCapRemaining(),
      };
    });
    tag(`(j) new-day relight kicks off first bulb (${lang})`,
        r.slot0Wake === true && r.slotCount === 2 && r.remaining === 2, JSON.stringify(r));
    await h.ctx.close();
  }
  // (k) daily_limit paywall carries .paywall-dc + bulbs + countdown.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count: 2 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      // Force BF off so we take the default renderer (dc-header is
      // only attached outside BF).
      window._isBlackFridayActive = () => false;
      // Suppress the actual navigation side effects.
      window.goHome = function () {};
      openReader(1, 3, { entry: 'test' });
      const modal = document.getElementById('modal-paywall');
      const isDc = modal && modal.classList.contains('paywall-dc');
      const bulbs = document.getElementById('pwv7-dc-bulbs').querySelectorAll('.cb-bulb');
      const cd = document.getElementById('pwv7-dc-countdown').textContent;
      const tom = document.getElementById('pwv7-dc-tomorrow').textContent;
      const headline = document.querySelector('#modal-paywall .paywall-headline').textContent;
      const ben1 = document.getElementById('pwv7-ben-1').textContent;
      const ben2 = document.getElementById('pwv7-ben-2').textContent;
      const ben3 = document.getElementById('pwv7-ben-3').textContent;
      const bensVisible = getComputedStyle(document.querySelector('#modal-paywall .pwv7-ben')).display !== 'none';
      return { isDc, bulbCount: bulbs.length, bulbsOff: Array.from(bulbs).every(b => b.classList.contains('off')),
               countdownHasPrefix: cd.length > 0, tomorrow: tom, headline,
               ben1, ben2, ben3, bensVisible, countdown: cd };
    });
    const expectedHeadline = (lang === 'en')
      ? "You've reached today's 2 free ideas."
      : "הגעת ל2 הרעיונות החינמיים של היום.";
    const expectedTomorrow = (lang === 'en') ? 'Come back tomorrow' : 'חזרו מחר';
    tag(`(k) daily_limit paywall is in dc mode (${lang})`,
        r.isDc === true, JSON.stringify(r));
    tag(`(k) dc paywall shows 2 off bulbs (${lang})`,
        r.bulbCount === 2 && r.bulbsOff === true, JSON.stringify(r));
    tag(`(k) dc paywall shows live countdown (${lang})`,
        r.countdownHasPrefix === true, JSON.stringify(r));
    tag(`(k) dc paywall shows "Come back tomorrow" (${lang})`,
        r.tomorrow === expectedTomorrow, JSON.stringify(r));
    tag(`(k) dc paywall preserves original headline (${lang})`,
        r.headline === expectedHeadline, JSON.stringify(r));
    const expB1 = lang === 'en' ? 'Unlimited dialogues, every day' : 'דיאלוגים ללא הגבלה, כל יום';
    const expB2 = lang === 'en' ? 'Every bonus chapter' : 'כל פרקי הבונוס';
    const expB3 = lang === 'en' ? 'All three subjects' : 'כל שלושת התחומים';
    tag(`(k) dc paywall shows 3 dc benefit rows (${lang})`,
        r.bensVisible && r.ben1 === expB1 && r.ben2 === expB2 && r.ben3 === expB3,
        JSON.stringify(r));
    const prefixEn = 'New ideas in ';
    const prefixHe = 'רעיונות חדשים בעוד ';
    const prefix = lang === 'en' ? prefixEn : prefixHe;
    tag(`(k) dc countdown carries locale prefix (${lang})`,
        r.countdown.startsWith(prefix), JSON.stringify(r));
    await h.ctx.close();
  }
  // (m) HE countdown format: "{h} ש׳ ו-{m} ד׳" (>= 1h) or "{m} ד׳" (< 1h).
  //     EN: "{h}h {m}m" (>= 1h) or "{m}m" (< 1h). Called for both.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      const long  = _cbFmtCountdown((9 * 60 + 34) * 60000, state.lang === 'en');
      const short = _cbFmtCountdown(45 * 60000, state.lang === 'en');
      return { long, short };
    });
    const expectedLong  = lang === 'en' ? '9h 34m' : '9 ש׳ ו-34 ד׳';
    const expectedShort = lang === 'en' ? '45m'    : '45 ד׳';
    tag(`(m) countdown >=1h formats as "${expectedLong}" (${lang})`,
        r.long === expectedLong, JSON.stringify(r));
    tag(`(m) countdown <1h formats as "${expectedShort}" (${lang})`,
        r.short === expectedShort, JSON.stringify(r));
    await h.ctx.close();
  }
  // (n) Topbar layout: bulb pill and the visible sign-in label have
  //     at least 12px of horizontal gap. Verified via
  //     getBoundingClientRect so flex/grid changes that pass
  //     visually but collide at the pixel level still fail here.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(async () => {
      state.isPaid = false; state.grandfathered = false;
      state.dailyCap = { date: new Date().toLocaleDateString('en-CA'), count: 0 };
      state.completedDays = {};
      try { localStorage.removeItem('_corpus_dev_premium'); } catch(_){}
      _cbLastRendered = null;
      renderHome(); showScreen('home');
      // Force the sign-in button visible (production shows it for
      // guests; harness has no auth context so we flip it on).
      const signin = document.getElementById('topbar-signin-btn');
      signin.style.display = 'inline-flex';
      await new Promise(r => setTimeout(r, 100));
      const pillRect = document.getElementById('cb-bulb-pill').getBoundingClientRect();
      const signinRect = signin.getBoundingClientRect();
      // Topbar has direction: ltr so signin is always to the right
      // of the pill in both languages. Gap = signin.left - pill.right.
      const gap = signinRect.left - pillRect.right;
      const bulbs = document.querySelectorAll('#cb-bulb-pill .cb-bulb');
      const bulbHeights = Array.from(bulbs).map(b => Math.round(b.getBoundingClientRect().height));
      return { gap: Math.round(gap), pillRight: Math.round(pillRect.right),
               signinLeft: Math.round(signinRect.left),
               bulbHeights };
    });
    tag(`(n) pill → sign-in gap >= 12px (${lang})`, r.gap >= 12, JSON.stringify(r));
    tag(`(n) bulb visual height matches 30px stat icons (${lang})`,
        r.bulbHeights.every(h => h === 30), JSON.stringify(r));
    await h.ctx.close();
  }
  // (l) ch1-d3 / ch1-d6 completions no longer flag the mid-chapter paywall.
  {
    const h = await newPage({ premium: false, lang });
    const r = await h.page.evaluate(() => {
      state.isPaid = false; state.grandfathered = false; state.subscription = null;
      state.subscriptionOptimistic = null;
      state.dailyCap = { date: null, count: 0 };
      state.completedDays = {};
      _pendingMidChapterPaywall = null;
      _commitDialogueCompletion('philosophy', 1, 3, 'normal');
      const afterD3 = _pendingMidChapterPaywall;
      _commitDialogueCompletion('philosophy', 1, 6, 'normal');
      const afterD6 = _pendingMidChapterPaywall;
      return { afterD3, afterD6 };
    });
    tag(`(l) ch1 d3 completion does not arm mid-chapter paywall (${lang})`,
        r.afterD3 === null, JSON.stringify(r));
    tag(`(l) ch1 d6 completion does not arm mid-chapter paywall (${lang})`,
        r.afterD6 === null, JSON.stringify(r));
    await h.ctx.close();
  }
}
await runBulbBattery('en');
await runBulbBattery('he');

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
