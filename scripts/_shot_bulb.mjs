// Screenshot sweep for commit 1 of the bulb mechanic (after the
// 2026-11-29 redraw: flat Duolingo-style bulb, inline reader header,
// bottom sheet, fading text-size capsule).
//
// Shots:
//   - Top bar @ 393 EN + HE, bulb visible (non-overlapping sign-in).
//   - Reader header full + low EN + HE (single-row).
//   - Bottom sheet free + premium EN + HE.
//   - Text-size capsule active + faded EN + HE.
import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
const WWW = '/Users/omeroth/CORPUS/www';
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json'};
const s = createServer(async(req,res)=>{try{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const abs=join(WWW,p);res.writeHead(200,{'Content-Type':MIME[extname(abs)]||'application/octet-stream'});res.end(await readFile(abs));}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}});
await new Promise(r=>s.listen(0,'127.0.0.1',r));
const port = s.address().port;
const browser = await webkit.launch({ headless:true });

async function newPage({ lang = 'en', width = 393, premium = false } = {}) {
  const ctx = await browser.newContext({ viewport:{width,height:852}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  await ctx.addInitScript(({lang, premium}) => {
    window.__CORPUS_DEBUG_BUILD = true;
    window.posthog = { capture:()=>{}, identify:()=>{}, reset:()=>{}, register:()=>{}, people:{set:()=>{}}, onFeatureFlags:()=>{}, isFeatureEnabled:()=>false, getFeatureFlag:()=>undefined };
    window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({installed:false,supported:true})}, LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),schedule:async()=>({notifications:[]}),cancel:async()=>({}),getPending:async()=>({notifications:[]})}}};
    try{localStorage.setItem('corpus_onboarding_done','1');localStorage.setItem('corpus_lang',lang);}catch(_){}
    if (premium) { try{localStorage.setItem('_corpus_dev_premium','1');}catch(_){} }
  }, {lang, premium});
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil:'load' });
  await page.waitForFunction(() => typeof _bulbLevel === 'function' && typeof renderHome === 'function' && typeof _cbOpenSheet === 'function');
  return { ctx, page };
}

// Top bar @ 393 and 375, EN + HE, bulb at ~0.7 — visible, no overlap.
for (const lang of ['en', 'he']) {
  for (const width of [393, 375]) {
    const { ctx, page } = await newPage({ lang, width });
    await page.evaluate((lang) => {
      state.isPaid = false; state.grandfathered = false; state.bulb = { level: 0.7, updatedAt: new Date().toISOString() };
      setAppLang(lang);
      if (typeof setSubject === 'function') setSubject('philosophy');
      renderHome(); showScreen('home');
      const signin = document.getElementById('topbar-signin-btn');
      if (signin) signin.style.display = 'inline-flex';
    }, lang);
    await page.waitForTimeout(500);
    const out = `/tmp/shot_bulb_topbar_${lang}_${width}.png`;
    await page.screenshot({ path: out, fullPage: false, clip: { x:0, y:0, width, height: 120 } });
    console.log(`topbar ${lang} @ ${width} → ${out}`);
    await ctx.close();
  }
}

// Bottom sheet — free EN + HE (level 0.4) and premium EN + HE.
for (const premium of [false, true]) {
  for (const lang of ['en', 'he']) {
    const { ctx, page } = await newPage({ lang, premium });
    await page.evaluate((args) => {
      state.isPaid = !!args.premium; state.bulb = { level: 0.4, updatedAt: new Date().toISOString() };
      setAppLang(args.lang);
      if (typeof setSubject === 'function') setSubject('philosophy');
      renderHome(); showScreen('home');
      _cbOpenSheet('topbar');
    }, { premium, lang });
    await page.waitForTimeout(700);
    const label = premium ? 'premium' : 'free';
    const out = `/tmp/shot_bulb_sheet_${label}_${lang}.png`;
    await page.screenshot({ path: out, fullPage: false });
    console.log(`sheet ${label} ${lang} → ${out}`);
    await ctx.close();
  }
}

// Reader header — full (level 0.7, EN + HE) and low (level 0.1 — bulb
// turns red, "almost out" bar shows above Continue).
for (const stateName of ['full', 'low']) {
  for (const lang of ['en', 'he']) {
    const { ctx, page } = await newPage({ lang });
    const level = stateName === 'full' ? 0.7 : 0.1;
    await page.evaluate((args) => {
      state.isPaid = false; state.bulb = { level: args.level, updatedAt: new Date().toISOString() };
      state.completedDays = {};
      setAppLang(args.lang);
      if (typeof setSubject === 'function') setSubject('philosophy');
      renderHome();
      window.showPaywall = () => {}; window.goHome = () => {};
      openReader(1, 1, { entry: 'test' });
    }, { lang, level });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      try { _closeThinkerIntro(); } catch(_){}
      state.currentSection = 1; renderReader();
      try { _cbRenderReaderBulb(); } catch(_){}
    });
    await page.waitForTimeout(700);
    const out = `/tmp/shot_bulb_reader_${stateName}_${lang}.png`;
    await page.screenshot({ path: out, fullPage: false });
    console.log(`reader ${stateName} ${lang} → ${out}`);
    await ctx.close();
  }
}

// Text-size capsule — active (just opened) and faded (after 2.2s).
for (const stateName of ['active', 'faded']) {
  for (const lang of ['en', 'he']) {
    const { ctx, page } = await newPage({ lang, width: 375 });
    await page.evaluate((args) => {
      state.isPaid = false; state.bulb = { level: 0.7, updatedAt: new Date().toISOString() };
      state.completedDays = {};
      setAppLang(args.lang);
      if (typeof setSubject === 'function') setSubject('philosophy');
      renderHome();
      window.showPaywall = () => {}; window.goHome = () => {};
      openReader(1, 1, { entry: 'test' });
    }, { lang });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      try { _closeThinkerIntro(); } catch(_){}
      state.currentSection = 1; renderReader();
    });
    if (stateName === 'faded') {
      await page.waitForTimeout(2400);  // past the 2s fade timer
    } else {
      await page.evaluate(() => _cbTsWake());
      await page.waitForTimeout(100);
    }
    const out = `/tmp/shot_bulb_capsule_${stateName}_${lang}.png`;
    await page.screenshot({ path: out, fullPage: false });
    console.log(`capsule ${stateName} ${lang} → ${out}`);
    await ctx.close();
  }
}

// Lilac paywall — 3 subjects × eligible/not × EN/HE = 12 shots.
for (const subject of ['philosophy', 'economics', 'psychology']) {
  for (const eligible of [true, false]) {
    for (const lang of ['en', 'he']) {
      const ctx = await browser.newContext({ viewport:{width:393,height:852}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
      await ctx.addInitScript(({lang}) => {
        window.__CORPUS_DEBUG_BUILD = true;
        window.posthog = { capture:()=>{}, identify:()=>{}, reset:()=>{}, register:()=>{}, people:{set:()=>{}}, onFeatureFlags:()=>{}, isFeatureEnabled:()=>false, getFeatureFlag:()=>undefined };
        window.Capacitor = { isNativePlatform:()=>true, getPlatform:()=>'ios', Plugins:{ Haptics:{impact:async()=>({})}, SplashScreen:{hide:async()=>({})}, App:{addListener:()=>({remove:()=>{}})}, Preferences:{get:async()=>({})}, StatusBar:{setStyle:async()=>({})}, CorpusWidgetBridge:{isWidgetInstalled:async()=>({installed:false,supported:true})}, LocalNotifications:{checkPermissions:async()=>({display:'granted'}),requestPermissions:async()=>({display:'granted'}),schedule:async()=>({notifications:[]}),cancel:async()=>({}),getPending:async()=>({notifications:[]})}}};
        try{localStorage.setItem('corpus_onboarding_done','1');localStorage.setItem('corpus_lang',lang);}catch(_){}
      }, {lang});
      const page = await ctx.newPage();
      await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil:'load' });
      await page.waitForFunction(() => typeof _bulbShowPaywall === 'function');
      await page.evaluate((args) => {
        state.isPaid = false; state.bulb = { level: 0, updatedAt: new Date().toISOString() };
        state.completedDays = {};
        if (typeof setSubject === 'function') setSubject(args.subject);
        setAppLang(args.lang);
        _debugBulbEligible(args.eligible);
        const mkPkg = (id, type, priceStr, priceNum, hasFree) => ({
          identifier: id, packageType: type,
          product: { identifier: id, priceString: priceStr, price: priceNum, currencyCode: 'USD',
                     introPrice: hasFree ? { price: 0 } : null },
        });
        _rcOfferingTrial = { identifier: 'trial', availablePackages: [
          mkPkg('$rc_annual','ANNUAL','$89.99',89.99,true),
          mkPkg('$rc_monthly','MONTHLY','$12.99',12.99,false),
        ]};
        _rcOfferingStandard = { identifier: 'standard', availablePackages: [
          mkPkg('$rc_annual','ANNUAL','$89.99',89.99,false),
          mkPkg('$rc_monthly','MONTHLY','$12.99',12.99,false),
        ]};
        renderHome(); showScreen('home');
        _bulbShowPaywall({ variant: 'empty_mid', subject: args.subject, weekId: 1, dayId: 2 });
      }, { subject, lang, eligible });
      await page.waitForTimeout(700);
      const out = `/tmp/shot_paywall_${subject}_${eligible?'elig':'inel'}_${lang}.png`;
      await page.screenshot({ path: out, fullPage: false });
      console.log(`paywall ${subject} ${eligible?'elig':'inel'} ${lang} → ${out}`);
      await ctx.close();
    }
  }
}

await browser.close();
s.close();
