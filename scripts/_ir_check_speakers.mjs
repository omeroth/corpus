// Walk every chat/cave script item ({s:'...'}) across all three subjects'
// data files and confirm each speaker id exists in js/interactive-reader.js's
// CH_META_BY_SUBJECT for that subject. Prints any missing ones.

import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const engineSrc = readFileSync('js/interactive-reader.js', 'utf8');
// Extract the CH_META_BY_SUBJECT literal (bounded block).
const m = engineSrc.match(/var CH_META_BY_SUBJECT=\{([\s\S]*?)\n  \};/);
if (!m) { console.error('CH_META_BY_SUBJECT not found'); process.exit(1); }
const chMetaCode = 'CH_META_BY_SUBJECT={' + m[1] + '};';
const chCtx = {};
vm.createContext(chCtx);
vm.runInContext(chMetaCode, chCtx);
const CH_META = chCtx.CH_META_BY_SUBJECT;

function loadData(subj) {
  const c = { window: {} };
  vm.createContext(c);
  vm.runInContext(readFileSync(`content/interactive/${subj}-ch1.js`, 'utf8'), c);
  return c.window[`INTERACTIVE_${subj.toUpperCase()}_CH1`];
}

function walkSpeakers(node, out) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const v of node) walkSpeakers(v, out); return; }
  // {s:'...', t:'...', i:'...'} = NPC bubble
  if (typeof node.s === 'string' && ('t' in node || 'me' in node || 'sys' in node || 'i' in node)) {
    out.add(node.s);
  }
  for (const k of Object.keys(node)) walkSpeakers(node[k], out);
}

let hasFail = false;
for (const subj of ['philosophy', 'psychology', 'economics']) {
  const data = loadData(subj);
  const used = new Set();
  walkSpeakers(data, used);
  const registered = new Set(Object.keys(CH_META[subj] || {}));
  const missing = [...used].filter(s => !registered.has(s)).sort();
  const extra   = [...registered].filter(s => !used.has(s)).sort();
  console.log(`[${subj}]  used=${used.size}  registered=${registered.size}`);
  console.log(`  used:       ${[...used].sort().join(', ')}`);
  console.log(`  missing:    ${missing.length ? missing.join(', ') : '(none)'}`);
  console.log(`  unused reg: ${extra.length ? extra.join(', ') : '(none)'}`);
  if (missing.length) hasFail = true;
}

// Round 14: also verify each speaker's image file exists on disk.
// Image path convention: images/interactive/<subject>/<id>.webp where
// <id> is the CH_META.i field (e.g. 'friend-argue', 'soc-happy').
console.log('\n=== image file check ===');
let missingImgs = 0;
for (const subj of ['philosophy', 'psychology', 'economics']) {
  const reg = CH_META[subj] || {};
  for (const [spk, meta] of Object.entries(reg)) {
    const imgId = meta.i;
    const p = `images/interactive/${subj}/${imgId}.webp`;
    if (!existsSync(p)) {
      console.log(`  [${subj}] speaker '${spk}' → image '${imgId}' MISSING (${p})`);
      missingImgs++;
      hasFail = true;
    }
  }
}
if (!missingImgs) console.log('  all speaker images present');

console.log(hasFail ? '\nFAIL — missing speakers or image files' : '\nPASS — every chat speaker + image resolves');
process.exit(hasFail ? 1 : 0);
