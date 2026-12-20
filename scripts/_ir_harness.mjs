// Reliable harness for landing inside the interactive reader.
// Exports bootPage(subject, lang) → { page, ctx, errors[], open(day, step?) }.
// Boot order:
//   1. Serve www/ on an ephemeral port.
//   2. launch webkit, inject Capacitor stub.
//   3. Load index.html, set localStorage (onboarding_done, subject, lang, _corpus_interactive, corpus_state).
//   4. Reload, wait for #screen-home visible.
//   5. assert typeof _irOpen === 'function' and the chapter data is loaded.
// open(day, step?) runs _debugInteractive(true) then _irOpen(subject, 1, day, {step}),
// waits for #screen-ireader active AND #screen-home display:none, and asserts the
// active view inside the reader has a .view child. Returns true on success.

import { webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png':  'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
};

export function serve(root) {
  return new Promise(r => {
    const s = createServer(async (req, res) => {
      try {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/' || p === '') p = '/index.html';
        res.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream' });
        res.end(await readFile(join(root, p)));
      } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
    });
    s.listen(0, '127.0.0.1', () => r({ s, port: s.address().port }));
  });
}

export async function launchBrowser() {
  return webkit.launch({ headless: true });
}

export async function bootPage(browser, port, { subject, lang }) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await ctx.addInitScript(() => {
    window.Capacitor = {
      isNativePlatform: () => true,
      getPlatform: () => 'ios',
      Plugins: {
        Haptics: { impact: async () => ({}) },
        SplashScreen: { hide: async () => ({}) },
        App: { addListener: () => ({ remove: () => {} }) },
        Preferences: { get: async () => ({}) },
        StatusBar: { setStyle: async () => ({}) },
        CorpusWidgetBridge: { isWidgetInstalled: async () => ({ installed: false, supported: true }) },
      },
    };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('[console] ' + m.text()); });

  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });

  await page.evaluate(({ subject, lang }) => {
    try { localStorage.clear(); } catch {}
    localStorage.setItem('corpus_onboarding_done', '1');
    localStorage.setItem('corpus_subject', subject);
    localStorage.setItem('corpus_lang', lang);
    localStorage.setItem('_corpus_interactive', '1');
    const s = {
      v: 3, subject, lang,
      completedDays: {}, isPaid: true, currentScreen: 'home',
      dailyStreak: 0, activeDates: [], hookAnswers: {},
    };
    localStorage.setItem('corpus_state', JSON.stringify(s));
  }, { subject, lang });

  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(
    () => document.getElementById('screen-home')
       && getComputedStyle(document.getElementById('screen-home')).display !== 'none',
    { timeout: 15000 }
  );
  await page.waitForTimeout(400);

  // Sanity: engine and data loaded
  const sanity = await page.evaluate(() => ({
    hasIR: typeof window._irOpen === 'function',
    hasFlag: typeof window._interactiveEnabled === 'function',
    enabled: !!(window._interactiveEnabled && window._interactiveEnabled(state.subject, 1)),
    hasData: !!(window.INTERACTIVE_PHILOSOPHY_CH1 && window.INTERACTIVE_PSYCHOLOGY_CH1 && window.INTERACTIVE_ECONOMICS_CH1),
    hasStrings: !!(window.INTERACTIVE_STRINGS && window.INTERACTIVE_STRINGS.he && window.INTERACTIVE_STRINGS.en),
    lang: window.state && state.lang,
  }));
  if (!sanity.hasIR || !sanity.enabled || !sanity.hasData || !sanity.hasStrings) {
    throw new Error('[harness] sanity failed: ' + JSON.stringify(sanity));
  }

  async function open(day, step) {
    const result = await page.evaluate(({ subject, day, step }) => {
      window._debugInteractive(true);
      try { window._irOpen(subject, 1, day, step == null ? undefined : { step }); } catch (e) { return { ok: false, err: String(e) }; }
      return { ok: true };
    }, { subject, day, step });
    if (!result.ok) throw new Error('[harness] _irOpen failed: ' + result.err);

    // Round 15 — wrap step (round 13+) auto-advances to the handoff without
    // mounting a view, so for wrap / reward opens we don't require a .view to
    // appear. Peek at the step kind and short-circuit the view-wait for those.
    const openedKind = await page.evaluate(({ subject, day, step }) => {
      try {
        const raw = window['INTERACTIVE_' + subject.toUpperCase() + '_CH1'];
        const d = raw && raw.days && raw.days[day - 1];
        if (!d || typeof step !== 'number') return null;
        return d.steps[step] && d.steps[step].k;
      } catch (_) { return null; }
    }, { subject, day, step });

    const isAutoAdvance = openedKind === 'wrap' || openedKind === 'reward';

    // Wait for #screen-ireader visible and #screen-home hidden
    try {
      await page.waitForFunction(() => {
        const ir = document.getElementById('screen-ireader');
        const home = document.getElementById('screen-home');
        return ir && ir.classList.contains('active')
            && getComputedStyle(ir).display !== 'none'
            && (!home || getComputedStyle(home).display === 'none');
      }, { timeout: isAutoAdvance ? 2000 : 7000 });
    } catch (e) {
      if (!isAutoAdvance) throw e;
    }
    if (!isAutoAdvance) {
      await page.waitForFunction(() => {
        const ir = document.getElementById('screen-ireader');
        return ir && ir.querySelector('.view');
      }, { timeout: 5000 });
    }
    await page.waitForTimeout(250);
    return true;
  }

  return { page, ctx, errors, open };
}
