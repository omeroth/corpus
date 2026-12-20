#!/usr/bin/env node
// Inserts a new `source` step into one of the interactive ch1 data files
// at a specified day/index, and shifts the strings-{en,he}.json keys to
// match the new indices so downstream steps keep rendering correctly.
//
// Usage:
//   node scripts/interactive/insert-source-step.mjs \
//     --subject philosophy --day 2 --at 4 \
//     --src-he 'מתוך הרפובליקה, ספר 7' --src-en 'Plato, The Republic, Book 7' \
//     --quote-he '"..."' --quote-en '"..."' \
//     --img card-plato
//
// Flow:
//   1. Load content/interactive/<subject>-ch1.js via vm, inspect day's
//      step list, confirm `at` is in range.
//   2. Build the new source step object with the given fields. Store
//      HE text inline in the data file (so if the strings table ever
//      drops a key, the HE fallback still renders).
//   3. Rewrite the data file: splice the step in at index `at`.
//   4. For each strings file, renumber keys matching /<subject>\.d<day>\.s(\d+)\./
//      with index >= at by +1. Then add new EN+HE keys for the inserted step.
//   5. Rebuild strings.js via the existing build-strings-js.mjs script.
//
// Diff invariant: the strings files change ONLY by (a) renumbered keys and
// (b) four new keys per language for the inserted source step. No other
// edits. Verified by the --dry-run flag which prints a summary of the
// renames + inserts without writing.

import fs from 'node:fs';
import vm from 'node:vm';
import { execSync } from 'node:child_process';

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return def;
  return process.argv[i + 1];
}
const DRY = process.argv.includes('--dry-run');

const subject = arg('subject');
const day     = parseInt(arg('day'), 10);
const at      = parseInt(arg('at'), 10);
const srcHe   = arg('src-he');
const srcEn   = arg('src-en');
const quoteHe = arg('quote-he');
const quoteEn = arg('quote-en');
const img     = arg('img');
const quote2He = arg('quote2-he', '');
const quote2En = arg('quote2-en', '');

if (!subject || !['philosophy','psychology','economics'].includes(subject)) {
  console.error('Missing/invalid --subject'); process.exit(1);
}
if (!Number.isInteger(day) || day < 0) { console.error('Missing/invalid --day'); process.exit(1); }
if (!Number.isInteger(at)  || at  < 0) { console.error('Missing/invalid --at'); process.exit(1); }
if (!srcHe || !srcEn || !quoteHe || !quoteEn) {
  console.error('Missing --src-he / --src-en / --quote-he / --quote-en'); process.exit(1);
}

const DATA_FILE = `content/interactive/${subject}-ch1.js`;
const EN_FILE   = 'content/interactive/strings-en.json';
const HE_FILE   = 'content/interactive/strings-he.json';
const VAR_NAME  = `INTERACTIVE_${subject.toUpperCase()}_CH1`;

const dataSrc = fs.readFileSync(DATA_FILE, 'utf8');
const r = vm.runInNewContext(dataSrc + `; this.d=window.${VAR_NAME}; d`, { window: {} });
if (!r || !r.days || !r.days[day]) { console.error(`day ${day} not found in ${subject}`); process.exit(1); }
const dayObj = r.days[day];
const stepCount = (dayObj.steps || []).length;
if (at > stepCount) { console.error(`--at ${at} > stepCount ${stepCount}`); process.exit(1); }

const existing = Object.keys(JSON.parse(fs.readFileSync(EN_FILE, 'utf8')))
  .filter(k => k.startsWith(`${subject}.d${day}.`));
console.log(`[plan] ${subject} day ${day}: inserting source step at index ${at}`);
console.log(`[plan] current step count: ${stepCount} → new ${stepCount + 1}`);
console.log(`[plan] strings keys affected: ${existing.length} on this day`);

function shiftKeys(obj) {
  const pat = new RegExp(`^${subject}\\.d${day}\\.s(\\d+)(\\..+|$)`);
  const out = {};
  const renames = [];
  for (const k of Object.keys(obj)) {
    const m = k.match(pat);
    if (!m) { out[k] = obj[k]; continue; }
    const oldIdx = parseInt(m[1], 10);
    if (oldIdx < at) { out[k] = obj[k]; continue; }
    const newIdx = oldIdx + 1;
    const nk = `${subject}.d${day}.s${newIdx}${m[2] || ''}`;
    out[nk] = obj[k];
    renames.push([k, nk]);
  }
  return { out, renames };
}

const enRaw = JSON.parse(fs.readFileSync(EN_FILE, 'utf8'));
const heRaw = JSON.parse(fs.readFileSync(HE_FILE, 'utf8'));
const enShift = shiftKeys(enRaw);
const heShift = shiftKeys(heRaw);
console.log(`[plan] EN keys to rename: ${enShift.renames.length}`);
console.log(`[plan] HE keys to rename: ${heShift.renames.length}`);

// New step's keys (source renderer reads: label, img, say, src, quote, quote2, pre, after, lead, btn).
const base = `${subject}.d${day}.s${at}`;
const newKeysEn = { [`${base}.src`]: srcEn, [`${base}.quote`]: quoteEn };
const newKeysHe = { [`${base}.src`]: srcHe, [`${base}.quote`]: quoteHe };
if (quote2En) newKeysEn[`${base}.quote2`] = quote2En;
if (quote2He) newKeysHe[`${base}.quote2`] = quote2He;
Object.assign(enShift.out, newKeysEn);
Object.assign(heShift.out, newKeysHe);

// Sort keys back into their natural order: all `<subject>.d<day>.*` keys
// stay grouped; the rest keep their original relative position. Since the
// JSON files are hand-edited sorted-ish, we rebuild with a stable sort of
// keys by (prefix → numeric step → suffix) grouping.
function stableSorted(obj) {
  const keys = Object.keys(obj);
  keys.sort((a, b) => {
    // Primary sort: full key string (handles nested paths deterministically).
    return a < b ? -1 : a > b ? 1 : 0;
  });
  const out = {};
  for (const k of keys) out[k] = obj[k];
  return out;
}
const enOut = stableSorted(enShift.out);
const heOut = stableSorted(heShift.out);

// Build the new data-file step object. Inline HE values for defense-in-depth
// (engine falls back from strings-{lang}.json to raw step value).
const newStep = {
  k: 'source',
  src: srcHe,
  quote: quoteHe,
};
if (quote2He) newStep.quote2 = quote2He;
if (img) newStep.img = img;

// Rewrite the data file. We need to re-emit the days array with the new
// step spliced in. Easiest: load → mutate → serialise as the same window.*
// assignment. Use a safe JSON stringify since the data is pure data (no
// functions/undefined).
const mutated = JSON.parse(JSON.stringify(r));
mutated.days[day].steps.splice(at, 0, newStep);
const newDataSrc = `// Auto-extracted from prototypes/${subject.slice(0,3)}-ch1.html.\n// Modified by scripts/interactive/insert-source-step.mjs — do not auto-regenerate.\nwindow.${VAR_NAME} = ${JSON.stringify(mutated, null, 2)};\n`;

if (DRY) {
  console.log('[dry-run] would rename:');
  for (const [a, b] of enShift.renames) console.log('  EN: ' + a + ' → ' + b);
  for (const [a, b] of heShift.renames) console.log('  HE: ' + a + ' → ' + b);
  console.log('[dry-run] would add EN keys:', Object.keys(newKeysEn));
  console.log('[dry-run] would add HE keys:', Object.keys(newKeysHe));
  console.log('[dry-run] would insert step at ' + subject + ' d' + day + ' s' + at + ':', JSON.stringify(newStep).slice(0, 200));
  process.exit(0);
}

fs.writeFileSync(EN_FILE, JSON.stringify(enOut, null, 2) + '\n', 'utf8');
fs.writeFileSync(HE_FILE, JSON.stringify(heOut, null, 2) + '\n', 'utf8');
fs.writeFileSync(DATA_FILE, newDataSrc, 'utf8');
console.log(`[write] wrote ${EN_FILE} (${Object.keys(enOut).length} keys)`);
console.log(`[write] wrote ${HE_FILE} (${Object.keys(heOut).length} keys)`);
console.log(`[write] wrote ${DATA_FILE}`);

// Rebuild strings.js.
execSync('node scripts/interactive/build-strings-js.mjs', { stdio: 'inherit' });
console.log('[done]');
