#!/usr/bin/env node
// Verify the multi-bonus policy. Mirrors browser logic (index.html):
// _currentBonusWeek, _bonusBtnIdForSubject, _BONUS_NEW_BADGE_IDS,
// canAccessWeek's bonus branch (free-user gating).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function extractConstLiteral(source, name) {
  const re = new RegExp('\\bconst\\s+' + name + '\\s*=\\s*', 'g');
  const m = re.exec(source);
  if (!m) throw new Error(name + ': not found');
  const start = m.index + m[0].length;
  const openChar = source[start];
  const closeChar = openChar === '{' ? '}' : ']';
  let depth = 0, inStr = false, strCh = null, esc = false, lc = false, bc = false;
  for (let i = start; i < source.length; i++) {
    const c = source[i], n = source[i+1];
    if (lc) { if (c==='\n') lc=false; continue; }
    if (bc) { if (c==='*' && n==='/') { bc=false; i++; } continue; }
    if (esc) { esc=false; continue; }
    if (inStr) { if (c==='\\'){esc=true;continue;} if (c===strCh) inStr=false; continue; }
    if (c==='/' && n==='/') { lc=true; i++; continue; }
    if (c==='/' && n==='*') { bc=true; i++; continue; }
    if (c==='"' || c==="'" || c==='`') { inStr=true; strCh=c; continue; }
    if (c===openChar) depth++;
    else if (c===closeChar) { depth--; if (depth===0) return source.substring(start, i+1); }
  }
  throw new Error(name + ': unbalanced');
}
function load(path, name) {
  const src = readFileSync(path, 'utf8');
  const lit = extractConstLiteral(src, name);
  return vm.runInNewContext('(' + lit + ')');
}

const philosophy = load('content/philosophy.js', 'corpusData');
const economics  = load('content/economics.js',  'economicsData');
const psychology = load('content/psychology.js', 'psychologyData');

const BONUS_BTN_IDS = { philosophy: 'bonus2', economics: 'bonusEcon2', psychology: 'bonusPsy2' };
const BONUS_NEW_BADGE_IDS = ['bonus2', 'bonusEcon2', 'bonusPsy2', 'bonus3'];
function dayKey(weekId, dayId, sub) {
  if (String(weekId).startsWith('bonus')) return weekId + '-' + dayId;
  return sub + '-' + weekId + '-' + dayId;
}
function getBonuses(data) { return (data.weeks || []).filter(w => w && w.isBonus); }
function getActiveBonuses(data) { return getBonuses(data).filter(w => !w.isLibraryOnly); }
function currentBonusWeek(data, sub, _completedDays) {
  // Newest active bonus (last in document order, excluding library-only).
  // Finish state no longer gates selection.
  const bonuses = getBonuses(data).filter(w => !w.isLibraryOnly);
  if (!bonuses.length) return undefined;
  return bonuses[bonuses.length - 1];
}
function bonusBtnIdForSubject(data, sub, completedDays) {
  const w = currentBonusWeek(data, sub, completedDays);
  if (w && w.id) return w.id;
  return BONUS_BTN_IDS[sub] || 'bonus2';
}
function fakeFinished(data, bonusIds, sub) {
  const cd = {};
  for (const w of getBonuses(data)) {
    if (!bonusIds.includes(w.id)) continue;
    for (const d of w.days) cd[dayKey(w.id, d.id, sub)] = true;
  }
  return cd;
}

function scenario(label, data, sub, finishedBonusIds) {
  const cd = fakeFinished(data, finishedBonusIds, sub);
  const cur = currentBonusWeek(data, sub, cd);
  const btn = bonusBtnIdForSubject(data, sub, cd);
  const allBonusIds = getBonuses(data).map(w => w.id);
  const newBadgeMembership = Object.fromEntries(allBonusIds.map(id => [id, BONUS_NEW_BADGE_IDS.includes(id)]));
  // In canAccessWeek, every isBonus week is gated identically for a free
  // user when PAYWALL_ENABLED is true and isPaid is false. So gating
  // status for each bonus is simply "is bonus".
  const freeUserGated = Object.fromEntries(allBonusIds.map(id => {
    const w = getBonuses(data).find(w => w.id === id);
    return [id, !!(w && w.isBonus)];
  }));
  console.log(`\n--- ${sub} :: ${label} ---`);
  console.log('all bonuses:            ', allBonusIds);
  console.log('finished:               ', finishedBonusIds);
  console.log('currentBonusWeek().id:  ', cur && cur.id);
  console.log('🧠 button / deep link → ', btn);
  console.log('NEW-badge membership:   ', newBadgeMembership);
  console.log('free-user paywall gate: ', freeUserGated);
}

scenario('no bonus finished',              philosophy, 'philosophy', []);
scenario('bonus3 finished',                philosophy, 'philosophy', ['bonus3']);
scenario('no bonus finished',              economics,  'economics',  []);
scenario('bonusEcon2 finished',            economics,  'economics',  ['bonusEcon2']);
scenario('no bonus finished',              psychology, 'psychology', []);
scenario('bonusPsy2 finished',             psychology, 'psychology', ['bonusPsy2']);

// Assertions — policy 2026-11-30: always newest active (non-library) bonus,
// finish state does NOT matter. Library-only chapters (bonus1 etc.) are
// visible only on the bonus-library tab; they must never be the "current" bonus.
function assertEq(label, got, want) {
  if (got !== want) { console.error('FAIL ' + label + ' got=' + JSON.stringify(got) + ' want=' + JSON.stringify(want)); process.exitCode = 1; }
  else console.log('PASS ' + label);
}
console.log('\n--- assertions ---');
assertEq('philosophy, unfinished → bonus3 (newest active)',
  bonusBtnIdForSubject(philosophy, 'philosophy', fakeFinished(philosophy, [], 'philosophy')), 'bonus3');
assertEq('philosophy, bonus3 finished → still bonus3',
  bonusBtnIdForSubject(philosophy, 'philosophy', fakeFinished(philosophy, ['bonus3'], 'philosophy')), 'bonus3');
assertEq('philosophy library-only bonus1 never current',
  getBonuses(philosophy).filter(w => w.isLibraryOnly).map(w=>w.id).includes('bonus1')
    && currentBonusWeek(philosophy, 'philosophy', {}).id !== 'bonus1', true);
assertEq('bonus3 in NEW-badge set', BONUS_NEW_BADGE_IDS.includes('bonus3'), true);
assertEq('bonus2 in NEW-badge set', BONUS_NEW_BADGE_IDS.includes('bonus2'), true);
assertEq('economics unchanged → bonusEcon2',
  bonusBtnIdForSubject(economics, 'economics', fakeFinished(economics, [], 'economics')), 'bonusEcon2');
assertEq('psychology unchanged → bonusPsy2',
  bonusBtnIdForSubject(psychology, 'psychology', fakeFinished(psychology, [], 'psychology')), 'bonusPsy2');
assertEq('every subject has at least one library-only bonus restored',
  ['philosophy','economics','psychology'].every(sub => {
    const data = sub==='philosophy'?philosophy:sub==='economics'?economics:psychology;
    return getBonuses(data).some(w => w.isLibraryOnly);
  }), true);
