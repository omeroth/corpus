#!/usr/bin/env node
// Build-time share card + share page generator for corpusapp.io.
//
// Reads the dialogue data structures from content/*.js (corpusData +
// economicsData + psychologyData) and THINKERS + THINKERS_EN from
// content/thinkers.js, then for every dialogue renders:
//   share/cards/<lang>/<subject>-<weekId>-<dayId>.png    — 1200×630 OG image
//   d/<subject>-<weekId>-<dayId>-<lang>.html             — landing page with OG tags
//
// The subject prefix (phil / econ / psyc) is what keeps philosophy week 1
// day 1 from silently clobbering economics week 1 day 1 (both data
// sources use the same numeric week/day ids). Keep _SUBJECT_SLUG below
// byte-identical to the mirror in index.html's shareCompletion.
// Both languages, both subject palettes. Also emits share/cards/manifest.json.
//
// This is a Node ESM script (.mjs) — run via `npm run gen:share` (see
// package.json) which uses node-canvas as a devDependency.
//
// Fonts: two variable-weight TTFs live in ./fonts:
//   - Rubik    → bi-script (Hebrew + Latin), used for all body text
//   - Nunito   → Latin only, used ONLY for the "Corpus" wordmark to match
//                the in-app .auth-logo-text (900 weight, -1px tracking)
// Rubik covers Hebrew glyphs; @napi-rs/canvas's bundled Noto fallback does
// not, which is why the Rubik font matters here. Nunito is only ever drawn
// against the Latin string "Corpus", so its lack of Hebrew glyphs is fine.
//
// The script never touches the app itself — pure static generator.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Two canvas backends supported: @napi-rs/canvas (prebuilt, no cairo needed)
// and node-canvas (needs cairo/pango via brew). Prefer napi-rs — installs
// without native compilation on macOS/Linux — fall back to canvas if only
// that is present. If neither loads, drop through to pages-only mode:
// HTML pages ship without PNG cards, so /d/<slug>-<w>-<d>-<lang>.html
// resolves, but the og:image URL will 404 until a run with a working
// canvas backend writes the PNGs.
let canvasModule = null;
let canvasKind = null;  // 'napi' | 'node' | null
try {
  canvasModule = await import('@napi-rs/canvas');
  canvasKind = 'napi';
} catch (e) {
  try {
    canvasModule = await import('canvas');
    canvasKind = 'node';
  } catch (e2) {
    console.warn('[gen:share] no canvas backend — pages only, no PNG cards.');
    console.warn('            Install with `npm i -D @napi-rs/canvas`.');
  }
}
const createCanvas   = canvasModule ? canvasModule.createCanvas   : null;
const loadImage      = canvasModule ? canvasModule.loadImage      : null;
// Font registration differs between backends: napi uses
// GlobalFonts.registerFromPath(file, family?), node uses
// registerFont(file, { family, weight, style }). Handled inside
// _registerFonts() below.
const CANVAS_ENABLED = !!canvasModule;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_CARDS = path.join(ROOT, 'share', 'cards');
const OUT_PAGES = path.join(ROOT, 'd');
// Important: never rm d/ wholesale, and never prune stale dialogue
// pages. Older dialogue slugs (e.g. philosophy bonus1, renamed to
// bonus2 in-data) are still live at corpusapp.io/d/phil-bonus1-*.html
// and may already be indexed or shared from outside the app. Deleting
// them would create 404s on URLs we don't control. If content gets
// renumbered or renamed, leave the orphaned files in place with
// <meta name="robots" content="noindex"> and let them age out of
// Google's index naturally.
// Thinker share cards + landing pages live in parallel to dialogue cards.
// Same generator, different asset trees so a thinker page and a dialogue
// page never share a slug. Landing paths: /t/{id}[-{subject}]-{lang}.html.
const OUT_THINKERS       = path.join(ROOT, 'share', 'thinkers');
const OUT_THINKER_PAGES  = path.join(ROOT, 't');
const SITE_URL = 'https://corpusapp.io';

// ─────────────────────────────────────────────────────────────────────────
// Data extraction: pull literal JS objects out of index.html
// ─────────────────────────────────────────────────────────────────────────
// The dialogue data lives inline in index.html as `const corpusData = { … };`,
// etc. Rather than refactor those into separate JSON (which would touch the
// runtime), we parse them out here with a balanced-bracket walker that
// respects strings and comments, then eval the extracted literal in an
// isolated Function scope. Only reads the file; nothing writes back.

function _findJsLiteral(src, prefix) {
  const start = src.indexOf(prefix);
  if (start === -1) throw new Error(`prefix not found: ${prefix}`);
  let i = start + prefix.length;
  while (i < src.length && src[i] !== '{' && src[i] !== '[') i++;
  const open = src[i];
  const close = open === '{' ? '}' : ']';
  let depth = 0, j = i, inStr = false, quote = '', escape = false;
  let inLineComment = false, inBlockComment = false;
  for (; j < src.length; j++) {
    const c = src[j], n = src[j + 1];
    if (escape) { escape = false; continue; }
    if (inLineComment) { if (c === '\n') inLineComment = false; continue; }
    if (inBlockComment) { if (c === '*' && n === '/') { inBlockComment = false; j++; } continue; }
    if (inStr) {
      if (c === '\\') { escape = true; continue; }
      if (c === quote) inStr = false;
      continue;
    }
    if (c === '/' && n === '/') { inLineComment = true; j++; continue; }
    if (c === '/' && n === '*') { inBlockComment = true; j++; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = true; quote = c; continue; }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) {
        const literal = src.slice(i, j + 1);
        // Function eval: the literal is trusted source (our own repo).
        // Wrap in `return (...)` so the last expression yields the value.
        return new Function('return (' + literal + ')')();
      }
    }
  }
  throw new Error(`unclosed literal starting at index ${i}`);
}

// Parse the :root and html.theme-* CSS blocks from index.html so the
// standalone /t/ pages can mirror the app's design tokens (colors,
// radius, shadow) without hardcoding any hex. Returns per-subject
// token maps: tokens[subject][name] = value. Falls back to '' on a
// missing-block crash rather than throwing — a missing token simply
// doesn't render, which is noisier than a nice error but keeps the
// generator robust against future refactors of :root.
function _extractCssBlock(src, selectorPrefix) {
  const start = src.indexOf(selectorPrefix);
  if (start === -1) return '';
  let i = src.indexOf('{', start);
  if (i === -1) return '';
  const bodyStart = i + 1;
  let depth = 1, j = bodyStart, inStr = false, quote = '', inBlockComment = false;
  for (; j < src.length; j++) {
    const c = src[j], n = src[j + 1];
    if (inBlockComment) { if (c === '*' && n === '/') { inBlockComment = false; j++; } continue; }
    if (inStr) { if (c === quote) inStr = false; continue; }
    if (c === '/' && n === '*') { inBlockComment = true; j++; continue; }
    if (c === '"' || c === "'") { inStr = true; quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return src.slice(bodyStart, j); }
  }
  return '';
}

function _parseCssDeclarations(body) {
  // Strip block comments first — they can contain colons that confuse
  // the naive per-line parser below.
  const stripped = body.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = new Map();
  // Match `--name: value;` across one or more lines. Non-greedy on
  // value so a value with a semicolon inside parens (color-mix(...))
  // still terminates correctly on the first unparenthesized ;.
  const re = /--([a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(stripped)) !== null) {
    // Last-write-wins mirrors CSS cascade for duplicate declarations
    // (e.g. hex fallback + color-mix pair). We only keep the final
    // resolved value — the /t/ page target is modern engines.
    out.set(m[1], m[2].trim());
  }
  return out;
}

function _loadDesignTokens() {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const rootBody = _extractCssBlock(src, '\n  :root {');
  const philBody = _extractCssBlock(src, 'html.theme-philosophy,');
  const econBody = _extractCssBlock(src, 'html.theme-economics,');
  const psyBody  = _extractCssBlock(src, 'html.theme-psychology,');
  const root = _parseCssDeclarations(rootBody);
  const merged = (themeBody) => {
    const m = new Map(root);
    for (const [k, v] of _parseCssDeclarations(themeBody)) m.set(k, v);
    return m;
  };
  return {
    philosophy: merged(philBody),
    economics:  merged(econBody),
    psychology: merged(psyBody),
  };
}

function extractData() {
  // Post-refactor (commit fb838dd), the subject data structures moved
  // out of index.html into content/*.js. Read each from its own file
  // rather than a monolithic index.html slice.
  //   content/philosophy.js  → corpusData
  //   content/economics.js   → economicsData
  //   content/psychology.js  → psychologyData
  //   content/thinkers.js    → THINKERS + THINKERS_EN
  const readFile = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const philo = readFile('content/philosophy.js');
  const econ  = readFile('content/economics.js');
  const psy   = readFile('content/psychology.js');
  const th    = readFile('content/thinkers.js');
  return {
    corpusData:      _findJsLiteral(philo, 'const corpusData = '),
    economicsData:   _findJsLiteral(econ,  'const economicsData = '),
    psychologyData:  _findJsLiteral(psy,   'const psychologyData = '),
    THINKERS:        _findJsLiteral(th,    'const THINKERS = '),
    THINKERS_EN:     _findJsLiteral(th,    'const THINKERS_EN = '),
  };
}

// ─────────────────────────────────────────────────────────────────────────
// Fonts
// ─────────────────────────────────────────────────────────────────────────

function _registerFonts() {
  if (!CANVAS_ENABLED) return;
  const fontsDir = path.join(__dirname, 'fonts');
  if (!fs.existsSync(fontsDir)) {
    console.warn('[gen:share] scripts/fonts missing — Hebrew will render as tofu.');
    return;
  }
  const files = fs.readdirSync(fontsDir).filter(f => /\.(ttf|woff2?)$/i.test(f));
  if (!files.length) {
    console.warn('[gen:share] no font files in scripts/fonts — Hebrew will render as tofu.');
    return;
  }
  const has = name => files.some(f => f.toLowerCase().includes(name.toLowerCase()));
  const tryReg = (file, family, opts) => {
    const p = path.join(fontsDir, file);
    try {
      if (canvasKind === 'napi') {
        const key = canvasModule.GlobalFonts.registerFromPath(p, family);
        if (!key) console.warn('[gen:share] register returned null for', file);
      } else {
        canvasModule.registerFont(p, { family, ...(opts || {}) });
      }
    } catch (e) {
      console.warn('[gen:share] register font failed for', file, e.message);
    }
  };
  // Rubik — single family covers Hebrew + Latin at all weights we use (500–900).
  // Variable font preferred (one file, full weight range); fall back to statics.
  if (has('Rubik-VariableFont')) {
    tryReg('Rubik-VariableFont_wght.ttf', 'Rubik');
  } else {
    if (has('Rubik-Regular'))    tryReg('Rubik-Regular.ttf',    'Rubik', { weight: '400' });
    if (has('Rubik-Medium'))     tryReg('Rubik-Medium.ttf',     'Rubik', { weight: '500' });
    if (has('Rubik-SemiBold'))   tryReg('Rubik-SemiBold.ttf',   'Rubik', { weight: '600' });
    if (has('Rubik-Bold'))       tryReg('Rubik-Bold.ttf',       'Rubik', { weight: '700' });
    if (has('Rubik-ExtraBold'))  tryReg('Rubik-ExtraBold.ttf',  'Rubik', { weight: '800' });
    if (has('Rubik-Black'))      tryReg('Rubik-Black.ttf',      'Rubik', { weight: '900' });
  }
  // Nunito Black — wordmark only. The app's .auth-logo-text / .topbar-logo
  // resolve font-weight: 900 to Nunito-Black in the browser; we register that
  // exact static Black woff2 (from @fontsource/nunito) as its own family so
  // the wordmark renders at true Black weight. @napi-rs/canvas's variable-font
  // wght axis matcher does NOT reach true Black on Nunito's variable file, so
  // a static Black glyph set is required for a pixel-accurate brand match.
  if (has('Nunito-Black.woff2')) {
    tryReg('Nunito-Black.woff2', 'Nunito Black');
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Palettes (derived from index.html theme blocks at run time)
// ─────────────────────────────────────────────────────────────────────────
// The card fields map onto the app's CSS custom properties as:
//   bg       ← --bg
//   wordmark ← --accent
//   name     ← --ink
//   era      ← --text-2
//   question ← --accent-dark
//   frame    ← --thinker-frame  (used to be a fixed gold RIM)
// Extracting at runtime removes the drift that made the hardcoded
// psychology palette stale for weeks — the CSS is now the single
// source of truth. Runs once per gen:share invocation.

// Palette derived from index.html theme blocks at build time.
// Field mapping:
//   bg       ← --bg
//   wordmark ← --accent
//   name     ← --ink
//   era      ← --text-2
//   question ← --accent-dark
//   frame    ← --thinker-frame  (only used when USE_FRAME_RIM is true;
//                                may be null on branches without the
//                                --frame-<subject> :root tokens)

function _extractThemeVars(src, subject) {
  // Find `html.theme-<subject>,\n  #screen-subject.theme-<subject> {`
  // block, walk balanced braces, regex-scrape each `--name: value;`.
  const anchor = `html.theme-${subject},`;
  const start = src.indexOf(anchor);
  if (start === -1) throw new Error(`theme block not found for ${subject}`);
  const braceOpen = src.indexOf('{', start);
  if (braceOpen === -1) throw new Error(`no { after ${anchor}`);
  let depth = 0, end = braceOpen;
  for (; end < src.length; end++) {
    const c = src[end];
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) break; }
  }
  const body = src.slice(braceOpen, end);
  const vars = {};
  const re = /--([a-z0-9-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(body))) vars[m[1]] = m[2].trim();
  return vars;
}

function _extractRootVar(src, name) {
  const re = new RegExp('--' + name + '\\s*:\\s*(#[0-9A-Fa-f]{3,8})');
  const m = src.match(re);
  return m ? m[1] : null;
}

function buildThemes() {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const themes = {};
  for (const subject of ['philosophy', 'economics', 'psychology']) {
    const v = _extractThemeVars(src, subject);
    // --thinker-frame is set on :root (never on theme blocks in the
    // current CSS) via --frame-philosophy / --frame-economics /
    // --frame-psychology. Pull directly from :root.
    const frame = _extractRootVar(src, 'frame-' + subject);
    themes[subject] = {
      bg:       v.bg,
      surface2: v['surface-2'] || v.bg,   // fall back to bg if unset
      // `accent-tint-strong` is the subject's medium-saturation tint —
      // philosophy #D8C4FF (deep lavender), economics #BFDBFE (deep pale
      // blue), psychology #FED7AA (warm peach). Higher chroma than
      // surface-2, which matters because JPEG's chroma subsampling
      // strips the near-neutral surface-2 blue to gray. accent-tint-strong
      // survives JPEG cleanly and gives the portrait a warmer, more
      // clearly subject-identified surface.
      accentTintStrong: v['accent-tint-strong'] || v['surface-2'] || v.bg,
      wordmark: v.accent,
      name:     v.ink,
      era:      v['text-2'],
      question: v['accent-dark'],
      frame:    frame,  // optional; may be null on branches without --frame-<subject>
    };
    // Only require the 5 fields we actually consume unconditionally.
    // `frame` is optional — guarded at the call site by USE_FRAME_RIM.
    // `surface2` is optional (falls back to bg above).
    for (const k of ['bg', 'wordmark', 'name', 'era', 'question']) {
      if (!themes[subject][k]) throw new Error(`missing ${k} for ${subject}`);
    }
  }
  return themes;
}

const THEMES = buildThemes();

// When true, the portrait ring uses each subject's --thinker-frame
// (purple / blue / brown, matching the in-app portrait frame).
// When false, uses subject-agnostic gold — original behavior.
// If USE_FRAME_RIM is true but a subject's --frame-<subject> token is
// missing from :root, THEMES[subject].frame will be null and the rim
// falls back to gold RIM.
const USE_FRAME_RIM = false;

// Slug prefix keeps philosophy 1-1 and economics 1-1 (both real, both
// legitimate) from stomping on each other's page/card files. Kept in
// lockstep with the mirror inside index.html's shareCompletion.
const _SUBJECT_SLUG = {
  philosophy: 'phil',
  economics:  'econ',
  psychology: 'psyc',
};
// Landing pages for subjects in this set get `<meta name="robots"
// content="noindex, nofollow">`. Kept during soft-launch windows so
// crawlers don't surface dialogue titles + portraits before the
// subject is officially open in-app. Drop the entry from this set at
// the same time the subject launches.
// Dialogue /d/ pages for subjects listed here emit
// <meta name="robots" content="noindex, nofollow">. Empty today:
// psychology was held back during soft-launch; the 2026-11-17 /d/
// rollout upgraded every EN dialogue (non-summary) to a real
// content page and lifted psychology at the same time. Chapter-
// summary days still noindex via the renderPage old path.
const NOINDEX_SUBJECTS = new Set();

// Thinkers whose `quote` field is flagged as an unverified paraphrase
// in content/thinkers.js:16-21 (red + yellow audit sets, 2026-09-29
// audit). For these ids, the SEO /t/ page omits the <blockquote>
// entirely and lets the bio carry the page — per the "never publish
// a flagged quote" rule set on 2026-11-16. Prune an id here when the
// audit track moves it to a verified source.
const SUSPECT_QUOTE_IDS = new Set([
  // Red:
  'plato','russell','aristotle','gettier','popper','thomson','bostrom',
  'mill-econ','samuelson','walras','sandel','jevons','kahneman','ricardo',
  'piketty','aquinas','pareto','rawls','nozick','hayek',
  // Yellow:
  'aurelius','mill','nietzsche','berkeley','friedman','adler',
]);

// Authors whose source-passage quotes are verifiably in the public
// domain AND the specific English text in content/*.js matches
// either the author's own English or a PD translation. Sign-off
// list, 2026-11-17 rollout. Everyone else: source card omitted.
const PD_THINKERS = new Set([
  'hobbes', 'locke', 'hume', 'smith', 'marshall', 'bagehot',
  'james', 'galton', 'wundt',
]);

// Overrides where the content/*.js `quoteEn` has editorial drift
// from the author's verbatim text. Keyed by `${subject}-${weekId}-${dayId}`.
// Values are the authentic PD-source wording. Attribution is unchanged
// — the `attrEn` field in content already names the right work.
const PD_QUOTE_OVERRIDES = new Map([
  ['economics-1-2',
    '"It is not from the benevolence of the butcher, the brewer, or the baker, that we expect our dinner, but from their regard to their own interest."'],
  ['economics-2-1',
    '"Nothing is more useful than water: but it will purchase scarce any thing; scarce any thing can be had in exchange for it. A diamond, on the contrary, has scarce any value in use; but a very great quantity of other goods may frequently be had in exchange for it."'],
  ['economics-3-1',
    '"That part which, he expects, is to afford him this revenue, is called his capital. The other is that which supplies his immediate consumption."'],
  ['economics-2-4',
    '"We might as reasonably dispute whether it is the upper or the under blade of a pair of scissors that cuts a piece of paper, as whether value is governed by utility or cost of production."'],
  ['economics-7-2',
    '"These loans should only be made at a very high rate of interest. This will operate as a heavy fine on unreasonable timidity, and will prevent the greatest number of applications by persons who do not require it."'],
  ['psychology-1-2',
    '"Consciousness, then, does not appear to itself chopped up in bits. Such words as \'chain\' or \'train\' do not describe it fitly as it presents itself in the first instance. It is nothing jointed; it flows. A \'river\' or a \'stream\' are the metaphors by which it is most naturally described. In talking of it hereafter, let us call it the stream of thought, of consciousness, or of subjective life."'],
]);

// Human-readable subject labels for breadcrumbs + related links.
const _SUBJECT_LABEL = {
  en: { philosophy: 'Philosophy', economics: 'Economics', psychology: 'Psychology' },
  he: { philosophy: 'פילוסופיה', economics: 'כלכלה',    psychology: 'פסיכולוגיה' },
};

// Thinker ids with a shipped chibi illustration under
// images/onb-thinkers/{id}-wave.png. Kept as a hand-curated roster
// (not a filesystem probe) so a stray asset can't silently flip a
// page's hero source. These three overlap with the subject
// mascots in _POP_V7_SUBJ_THINKER (index.html:29265) — on their
// own pages they render their own chibi; on every other thinker's
// page the hero falls back to the thinker's portrait webp.
const _HAS_CHIBI = new Set(['socrates', 'smith', 'freud']);

// Hebrew "About X" tag label. Three forms:
//   עליו  — masculine singular (default)
//   עליה  — feminine singular (set below)
//   עליהם — plural (joint entries like reinhart-rogoff)
const _FEMALE_THINKER_IDS = new Set(['thomson', 'klein', 'anna-freud', 'illouz']);
const _PLURAL_THINKER_IDS = new Set(['reinhart-rogoff']);
const PLATE   = '#FDFBF6';
const RIM     = '#E5C158';
const URL_TXT = '#B8860B';

// ─────────────────────────────────────────────────────────────────────────
// Text helpers (mirror the in-app implementation)
// ─────────────────────────────────────────────────────────────────────────

const LRI = '⁦', PDI = '⁩', RLM = '‏';

function wrapText(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = '';
  for (let i = 0; i < words.length; i++) {
    const test = current ? current + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        current = words.slice(i).join(' ');
        break;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fitQuestion(ctx, text, maxWidth, maxLines, fontFamily) {
  // Ceiling 80, floor 32, 4px steps. At each candidate size, the wrap MUST
  // (a) produce ≤ maxLines AND (b) every resulting line must actually
  // measure within maxWidth. Point (b) exists because wrapText's greedy
  // last-line dump ignores width when it hits maxLines − 1 — a long
  // titles like the section-title stress case "Science Is Not Absolute
  // Truth - It Is an Attempt at Refutation" (63 chars) can produce a
  // last line that lies outside the column even though .length ≤ maxLines.
  // Measure per line here so nothing ever bleeds into the portrait; if
  // no size in the loop clears both checks, floor at 32 wins as the hard
  // stop (rare visual overflow at 32 is still preferable to a build fail).
  for (let size = 80; size >= 32; size -= 4) {
    ctx.font = `800 ${size}px ${fontFamily}`;
    const lines = wrapText(ctx, text, maxWidth, maxLines);
    if (lines.length > maxLines) continue;
    let overflows = false;
    for (const line of lines) {
      if (ctx.measureText(line).width > maxWidth) { overflows = true; break; }
    }
    if (!overflows) return { size, lines };
  }
  ctx.font = `800 32px ${fontFamily}`;
  return { size: 32, lines: wrapText(ctx, text, maxWidth, maxLines) };
}

// ─────────────────────────────────────────────────────────────────────────
// Card renderer — 1200×630 landscape (OG standard)
// ─────────────────────────────────────────────────────────────────────────

async function renderCard({ thinker, dayTitle, subject, lang }) {
  const W = 1200, H = 630;
  const isEn = lang === 'en';
  const theme = THEMES[subject] || THEMES.philosophy;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';

  // Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Portrait — RIGHT third for LTR, LEFT third for RTL.
  // Radius trimmed 200 → 180 and portrait-side margin trimmed 60 → 40
  // to widen the text column, which is what actually gives the title
  // and thinker name room to breathe at thumbnail scale (raising the
  // font-size floor alone would overflow the longest day titles).
  const portraitR = 180;
  const OUTER_MARGIN_TEXT     = 60;   // outer margin on the text side
  const OUTER_MARGIN_PORTRAIT = 40;   // outer margin on the portrait side
  const GUTTER                = 80;   // space between text column and portrait
  const portraitCx = isEn ? (W - OUTER_MARGIN_PORTRAIT - portraitR)
                          : (OUTER_MARGIN_PORTRAIT + portraitR);
  const portraitCy = H / 2;

  // Plate
  ctx.beginPath();
  ctx.arc(portraitCx, portraitCy, portraitR, 0, Math.PI * 2);
  ctx.fillStyle = PLATE;
  ctx.fill();
  // Rim — per-subject when USE_FRAME_RIM is on and the theme has a
  // --thinker-frame value; otherwise the subject-agnostic gold RIM.
  ctx.lineWidth = 8;
  ctx.strokeStyle = (USE_FRAME_RIM && theme.frame) ? theme.frame : RIM;
  ctx.stroke();
  // Portrait image. Per-subject override via thinker.images[subject]
  // for multi-subject thinkers (Kahneman); falls through to
  // thinker.image otherwise. Same resolver semantics as
  // _thinkerImage in index.html.
  const _portraitPath = (thinker.images && thinker.images[subject])
    || thinker.image;
  if (_portraitPath) {
    try {
      const imgPath = _portraitPath.replace(/^\.\//, '');
      const abs = path.join(ROOT, imgPath);
      const img = await loadImage(abs);
      ctx.save();
      const innerR = portraitR - 6;
      ctx.beginPath();
      ctx.arc(portraitCx, portraitCy, innerR, 0, Math.PI * 2);
      ctx.clip();
      // Top-weighted crop (matches PORTRAIT_CROP_* from index.html)
      const PORTRAIT_CROP_TOP_RATIO    = 0.10;
      const PORTRAIT_CROP_HEIGHT_RATIO = 0.58;
      const iw = img.width, ih = img.height;
      const sx = 0, sy = ih * PORTRAIT_CROP_TOP_RATIO;
      const sw = iw, sh = ih * PORTRAIT_CROP_HEIGHT_RATIO;
      const scale = Math.max((innerR * 2) / sw, (innerR * 2) / sh);
      const dw = sw * scale, dh = sh * scale;
      const dx = portraitCx - dw / 2;
      const dy = portraitCy - dh / 2;
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
      ctx.restore();
    } catch (e) {
      // Fallback: monogram
      ctx.fillStyle = theme.wordmark;
      ctx.font = '800 140px Rubik, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((thinker.name || '?').slice(0, 1), portraitCx, portraitCy);
      ctx.textBaseline = 'top';
    }
  }

  // Text column — opposite side from portrait. Anchored to OUTER_MARGIN_TEXT
  // (60) on its outer side; width = card − text-margin − portrait diameter
  // − gutter − portrait-margin = 1200 − 60 − 360 − 80 − 40 = 660.
  const colX      = isEn ? OUTER_MARGIN_TEXT : (W - OUTER_MARGIN_TEXT);
  const colWidth  = W - OUTER_MARGIN_TEXT - (portraitR * 2) - GUTTER - OUTER_MARGIN_PORTRAIT;
  const align     = isEn ? 'left' : 'right';
  ctx.textAlign = align;

  let y = 70;

  // Wordmark — Nunito Black, tracking scaled from the app's .auth-logo-text
  // reference: -1px @ 38px → -1 * 50/38 ≈ -1.32px at card size. Bumped 44
  // → 50 to gain a touch of thumbnail legibility without competing with the
  // title (which is the hero at 80). See earlier note on the "Nunito Black"
  // family — static woff2 required because the variable Nunito's wght axis
  // matcher does not reach true Black in @napi-rs/canvas.
  ctx.font = '50px "Nunito Black", Rubik, sans-serif';
  ctx.fillStyle = theme.wordmark;
  ctx.letterSpacing = '-1.32px';
  ctx.fillText('Corpus', colX, y);
  ctx.letterSpacing = '0px';
  y += 74;

  // Hero question (shrink-to-fit, up to 3 lines)
  const questionText = String(dayTitle || '').trim();
  if (questionText) {
    const { size, lines } = fitQuestion(ctx, questionText, colWidth, 3, 'Rubik, sans-serif');
    ctx.fillStyle = theme.question;
    ctx.font = `800 ${size}px Rubik, sans-serif`;
    const lineHeight = size * 1.2;
    for (const line of lines) {
      const rendered = !isEn ? (RLM + line + RLM) : line;
      ctx.fillText(rendered, colX, y);
      y += lineHeight;
    }
    y += 24;
  }

  // Thinker name — bumped 34 → 46 so the person's name reads at
  // thumbnail scale in feeds (LinkedIn/Threads/X shrink the card).
  ctx.fillStyle = theme.name;
  ctx.font = '900 46px Rubik, sans-serif';
  ctx.fillText(thinker.name, colX, y);
  y += 58;

  // Era (LRI/PDI wrap so digits never flip in Hebrew context)
  if (thinker.era) {
    ctx.fillStyle = theme.era;
    ctx.font = '600 22px Rubik, sans-serif';
    ctx.fillText(LRI + thinker.era + PDI, colX, y);
    y += 40;
  }

  // Gold divider — short bar under the era
  const divW = 80;
  const divY = y + 8;
  const divX = isEn ? colX : (colX - divW);
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(divX, divY);
  ctx.lineTo(divX + divW, divY);
  ctx.stroke();

  // corpusapp.io in the bottom of the text column
  ctx.fillStyle = URL_TXT;
  ctx.font = '700 22px Rubik, sans-serif';
  ctx.fillText('corpusapp.io', colX, H - 60);

  return canvas.toBuffer('image/png');
}

// Kind-label copy for the kindless card (stands in for the thinker
// name in the text column). Keep short — this is the card's second-
// tier text, not a headline. Summary labels include the chapter
// number since the summary card treats the CHAPTER as its subject
// (chapter title is the hero), so "Chapter 1 · Summary" reads as a
// specific completion moment rather than a generic label.
function _kindlessLabel(kind, lang, chapterId) {
  const isEn = lang === 'en';
  if (kind === 'summary') return isEn ? `Chapter ${chapterId} · Summary` : `פרק ${chapterId} · סיכום`;
  if (kind === 'intro')   return isEn ? 'An Introduction'                : 'פתיחת פרק';
  return isEn ? 'A Dialogue' : 'דיאלוג';   // catch-all for null-thinker non-summary non-intro
}

// Kindless dialogue card — 1200×630 landscape for dialogues without
// a thinker (chapter intros, chapter summaries, comparative critiques).
// Same shell as renderCard so the two are visually one family: same
// background, same Corpus wordmark, same corpusapp.io footer, same
// gold divider.
//
// Two layouts, keyed off `kind`:
//
//   summary — chapter title is the hero (left column, big). No right
//             panel. Reasoning: summary dialogues have no unique title
//             in the data ("Chapter Summary" / "סיכום הפרק"), so
//             using dayTitle as the hero would duplicate the label.
//             The completion moment is really about the CHAPTER, so
//             the chapter title carries the card. Cleaner + honest.
//
//   intro / other — dayTitle is the hero (left column). Right panel
//             shows chapter context (CHAPTER N + chapter title) so
//             the viewer sees which chapter the dialogue anchors.
//
// kindLabels come pre-translated per lang; caller resolves them from
// day.isSummary / (day.id === 1) / fallback. Chapter context comes
// from the enclosing week.
async function renderKindlessCard({ dayTitle, subject, lang, chapterId, chapterTitle, kindLabel, kind }) {
  const W = 1200, H = 630;
  const isEn = lang === 'en';
  const theme = THEMES[subject] || THEMES.philosophy;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Layout branch — summary is single-column (chapter title = hero,
  // no right panel), everything else is two-column with the chapter-
  // context panel on the portrait side. See block comment above.
  const isSummary = kind === 'summary';
  const heroText  = isSummary ? chapterTitle : dayTitle;

  // Chapter-context panel — occupies the same slot the portrait circle
  // does in renderCard. Rounded rect (not a circle) to signal "this is
  // a different kind of card" while staying in the same visual family.
  // Skipped entirely for summaries.
  const PANEL_W = 360;
  const PANEL_H = 400;
  const OUTER_MARGIN_TEXT     = 60;
  const OUTER_MARGIN_PORTRAIT = 40;
  const GUTTER                = 80;
  const panelX = isEn ? (W - OUTER_MARGIN_PORTRAIT - PANEL_W)
                      : OUTER_MARGIN_PORTRAIT;
  const panelY = (H - PANEL_H) / 2;
  const panelRadius = 24;

  if (isSummary) {
    // Summary: large decorative chapter numeral on the far side of the
    // card, opposite the text column. Very pale accent so it reads as
    // ornament, not competing text — the eye lands on the chapter
    // title first, the numeral registers as background context. Same
    // side the portrait would sit on for other kinds, so the card
    // family holds its visual rhythm.
    ctx.save();
    ctx.fillStyle = theme.wordmark;
    ctx.globalAlpha = 0.10;
    ctx.font = '900 340px "Nunito Black", Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numeralX = isEn ? (W - OUTER_MARGIN_PORTRAIT - PANEL_W / 2)
                          : (OUTER_MARGIN_PORTRAIT + PANEL_W / 2);
    ctx.fillText(String(chapterId), numeralX, H / 2);
    ctx.textBaseline = 'top';
    ctx.restore();
  } else {
    // Fill: solid off-white plate (same as thinker portrait plate) so
    // the panel reads as a physical card, not a background tint.
    ctx.fillStyle = PLATE;
    _roundRectPath(ctx, panelX, panelY, PANEL_W, PANEL_H, panelRadius);
    ctx.fill();
    // Border: subject-themed frame if available, gold otherwise (same
    // fallback logic as the portrait rim). 3px matches thinker card's
    // rim visual weight at the smaller panel size.
    ctx.lineWidth = 3;
    ctx.strokeStyle = (USE_FRAME_RIM && theme.frame) ? theme.frame : RIM;
    _roundRectPath(ctx, panelX, panelY, PANEL_W, PANEL_H, panelRadius);
    ctx.stroke();

    // Panel content — centered horizontally in the panel, vertically
    // stacked. Chapter eyebrow (small caps, tracked, ink-2 color) → hair
    // rule → chapter title big (weight 900, ink) → optional footer.
    const panelCx = panelX + PANEL_W / 2;
    ctx.textAlign = 'center';
    const eyebrow = isEn ? `CHAPTER ${chapterId}` : `פרק ${chapterId}`;
    ctx.fillStyle = theme.era;
    ctx.font = '700 20px Rubik, sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText(eyebrow, panelCx, panelY + 60);
    ctx.letterSpacing = '0px';
    // Hair rule
    const ruleY = panelY + 100;
    const ruleW = 60;
    ctx.strokeStyle = RIM;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(panelCx - ruleW / 2, ruleY);
    ctx.lineTo(panelCx + ruleW / 2, ruleY);
    ctx.stroke();
    // Chapter title — shrink-to-fit within the panel with 24px inner pad.
    const titleMaxWidth = PANEL_W - 48;
    const { size, lines } = fitQuestion(ctx, chapterTitle, titleMaxWidth, 2, 'Rubik, sans-serif');
    ctx.fillStyle = theme.name;
    ctx.font = `900 ${size}px Rubik, sans-serif`;
    const titleLineH = size * 1.2;
    const titleBlockH = lines.length * titleLineH;
    let titleY = panelY + PANEL_H / 2 - titleBlockH / 2 + 18;
    for (const line of lines) {
      const rendered = !isEn ? (RLM + line + RLM) : line;
      ctx.fillText(rendered, panelCx, titleY);
      titleY += titleLineH;
    }
    ctx.textAlign = isEn ? 'left' : 'right';   // reset for the text column below
  }

  // Text column — same anchor as renderCard so the two card kinds
  // share their skeleton. Summary layout is full-width (no panel), so
  // the column extends across the whole card minus the two outer
  // margins; other layouts subtract the panel width + gutter.
  const colX     = isEn ? OUTER_MARGIN_TEXT : (W - OUTER_MARGIN_TEXT);
  const colWidth = isSummary
    ? (W - OUTER_MARGIN_TEXT - OUTER_MARGIN_PORTRAIT)
    : (W - OUTER_MARGIN_TEXT - PANEL_W - GUTTER - OUTER_MARGIN_PORTRAIT);
  ctx.textAlign = isEn ? 'left' : 'right';

  let y = 70;

  // Wordmark
  ctx.font = '50px "Nunito Black", Rubik, sans-serif';
  ctx.fillStyle = theme.wordmark;
  ctx.letterSpacing = '-1.32px';
  ctx.fillText('Corpus', colX, y);
  ctx.letterSpacing = '0px';
  y += 74;

  // Hero — dialogue title for intro/other, chapter title for summary.
  // fitQuestion handles shrink-to-fit so a long chapter title (e.g.
  // "Doubt and Knowledge") doesn't clip.
  const heroTrimmed = String(heroText || '').trim();
  if (heroTrimmed) {
    const { size: qsize, lines: qlines } = fitQuestion(ctx, heroTrimmed, colWidth, 3, 'Rubik, sans-serif');
    ctx.fillStyle = theme.question;
    ctx.font = `800 ${qsize}px Rubik, sans-serif`;
    const lh = qsize * 1.2;
    for (const line of qlines) {
      const rendered = !isEn ? (RLM + line + RLM) : line;
      ctx.fillText(rendered, colX, y);
      y += lh;
    }
    y += 24;
  }

  // Kind label — standing in for the thinker name in renderCard. Same
  // font weight and colour so the visual rhythm holds; caller provides
  // pre-translated copy ("An Introduction" / "אקדמה" / etc.).
  ctx.fillStyle = theme.name;
  ctx.font = '900 32px Rubik, sans-serif';
  ctx.fillText(kindLabel, colX, y);
  y += 44;

  // Gold divider — same short bar as renderCard
  const divW = 80;
  const divY = y + 8;
  const divX = isEn ? colX : (colX - divW);
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(divX, divY);
  ctx.lineTo(divX + divW, divY);
  ctx.stroke();

  // corpusapp.io
  ctx.fillStyle = URL_TXT;
  ctx.font = '700 22px Rubik, sans-serif';
  ctx.fillText('corpusapp.io', colX, H - 60);

  return canvas.toBuffer('image/png');
}

// Helper: rounded-rect path (canvas doesn't provide one natively in
// the version we ship). Used by the kindless card panel.
function _roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ─────────────────────────────────────────────────────────────────────────
// Thinker card renderers — collectible-illustration hero
// ─────────────────────────────────────────────────────────────────────────
// The collectible IS the illustration (bust + bookshelves + book titles
// are baked into the artwork). Two variants:
//
//   • LANDSCAPE 1200×630 — for the /t/ page's og:image. WhatsApp/iMessage/
//     Twitter unfurls need 1.91:1 landscape. Composition: pantheon-style
//     illustration panel on one side (rounded rectangle, 2px subject-
//     colored frame, dark-gradient name/era at bottom — matches what the
//     user unlocks in-app), Corpus wordmark + tagline + URL on the other.
//
//   • PORTRAIT 1080×1920 — attached as a file to the native share sheet.
//     9:16 for Instagram Story / WhatsApp Status. Native art aspect
//     (670×1200 = 0.558) is almost exactly 9:16 (0.5625) — the art
//     was practically drawn for this format. Composition: illustration
//     fills the canvas edge-to-edge, small Corpus wordmark on a subtle
//     pill top-center, name/era bottom overlay. Frame around the whole
//     thing. Deliberately minimal chrome — the user is showing off, not
//     advertising, and heavy branding is what stops them posting it.

async function _loadThinkerPortrait(thinker, subject) {
  const rel = (thinker.images && thinker.images[subject]) || thinker.image;
  if (!rel) return null;
  // Prefer the higher-resolution PNG in images.original-backup/ when it
  // exists — the shipped webp is a downscaled export (670×1200) intended
  // for the in-app grid; the originals are up to 1536×2752 for some
  // philosophy / economics thinkers, dramatically sharper at portrait-
  // card size. Psychology thinkers aren't in the backup and fall back
  // to the shipped webp. Multi-subject variants (kahneman-econ.webp,
  // kahneman-psy.webp) also have no per-variant backup and fall back.
  const basename = path.basename(rel, path.extname(rel));
  const backupAbs = path.join(ROOT, 'images.original-backup', basename + '.png');
  if (fs.existsSync(backupAbs)) {
    try { return await loadImage(backupAbs); } catch (e) { /* fall through */ }
  }
  const abs = path.join(ROOT, rel.replace(/^\.\//, ''));
  try {
    return await loadImage(abs);
  } catch (e) {
    return null;
  }
}

// Single-source-of-truth aspect fitter: given the source image dims and
// a target HEIGHT, return { w, h } where h == target and w is derived
// from the source aspect ratio. The card renderers never set both card
// dimensions independently — one of the two ALWAYS comes from this
// helper — so the destination box is aspect-locked to the source and
// can't drift out of sync when the layout is tweaked.
function _cardBoxFromHeight(srcW, srcH, targetH) {
  const w = Math.round(targetH * (srcW / srcH));
  return { w, h: targetH };
}

// Rounded rectangle path — used for both the pantheon-style illustration
// panel and the portrait card's outer frame. Node canvas doesn't ship
// with roundRect on every backend version, so we polyfill via arcs.
function _roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

// Draw the collectible illustration inside a rounded-rectangle panel,
// then paint the subject-colored frame stroke on top. Shared by both
// landscape and portrait renderers.
//
// The illustrations themselves already carry ornate frames, book titles,
// AND baked-in name/era banners at the bottom (visible on every card:
// "SOCRATES / ANCIENT GREEK PHILOSOPHER", "MELANIE KLEIN / PIONEER OF
// CHILD ANALYSIS", etc). We deliberately do NOT overlay our own name or
// gradient here — anything we add competes with the artist's engraved
// banner and looks like a bug. The subject-colored stroke is the only
// chrome, a subtle nod to the app's Pantheon frame color.
//
// Fit strategy is CONTAIN (min scale + centered), not cover: cropping
// even a few pixels at the edges chops the ornament that makes the card
// worth sharing. The letterbox on the short axis is a couple of pixels
// on the portrait canvas and zero on the landscape panel (native aspect
// matches). Letterbox area is left as whatever the caller already painted
// underneath (subject bg on portrait, subject bg on landscape).
function _drawCollectiblePanel(ctx, img, thinker, subject, x, y, w, h, opts) {
  const theme = THEMES[subject] || THEMES.philosophy;
  const frameColor = theme.frame || RIM;
  const radius = opts.radius;
  const frameWidth = opts.frameWidth;

  ctx.save();
  _roundRect(ctx, x, y, w, h, radius);
  ctx.clip();

  if (img) {
    const iw = img.width, ih = img.height;
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale, dh = ih * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    // Fallback for a thinker with no shipped illustration — never
    // hit in production but keeps the generator resilient.
    ctx.fillStyle = PLATE;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = theme.wordmark;
    ctx.font = `800 ${Math.round(h * 0.4)}px Rubik, sans-serif`;
    const prevAlign = ctx.textAlign, prevBaseline = ctx.textBaseline;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((thinker.name || '?').slice(0, 1), x + w / 2, y + h / 2);
    ctx.textAlign = prevAlign;
    ctx.textBaseline = prevBaseline;
  }

  ctx.restore();

  // Frame stroke — drawn AFTER the clip is released so it sits cleanly
  // on the panel edge without being clipped in half. Skipped when
  // frameWidth is 0/falsy: portrait cards drop the stroke because the
  // illustration's own ornate frame is already dominant and a second
  // rectangle fights it visually.
  if (frameWidth > 0) {
    ctx.beginPath();
    _roundRect(ctx, x, y, w, h, radius);
    ctx.lineWidth = frameWidth;
    ctx.strokeStyle = frameColor;
    ctx.stroke();
  }
}

async function renderThinkerCardLandscape({ thinker, subject, lang }) {
  const W = 1200, H = 630;
  const isEn = lang === 'en';
  const theme = THEMES[subject] || THEMES.philosophy;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Pantheon panel — respect native 670×1200 art aspect (0.558). Panel
  // height fills all but 20px vertical margin; width follows aspect.
  const panelH = 590;
  const panelW = Math.round(panelH * (670 / 1200));  // ≈ 329
  const OUTER = 40;
  const panelY = Math.round((H - panelH) / 2);
  const panelX = isEn ? (W - OUTER - panelW) : OUTER;

  const img = await _loadThinkerPortrait(thinker, subject);
  _drawCollectiblePanel(ctx, img, thinker, subject, panelX, panelY, panelW, panelH, {
    radius:     18,
    frameWidth: 3,
  });

  // Text column — opposite side.
  const colX = isEn ? OUTER : (W - OUTER);
  ctx.textAlign = isEn ? 'left' : 'right';
  let y = 70;

  // Wordmark — same treatment as dialogue card so brand feels consistent
  // across the two share flavours.
  ctx.font = '50px "Nunito Black", Rubik, sans-serif';
  ctx.fillStyle = theme.wordmark;
  ctx.letterSpacing = '-1.32px';
  ctx.fillText('Corpus', colX, y);
  ctx.letterSpacing = '0px';
  y += 96;

  // Tagline — fixed marketing line, subject-agnostic. The share COPY
  // carries the per-subject hook ("one of history's great philosophers");
  // the card stays quiet.
  const tagline = isEn
    ? '5 minutes a day with\nhistory’s greatest minds'
    : '5 דקות ביום עם\nגדולי ההוגים';
  ctx.fillStyle = theme.question;
  ctx.font = '700 34px Rubik, sans-serif';
  const lineHeight = 44;
  for (const line of tagline.split('\n')) {
    ctx.fillText(!isEn ? (RLM + line + RLM) : line, colX, y);
    y += lineHeight;
  }
  y += 20;

  // Divider
  const divW = 80;
  const divY = y;
  const divX = isEn ? colX : (colX - divW);
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(divX, divY);
  ctx.lineTo(divX + divW, divY);
  ctx.stroke();

  ctx.fillStyle = URL_TXT;
  ctx.font = '700 22px Rubik, sans-serif';
  ctx.fillText('corpusapp.io', colX, H - 60);

  return canvas.toBuffer('image/png');
}

async function renderThinkerCardPortrait({ thinker, subject, lang }) {
  // 810×1440 = ¾ of 1080×1920 (Instagram Story native). Story platforms
  // recompress + upscale on upload, so the extra 33% pixels weren't
  // buying perceptual fidelity — shipping smaller halves per-share
  // download cost (~360KB → ~180KB after pngquant) with no visible
  // loss at either share-thumbnail or full-story-viewing scale.
  const W = 810, H = 1440;
  void lang;  // portrait card is symmetric — no LTR/RTL branching needed
  const theme = THEMES[subject] || THEMES.philosophy;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';

  // Flat subject-tinted surface. Uses `accent-tint-strong` (not
  // surface-2 or bg): the softer tokens are 95%+ luminance with tiny
  // chroma deltas that JPEG's chroma subsampling strips entirely,
  // making the bg render as neutral gray. accent-tint-strong is deep
  // enough per subject (philosophy #D8C4FF, economics #BFDBFE,
  // psychology #FED7AA) to keep its color through JPEG AND read as
  // a warm, clearly subject-identified surface — which is what the
  // user asked for after the previous white bg felt sterile.
  ctx.fillStyle = theme.accentTintStrong || theme.surface2 || theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Card height first, width derived from source aspect via the
  // single-source-of-truth helper. Never set both dims independently:
  // if the layout budget changes, only `cardH` moves; `cardW` follows.
  // 915 = 1220 × 0.75, preserves 63.5% of canvas height for the card
  // when we shrunk the canvas from 1920 → 1440.
  const cardH = 915;
  const img = await _loadThinkerPortrait(thinker, subject);
  const srcW = (img && img.width)  || 670;
  const srcH = (img && img.height) || 1200;
  const { w: cardW } = _cardBoxFromHeight(srcW, srcH, cardH);
  const cardX = Math.round((W - cardW) / 2);

  // Type sizes + gaps scale ¾ from the 1080×1920 layout in lockstep with
  // the canvas so the wordmark still reads as attribution (not an ad)
  // and the URL stays a discreet discoverability hint.
  const wmSize      = 39;   // 52 × 0.75
  const urlSize     = 17;   // 22 × 0.75, rounded up
  const wmToUrlGap  = 18;   // 24 × 0.75
  const cardToWmGap = 72;   // 96 × 0.75

  // Vertically center the whole (card + gap + wm + gap + url) stack so
  // top and bottom margins match. Card is small enough that this leaves
  // ~180px above and ~180px below, real breathing room on both edges.
  const compoundH = cardH + cardToWmGap + wmSize + wmToUrlGap + urlSize;
  const topPad    = Math.round((H - compoundH) / 2);
  const cardY     = topPad;

  // No frame stroke — illustration already has an ornate frame drawn in.
  _drawCollectiblePanel(ctx, img, thinker, subject, cardX, cardY, cardW, cardH, {
    radius:     18,
    frameWidth: 0,
  });

  // Wordmark
  ctx.font = `${wmSize}px "Nunito Black", Rubik, sans-serif`;
  ctx.letterSpacing = '-1.4px';
  ctx.fillStyle = theme.wordmark;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const wmY = cardY + cardH + cardToWmGap;
  ctx.fillText('Corpus', W / 2, wmY);
  ctx.letterSpacing = '0px';

  // corpusapp.io — subject ink instead of the landscape footer's gold.
  // Gold reads well on the landscape's plain-white bg but nearly
  // disappears on the portrait's tinted surface (pale blue for
  // economics, warm peach for psychology, etc.). Ink is the app's
  // primary text token — always high-contrast against surface.
  ctx.font = `700 ${urlSize}px Rubik, sans-serif`;
  ctx.fillStyle = theme.name;
  ctx.fillText('corpusapp.io', W / 2, wmY + wmSize + wmToUrlGap);

  // PNG output — @napi-rs/canvas's JPEG encoder ships a broken YCbCr
  // conversion that systematically shifts colours on encode (verified:
  // rgb(37,42,86) navy → rgb(61,50,118) purple, ~30-unit deltas per
  // channel, unchanged at q=1.0 so it's not a quality issue). Every
  // other card in this generator outputs PNG for the same reason. File
  // size climbs from ~30KB JPEG to ~200KB PNG post-pngquant — worth it
  // for a share card where colour fidelity IS the point.
  return canvas.toBuffer('image/png');
}

// ─────────────────────────────────────────────────────────────────────────
// Brand (get-the-app) OG card renderer
// ─────────────────────────────────────────────────────────────────────────
// A single 1200×630 brand card used as the og:image for the generic
// corpusapp.io landing surfaces (/, /go/). Represents all three
// subjects via the three onboarding mascots (Socrates = philosophy,
// Smith = economics, Freud = psychology) inside their respective
// subject-coloured frames. Carries the Corpus wordmark, the tagline,
// and the corpusapp.io URL — no per-dialogue or per-thinker chrome.
//
// Reuses the same theme palette + typography + _loadThinkerPortrait +
// _drawCollectiblePanel + font cascade as the dialogue/thinker cards
// so it inherits the house style and can't drift. Writes to
// share/og-get.png (lang-neutral; the copy is EN-only for now, matching
// what the go/ page and the root SPA ship).

async function renderOgGetCard({ THINKERS_EN }) {
  const W = 1200, H = 630;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';

  // Background: the philosophy --bg lavender (#F8F5FF) — this is the
  // app's primary brand surface. Keeps the card recognisable as Corpus
  // without picking one subject's chroma over the others (the mascot
  // frames carry each subject's accent).
  const brandTheme = THEMES.philosophy;
  ctx.fillStyle = brandTheme.bg;
  ctx.fillRect(0, 0, W, H);

  // ─── Row 1: wordmark (centred, 68px, Nunito Black with the
  //            house -1.32px tracking matching the auth logo). ───
  ctx.textAlign = 'center';
  ctx.font = '68px "Nunito Black", Rubik, sans-serif';
  ctx.fillStyle = brandTheme.wordmark;
  ctx.letterSpacing = '-1.32px';
  ctx.fillText('Corpus', W / 2, 44);
  ctx.letterSpacing = '0px';

  // ─── Row 2: tagline (two lines, 30px, muted brand ink). ───
  const taglineLines = [
    'Five minutes a day with',
    "history's greatest minds",
  ];
  ctx.font = '700 30px Rubik, sans-serif';
  ctx.fillStyle = brandTheme.question;
  const lineHeight = 40;
  let taglineY = 128;
  for (const line of taglineLines) {
    ctx.fillText(line, W / 2, taglineY);
    taglineY += lineHeight;
  }

  // ─── Row 3: three mascot panels, each in its subject's frame. ───
  // Mascot order mirrors the SUBJECTS list on home: philosophy →
  // economics → psychology. Keeps the composition left-to-right
  // readable and matches the subject drawer order in the app.
  const MASCOTS = [
    { id: 'socrates', subject: 'philosophy' },
    { id: 'smith',    subject: 'economics'  },
    { id: 'freud',    subject: 'psychology' },
  ];

  // Panel sizing: 180×322 preserves the 670×1200 collectible aspect
  // (0.558). Three in a row + 24px gutters fits in a 588px centred
  // block within the 1200-wide canvas.
  const panelH = 322;
  const panelW = Math.round(panelH * (670 / 1200));  // ≈ 180
  const gap = 24;
  const rowW = MASCOTS.length * panelW + (MASCOTS.length - 1) * gap;
  const rowX = Math.round((W - rowW) / 2);
  const rowY = 228;

  for (let i = 0; i < MASCOTS.length; i++) {
    const m = MASCOTS[i];
    const thinker = THINKERS_EN.find(t => t.id === m.id);
    if (!thinker) continue;
    const img = await _loadThinkerPortrait(thinker, m.subject);
    const px = rowX + i * (panelW + gap);
    _drawCollectiblePanel(ctx, img, thinker, m.subject, px, rowY, panelW, panelH, {
      radius: 18,
      frameWidth: 3,
    });
  }

  // ─── Row 4: corpusapp.io (centred, 22px gold URL text — same colour
  //            and weight as the dialogue + thinker cards). ───
  ctx.textAlign = 'center';
  ctx.fillStyle = URL_TXT;
  ctx.font = '700 22px Rubik, sans-serif';
  ctx.fillText('corpusapp.io', W / 2, H - 50);

  return canvas.toBuffer('image/png');
}

// ─────────────────────────────────────────────────────────────────────────
// HTML page renderer — one landing page per dialogue × language
// ─────────────────────────────────────────────────────────────────────────

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderPage({ weekId, dayId, thinker, dayTitle, subject, lang, isSummary }) {
  const isEn = lang === 'en';
  const dir = isEn ? 'ltr' : 'rtl';
  const theme = THEMES[subject] || THEMES.philosophy;
  const slug = _SUBJECT_SLUG[subject] || 'phil';
  const cardUrl = `${SITE_URL}/share/cards/${lang}/${slug}-${weekId}-${dayId}.png`;
  const title = dayTitle || 'Corpus';
  // "Corpus" intentionally omitted from the description — the card image
  // carries the wordmark and the preview UI shows the domain, so mentioning
  // it in prose is redundant. Dropping it also eliminates the RTL-mixed-
  // script run (ב-Corpus … 5 …) that WhatsApp bidi-reordered.
  const description = isEn
    ? `A dialogue with ${thinker.name}. 5 minutes a day with history's greatest minds.`
    : `דיאלוג עם ${thinker.name}. 5 דקות ביום עם גדולי ההוגים.`;
  // Redirect destinations. Desktop drops back to the marketing site so a
  // shared link on X / Slack still opens something usable when tapped from
  // a laptop.
  const IOS_URL     = 'https://apps.apple.com/app/id6781227385';
  const ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.corpusapp.corpus';
  const DESKTOP_URL = 'https://corpusapp.io';
  const redirectingText = isEn ? 'Opening Corpus…' : 'פותח את Corpus…';
  const manualCTA       = isEn ? 'Open Corpus'    : 'פתח את Corpus';
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(title)} · Corpus</title>
<meta name="description" content="${escapeHtml(description)}">

<meta property="og:type" content="article">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${cardUrl}">
<meta property="og:image:secure_url" content="${cardUrl}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${SITE_URL}/d/${slug}-${weekId}-${dayId}-${lang}.html">
<meta property="og:site_name" content="Corpus">
<meta property="og:locale" content="${isEn ? 'en_US' : 'he_IL'}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${cardUrl}">

<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&family=Rubik:wght@500;600;700;800;900&display=swap" rel="stylesheet">

<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:      ${theme.bg};
    --plate:   ${PLATE};
    --rim:     ${RIM};
    --wordmark: ${theme.wordmark};
    --name:    ${theme.name};
    --era:     ${theme.era};
    --question: ${theme.question};
    --url:     ${URL_TXT};
  }
  html, body {
    background: var(--bg);
    color: var(--name);
    font-family: 'Rubik', sans-serif;
    min-height: 100dvh;
    -webkit-font-smoothing: antialiased;
  }
  main {
    max-width: 720px;
    margin: 0 auto;
    padding: 48px 24px 64px;
    text-align: center;
  }
  .wordmark {
    /* Mirrors index.html .auth-logo-text — Nunito 900, tight tracking, subject accent. */
    font-family: 'Nunito', 'Rubik', sans-serif;
    font-weight: 900;
    font-size: 26px;
    color: var(--wordmark);
    letter-spacing: -0.7px;
    margin-bottom: 32px;
  }
  .card {
    display: block;
    width: 100%;
    max-width: 640px;
    margin: 0 auto 32px;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  }
  .redirecting {
    font-weight: 600;
    font-size: 18px;
    color: var(--name);
    margin-bottom: 20px;
    opacity: 0.75;
  }
  .cta {
    display: inline-flex;
    align-items: center;
    padding: 14px 28px;
    border-radius: 999px;
    font-weight: 700;
    font-size: 16px;
    text-decoration: none;
    background: var(--wordmark);
    color: #FFFFFF;
    transition: transform .15s;
  }
  .cta:active { transform: scale(.97); }
  .url {
    display: block;
    margin-top: 32px;
    color: var(--url);
    font-weight: 700;
    font-size: 14px;
    text-decoration: none;
  }
</style>
</head>
<body>
<main>
  <div class="wordmark">Corpus</div>
  <img class="card" src="${cardUrl}" alt="${escapeHtml(title)} — ${escapeHtml(thinker.name)}" width="1200" height="630">
  <p class="redirecting">${escapeHtml(redirectingText)}</p>
  <a class="cta" id="manual" href="${IOS_URL}">${escapeHtml(manualCTA)}</a>
  <a class="url" href="${SITE_URL}">corpusapp.io</a>
</main>
<script>
  // Client-side redirect + PostHog beacon telemetry.
  //
  // Crawlers (facebookexternalhit, WhatsApp, Twitterbot, Slackbot,
  // LinkedInBot) don't execute JS — they only read the OG tags above,
  // so the events below fire ONLY for real human visits. That's why
  // no is_bot flag is emitted; it'd be false on 100% of records.
  //
  // Direct capture via navigator.sendBeacon rather than loading the
  // PostHog SDK from CDN: the 250ms redirect timer is faster than the
  // SDK can hydrate on mobile data, so landing_page_view would be
  // silently undercounted. Beacon queues the request in the background
  // and survives location.replace by spec. text/plain blob avoids the
  // CORS preflight while PostHog's /i/v0/e/ endpoint still parses the
  // JSON body.
  (function () {
    var POSTHOG_KEY = 'phc_vUupVqSRdBay7mQ4Aswudhu8mFHnych6PKNRpP6BHoS4';
    var POSTHOG_URL = 'https://us.i.posthog.com/i/v0/e/';
    // Ephemeral distinct_id, per page load. Both events from this
    // visit (view + cta click) share it so the in-visit micro-funnel
    // joins; we deliberately don't persist across visits or stitch
    // into the app — see the scoped-attribution decision in the audit.
    var distinctId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : ('anon-' + Date.now() + '-' + Math.random().toString(36).slice(2));

    var ua = navigator.userAgent || '';
    var isIOS     = /iPhone|iPad|iPod/i.test(ua);
    var isAndroid = /Android/i.test(ua);
    var target     = ${JSON.stringify(DESKTOP_URL)};
    var targetKind = 'desktop';
    if (isIOS)          { target = ${JSON.stringify(IOS_URL)};     targetKind = 'ios'; }
    else if (isAndroid) { target = ${JSON.stringify(ANDROID_URL)}; targetKind = 'android'; }

    var baseProps = {
      dialogue_id: ${JSON.stringify(String(weekId) + '-' + String(dayId))},
      subject:     ${JSON.stringify(subject || 'philosophy')},
      lang:        ${JSON.stringify(lang)},
      target:      targetKind,
      referrer:    document.referrer || null,
      // Suppress Person creation on PostHog server side. The distinct_id
      // is a fresh UUID per page load, so without this every landing
      // would materialize a phantom Person — hundreds per day of empty
      // profiles polluting the project. identified_only in the app's
      // SDK init does not apply here since the beacon bypasses the SDK.
      $process_person_profile: false
    };

    function beacon(event, extraProps) {
      var props = extraProps ? Object.assign({}, baseProps, extraProps) : baseProps;
      var payload = {
        api_key:     POSTHOG_KEY,
        event:       event,
        distinct_id: distinctId,
        properties:  props,
        timestamp:   new Date().toISOString()
      };
      try {
        var blob = new Blob([JSON.stringify(payload)], { type: 'text/plain' });
        navigator.sendBeacon(POSTHOG_URL, blob);
      } catch (e) { /* never block the redirect on capture failure */ }
    }

    beacon('landing_page_view');

    var manual = document.getElementById('manual');
    if (manual) {
      manual.href = target;
      manual.addEventListener('click', function () {
        beacon('landing_cta_click');
      });
    }

    // No mobile auto-redirect: Google policy treats mobile-only
    // JS redirects as "sneaky redirects". The HE old-template path
    // still serves summary/intro days; CTA handles the store hop.
  })();
</script>
</body>
</html>
`;
}

// ─────────────────────────────────────────────────────────────────────────
// Thinker landing page renderer — /t/{id}[-{subject}]-{lang}.html
// ─────────────────────────────────────────────────────────────────────────
// SEO content page. Unique title/description, canonical, hreflang
// alternates, visible H1 + bio paragraph + optional verified quote +
// reflective question + related-thinker links, Person / WebPage /
// BreadcrumbList JSON-LD. Mobile UAs still bounce to the store via
// location.replace; desktop (and crawlers) stays on the content.

// Strip em-dashes from authored prose we render. Keep en-dashes in
// date ranges ("470–399 BCE") intact. Per-page rendering transform,
// never mutates the underlying data.
function _stripEmDash(s) {
  if (!s) return '';
  return String(s)
    .replace(/\s+—\s+/g, ', ')
    .replace(/—/g, ', ');
}

// Trim prose to <=max chars on a sentence boundary — the last full
// sentence (ending in . / ! / ? / ׃ / HE geresh) that fits under max.
// If no sentence fits, return the raw first sentence even if it
// overflows: a complete sentence always beats a word-cut truncation.
// Never emits an ellipsis — the trailing punctuation IS the stop.
function _truncateForDescription(s, max) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const sentenceEnd = /[.!?]\s|״\s|׳\s/g;
  let lastFit = 0;
  let m;
  while ((m = sentenceEnd.exec(t)) !== null) {
    const end = m.index + 1;
    if (end <= max) lastFit = end;
    else break;
  }
  if (lastFit > 0) return t.slice(0, lastFit);
  const firstEnd = t.search(sentenceEnd);
  return firstEnd > 0 ? t.slice(0, firstEnd + 1) : t.slice(0, max);
}

// Related thinkers in the same subject bucket that also have a /t/
// page in the given language. Returns up to 4, excluding self.
// `stemFor(id)` resolves the on-disk /t/ stem (id or id-subject).
function _relatedThinkers({ list, subject, excludeId, stemFor, limit }) {
  const out = [];
  for (const t of list) {
    if (!t || !t.id || t.id === excludeId) continue;
    const subs = _subjectsForThinker(t);
    if (!subs.includes(subject)) continue;
    if (!t.image && !(t.images && Object.keys(t.images).length)) continue;
    const stem = stemFor(t.id, subject);
    if (!stem) continue;
    out.push({ id: t.id, name: t.name, stem });
    if (out.length >= (limit || 4)) break;
  }
  return out;
}

// Which design tokens the /t/ page actually references. Everything
// else in :root is omitted so the generated CSS stays scannable and
// small. The portrait-frame tokens for all three subjects are kept
// so a philosophy user viewing an economics thinker page still sees
// the correct subject frame if the page theme and frame ever diverge
// (today the page theme always matches the thinker's subject).
const _THEME_TOKENS_USED = [
  'bg', 'surface', 'surface-2', 'border', 'border-deep',
  'text', 'text-2', 'ink',
  'accent', 'accent-dark', 'accent-glow', 'accent-tint', 'accent-soft-border',
  'purple-light', 'on-accent',
  'radius', 'shadow', 'shadow-lg',
  'frame-philosophy', 'frame-economics', 'frame-psychology',
];

// Read width/height from a WebP file header without decoding the image
// body — avoids needing canvas just to size an <img>. Handles the
// three standard chunk flavors (VP8X / VP8 / VP8L); returns null on
// an unrecognised file so the renderer can fall back silently.
function _webpDimensions(absPath) {
  try {
    const fd = fs.openSync(absPath, 'r');
    const buf = Buffer.alloc(30);
    fs.readSync(fd, buf, 0, 30, 0);
    fs.closeSync(fd);
    if (buf.toString('ascii', 0, 4) !== 'RIFF') return null;
    if (buf.toString('ascii', 8, 12) !== 'WEBP') return null;
    const fourcc = buf.toString('ascii', 12, 16);
    if (fourcc === 'VP8X') {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width: w, height: h };
    }
    if (fourcc === 'VP8 ') {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    if (fourcc === 'VP8L') {
      const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
      const w = 1 + (((b0) | (b1 << 8)) & 0x3fff);
      const h = 1 + (((b1 >> 6) | (b2 << 2) | (b3 << 10)) & 0x3fff);
      return { width: w, height: h };
    }
    return null;
  } catch (e) { return null; }
}

function _emitTokenBlock(tokenMap) {
  const lines = [];
  for (const name of _THEME_TOKENS_USED) {
    const v = tokenMap.get(name);
    if (v !== undefined) lines.push(`    --${name}: ${v};`);
  }
  return lines.join('\n');
}

function renderThinkerPage({
  thinker, subject, lang, hasSubjectSuffix,
  relatedList, stemFor, themeTokens,
  thinkerDialogues,
}) {
  const isEn = lang === 'en';
  const dir = isEn ? 'ltr' : 'rtl';
  const stem = hasSubjectSuffix ? `${thinker.id}-${subject}` : thinker.id;
  const cardUrl = `${SITE_URL}/share/thinkers/${lang}/${stem}.png`;
  const pageUrl = `${SITE_URL}/t/${stem}-${lang}.html`;

  // Per-subject portrait override matches _loadThinkerPortrait and
  // _thinkerImage in the app: multi-subject thinkers (Kahneman,
  // Aquinas, Rawls, Nozick, James) swap illustrations per subject.
  // Used here only as the Person.image URL in JSON-LD; the visible
  // hero on the /t/ page is the subject mascot chibi (not the
  // ornate webp), matching the reader's dialogue chrome.
  const portraitRel = (thinker.images && thinker.images[subject]) || thinker.image || '';
  const portraitUrl = portraitRel
    ? `${SITE_URL}/${portraitRel.replace(/^\.\//, '')}`
    : cardUrl;

  const bio = _stripEmDash(thinker.bio || '');
  const quote = thinker.quote && !SUSPECT_QUOTE_IDS.has(thinker.id) ? String(thinker.quote) : '';
  const tokenMap = (themeTokens && themeTokens[subject]) || new Map();
  const tokenBlock = _emitTokenBlock(tokenMap);
  const related = _relatedThinkers({
    list: relatedList, subject, excludeId: thinker.id, stemFor, limit: 4,
  });

  // Title — "{Name}: their key ideas in 5 minutes | Corpus", dropping
  // "their " when the long form exceeds ~60 chars so long names stay
  // under the SERP truncation cap.
  const nameTxt = thinker.name;
  const longTitleEn = `${nameTxt}: their key ideas in 5 minutes | Corpus`;
  const titleEn = longTitleEn.length <= 60
    ? longTitleEn
    : `${nameTxt}: key ideas in 5 minutes | Corpus`;
  const titleHe = `${nameTxt}: רעיונות המפתח ב-5 דקות | Corpus`;
  const title = isEn ? titleEn : titleHe;

  // Description — 150-160 chars, derived from bio. Prepend the era so
  // the dates surface in SERP snippets too.
  const eraTxt = thinker.era || '';
  const bioForDesc = _truncateForDescription(bio, 155 - (eraTxt ? eraTxt.length + 2 : 0));
  const description = eraTxt ? `${eraTxt}. ${bioForDesc}` : bioForDesc;

  const IOS_URL     = 'https://apps.apple.com/app/id6781227385';
  const ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.corpusapp.corpus';
  const DESKTOP_URL = 'https://corpusapp.io';
  const manualCTA = isEn ? 'Open Corpus' : 'לפתוח את Corpus';
  const eraLabel = isEn ? 'Era' : 'תקופה';
  // Tag labels approved for this commit: About / Quote / More thinkers
  // in EN, and עליו/עליה / ציטוט / הוגים נוספים in HE. "About" takes
  // the feminine form "עליה" when the thinker is in _FEMALE_THINKER_IDS;
  // everyone else reads "עליו".
  const _he_about =
    _PLURAL_THINKER_IDS.has(thinker.id) ? 'עליהם'
    : _FEMALE_THINKER_IDS.has(thinker.id) ? 'עליה'
    : 'עליו';
  const aboutLabel   = isEn ? 'About'         : _he_about;
  const quoteLabel   = isEn ? 'Quote'         : 'ציטוט';
  const relatedLabel = isEn ? 'More thinkers' : 'הוגים נוספים';
  const subjectLabel = (_SUBJECT_LABEL[lang] || _SUBJECT_LABEL.en)[subject] || subject;
  const homeLabel = isEn ? 'Corpus' : 'Corpus';
  // Hero resolver for the guide row. Three mascot thinkers
  // (socrates / smith / freud) ship a chibi on their own page;
  // every other thinker falls back to their portrait webp cropped
  // into the same 78px slot with a subject-tinted frame ring.
  const heroIsChibi = _HAS_CHIBI.has(thinker.id);
  const heroUrl = heroIsChibi
    ? `${SITE_URL}/images/onb-thinkers/${thinker.id}-wave.png`
    : portraitUrl;
  const heroClass = heroIsChibi ? 'guide-chibi' : 'guide-portrait';

  // JSON-LD — Person + WebPage + BreadcrumbList in one @graph block.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${pageUrl}#person`,
        name: nameTxt,
        description: bio,
        image: portraitUrl,
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#page`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: isEn ? 'en' : 'he',
        about: { '@id': `${pageUrl}#person` },
        primaryImageOfPage: cardUrl,
        isPartOf: { '@type': 'WebSite', name: 'Corpus', url: SITE_URL },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeLabel, item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: subjectLabel, item: `${SITE_URL}/#${subject}` },
          { '@type': 'ListItem', position: 3, name: nameTxt, item: pageUrl },
        ],
      },
    ],
  };

  // Related thinkers rendered as reader-v7 .quiz-option cards. Letter
  // badge uses the thinker's first-character initial — EN pages pull
  // from the English name, HE pages from the Hebrew name, so the
  // badge letter matches the glyph the user is reading.
  const _initial = (s) => {
    for (const ch of String(s || '').trim()) return ch.toUpperCase();
    return '?';
  };
  const relatedLinksHtml = related.length
    ? `<section class="section-card" data-sec="related" aria-label="${escapeHtml(relatedLabel)}">
    <div class="section-type-label">${escapeHtml(relatedLabel)}</div>
    <ul class="quiz-options">
${related.map(r => `      <li><a class="quiz-option" href="${SITE_URL}/t/${r.stem}-${lang}.html">
        <span class="opt-letter" aria-hidden="true">${escapeHtml(_initial(r.name))}</span>
        <span>${escapeHtml(r.name)}</span>
      </a></li>`).join('\n')}
    </ul>
  </section>`
    : '';

  // Source quote card follows .section-card[data-sec="source"]
  // exactly: cream/amber tag pill, white card with thick bottom
  // shadow and large faded open-quote mark, attribution with accent
  // bar + bold name.
  const quoteHtml = quote
    ? `<section class="section-card" data-sec="source">
    <div class="section-type-label">${escapeHtml(quoteLabel)}</div>
    <div class="source-quote">
      <blockquote>${escapeHtml(quote)}</blockquote>
      <div class="source-attr"><b>${escapeHtml(nameTxt)}</b></div>
    </div>
  </section>`
    : '';
  // ── Dialogues-with-thinker block (rollout 2026-11-17) ──
  const dwList = Array.isArray(thinkerDialogues) ? thinkerDialogues.slice(0, 3) : [];
  const dwLabel = isEn ? 'Dialogues with ' + nameTxt : 'דיאלוגים עם ' + nameTxt;
  const dialoguesWithHtml = dwList.length ? `<section class="dialogues-with" aria-label="${escapeHtml(dwLabel)}">
    <h2>${escapeHtml(dwLabel)}</h2>
    <ul>
${dwList.map(d => `      <li><a href="${SITE_URL}/d/${d.slug}-${d.weekId}-${d.dayId}-${lang}.html">${escapeHtml(d.title)}<span class="ch">${escapeHtml(d.chapter)}</span></a></li>`).join('\n')}
    </ul>
  </section>` : '';
  // ── Sticky mobile store bar (replaces the sneaky-redirect pattern) ──
  const storeBarHtml = `<div class="store-bar" role="region" aria-label="Get Corpus">
  <div class="store-bar-msg"><a href="${SITE_URL}/go/?utm_source=t&utm_medium=store_bar">${escapeHtml(isEn ? 'Continue in the app.' : 'המשך באפליקציה.')}</a></div>
  <a class="store-bar-badge" href="https://apps.apple.com/us/app/corpus-ideas-worth-knowing/id6781227385" aria-label="App Store" data-ev="t_store_ios"><img src="/site-assets/store-badges/apple-app-store.svg" alt="Download on the App Store" height="44"></a>
  <a class="store-bar-badge" href="https://play.google.com/store/apps/details?id=com.corpusapp.corpus" aria-label="Google Play" data-ev="t_store_android"><img src="/site-assets/store-badges/google-play.png" alt="Get it on Google Play" height="44"></a>
</div>`;

  return `<!doctype html>
<html lang="${lang}" dir="${dir}" class="theme-${subject}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${pageUrl}">${!isEn ? `
<meta name="robots" content="noindex, nofollow">` : ''}

<meta property="og:type" content="profile">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${cardUrl}">
<meta property="og:image:secure_url" content="${cardUrl}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${pageUrl}">
<meta property="og:site_name" content="Corpus">
<meta property="og:locale" content="${isEn ? 'en_US' : 'he_IL'}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${cardUrl}">

<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&family=Rubik:wght@500;700;800;900&family=Assistant:wght@400;600;700;800&display=swap" rel="stylesheet">

<script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
</script>

<style>
  /* Design tokens parsed from index.html :root + html.theme-${subject}
     at build time. Every color/radius/shadow on this page resolves
     through these variables — no hex is hardcoded in the template. */
  :root {
${tokenBlock}
    --thinker-frame: var(--frame-${subject});
  }
  /* Every rule below mirrors the app's reader-v7 dialogue screen.
     Sources: section-type-label at index.html:21416, source-quote
     card at 21562, quiz-option cards at 21793, rd-guide chibi +
     bubble at 21487, btn-reader-next + #reader-btn-bar at 21631.
     Values transcribed verbatim so the /t/ page IS a dialogue
     screen served at a URL. */
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background: #FFFFFF;
    color: #3C3C46;
    font-family: 'Nunito', 'Rubik', 'Assistant', sans-serif;
    min-height: 100dvh;
    -webkit-font-smoothing: antialiased;
    line-height: 1.5;
  }
  body { padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
  :root[dir="rtl"] body,
  html[dir="rtl"] body {
    font-family: 'Rubik', 'Nunito', system-ui, sans-serif;
  }
  .page {
    max-width: 560px;
    margin: 0 auto;
    padding: 16px 20px 32px;
  }
  /* Small quiet breadcrumb above the chibi row. Same uppercase caps
     treatment as reader eyebrows but at section-type-label scale. */
  .breadcrumb {
    font-size: 11px;
    color: #8A87A0;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    font-weight: 800;
    margin: 4px 0 16px;
  }
  .breadcrumb a { color: inherit; text-decoration: none; }
  .breadcrumb a:hover { color: var(--accent); }
  /* ── Chibi + speech bubble row — .rd-guide (index.html:21487) ── */
  .guide {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 4px 0 20px;
  }
  .guide img.guide-chibi {
    height: 78px;
    width: auto;
    flex: 0 0 auto;
  }
  /* Portrait hero for thinkers without a chibi. Same slot size, same
     row alignment; the webp is cropped to a subject-ringed circle
     with the face anchored near the top so each thinker's likeness
     sits where the chibi face would. */
  .guide img.guide-portrait {
    height: 78px;
    width: 78px;
    border-radius: 50%;
    object-fit: cover;
    object-position: center top;
    border: 3px solid var(--thinker-frame);
    background: var(--surface-2);
    flex: 0 0 auto;
  }
  .guide .bubble {
    flex: 1;
    position: relative;
    background: #FFFFFF;
    border: 2px solid #E5E5EA;
    border-radius: 14px;
    padding: 10px 14px;
  }
  .guide .bubble::before {
    content: '';
    position: absolute;
    top: 25px;
    inset-inline-start: -8px;
    width: 12px;
    height: 12px;
    background: #FFFFFF;
    border-left: 2px solid #E5E5EA;
    border-bottom: 2px solid #E5E5EA;
    transform: rotate(45deg);
    z-index: 1;
  }
  :root[dir="rtl"] .guide .bubble::before,
  html[dir="rtl"] .guide .bubble::before {
    transform: rotate(-135deg);
  }
  .guide .bubble::after {
    content: '';
    position: absolute;
    top: 23px;
    inset-inline-start: -1px;
    width: 2px;
    height: 16px;
    background: #FFFFFF;
    z-index: 2;
  }
  :root[dir="rtl"] .guide .bubble::after,
  html[dir="rtl"] .guide .bubble::after {
    inset-inline-start: auto;
    inset-inline-end: -1px;
  }
  /* H1 lives inside the bubble. Name = .rd-gb font + 17px size,
     weight 900 (matches question-bubble heading). */
  .guide h1 {
    font-size: 20px;
    font-weight: 900;
    line-height: 1.2;
    color: #3C3C46;
    margin: 0 0 4px;
    letter-spacing: -0.01em;
  }
  .guide .era {
    font-size: 12px;
    font-weight: 700;
    color: #8A87A0;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin: 0;
  }
  .era-label { }
  /* ── Section card — .section-card (reader-v7 at 21447) ── */
  .section-card {
    background: transparent;
    border: none;
    padding: 0;
    margin: 0 0 24px;
    color: #3C3C46;
  }
  .section-type-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'Nunito', system-ui, sans-serif;
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 1px;
    text-transform: uppercase;
    border-radius: 9px;
    padding: 5px 10px;
    margin-bottom: 10px;
    border: none;
    background: var(--accent-tint, #F3EEFF);
    color: var(--accent-dark, #5631C9);
  }
  :root[dir="rtl"] .section-type-label,
  html[dir="rtl"] .section-type-label {
    font-family: 'Rubik', 'Nunito', system-ui, sans-serif;
  }
  .section-card[data-sec="source"] .section-type-label {
    background: #FFF1D6;
    color: #B5700A;
  }
  /* ── Bio body — reader-v7 .section-body (21462) ── */
  .bio {
    font-size: 17px;
    font-weight: 600;
    line-height: 1.65;
    color: #3C3C46;
    margin: 0;
  }
  /* ── Source quote card — [data-sec="source"] .source-quote (21562) ── */
  .source-quote {
    position: relative;
    border: 2px solid #E5E5EA;
    border-radius: 20px;
    box-shadow: 0 4px 0 #E5E5EA;
    background: #FFFFFF;
    padding: 18px 18px 16px;
    margin: 4px 0 0;
    overflow: hidden;
  }
  .source-quote::before {
    content: "\\201C";
    position: absolute;
    top: -18px;
    inset-inline-start: 10px;
    font: 900 110px Georgia, serif;
    color: var(--accent-soft-border, #B9A3FF);
    opacity: 0.5;
    line-height: 1;
    pointer-events: none;
  }
  .source-quote blockquote {
    position: relative;
    padding-top: 26px;
    font-size: 19px;
    font-weight: 800;
    line-height: 1.45;
    font-style: italic;
    color: #3C3C46;
    margin: 0;
    border: none;
    padding-inline-start: 0;
  }
  .source-attr {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 14px;
    position: relative;
    font-size: 12.5px;
    font-weight: 800;
    color: #8A87A0;
    border: none;
    padding: 0;
  }
  .source-attr::before {
    content: '';
    width: 4px;
    align-self: stretch;
    border-radius: 2px;
    background: var(--accent);
  }
  .source-attr b {
    font-size: 15px;
    font-weight: 900;
    color: #3C3C46;
    display: block;
  }
  /* ── Related — quiz-option cards (21793) wrapped in a list ── */
  .quiz-options {
    list-style: none;
    padding: 0;
    margin: 4px 0 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .quiz-option {
    display: flex;
    align-items: center;
    gap: 12px;
    border: 2px solid #E5E5EA;
    border-radius: 16px;
    box-shadow: 0 4px 0 #E5E5EA;
    background: #FFFFFF;
    color: #3C3C46;
    padding: 13px 14px;
    text-decoration: none;
    font-family: inherit;
    font-size: 16px;
    font-weight: 800;
    line-height: 1.35;
    transition: transform 0.08s, box-shadow 0.08s;
    width: 100%;
  }
  :root[dir="rtl"] .quiz-option,
  html[dir="rtl"] .quiz-option {
    font-family: 'Rubik', 'Nunito', system-ui, sans-serif;
  }
  .quiz-option:active {
    transform: translateY(3px);
    box-shadow: 0 1px 0 #E5E5EA;
  }
  /* Letter badge = .quiz-option .opt-letter (reader-v7 at 21820).
     Same box + radius + border as the dialogue's A/B/C badge; color
     follows the thinker's subject accent for brand continuity. */
  .quiz-option .opt-letter {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    border: 2px solid var(--accent-soft-border, #E5E5EA);
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    background: var(--accent-tint, #F3EEFF);
    color: var(--accent-dark, #5631C9);
    font-family: 'Nunito', system-ui, sans-serif;
    font-size: 14px;
    font-weight: 900;
    line-height: 1;
  }
  :root[dir="rtl"] .quiz-option .opt-letter,
  html[dir="rtl"] .quiz-option .opt-letter {
    font-family: 'Rubik', 'Nunito', system-ui, sans-serif;
  }
  /* ── Bottom button bar — #reader-btn-bar (21631) sticky on phone,
     inline on wider viewports. ── */
  .reader-btn-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 12px 16px calc(env(safe-area-inset-bottom, 0px) + 20px);
    border-top: 2px solid #E5E5EA;
    background: #FFFFFF;
    z-index: 50;
  }
  .reader-btn-bar .btn-reader-next {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    border: none;
    background: var(--accent);
    color: #FFFFFF;
    font-family: 'Nunito', system-ui, sans-serif;
    font-weight: 900;
    font-size: 16px;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    border-radius: 16px;
    padding: 15px;
    box-shadow: 0 4px 0 var(--accent-dark);
    text-decoration: none;
    text-align: center;
    transition: transform 0.12s, box-shadow 0.12s;
  }
  :root[dir="rtl"] .reader-btn-bar .btn-reader-next,
  html[dir="rtl"] .reader-btn-bar .btn-reader-next {
    font-family: 'Rubik', 'Nunito', system-ui, sans-serif;
  }
  .reader-btn-bar .btn-reader-next:active {
    transform: translateY(4px);
    box-shadow: none;
  }
  .reader-btn-bar .btn-reader-next .arrow {
    font-size: 18px;
    line-height: 1;
  }
  :root[dir="rtl"] .reader-btn-bar .btn-reader-next .arrow,
  html[dir="rtl"] .reader-btn-bar .btn-reader-next .arrow {
    transform: scaleX(-1);
  }
  /* Sticky mobile store bar + dialogues-with block (rollout 2026-11-17) */
  .store-bar { display: none; }
  @media (max-width: 720px) {
    .store-bar {
      display: flex; align-items: center; gap: 10px;
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 60;
      padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
      background: rgba(255,255,255,0.98);
      border-top: 1px solid var(--rule, #E6E4EE);
      box-shadow: 0 -6px 24px rgba(16,7,44,0.08);
    }
    .store-bar-msg {
      flex: 1 1 auto; min-width: 0; font-size: 13px; font-weight: 800;
      line-height: 1.25; color: var(--ink, #1F1838);
    }
    .store-bar-msg a { color: var(--accent); font-weight: 900; text-decoration: underline; }
    .store-bar-badge { flex: 0 0 auto; }
    .store-bar-badge img { height: 44px; width: auto; display: block; }
    main, body { padding-bottom: calc(72px + env(safe-area-inset-bottom, 0px)); }
    .reader-btn-bar { display: none; }
  }
  .dialogues-with { margin: 32px 0 8px; }
  .dialogues-with h2 { font-size: 11px; font-weight: 700; color: var(--text-2); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 14px; }
  .dialogues-with ul { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  .dialogues-with a {
    display: block; padding: 14px 16px;
    background: var(--surface); color: var(--ink);
    border: 1.5px solid var(--border);
    border-bottom: 4px solid var(--border-deep);
    border-radius: 14px; text-decoration: none;
    font-weight: 800; font-size: 15px; line-height: 1.35;
  }
  .dialogues-with a .ch {
    display: block; font-size: 12px; font-weight: 700;
    color: var(--text-2); margin-top: 4px; letter-spacing: 0.04em;
  }
    .corpus-link {
    display: block;
    margin: 4px 0 8px;
    color: #8A87A0;
    font-weight: 700;
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    text-decoration: none;
    text-align: center;
  }
  .corpus-link:hover { color: var(--accent); }
  @media (min-width: 720px) {
    .page { padding: 32px 24px; }
    .reader-btn-bar { position: static; border-top: 2px solid #E5E5EA; margin-top: 16px; padding: 20px 16px; }
    body { padding-bottom: 0; }
  }
</style>
</head>
<body>
<main class="page">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="${SITE_URL}">${escapeHtml(homeLabel)}</a> / <a href="${SITE_URL}/#${subject}">${escapeHtml(subjectLabel)}</a> / <span>${escapeHtml(nameTxt)}</span>
  </nav>
  <section class="guide">
    <img class="${heroClass}" src="${heroUrl}" alt="" aria-hidden="true">
    <div class="bubble">
      <h1>${escapeHtml(nameTxt)}</h1>
      <p class="era"><span class="era-label">${escapeHtml(eraLabel)}: </span>${escapeHtml(eraTxt)}</p>
    </div>
  </section>
  <section class="section-card" data-sec="idea">
    <div class="section-type-label">${escapeHtml(aboutLabel)}</div>
    <p class="bio">${escapeHtml(bio)}</p>
  </section>
  ${quoteHtml}
  ${relatedLinksHtml}
  ${dialoguesWithHtml}
  <a class="corpus-link" href="${SITE_URL}">corpusapp.io</a>
</main>
${storeBarHtml}
<footer class="reader-btn-bar">
  <a class="btn-reader-next" id="manual" href="${IOS_URL}">
    <span>${escapeHtml(manualCTA)}</span>
    <span class="arrow" aria-hidden="true">→</span>
  </a>
</footer>
<script>
  (function () {
    var POSTHOG_KEY = 'phc_vUupVqSRdBay7mQ4Aswudhu8mFHnych6PKNRpP6BHoS4';
    var POSTHOG_URL = 'https://us.i.posthog.com/i/v0/e/';
    var distinctId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : ('anon-' + Date.now() + '-' + Math.random().toString(36).slice(2));

    var ua = navigator.userAgent || '';
    var isIOS     = /iPhone|iPad|iPod/i.test(ua);
    var isAndroid = /Android/i.test(ua);
    var target     = ${JSON.stringify(DESKTOP_URL)};
    var targetKind = 'desktop';
    if (isIOS)          { target = ${JSON.stringify(IOS_URL)};     targetKind = 'ios'; }
    else if (isAndroid) { target = ${JSON.stringify(ANDROID_URL)}; targetKind = 'android'; }

    var baseProps = {
      thinker_id: ${JSON.stringify(thinker.id)},
      subject:    ${JSON.stringify(subject || 'philosophy')},
      lang:       ${JSON.stringify(lang)},
      target:     targetKind,
      referrer:   document.referrer || null,
      $process_person_profile: false
    };

    function beacon(event, extraProps) {
      var props = extraProps ? Object.assign({}, baseProps, extraProps) : baseProps;
      var payload = {
        api_key:     POSTHOG_KEY,
        event:       event,
        distinct_id: distinctId,
        properties:  props,
        timestamp:   new Date().toISOString()
      };
      try {
        var blob = new Blob([JSON.stringify(payload)], { type: 'text/plain' });
        navigator.sendBeacon(POSTHOG_URL, blob);
      } catch (e) { /* never block the redirect on capture failure */ }
    }

    beacon('thinker_landing_page_view');

    var manual = document.getElementById('manual');
    if (manual) {
      manual.href = target;
      manual.addEventListener('click', function () {
        beacon('thinker_landing_cta_click');
      });
    }

    // No mobile auto-redirect. Google treats mobile-only auto-
    // redirects as "sneaky redirects" (spam policy violation);
    // phones instead get the sticky bottom bar in the body plus
    // the <meta name="apple-itunes-app"> smart banner on iOS.
  })();
</script>
</body>
</html>
`;
}


// ─── /d/ content-page helpers (2026-11-17 rollout) ──────────────────
function _stripTags(html) {
  return String(html || '')
    .replace(/<\/p>/gi, '\n\n').replace(/<p[^>]*>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .trim();
}
function _emDash(s) {
  return String(s || '').replace(/\s+—\s+/g, ', ').replace(/—/g, ', ');
}
function _toParagraphs(text, escaper) {
  return text.split(/\n\n+/)
    .map(p => '<p>' + escaper(p).replace(/\n/g, '<br>') + '</p>').join('');
}
function _firstSentencesForMeta(text, max = 150) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const slice = t.slice(0, max);
  const stops = [slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? ')];
  const cut = Math.max(...stops);
  const base = cut > max * 0.5 ? slice.slice(0, cut + 1) : slice;
  return base.replace(/[,;: ]+$/, '') + '…';
}
function _buildDialogueTitle(dayTitleEn, thinkerName) {
  const ideal = dayTitleEn + ': ' + thinkerName + "'s idea in 5 minutes | Corpus";
  if (ideal.length <= 60) return ideal;
  const shorter = thinkerName + ': ' + dayTitleEn + ' | Corpus';
  if (shorter.length <= 60) return shorter;
  const budget = 60 - ' | Corpus'.length;
  const trimmed = dayTitleEn.length > budget
    ? dayTitleEn.slice(0, budget).replace(/[,;: ]+$/, '') + '…'
    : dayTitleEn;
  return trimmed + ' | Corpus';
}
// Pre-compute per-subject dialogue context: siblings + other-dialogues-by-thinker.
function _buildDialogueContext(data, thinkers) {
  const ctx = new Map();            // weekId-dayId → ctx object
  const byThinkerAll = new Map();   // thinkerId → [{weekId,dayId,title,chapter}]
  const allDays = [];
  for (const w of (data.weeks || [])) {
    for (const d of (w.days || [])) {
      if (!d || d.id === 0) continue;
      if (!d.thinkerId || d.isSummary) continue;
      allDays.push({ weekId: w.id, dayId: d.id, chapter: w, day: d });
      const arr = byThinkerAll.get(d.thinkerId) || [];
      arr.push({ weekId: w.id, dayId: d.id, title: d.titleEn || d.title, chapter: w.titleEn || w.title });
      byThinkerAll.set(d.thinkerId, arr);
    }
  }
  for (const it of allDays) {
    const chapterDays = (it.chapter.days || []).filter(d => d && d.id !== 0);
    const idx = chapterDays.findIndex(d => d.id === it.dayId);
    const prev = idx > 0 ? chapterDays[idx - 1] : null;
    const next = idx >= 0 && idx < chapterDays.length - 1 ? chapterDays[idx + 1] : null;
    const byThinker = (byThinkerAll.get(it.day.thinkerId) || [])
      .filter(d => !(d.weekId === it.weekId && d.dayId === it.dayId));
    const sameChapter = chapterDays
      .filter(d => d.id !== it.dayId && d.thinkerId && d.thinkerId !== it.day.thinkerId && d.titleEn)
      .map(d => ({ weekId: it.weekId, dayId: d.id, title: d.titleEn || d.title, chapter: it.chapter.titleEn || it.chapter.title }));
    const moreBy = (byThinker.length >= 3 ? byThinker.slice(0, 3)
      : [...byThinker, ...sameChapter].slice(0, 3));
    ctx.set(it.weekId + '-' + it.dayId, { prev, next, moreBy });
  }
  return ctx;
}

// ─── renderDialoguePage: the new /d/ content template (EN only) ─────
function renderDialoguePage({
  subject, weekId, dayId,
  day, chapter, thinker,
  siblingCtx,      // { prev, next, moreBy }
  themeTokens,
  stemFor,
}) {
  const _thinkerStem = (stemFor && stemFor(day.thinkerId, subject)) || day.thinkerId;
  const slug = _SUBJECT_SLUG[subject] || 'phil';
  const subjectLabel = _SUBJECT_LABEL.en[subject] || subject;
  const subjectHub   = '/' + subject + '/';
  const canonical    = SITE_URL + '/d/' + slug + '-' + weekId + '-' + dayId + '-en.html';
  const ogImage      = SITE_URL + '/share/cards/en/' + slug + '-' + weekId + '-' + dayId + '.png';
  const accentDark   = (themeTokens && themeTokens[subject] && themeTokens[subject].get('accent-dark')) || '#5A35A8';
  const accent       = (themeTokens && themeTokens[subject] && themeTokens[subject].get('accent'))      || '#7B4FD4';
  const accentTint   = (themeTokens && themeTokens[subject] && themeTokens[subject].get('accent-tint')) || '#F5EFFE';
  const accentSoft   = (themeTokens && themeTokens[subject] && themeTokens[subject].get('accent-soft-border')) || '#C4A8F5';

  const idea = (day.sections || []).find(s => s.type === 'idea');
  const sourceSec = (day.sections || []).find(s => s.type === 'source');
  const quiz = (day.sections || []).find(s => s.type === 'quiz');

  const ideaText  = _emDash(_stripTags(idea && idea.contentEn || ''));
  const ideaTitle = _emDash(idea && idea.titleEn || "Today's idea");
  const ideaParas = _toParagraphs(ideaText, escapeHtml);
  const title     = _buildDialogueTitle(day.titleEn || day.title || '', thinker.name);
  const metaDesc  = _firstSentencesForMeta(ideaText);

  // Source gate: only PD_THINKERS. For the 6 overrides use PD_QUOTE_OVERRIDES.
  const key = subject + '-' + weekId + '-' + dayId;
  const isPd = PD_THINKERS.has(day.thinkerId);
  const quoteText = isPd
    ? (PD_QUOTE_OVERRIDES.get(key) || (sourceSec && sourceSec.quoteEn) || '')
    : '';
  const sourceTitle = isPd ? _emDash(sourceSec && sourceSec.titleEn || '') : '';
  const sourceAttr  = isPd ? _emDash((sourceSec && sourceSec.attrEn || '').replace(/^-\s*/, '')) : '';

  // Quiz: one question with explanation collapsed behind the answer.
  const quizQuestion = quiz && quiz.questionEn ? _emDash(quiz.questionEn) : '';
  const quizIntro    = quiz && quiz.introEn    ? _emDash(quiz.introEn)    : '';
  const quizOptions  = quiz && Array.isArray(quiz.optionsEn) ? quiz.optionsEn : [];
  const quizCorrect  = quiz && Number.isInteger(quiz.correctIndex) ? quiz.correctIndex : 0;
  const quizExplain  = _emDash(_stripTags(quiz && quiz.explanationEn || ''));
  const quizOptsHtml = quizOptions.map((o, i) =>
    '<button type="button" class="lv-opt" data-i="' + i + '"><span class="l">' +
    String.fromCharCode(65+i) + '</span>' + escapeHtml(_emDash(o)) + '</button>'
  ).join('');

  // Siblings
  const prev = siblingCtx.prev;
  const next = siblingCtx.next;
  const moreBy = siblingCtx.moreBy || [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': canonical + '#resource',
        name: day.titleEn,
        url: canonical,
        description: metaDesc,
        inLanguage: 'en',
        teaches: thinker.name,
        educationLevel: 'All',
        timeRequired: 'PT5M',
        about: { '@type': 'Person', name: thinker.name },
        isPartOf: { '@type': 'Course', name: subjectLabel + ': ' + (chapter.titleEn || chapter.title) },
        publisher: { '@type': 'Organization', name: 'Corpus', url: SITE_URL },
        image: ogImage,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Corpus',      item: SITE_URL + '/' },
          { '@type': 'ListItem', position: 2, name: subjectLabel,  item: SITE_URL + subjectHub },
          { '@type': 'ListItem', position: 3, name: chapter.titleEn || chapter.title, item: SITE_URL + subjectHub + '#chapter-' + weekId },
          { '@type': 'ListItem', position: 4, name: day.titleEn,  item: canonical },
        ],
      },
    ],
  };

  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(metaDesc)}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="${accent}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Corpus">
<meta property="og:title" content="${escapeHtml(day.titleEn)}">
<meta property="og:description" content="${escapeHtml(metaDesc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${ogImage}">
<meta name="apple-itunes-app" content="app-id=6781227385">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<link rel="preload" href="/site-assets/fonts/nunito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:Nunito;src:url(/site-assets/fonts/nunito-latin-wght-normal.woff2) format("woff2");font-weight:200 1000;font-style:normal;font-display:swap}
@font-face{font-family:Nunito;src:url(/site-assets/fonts/nunito-latin-wght-italic.woff2) format("woff2");font-weight:200 1000;font-style:italic;font-display:swap}
:root{
  --accent:${accent};--accent-dk:${accentDark};--accent-tint:${accentTint};--accent-soft:${accentSoft};
  --amber-bg:#FFF1D6;--amber:#B5700A;
  --ink:#1F1838;--text:#4B4763;--muted:#65637A;--line:#E6E4EE;--line-dk:#D5D2E0;--soft:#F8F5FF;
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;--s6:32px;--s7:48px;--s8:64px;--s9:96px;
  --r-sm:12px;--r-md:20px;--r-lg:28px;
  --wrap:900px;--pad:clamp(20px,5vw,48px);
  --ease:cubic-bezier(.2,.7,.2,1);
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--text);font:500 17px/1.6 Nunito,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
img{display:block;max-width:100%;height:auto}
a{color:inherit;text-decoration:none}
h1,h2,h3{color:var(--ink);margin:0;font-weight:900;letter-spacing:-.02em}
h1{font-size:clamp(32px,4vw,56px);line-height:1.08}
h2{font-size:clamp(22px,2vw,28px);line-height:1.2}
.wrap{max-width:calc(var(--wrap) + 2*var(--pad));margin:0 auto;padding:0 var(--pad)}
.nav{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.9);backdrop-filter:saturate(1.6) blur(14px);border-bottom:1px solid var(--line)}
.nav .wrap{display:flex;align-items:center;height:68px;gap:var(--s6)}
.nav .logo{font-family:Nunito,sans-serif;font-weight:900;font-size:22px;color:var(--accent);letter-spacing:-.03em}
.nav ul{display:none;gap:var(--s6);list-style:none;margin:0 0 0 var(--s4);padding:0}
.nav ul a{font-size:14px;font-weight:800;color:var(--text)}
.nav .btn{margin-left:auto;display:inline-flex;align-items:center;height:44px;padding:0 18px;border-radius:13px;background:var(--accent);color:#fff;font:900 13px/1 Nunito;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 4px 0 var(--accent-dk)}
@media (min-width:720px){.nav ul{display:flex}}
.bc{padding:var(--s6) 0 var(--s4);font-size:13px;color:var(--muted);font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.bc a{color:var(--muted)}.bc a:hover{color:var(--accent)}.bc i{opacity:.4;font-style:normal;margin:0 var(--s2)}
.hdr{padding-bottom:var(--s7)}
.hdr h1{margin-bottom:var(--s4)}
.hdr .meta{font-size:15px;font-weight:700;color:var(--muted);display:flex;gap:var(--s3);flex-wrap:wrap;align-items:center}
.hdr .meta a{color:var(--accent);font-weight:900}
.hdr .meta span.dot{opacity:.4}
.sec{margin-bottom:var(--s8);scroll-margin-top:80px}
.tag{display:inline-flex;align-items:center;padding:7px 14px;border-radius:10px;font-size:12px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;margin-bottom:var(--s5)}
.tag-idea{background:var(--accent-tint);color:var(--accent-dk)}
.tag-source{background:var(--amber-bg);color:var(--amber)}
.tag-quiz{background:#DDF4FF;color:#1C7FB5}
.prose{font-size:18px;line-height:1.75;color:var(--ink)}
.prose p{margin:0 0 var(--s4)}
.prose strong{color:var(--accent-dk);font-weight:900}
.src{position:relative;background:#fff;border:2px solid var(--line);border-radius:var(--r-lg);box-shadow:0 8px 0 var(--line);padding:clamp(48px,5vw,64px) clamp(28px,4vw,52px) clamp(28px,3vw,40px);margin:var(--s4) 0 0}
.src::before{content:"\\201C";position:absolute;top:-34px;left:24px;font:900 160px/1 Georgia,serif;color:var(--accent-soft)}
.src blockquote{margin:0;font-style:italic;font-weight:850;font-size:clamp(22px,2.2vw,30px);line-height:1.42;color:var(--ink);letter-spacing:-.01em}
.src .attr{display:flex;align-items:center;gap:var(--s3);margin-top:var(--s5);font-size:13px;font-weight:900;letter-spacing:.12em;color:var(--muted);text-transform:uppercase}
.src .attr::before{content:"";width:4px;height:22px;border-radius:4px;background:var(--accent)}
.live{position:relative;border:2px solid var(--line);border-radius:var(--r-md);background:var(--soft);padding:var(--s5);max-width:none;margin-top:var(--s4)}
.lv-bub{position:relative;background:#fff;border:2px solid var(--line);border-radius:16px;padding:14px 18px;font-size:17px;font-weight:900;color:var(--ink);margin:0 0 var(--s4)}
.lv-case{margin:0 0 var(--s4);border:2px solid var(--line);border-radius:16px;background:#fff;box-shadow:0 4px 0 var(--line);padding:14px 16px;font-style:italic;font-weight:700;font-size:15px;line-height:1.45;color:#3D1F7A}
.lv-opts{display:grid;gap:10px}
.lv-opt{display:flex;align-items:center;gap:14px;width:100%;min-height:54px;padding:7px 14px;background:#fff;border:2px solid #E5E5EA;border-radius:16px;box-shadow:0 4px 0 #E5E5EA;font:600 17px/1.25 Nunito,sans-serif;color:#3C3C46;text-align:left;cursor:pointer;transition:transform .12s,box-shadow .12s,background .2s}
.lv-opt:hover{background:#FAF9FD}.lv-opt:active{transform:translateY(4px);box-shadow:none}
.lv-opt .l{flex:0 0 34px;height:34px;border-radius:10px;border:2px solid #E5E5EA;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;color:var(--muted)}
.lv-opt.right{background:#E5F8EC;border-color:#58CC02;box-shadow:0 4px 0 #46A302}
.lv-opt.right .l{background:#58CC02;border-color:#58CC02;color:#fff}
.lv-opt.wrong{background:#FFDFE0;border-color:#FF4B4B;box-shadow:0 4px 0 #D33131}
.lv-opt.wrong .l{background:#FF4B4B;border-color:#FF4B4B;color:#fff}
.live[data-state="right"] .lv-expl,.live[data-state="wrong"] .lv-expl{display:block}
.lv-expl{display:none;margin-top:var(--s4);padding:var(--s4);background:#fff;border-radius:16px;border:2px solid var(--accent-soft);box-shadow:0 4px 0 var(--accent-soft);font-size:16px;line-height:1.6;color:var(--ink);font-weight:600}
.lv-expl strong{color:var(--accent-dk);font-weight:900}
.cta{background:var(--accent-dk);color:#fff;border-radius:var(--r-lg);box-shadow:0 10px 0 rgba(0,0,0,.18);padding:clamp(32px,4vw,48px);text-align:center;margin:var(--s7) 0}
.cta h2{color:#fff;margin:0 0 var(--s3);font-size:clamp(24px,2.4vw,32px)}
.cta p{color:#fff;margin:0 0 var(--s5);font-size:17px}
.cta .badges{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;align-items:center}
.cta .badges img{height:56px;width:auto;display:block}
.sibs{display:grid;grid-template-columns:1fr 1fr;gap:var(--s4);margin:var(--s7) 0}
.sib{display:flex;flex-direction:column;gap:6px;padding:var(--s4) var(--s5);background:#fff;border:2px solid var(--line);border-radius:var(--r-md);box-shadow:0 5px 0 var(--line);min-height:72px}
.sib em{font-style:normal;font-size:12px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.sib b{font-size:17px;font-weight:900;color:var(--ink)}
.sib.disabled{opacity:.35;pointer-events:none}
.more{margin:var(--s7) 0}
.more h3{font-size:14px;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin-bottom:var(--s4)}
.more .grid{display:grid;grid-template-columns:1fr;gap:var(--s3)}
.more a{display:flex;align-items:center;gap:var(--s3);padding:14px 16px;border:2px solid var(--line);border-radius:var(--r-md);box-shadow:0 4px 0 var(--line);background:#fff;transition:transform .12s}
.more a:hover{transform:translateY(-2px);box-shadow:0 6px 0 var(--line)}
.more a b{font-size:16px;font-weight:900;color:var(--ink)}
.more a span{font-size:13px;font-weight:700;color:var(--muted);margin-left:auto}
@media (min-width:720px){.more .grid{grid-template-columns:repeat(3,1fr)}}
footer{border-top:1px solid var(--line);padding:var(--s7) 0 var(--s6);font-size:14px;color:var(--muted);margin-top:var(--s9)}
footer .wrap{display:flex;flex-wrap:wrap;gap:var(--s4);justify-content:space-between;align-items:center}
footer a{color:var(--muted);font-weight:700}
footer a:hover{color:var(--accent)}
.store-bar{display:none}
@media (max-width:720px){
  .sibs{grid-template-columns:1fr}
  .store-bar{display:flex;align-items:center;gap:10px;position:fixed;left:0;right:0;bottom:0;z-index:60;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(255,255,255,.98);border-top:1px solid var(--line);box-shadow:0 -6px 24px rgba(16,7,44,.08)}
  .store-bar-msg{flex:1 1 auto;min-width:0;font-size:13px;font-weight:800;line-height:1.25;color:var(--ink)}
  .store-bar-msg a{color:var(--accent);font-weight:900;text-decoration:underline}
  .store-bar-badge{flex:0 0 auto}
  .store-bar-badge img{height:44px;width:auto;display:block}
  body{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px))}
}
</style>
</head>
<body>
<header class="nav">
  <div class="wrap">
    <a href="/" class="logo">corpus</a>
    <ul>
      <li><a href="/philosophy/">Philosophy</a></li>
      <li><a href="/economics/">Economics</a></li>
      <li><a href="/psychology/">Psychology</a></li>
    </ul>
    <a class="btn" href="/go/?utm_source=d&amp;utm_medium=nav">Get the app</a>
  </div>
</header>
<main class="wrap">
  <nav class="bc" aria-label="Breadcrumb">
    <a href="/">Corpus</a><i>/</i><a href="${subjectHub}">${escapeHtml(subjectLabel)}</a><i>/</i><a href="${subjectHub}#chapter-${weekId}">${escapeHtml(chapter.titleEn || chapter.title)}</a><i>/</i><span>${escapeHtml(day.titleEn)}</span>
  </nav>
  <header class="hdr">
    <h1>${escapeHtml(day.titleEn)}</h1>
    <p class="meta">
      <a href="/t/${_thinkerStem}-en.html">${escapeHtml(thinker.name)}</a>
      <span class="dot">·</span>
      <span>${escapeHtml(chapter.titleEn || chapter.title)}</span>
      <span class="dot">·</span>
      <span>5-minute dialogue</span>
    </p>
  </header>
  <section class="sec" aria-labelledby="idea-h2">
    <span class="tag tag-idea">Today's idea</span>
    <h2 id="idea-h2">${escapeHtml(ideaTitle)}</h2>
    <div class="prose">${ideaParas}</div>
  </section>
  ${quoteText ? `<section class="sec" aria-labelledby="src-h2">
    <span class="tag tag-source">Source</span>
    <h2 id="src-h2">${escapeHtml(sourceTitle)}</h2>
    <figure class="src">
      <blockquote>${escapeHtml(_emDash(quoteText))}</blockquote>
      <figcaption class="attr">${escapeHtml(sourceAttr)}</figcaption>
    </figure>
  </section>` : ''}
  ${quiz ? `<section class="sec" aria-labelledby="qz-h2">
    <span class="tag tag-quiz">Think it through</span>
    <h2 id="qz-h2">A quick check</h2>
    <div class="live" data-state="ask" data-correct="${quizCorrect}">
      <p class="lv-bub">${escapeHtml(quizQuestion)}</p>
      ${quizIntro ? '<p class="lv-case">' + escapeHtml(quizIntro) + '</p>' : ''}
      <div class="lv-opts" role="group" aria-label="Answer options">${quizOptsHtml}</div>
      ${quizExplain ? '<div class="lv-expl" aria-live="polite"><p>' + escapeHtml(quizExplain) + '</p></div>' : ''}
    </div>
  </section>` : ''}
  <div class="cta">
    <h2>Continue this dialogue in the app</h2>
    <p>Three more sections, each about a minute. Pick it up with ${escapeHtml(thinker.name)}.</p>
    <div class="badges">
      <a href="https://apps.apple.com/us/app/corpus-ideas-worth-knowing/id6781227385" data-ev="d_store_ios"><img src="/site-assets/store-badges/apple-app-store.svg" alt="Download on the App Store" height="56"></a>
      <a href="https://play.google.com/store/apps/details?id=com.corpusapp.corpus" data-ev="d_store_android"><img src="/site-assets/store-badges/google-play.png" alt="Get it on Google Play" height="56"></a>
    </div>
  </div>
  <nav class="sibs" aria-label="Chapter navigation">
    ${prev && prev.titleEn ? '<a class="sib" href="/d/' + slug + '-' + weekId + '-' + prev.id + '-en.html"><em>← Previous dialogue</em><b>' + escapeHtml(prev.titleEn) + '</b></a>' : '<span class="sib disabled"><em>← Previous dialogue</em><b>Start of chapter</b></span>'}
    ${next && next.titleEn ? '<a class="sib" href="/d/' + slug + '-' + weekId + '-' + next.id + '-en.html"><em>Next dialogue →</em><b>' + escapeHtml(next.titleEn) + '</b></a>' : '<span class="sib disabled"><em>Next dialogue →</em><b>Chapter complete</b></span>'}
  </nav>
  ${moreBy.length ? `<section class="more">
    <h3>More from ${escapeHtml(chapter.titleEn || chapter.title)}</h3>
    <div class="grid">
      ${moreBy.map(e => '<a href="/d/' + slug + '-' + e.weekId + '-' + e.dayId + '-en.html"><b>' + escapeHtml(e.title) + '</b><span>' + escapeHtml(e.chapter) + '</span></a>').join('')}
    </div>
  </section>` : ''}
</main>
<footer>
  <div class="wrap">
    <span>© 2026 Corpus</span>
    <span><a href="https://get.corpusapp.io/privacy.html" rel="noopener">Privacy</a> · <a href="https://get.corpusapp.io/terms.html" rel="noopener">Terms</a> · <a href="mailto:hello@corpusapp.io">Contact</a></span>
  </div>
</footer>
<div class="store-bar" role="region" aria-label="Get Corpus">
  <div class="store-bar-msg"><a href="/go/?utm_source=d&amp;utm_medium=store_bar">Continue in the app.</a></div>
  <a class="store-bar-badge" href="https://apps.apple.com/us/app/corpus-ideas-worth-knowing/id6781227385" aria-label="App Store" data-ev="d_store_ios"><img src="/site-assets/store-badges/apple-app-store.svg" alt="Download on the App Store" height="44"></a>
  <a class="store-bar-badge" href="https://play.google.com/store/apps/details?id=com.corpusapp.corpus" aria-label="Google Play" data-ev="d_store_android"><img src="/site-assets/store-badges/google-play.png" alt="Get it on Google Play" height="44"></a>
</div>
<script>
(function(){
  var live = document.querySelector('.live');
  if (!live) return;
  var correct = parseInt(live.dataset.correct, 10);
  live.querySelectorAll('.lv-opt').forEach(function(btn){
    btn.addEventListener('click', function(){
      if (live.dataset.state !== 'ask') return;
      var i = parseInt(btn.dataset.i, 10);
      var ok = i === correct;
      btn.classList.add(ok ? 'right' : 'wrong');
      if (!ok) live.querySelector('.lv-opt[data-i="' + correct + '"]').classList.add('right');
      live.dataset.state = ok ? 'right' : 'wrong';
      try { window.posthog && posthog.capture('d_quiz_answer', { correct: ok, weekId: ${weekId}, dayId: ${JSON.stringify(dayId)}, subject: ${JSON.stringify(subject)} }); } catch(_){}
    });
  });
})();
</script>
</body>
</html>
`;
}

// Which subject(s) a thinker belongs to, in priority order for image /
// theme selection. Default is philosophy — matches the in-app default
// when `subject` is unset. Multi-subject thinkers (Kahneman) list all.
function _subjectsForThinker(t) {
  if (Array.isArray(t.subjects) && t.subjects.length) return t.subjects;
  if (t.subject) return [t.subject];
  return ['philosophy'];
}

// ─────────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────────

async function main() {
  _registerFonts();

  const { corpusData, economicsData, psychologyData, THINKERS, THINKERS_EN } = extractData();

  // Per-subject dialogue siblings + more-by-thinker context, computed
  // once at build time so renderDialoguePage can just look up.
  const dialogueContexts = new Map();
  dialogueContexts.set('philosophy', _buildDialogueContext(corpusData, THINKERS_EN));
  dialogueContexts.set('economics',  _buildDialogueContext(economicsData, THINKERS_EN));
  dialogueContexts.set('psychology', _buildDialogueContext(psychologyData, THINKERS_EN));
  // Design tokens parsed once; passed to renderDialoguePage per subject.
  const dialogueThemeTokens = _loadDesignTokens();

  // stemFor(id, subject) resolves on-disk /t/ stem (id or id-subject).
  // Hoisted here so renderDialoguePage can build valid /t/ links.
  const _stemByIdSubject = new Map();
  for (const t of THINKERS_EN) {
    if (!t || !t.id) continue;
    if (!t.image && !(t.images && Object.keys(t.images).length)) continue;
    const subs = _subjectsForThinker(t);
    const multi = subs.length > 1;
    for (const s of subs) _stemByIdSubject.set(`${t.id}|${s}`, multi ? `${t.id}-${s}` : t.id);
  }
  const dialogueStemFor = (id, subject) => _stemByIdSubject.get(`${id}|${subject}`) || id;

  const subjects = [
    { subject: 'philosophy', data: corpusData     },
    { subject: 'economics',  data: economicsData  },
    { subject: 'psychology', data: psychologyData },
  ];

  // Manifest maps (subject, weekId, dayId, lang) → generated card + page paths.
  const manifest = { generatedAt: new Date().toISOString(), items: [] };

  for (const { subject, data } of subjects) {
    if (!data || !Array.isArray(data.weeks)) continue;
    for (const week of data.weeks) {
      if (!week || !Array.isArray(week.days)) continue;
      for (const day of week.days) {
        if (!day) continue;
        // Day 0 preambles auto-complete on tap-through (finishDay short-
        // circuits at day.id === 0) and never surface a completion modal
        // or share button, so a share card would be dead weight.
        if (day.id === 0) continue;

        // Kind classification. thinker → normal renderCard path. Every
        // thinker-less dialogue gets a kindless card + landing page.
        //
        //   thinker  — day.thinkerId is set. Existing renderCard.
        //   summary  — day.isSummary === true. Chapter-completion moment.
        //   intro    — chapter day 1 with no thinker (philosophy 2.1 / 3.1
        //              / 4.1 shape). "Started a new chapter" beat.
        //   other    — everything else with thinkerId null (philosophy 4.5
        //              comparative critique; catch-all for future data).
        let kind;
        if (day.thinkerId) kind = 'thinker';
        else if (day.isSummary) kind = 'summary';
        else if (day.id === 1)  kind = 'intro';
        else                    kind = 'other';

        for (const lang of ['he', 'en']) {
          const isEn = lang === 'en';
          const dayTitle = isEn
            ? (day.titleEn || day.title)
            : (day.title    || day.titleEn);
          if (!dayTitle) continue;

          const slug = _SUBJECT_SLUG[subject] || 'phil';
          const cardFileName = `${slug}-${week.id}-${day.id}.png`;
          const pageFileName = `${slug}-${week.id}-${day.id}-${lang}.html`;

          if (kind === 'thinker') {
            const thinker = (isEn ? THINKERS_EN : THINKERS).find(t => t.id === day.thinkerId);
            if (!thinker) {
              console.warn('[gen:share] thinker not found for id', day.thinkerId, 'lang', lang);
              continue;
            }
            if (CANVAS_ENABLED) {
              const cardDir  = path.join(OUT_CARDS, lang);
              fs.mkdirSync(cardDir, { recursive: true });
              const buf = await renderCard({ thinker, dayTitle, subject, lang });
              fs.writeFileSync(path.join(cardDir, cardFileName), buf);
            }
            fs.mkdirSync(OUT_PAGES, { recursive: true });
            if (lang === 'en' && !day.isSummary) {
              const ctxKey = week.id + '-' + day.id;
              const ctxForDay = (dialogueContexts.get(subject) || new Map()).get(ctxKey) || { prev: null, next: null, moreBy: [] };
              fs.writeFileSync(path.join(OUT_PAGES, pageFileName), renderDialoguePage({
                subject, weekId: week.id, dayId: day.id,
                day, chapter: week, thinker,
                siblingCtx: ctxForDay,
                themeTokens: dialogueThemeTokens,
                stemFor: dialogueStemFor,
              }));
            } else {
              fs.writeFileSync(path.join(OUT_PAGES, pageFileName), renderPage({
                weekId: week.id, dayId: day.id, thinker, dayTitle, subject, lang,
                isSummary: !!day.isSummary,
              }));
            }
            manifest.items.push({
              weekId: week.id, dayId: day.id, subject, lang,
              thinkerId: day.thinkerId, title: dayTitle,
              card: `share/cards/${lang}/${cardFileName}`,
              page: `d/${pageFileName}`,
            });
          } else {
            // Kindless dialogue (summary / intro / other). Chapter context
            // and kind label come from the enclosing week + kind above.
            const chapterTitle = isEn
              ? (week.titleEn || week.title || '')
              : (week.title || week.titleEn || '');
            const kindLabel = _kindlessLabel(kind, lang, week.id);
            if (CANVAS_ENABLED) {
              const cardDir = path.join(OUT_CARDS, lang);
              fs.mkdirSync(cardDir, { recursive: true });
              const buf = await renderKindlessCard({
                dayTitle, subject, lang,
                chapterId: week.id, chapterTitle, kindLabel, kind,
              });
              fs.writeFileSync(path.join(cardDir, cardFileName), buf);
            }
            fs.mkdirSync(OUT_PAGES, { recursive: true });
            fs.writeFileSync(path.join(OUT_PAGES, pageFileName), renderPage({
              weekId: week.id, dayId: day.id,
              // No thinker — renderPage's inner treatment falls through
              // to the day-title-driven meta already (bio/quote fields
              // guarded by `thinker &&`). Pass a minimal shape so the
              // template's field accesses don't NPE.
              thinker: { id: null, name: '', era: '', bio: '', quote: '' },
              dayTitle, subject, lang,
              isSummary: kind === 'summary',
            }));
            manifest.items.push({
              weekId: week.id, dayId: day.id, subject, lang,
              thinkerId: null, kind, title: dayTitle,
              isSummary: kind === 'summary',
              card: `share/cards/${lang}/${cardFileName}`,
              page: `d/${pageFileName}`,
            });
          }
        }
      }
    }
  }

  // Manifest
  fs.mkdirSync(OUT_CARDS, { recursive: true });
  fs.writeFileSync(
    path.join(OUT_CARDS, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n'
  );

  console.log(`[gen:share] wrote ${manifest.items.length} pages` +
              (CANVAS_ENABLED ? ` + ${manifest.items.length} cards` : ' (cards skipped — canvas not installed)'));
  if (CANVAS_ENABLED) console.log(`[gen:share] cards → ${path.relative(ROOT, OUT_CARDS)}`);
  console.log(`[gen:share] pages → ${path.relative(ROOT, OUT_PAGES)}`);
  console.log(`[gen:share] manifest → ${path.relative(ROOT, path.join(OUT_CARDS, 'manifest.json'))}`);

  // ─── Thinker cards + pages (parallel to dialogues; one variant per
  // subject a thinker belongs to, both languages). Multi-subject thinkers
  // (Kahneman) produce per-subject file variants so the portrait override
  // and theme match the sharing context.
  // Design tokens parsed once from index.html :root + html.theme-*,
  // handed to every renderThinkerPage call so the standalone pages
  // share the app's palette without a runtime dependency.
  const themeTokens = _loadDesignTokens();

  // stemFor(id, subject) resolver for related-thinker links (stem =
  // id or id-subject, matching on-disk filenames).
  const stemByIdSubject = new Map();
  for (const t of THINKERS_EN) {
    if (!t || !t.id) continue;
    if (!t.image && !(t.images && Object.keys(t.images).length)) continue;
    const subs = _subjectsForThinker(t);
    const multi = subs.length > 1;
    for (const s of subs) stemByIdSubject.set(`${t.id}|${s}`, multi ? `${t.id}-${s}` : t.id);
  }
  const stemFor = (id, subject) => stemByIdSubject.get(`${id}|${subject}`) || '';

  // Legacy stem aliases — a thinker whose on-disk stem used to be the
  // bare id and is now subject-suffixed (because the thinker moved to
  // cross-subject). Older installs of the app still build share URLs
  // with the bare stem (e.g. share/thinkers/portrait/<lang>/frankl.png)
  // and the /t/frankl-<lang>.html landing page; those users would get
  // 404 after we deploy. For each entry below we write an extra copy of
  // the subject-suffixed artefact at the bare-stem path so the old URLs
  // keep resolving to the thinker's primary-subject card.
  //
  //   key:   bare legacy stem the old app builds
  //   value: subject-suffixed stem whose assets to copy from
  const LEGACY_STEM_ALIASES = {
    frankl: 'frankl-psychology',  // Frankl was psychology-only; now cross-listed into philosophy too.
  };
  const thinkerManifest = { generatedAt: new Date().toISOString(), items: [] };
  for (const lang of ['he', 'en']) {
    const list = (lang === 'en') ? THINKERS_EN : THINKERS;
    for (const t of list) {
      if (!t || !t.id) continue;
      // Every thinker with an illustration gets a card. Quote is no
      // longer the hero — the collectible artwork is — so an unset
      // quote is not a skip reason.
      if (!t.image && !(t.images && Object.keys(t.images).length)) continue;
      const subs = _subjectsForThinker(t);
      const hasSubjectSuffix = subs.length > 1;
      for (const subject of subs) {
        const stem = hasSubjectSuffix ? `${t.id}-${subject}` : t.id;
        if (CANVAS_ENABLED) {
          // Landscape 1200×630 → og:image for the /t/ page.
          const landDir  = path.join(OUT_THINKERS, lang);
          const landFile = path.join(landDir, `${stem}.png`);
          fs.mkdirSync(landDir, { recursive: true });
          const landBuf = await renderThinkerCardLandscape({ thinker: t, subject, lang });
          fs.writeFileSync(landFile, landBuf);
          // Portrait 1080×1920 → native share-sheet file attachment. PNG
          // (not JPEG) — see the encoder-bug comment inside
          // renderThinkerCardPortrait. Kept in a `portrait/`
          // subdirectory so a directory listing tells the two variants
          // apart at a glance; pngquant compresses it in the post-pass.
          const portDir  = path.join(OUT_THINKERS, 'portrait', lang);
          const portFile = path.join(portDir, `${stem}.png`);
          fs.mkdirSync(portDir, { recursive: true });
          const portBuf = await renderThinkerCardPortrait({ thinker: t, subject, lang });
          fs.writeFileSync(portFile, portBuf);
        }
        fs.mkdirSync(OUT_THINKER_PAGES, { recursive: true });
        const pageFile = path.join(OUT_THINKER_PAGES, `${stem}-${lang}.html`);
        // "Dialogues with <thinker>" list for the new block on /t/ pages.
        // Pull from the dialogue-context map built above; scope to this
        // thinker in this subject; EN-only (HE /t/ pages keep the empty
        // block — no HE /d/ rollout in this commit).
        const _tdCtx = (lang === 'en') ? (dialogueContexts.get(subject) || new Map()) : null;
        const _tdList = _tdCtx ? [..._tdCtx.values()]
          .filter(_ => true)   // see below
          : [];
        // Flatten to rows and filter by this thinker's id.
        const subjectData = { philosophy: corpusData, economics: economicsData, psychology: psychologyData }[subject];
        const _tdSubj = _buildDialogueContext(subjectData, THINKERS_EN); // reuse
        const _tdRows = [];
        for (const w of (subjectData.weeks || [])) for (const d of (w.days || [])) {
          if (!d || d.id === 0 || d.isSummary) continue;
          if (d.thinkerId !== t.id) continue;
          _tdRows.push({
            slug: _SUBJECT_SLUG[subject] || 'phil',
            weekId: w.id, dayId: d.id,
            title: d.titleEn || d.title,
            chapter: w.titleEn || w.title,
          });
        }
        fs.writeFileSync(pageFile, renderThinkerPage({
          thinker: t, subject, lang, hasSubjectSuffix,
          relatedList: list,
          stemFor,
          themeTokens,
          thinkerDialogues: (lang === 'en') ? _tdRows : [],
        }));
        thinkerManifest.items.push({
          thinkerId: t.id,
          subject,
          lang,
          name: t.name,
          era:  t.era,
          cardLandscape: `share/thinkers/${lang}/${stem}.png`,
          cardPortrait:  `share/thinkers/portrait/${lang}/${stem}.png`,
          page:          `t/${stem}-${lang}.html`,
        });
      }
    }
  }
  fs.mkdirSync(OUT_THINKERS, { recursive: true });
  fs.writeFileSync(
    path.join(OUT_THINKERS, 'manifest.json'),
    JSON.stringify(thinkerManifest, null, 2) + '\n'
  );
  console.log(`[gen:share] wrote ${thinkerManifest.items.length} thinker pages` +
              (CANVAS_ENABLED ? ` + ${thinkerManifest.items.length * 2} thinker cards (landscape + portrait)` : ''));
  console.log(`[gen:share] thinker cards → ${path.relative(ROOT, OUT_THINKERS)}`);
  console.log(`[gen:share] thinker pages → ${path.relative(ROOT, OUT_THINKER_PAGES)}`);
  // Write legacy-stem copies so older app releases that built bare-stem
  // share URLs (e.g. frankl.png) still resolve after this deploy.
  let _aliasCount = 0;
  for (const [legacyStem, sourceStem] of Object.entries(LEGACY_STEM_ALIASES)) {
    for (const lang of ['en', 'he']) {
      const pairs = [
        [path.join(OUT_THINKERS, lang, `${sourceStem}.png`),            path.join(OUT_THINKERS, lang, `${legacyStem}.png`)],
        [path.join(OUT_THINKERS, 'portrait', lang, `${sourceStem}.png`), path.join(OUT_THINKERS, 'portrait', lang, `${legacyStem}.png`)],
        [path.join(OUT_THINKER_PAGES, `${sourceStem}-${lang}.html`),     path.join(OUT_THINKER_PAGES, `${legacyStem}-${lang}.html`)],
      ];
      for (const [src, dst] of pairs) {
        if (fs.existsSync(src)) {
          fs.mkdirSync(path.dirname(dst), { recursive: true });
          fs.copyFileSync(src, dst);
          _aliasCount++;
        }
      }
    }
  }
  if (_aliasCount) console.log(`[gen:share] wrote ${_aliasCount} legacy-stem aliases (${Object.keys(LEGACY_STEM_ALIASES).join(', ')})`);

  // ─── Brand OG card for /, /go/ — one deterministic 1200×630 PNG. ───
  // The go/ landing + the SPA both point their og:image at
  // https://corpusapp.io/share/og-get.png. Written at the share/ root
  // (not under cards/ or thinkers/) because it is neither per-dialogue
  // nor per-thinker — it is the brand card.
  if (CANVAS_ENABLED) {
    const OUT_SHARE_ROOT = path.join(ROOT, 'share');
    fs.mkdirSync(OUT_SHARE_ROOT, { recursive: true });
    const ogBuf = await renderOgGetCard({ THINKERS_EN });
    const ogFile = path.join(OUT_SHARE_ROOT, 'og-get.png');
    fs.writeFileSync(ogFile, ogBuf);
    console.log(`[gen:share] brand card  → ${path.relative(ROOT, ogFile)}`);
  }

  // ─── sitemap.xml + robots.txt ─────────────────────────────────────────
  // Writes indexable URLs only: every /t/ thinker page (both languages,
  // all subjects — psychology /t/ pages are indexable as of the
  // 2026-11-16 SEO pass) plus every /d/ dialogue page whose subject is
  // NOT in NOINDEX_SUBJECTS. lastmod = today for every entry (build
  // date), which is honest for a regenerated static site.
  _writeSitemapAndRobots({ thinkerManifest, dialogueManifest: manifest });

  // Post-pass: pngquant compression. Cards render at ~200–330KB uncompressed;
  // quantizing to 70–90% quality drops that to ~50–100KB with no visible loss,
  // which keeps every card under the ~300KB WhatsApp/Twitter OG-image soft cap.
  // Skipped silently if pngquant-bin isn't installed (dev-only devDep).
  if (CANVAS_ENABLED) _compressCards();
}

function _writeSitemapAndRobots({ thinkerManifest, dialogueManifest }) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];
  // Marketing surfaces served from _marketing/ by the Pages workflow:
  // home + three subject hubs. The SPA under /app/ is deliberately
  // excluded (and gets a noindex + Disallow via the workflow's
  // sed-injected meta robots + the robots.txt below).
  urls.push({ loc: `${SITE_URL}/`,            lastmod: today });
  urls.push({ loc: `${SITE_URL}/philosophy/`, lastmod: today });
  urls.push({ loc: `${SITE_URL}/economics/`,  lastmod: today });
  urls.push({ loc: `${SITE_URL}/psychology/`, lastmod: today });
  // Every indexable thinker page. EN only — the public site is
  // English. HE /t/ pages still render for in-app shares but ship
  // noindex and are excluded here.
  for (const it of thinkerManifest.items) {
    if (it.lang && it.lang !== 'en') continue;
    const stem = it.page.replace(/^t\//, '').replace(/\.html$/, '');
    urls.push({ loc: `${SITE_URL}/t/${stem}.html`, lastmod: today });
  }
  // Dialogue pages: EN only, and only pages on the new SEO template
  // (thinker dialogues that aren't summaries). Everything else is
  // noindex per the public-English-only decision.
  for (const it of dialogueManifest.items) {
    if (NOINDEX_SUBJECTS.has(it.subject)) continue;
    if (it.lang !== 'en') continue;
    if (it.isSummary) continue;
    if (!it.thinkerId) continue; // non-thinker (intro / comparative / summary) → old template → noindex
    const stem = it.page.replace(/^d\//, '').replace(/\.html$/, '');
    urls.push({ loc: `${SITE_URL}/d/${stem}.html`, lastmod: today });
  }
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`),
    '</urlset>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
  const robots = [
    'User-agent: *',
    'Allow: /',
    // /app/ hosts the SPA. It's the same JS bundle as the native
    // apps, not a page we want ranked against the marketing home.
    'Disallow: /app/',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robots);
  console.log(`[gen:share] sitemap    → sitemap.xml (${urls.length} urls)`);
  console.log(`[gen:share] robots     → robots.txt`);
}

function _compressCards() {
  // pngquant-bin ships the binary at node_modules/pngquant-bin/vendor/pngquant.
  // Probe that path directly — avoids ESM/CJS interop for a devDep that only
  // exposes its binary path.
  const pngquantBin = path.join(ROOT, 'node_modules', 'pngquant-bin', 'vendor', 'pngquant');
  if (!fs.existsSync(pngquantBin)) {
    console.warn('[gen:share] pngquant-bin not installed — skipping compression.');
    return;
  }
  // Recursive PNG walker — cards live at OUT_CARDS/{lang}/*.png and
  // OUT_THINKERS/{lang}/*.png plus OUT_THINKERS/portrait/{lang}/*.png,
  // so a flat one-level scan misses the portrait sibling.
  const pngs = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (entry.endsWith('.png')) pngs.push(full);
    }
  };
  walk(OUT_CARDS);
  walk(OUT_THINKERS);
  // Also pick up any PNG written at the share/ root itself — right now
  // that's just og-get.png (brand card). walk() handles missing dirs so
  // this is a no-op during pages-only runs.
  const ogRoot = path.join(ROOT, 'share', 'og-get.png');
  if (fs.existsSync(ogRoot)) pngs.push(ogRoot);
  if (!pngs.length) return;
  const before = pngs.reduce((a, p) => a + fs.statSync(p).size, 0);
  // Two quality tiers. Portrait share cards get 60-80 (more aggressive)
  // because they'll be recompressed by Instagram / WhatsApp on upload
  // AND downloaded on every tap-to-share — so mobile data cost matters
  // more than lossless fidelity. Landscape / dialogue cards get 70-90
  // (the traditional quality) because they're the /d/ + /t/ og:image
  // that a viewer sees inline in the link preview at full resolution.
  const isPortrait = (p) => p.includes(path.sep + 'portrait' + path.sep);
  const compress = (files, quality) => {
    const args = ['--quality=' + quality, '--strip', '--force', '--skip-if-larger', '--output'];
    for (const p of files) {
      spawnSync(pngquantBin, [...args, p, p], { stdio: 'ignore' });
    }
  };
  compress(pngs.filter(p => !isPortrait(p)), '70-90');
  compress(pngs.filter(p =>  isPortrait(p)), '60-80');
  const after  = pngs.reduce((a, p) => a + fs.statSync(p).size, 0);
  const savedKB = Math.round((before - after) / 1024);
  console.log(`[gen:share] compressed ${pngs.length} cards → ${Math.round(after / 1024)}KB total (−${savedKB}KB)`);
}

main().catch(err => {
  console.error('[gen:share] failed:', err);
  process.exit(1);
});
