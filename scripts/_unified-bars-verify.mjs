// Verifier: bbox parity of the top bar across all 5 tabs × 2 widths ×
// 2 langs; identical computed pill icon/label colors on every screen;
// scroll-to-top bbox doesn't intersect the floating nav bbox. Captures
// indicator-slide frames + a home-scrolled-with-arrow shot. All PNG
// output lands in ~/Downloads/unified_bars_shots/.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const OUT = `${process.env.HOME}/Downloads/unified_bars_shots`;
await mkdir(OUT, { recursive: true });
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const srv = await new Promise(r => { const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}}); s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})); });
const browser = await webkit.launch({ headless: true });

async function open(width, lang) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((l) => {
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({ installed:false, supported:true })} } };
    try { localStorage.clear(); } catch(_) {}
    localStorage.setItem('corpus_onboarding_done','1');
    localStorage.setItem('corpus_walkthrough_done','1');
    localStorage.setItem('corpus_subject', 'philosophy');
    localStorage.setItem('corpus_lang', l);
    localStorage.setItem('corpus_state', JSON.stringify({
      v:3, subject:'philosophy', lang:l,
      completedDays:{ 'philosophy-1-0': true },
      currentScreen:'home', isPaid:false,
      dailyStreak:12, xp:240, activeDates:[],
      bonusUnlockShown: { philosophy:true, economics:true, psychology:true },
      pendingCelebrations: [],
      bonusNewBadge: { bonus3: { firstShownAt:0, dismissed:false } },
    }));
  }, lang);
  await page.goto(`http://127.0.0.1:${srv.port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => document.getElementById('bnav-home') && getComputedStyle(document.getElementById('screen-home')).display !== 'none', { timeout: 15000 });
  await page.addStyleTag({ content: `:root { --safe-top: 48px; --safe-bottom: 34px; }` });
  return { ctx, page };
}

const screens = ['home', 'bonus-library', 'streak', 'pantheon', 'profile'];
const launchers = {
  'home': 'goHome',
  'bonus-library': 'showBonusLibraryScreen',
  'streak': 'showStreakScreen',
  'pantheon': 'showPantheonScreen',
  'profile': 'showProfileScreen',
};

// 1) Bbox + color parity.
const bboxLog = [];
const colorLog = [];
for (const lang of ['en','he']) {
  for (const width of [375, 393]) {
    const per = {};
    const perColor = {};
    for (const s of screens) {
      const { ctx, page } = await open(width, lang);
      await page.evaluate(fn => { try { window[fn](); } catch(_){} }, launchers[s]);
      await page.evaluate(() => {
        document.documentElement.style.setProperty('--safe-top', '48px');
        document.documentElement.style.setProperty('--safe-bottom', '34px');
      });
      // Wait LONG enough that goHome's own auto-scroll-to-next-up
      // async fires, then reset to 0 so getBoundingClientRect on the
      // fixed top bar reports viewport coords, not visual-viewport.
      await page.waitForTimeout(900);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      const meas = await page.evaluate(() => {
        const items = Array.from(document.querySelectorAll('#corpus-topbar > *'));
        const tb = document.getElementById('corpus-topbar');
        const tbRect = tb.getBoundingClientRect();
        const dbg = {
          safeTop: getComputedStyle(document.documentElement).getPropertyValue('--safe-top'),
          tbPadding: getComputedStyle(tb).padding,
          tbTop: Math.round(tbRect.top),
          tbHeight: Math.round(tbRect.height),
          bodyClass: document.body.className,
          winScrollY: window.scrollY,
        };
        return { meas: items.map(el => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }), dbg };
      });
      console.log('DBG', lang, width, s, JSON.stringify(meas.dbg));
      per[s] = meas.meas;
      const pillColor = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('.bottom-nav-btn'));
        return btns.map(b => {
          const svg = b.querySelector('svg');
          const lbl = b.querySelector('.corpus-nav-lbl');
          return {
            id: b.id,
            active: b.classList.contains('active'),
            btnColor: getComputedStyle(b).color,
            svgColor: svg ? getComputedStyle(svg).color : '',
            lblColor: lbl ? getComputedStyle(lbl).color : '',
          };
        });
      });
      perColor[s] = pillColor;
      await page.screenshot({ path: `${OUT}/${s}_${width}_${lang}.png` });
      await ctx.close();
    }
    // Compare against home as the reference.
    const ref = per['home'];
    for (const s of screens) {
      if (s === 'home') continue;
      for (let i = 0; i < 5; i++) {
        const a = ref[i], b = per[s][i];
        const diff = Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1]), Math.abs(a[2]-b[2]), Math.abs(a[3]-b[3]));
        bboxLog.push({ lang, width, screen: s, item: i, diff, a, b });
      }
    }
    // Color parity: same tab's inactive/active color must match across screens.
    // Compare inactive colors for Streak/Thinkers/You across all screens.
    const refColors = perColor['home'];
    for (const s of screens) {
      if (s === 'home') continue;
      for (let i = 0; i < refColors.length; i++) {
        const a = refColors[i], b = perColor[s][i];
        // When a button is active on one screen but not another, skip —
        // we compare inactive-vs-inactive AND active-vs-active below.
        if (a.active !== b.active) continue;
        colorLog.push({
          lang, width, screen: s, btn: a.id,
          sameSvg: a.svgColor === b.svgColor,
          sameLbl: a.lblColor === b.lblColor,
          sameBtn: a.btnColor === b.btnColor,
          a, b,
        });
      }
    }
  }
}

// 2) Scroll-to-top intersection check — scroll home to reveal #hv-jump,
// measure its rect vs .corpus-navw's rect at 375 EN.
let arrowCheck = null;
{
  const { ctx, page } = await open(375, 'en');
  await page.evaluate(() => {
    // Simulate a scroll by instantiating completed state so #hv-jump
    // appears. #hv-jump only paints when a next-up node exists above the
    // fold. For the verifier we force-show it and measure geometry.
    const btn = document.getElementById('hv-jump');
    if (btn) btn.style.display = 'flex';
    window.scrollTo(0, 400);
  });
  await page.waitForTimeout(400);
  const geo = await page.evaluate(() => {
    const btn = document.getElementById('hv-jump');
    const nav = document.querySelector('.corpus-navw');
    if (!btn || !nav) return null;
    const b = btn.getBoundingClientRect(), n = nav.getBoundingClientRect();
    const intersect = !(b.right < n.left || b.left > n.right || b.bottom < n.top || b.top > n.bottom);
    return { btn: {l:b.left,t:b.top,r:b.right,b:b.bottom}, nav:{l:n.left,t:n.top,r:n.right,b:n.bottom}, intersect };
  });
  arrowCheck = geo;
  if (geo) {
    await page.screenshot({ path: `${OUT}/home_scrolled_arrow_en.png` });
  }
  await ctx.close();
}

// 3) Indicator slide frames — home → streak → thinkers → you → brain.
{
  const { ctx, page } = await open(375, 'en');
  const seq = ['bnav-home', 'bnav-streak', 'bnav-pantheon', 'bnav-profile', 'bnav-bonus'];
  for (let i = 0; i < seq.length; i++) {
    await page.evaluate(id => { const el = document.getElementById(id); if (el) el.click(); }, seq[i]);
    // Capture mid-transition at 100ms, 200ms, 380ms for a slide feel.
    await page.waitForTimeout(80);
    await page.screenshot({ path: `${OUT}/slide_${i}a_${seq[i]}.png`, clip: { x: 0, y: 700, width: 375, height: 140 } });
    await page.waitForTimeout(180);
    await page.screenshot({ path: `${OUT}/slide_${i}b_${seq[i]}.png`, clip: { x: 0, y: 700, width: 375, height: 140 } });
    await page.waitForTimeout(220);
    await page.screenshot({ path: `${OUT}/slide_${i}c_${seq[i]}.png`, clip: { x: 0, y: 700, width: 375, height: 140 } });
  }
  await ctx.close();
}

// Report
const bboxFails = bboxLog.filter(r => r.diff > 1);
const colorFails = colorLog.filter(r => !(r.sameSvg && r.sameLbl && r.sameBtn));
console.log('bbox parity:', bboxFails.length ? 'FAIL' : 'OK', `(${bboxLog.length} pairs checked)`);
if (bboxFails.length) { console.log('FAILS:'); for (const f of bboxFails.slice(0, 20)) console.log(' ', JSON.stringify(f)); }
console.log('color parity:', colorFails.length ? 'FAIL' : 'OK', `(${colorLog.length} pairs checked)`);
if (colorFails.length) { console.log('FAILS:'); for (const f of colorFails.slice(0, 10)) console.log(' ', JSON.stringify(f)); }
console.log('scroll-to-top × bottom-bar intersect:', arrowCheck && arrowCheck.intersect ? 'FAIL' : 'OK');
if (arrowCheck) console.log('  ', JSON.stringify(arrowCheck));

// 4) Content-under-topbar gap parity — the first child the user can
// see on each screen must sit at the same pixel offset below the top
// bar (±2px tolerance). Catches the "double-padding" regression.
const gapLog = [];
for (const lang of ['en','he']) {
  for (const width of [375, 393]) {
    const gaps = {};
    for (const s of screens) {
      const { ctx, page } = await open(width, lang);
      await page.evaluate(fn => { try { window[fn](); } catch(_){} }, launchers[s]);
      await page.evaluate(() => {
        document.documentElement.style.setProperty('--safe-top','48px');
        document.documentElement.style.setProperty('--safe-bottom','34px');
      });
      await page.waitForTimeout(800);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      const g = await page.evaluate((sid) => {
        const tb = document.getElementById('corpus-topbar');
        const screen = document.getElementById('screen-' + sid);
        const tbBottom = tb.getBoundingClientRect().bottom;
        // "First content element" = first visible descendant with a
        // meaningful bounding box that isn't the header itself.
        function firstPaintable(el) {
          for (const child of el.children) {
            const cs = getComputedStyle(child);
            if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            const r = child.getBoundingClientRect();
            if (r.height > 0 && r.width > 0 && r.top >= tbBottom - 1) return child;
            const inner = firstPaintable(child);
            if (inner) return inner;
          }
          return null;
        }
        const first = firstPaintable(screen);
        if (!first) return { tbBottom, firstTop: null, gap: null, tag: null };
        const r = first.getBoundingClientRect();
        return { tbBottom: Math.round(tbBottom), firstTop: Math.round(r.top), gap: Math.round(r.top - tbBottom), tag: first.tagName+'#'+first.id+'.'+first.className.split(' ')[0] };
      }, s === 'bonus-library' ? 'bonus-library' : s);
      gaps[s] = g;
      await ctx.close();
    }
    const refGap = gaps['home'] && gaps['home'].gap;
    for (const s of screens) {
      if (s === 'home') continue;
      const g = gaps[s] && gaps[s].gap;
      const ok = refGap != null && g != null && Math.abs(g - refGap) <= 2;
      gapLog.push({ lang, width, screen: s, gap: g, refGap, tag: gaps[s] && gaps[s].tag, ok });
    }
  }
}
const gapFails = gapLog.filter(r => !r.ok);
console.log('content-gap parity:', gapFails.length ? 'FAIL' : 'OK', `(${gapLog.length} pairs checked)`);
if (gapFails.length) { for (const f of gapFails.slice(0, 8)) console.log(' ', JSON.stringify(f)); }

// 5) Bulb-tap opens the sheet from every screen.
const bulbLog = [];
for (const s of screens) {
  const { ctx, page } = await open(375, 'en');
  await page.evaluate(fn => { try { window[fn](); } catch(_){} }, launchers[s]);
  await page.waitForTimeout(600);
  const opened = await page.evaluate(() => {
    try { _cbOpenSheet('verifier'); } catch(_){}
    const sheet = document.getElementById('cb-sheet');
    return sheet && sheet.classList.contains('open');
  });
  const barHidden = await page.evaluate(() => document.body.classList.contains('sheet-open'));
  bulbLog.push({ screen: s, opened, barHidden });
  await ctx.close();
}
const bulbFails = bulbLog.filter(r => !r.opened || !r.barHidden);
console.log('bulb opens sheet on every screen:', bulbFails.length ? 'FAIL' : 'OK');
for (const b of bulbLog) console.log(' ', JSON.stringify(b));

// 6) Sheet locks background scroll on the active screen's scroller.
let lockCheck = null;
{
  const { ctx, page } = await open(375, 'en');
  await page.evaluate(() => showProfileScreen());
  await page.waitForTimeout(500);
  const before = await page.evaluate(() => {
    const sc = document.querySelector('#screen-profile .scroll-content') || document.documentElement;
    sc.scrollTop = 120; return sc.scrollTop;
  });
  await page.evaluate(() => _cbOpenSheet('verifier'));
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => {
    const sc = document.querySelector('#screen-profile .scroll-content') || document.documentElement;
    // Try to scroll the background while the sheet is up.
    try { sc.scrollTop = 500; } catch (_){}
    try { window.scrollTo(0, 500); } catch (_){}
    return { scScroll: sc.scrollTop, winScroll: window.scrollY, locked: document.body.style.position };
  });
  lockCheck = { before, after };
  await ctx.close();
}
console.log('scroll lock while sheet open:', lockCheck && lockCheck.after && (lockCheck.after.locked === 'fixed' || lockCheck.after.scScroll === lockCheck.before) ? 'OK' : 'FAIL');
console.log('  ', JSON.stringify(lockCheck));

// 7) Capture extra shots for the user review.
for (const lang of ['en','he']) {
  for (const width of [375, 393]) {
    for (const s of screens) {
      const { ctx, page } = await open(width, lang);
      await page.evaluate(fn => { try { window[fn](); } catch(_){} }, launchers[s]);
      await page.evaluate(() => { document.documentElement.style.setProperty('--safe-top','48px'); document.documentElement.style.setProperty('--safe-bottom','34px'); });
      await page.waitForTimeout(700);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(150);
      // Top-of-screen crop (0..320) to show content directly under the bar.
      await page.screenshot({ path: `${OUT}/top_${s}_${width}_${lang}.png`, clip: { x: 0, y: 0, width, height: 340 } });
      await ctx.close();
    }
  }
}

// Bulb sheet opened from Bonus and from Thinkers (375 EN).
for (const [tab, go] of [['bonus', 'showBonusLibraryScreen'], ['thinkers', 'showPantheonScreen']]) {
  const { ctx, page } = await open(375, 'en');
  await page.evaluate(fn => window[fn](), go);
  await page.waitForTimeout(500);
  await page.evaluate(() => _cbOpenSheet('verifier'));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/sheet_from_${tab}_375_en.png`, fullPage: false });
  await ctx.close();
}
// Sheet with bar hidden — full view 375 EN.
{
  const { ctx, page } = await open(375, 'en');
  await page.evaluate(() => _cbOpenSheet('verifier'));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/sheet_bar_hidden_375_en.png`, fullPage: false });
  await ctx.close();
}

await browser.close();
await new Promise(r => srv.s.close(r));
console.log('done →', OUT);
