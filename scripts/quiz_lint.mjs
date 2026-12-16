// Lints every quiz in content/*.js. Reports hard bias signals that let a reader
// shortcut without reading the dialogue: length bias, punctuation bias, and shape
// bias (correct option starts with a different word from the wrongs).
//
// Usage: node scripts/quiz_lint.mjs [--subject philosophy|economics|psychology] [--chapter N]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const Q_MAX_EN = 140;
const Q_MAX_HE = 120;
const O_MAX_EN = 70;
const O_MAX_HE = 55;
const RATIO_FLAG = 1.3;          // correct length >= 1.3x avg(wrong) → flag
const CORRECT_LONGEST_SHARE = 0.4; // per-chapter: correct=longest in more than 40% → flag

const args = Object.fromEntries(process.argv.slice(2).map((a, i, A) =>
  a.startsWith('--') ? [a.slice(2), A[i+1] && !A[i+1].startsWith('--') ? A[i+1] : true] : []).filter(x=>x.length));

// Hedge allowlist — the correct option's hedge is intentional and reader can't shortcut.
// Key: `${subject}/${chapterId}/d${dayId}/s${sectionIdx}`.
// psychology/3/d1/s5: "He is partly right" is the moderating correct answer; both wrongs are polar ("entirely right"/"wrong").
// psychology/3/d6/s5: "believes he can too" uses "can" in its ability sense (Bandura's self-efficacy), not epistemic hedging.
const HEDGE_ALLOWLIST = new Set([
  'psychology/3/d1/s5',
  'psychology/3/d6/s5',
  // Wundtian "can be studied" — "can" here is the content (the capability claim), not epistemic hedging.
  'psychology/1/d1/s4',
  'psychology/1/d1/s6',
  // Popper falsifiability — "no event could refute it" is the definition of unfalsifiability
  // (the possibility of refutation is the whole point), not epistemic hedging.
  'philosophy/3/d6/s5',
  // Keynes "sometimes markets get stuck" — the correct option's "לעיתים" is Keynes's own
  // content (markets fail sometimes, not always), not epistemic hedging.
  'economics/1/d4/s4',
  // Sen "partial success" — the hedge "חלקית" in the correct option is Sen's nuance
  // (growth-without-capability is partial development), not epistemic hedging.
  'economics/1/d6/s4',
]);

// Rule-specific allowlists for quizzes where the flag reflects content, not a reader shortcut.
// Key: `${subject}/${chapterId}/d${dayId}/s${sectionIdx}`.
const OVER_CAP_ALLOWLIST = new Set([
  // ch1 d7/s5 C HE is a three-way list ("inner life, childhood or wisdom"). The full-sentence
  // form (58 chars) overshoots the 55 cap by 3; shorter forms become a verbless fragment.
  // EN counterpart is also the longest, and the ratio reflects that compound structure.
  'psychology/1/d7/s5',
]);
const RATIO_ALLOWLIST = new Set([
  'psychology/1/d7/s5',
  // Two-option True/False question — HE "נכון" (4) vs "לא נכון" (7) is 1.75x by construction.
  // The ratio is content; no rebalance is possible without destroying the T/F form.
  'philosophy/1/d6/s4',
]);
const FIRST_WORD_ALLOWLIST = new Set([
  // Yes/No question — the natural correct answer starts with "No"/"לא" and both wrongs with "Yes"/"כן".
  // This is the content, not a bias tell.
  'psychology/bonusPsy1/d4/s6',
  // Definition of Galbraith's "dependence effect" — the term itself is "תלות" so both wrongs
  // start with "תלות" (literal dependence interpretations) and the correct starts with
  // "רצונות" (wants) because that's Galbraith's actual meaning. Content-driven, not a tell.
  'economics/bonusEcon3/d3/s4',
]);

function loadData(path, varName) {
  const src = readFileSync(path, 'utf8');
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.__OUT = ' + varName + ';', ctx);
  return ctx.__OUT;
}

const ALL = {
  philosophy: { data: loadData('content/philosophy.js', 'corpusData') },
  economics:  { data: loadData('content/economics.js',  'economicsData') },
  psychology: { data: loadData('content/psychology.js', 'psychologyData') },
};

const strip = (s) => (s || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const firstWord = (s) => (s.match(/^\s*([^\s,.:;!?()"-]+)/) || [,''])[1].toLowerCase();

// In-word hyphens (לא-מודע, בלתי-צפוי, self-knowing) are allowed; only flag
// standalone punctuation. Each entry is {label, test(o)} where test returns true
// if the option contains the biased punctuation form.
const BIAS_PUNCT = [
  { label: ';', test: (o) => o.includes(';') },
  { label: ':', test: (o) => /[^:]:(?!\d)/.test(o) || /^:/.test(o) },
  { label: '(', test: (o) => o.includes('(') },
  { label: ')', test: (o) => o.includes(')') },
  { label: '"', test: (o) => o.includes('"') },
  { label: 'free dash', test: (o) => /\s[-—]\s/.test(o) },
];

let findings = [];
const chapterRollup = {};

for (const subject of Object.keys(ALL)) {
  if (args.subject && args.subject !== subject) continue;
  const data = ALL[subject].data;
  if (!data || !data.weeks) continue;
  for (const chapter of data.weeks) {
    if (args.chapter && String(args.chapter) !== String(chapter.id)) continue;
    const chapKey = subject + '/' + chapter.id;
    chapterRollup[chapKey] = { en: { n: 0, longest: 0, shortest: 0 }, he: { n: 0, longest: 0, shortest: 0 } };
    for (const day of (chapter.days || [])) {
      for (let secIdx = 0; secIdx < (day.sections || []).length; secIdx++) {
        const sec = day.sections[secIdx];
        if (!sec || sec.type !== 'quiz') continue;
        const correctIdx = typeof sec.correctIndex === 'number' ? sec.correctIndex : 0;
        for (const lang of ['en', 'he']) {
          const question = strip(lang === 'en' ? (sec.questionEn || sec.question) : (sec.question || sec.questionEn));
          const options = (lang === 'en' ? (sec.optionsEn || sec.options) : (sec.options || sec.optionsEn)) || [];
          if (!question || options.length < 2) continue;
          const opts = options.map(strip);
          const loc = `[${subject}/${chapter.id}/d${day.id}/s${secIdx}/${lang}]`;

          const allowKeyShared = `${subject}/${chapter.id}/d${day.id}/s${secIdx}`;

          // Length bias.
          const Q_MAX = lang === 'en' ? Q_MAX_EN : Q_MAX_HE;
          const O_MAX = lang === 'en' ? O_MAX_EN : O_MAX_HE;
          if (question.length > Q_MAX) findings.push(`${loc} question ${question.length} > ${Q_MAX}: "${question.slice(0,100)}"`);
          opts.forEach((o, i) => {
            if (o.length > O_MAX && !OVER_CAP_ALLOWLIST.has(allowKeyShared)) {
              findings.push(`${loc} opt${i} ${o.length} > ${O_MAX}: "${o.slice(0,80)}"`);
            }
          });

          const correctLen = opts[correctIdx].length;
          const wrongLens = opts.map((o, i) => i === correctIdx ? null : o.length).filter(x => x != null);
          const wrongAvg = wrongLens.reduce((a, b) => a + b, 0) / wrongLens.length;
          if (wrongAvg > 0 && correctLen / wrongAvg >= RATIO_FLAG && !RATIO_ALLOWLIST.has(allowKeyShared)) {
            findings.push(`${loc} correct/wrong-avg ratio=${(correctLen/wrongAvg).toFixed(2)} >= ${RATIO_FLAG} (c=${correctLen} wavg=${wrongAvg.toFixed(0)})`);
          }
          const longestIdx = opts.reduce((best, s, i) => s.length > opts[best].length ? i : best, 0);
          const shortestIdx = opts.reduce((best, s, i) => s.length < opts[best].length ? i : best, 0);
          const correctIsLongest = longestIdx === correctIdx;
          const correctIsShortest = shortestIdx === correctIdx;

          chapterRollup[chapKey][lang].n++;
          if (correctIsLongest) chapterRollup[chapKey][lang].longest++;
          if (correctIsShortest) chapterRollup[chapKey][lang].shortest++;

          // Em-dashes.
          opts.forEach((o, i) => { if (o.includes('—')) findings.push(`${loc} opt${i} contains em-dash`); });
          if (question.includes('—')) findings.push(`${loc} question contains em-dash`);

          // Punctuation bias: punctuation appears only in the correct option.
          for (const p of BIAS_PUNCT) {
            const hasInCorrect = p.test(opts[correctIdx]);
            const hasInAnyWrong = opts.some((o, i) => i !== correctIdx && p.test(o));
            if (hasInCorrect && !hasInAnyWrong) {
              findings.push(`${loc} punctuation "${p.label}" appears only in correct option`);
            }
          }

          // Hedge-only-in-correct: a quiz-shortcut reader can pick whichever option softens.
          const HEDGES = lang === 'en'
            ? ['may', 'might', 'can', 'could', 'sometimes', 'often', 'probably', 'likely', 'partly']
            : ['עשוי', 'עשויה', 'עלול', 'עלולה', 'אולי', 'לעיתים', 'לפעמים', 'ייתכן', 'כנראה', 'חלקית'];
          const hasHedge = (s) => HEDGES.some(h => new RegExp(`(^|[^א-ת\\w])${h}([^א-ת\\w]|$)`).test(s));
          const allowKey = `${subject}/${chapter.id}/d${day.id}/s${secIdx}`;
          if (hasHedge(opts[correctIdx]) && !opts.some((o, i) => i !== correctIdx && hasHedge(o))
              && !HEDGE_ALLOWLIST.has(allowKey)) {
            findings.push(`${loc} hedge appears only in correct option`);
          }
          // Absolute-only-in-wrongs: two wrongs assert an absolute and the correct does not.
          const ABSOLUTES = lang === 'en'
            ? ['always', 'never', 'all', 'every', 'any', 'only', 'necessarily', 'cannot', 'at all']
            : ['תמיד', 'אף פעם', 'כל', 'כלל', 'רק', 'בהכרח', 'לא מסוגל'];
          const hasAbsolute = (s) => ABSOLUTES.some(a => new RegExp(`(^|[^א-ת\\w])${a}([^א-ת\\w]|$)`).test(s));
          const wrongsWithAbs = opts.filter((o, i) => i !== correctIdx && hasAbsolute(o)).length;
          if (wrongsWithAbs >= 2 && !hasAbsolute(opts[correctIdx])) {
            findings.push(`${loc} absolute appears in 2+ wrongs but not in correct`);
          }

          // First-word bias: wrong options share a first word; correct starts with a different one.
          const fws = opts.map(firstWord);
          const correctFW = fws[correctIdx];
          const wrongFWs = fws.filter((_, i) => i !== correctIdx);
          const allWrongSameFW = wrongFWs.length >= 2 && wrongFWs.every(w => w === wrongFWs[0]);
          if (allWrongSameFW && correctFW !== wrongFWs[0] && correctFW && wrongFWs[0]
              && !FIRST_WORD_ALLOWLIST.has(allowKeyShared)) {
            findings.push(`${loc} first-word bias: wrongs start "${wrongFWs[0]}", correct starts "${correctFW}"`);
          }
        }
      }
    }
  }
}

if (findings.length) {
  console.log('Findings:');
  for (const f of findings) console.log('  ' + f);
} else {
  console.log('No per-quiz findings.');
}

console.log('\nPer-chapter correct-longest / correct-shortest shares (limit 40% each):');
let chapterOver = 0;
for (const key of Object.keys(chapterRollup).sort()) {
  const r = chapterRollup[key];
  for (const lang of ['en', 'he']) {
    if (!r[lang].n) continue;
    const longShare = r[lang].longest / r[lang].n;
    const shortShare = r[lang].shortest / r[lang].n;
    const longFlag = longShare > CORRECT_LONGEST_SHARE ? ' ** LONGEST OVER' : '';
    const shortFlag = shortShare > CORRECT_LONGEST_SHARE ? ' ** SHORTEST OVER' : '';
    if (longFlag) chapterOver++;
    if (shortFlag) chapterOver++;
    console.log(`  ${key.padEnd(18)} ${lang}  long ${r[lang].longest}/${r[lang].n} (${(longShare*100).toFixed(0)}%)  short ${r[lang].shortest}/${r[lang].n} (${(shortShare*100).toFixed(0)}%)${longFlag}${shortFlag}`);
  }
}

const hardErrors = findings.filter(f => / > \d+:| contains em-dash| appears only in correct|first-word bias/.test(f)).length;
process.exit(hardErrors > 0 || chapterOver > 0 ? 1 : 0);
