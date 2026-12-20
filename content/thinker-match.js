/* Corpus · thinker-match scoring (pure functions, no state writes) ·
   Loaded after hooks.js, hooks-psy-eco.js and thinkers.js so it can
   reach HOOK_OPTIONS / THINKERS at runtime. Node test harness requires
   this file directly; see scripts/_thinker_match_check.mjs. */

(function () {
  // Subject prefix on a hook-answer key tells us which subject the
  // answer belongs to. philosophy keys are unprefixed (val, how, …);
  // psychology keys start with `psy_`; economics keys start with `eco_`.
  function subjectForHookKey(key) {
    if (typeof key !== 'string') return null;
    if (key.indexOf('psy_') === 0) return 'psychology';
    if (key.indexOf('eco_') === 0) return 'economics';
    return 'philosophy';
  }

  // Score a single subject. Pure: reads from the args, writes nothing.
  //
  //   hookAnswers      state.hookAnswers (flat map: askKey -> {i, text, written, day, at})
  //   hookOptions      window.HOOK_OPTIONS (flat map: askKey -> [{he,en,lean?,why?},...])
  //   metThinkerIds    array of thinker ids the user has already met
  //   hasMatchContent  fn(thinkerId) -> boolean  (only thinkers with `match` content can match)
  //   current          state.matchBySubject[subject] or null  ({thinkerId, pct, at})
  //
  // Returns:
  //   {
  //     tagged: int,                     // tagged answers counted for this subject
  //     ranked: [ { thinkerId, pct, touches, score,
  //                 agreed: [{askKey, optionIdx, why}...],
  //                 against: [{askKey, optionIdx, why}...] } ... ],
  //     firstMatch: boolean,             // gate: a first match just qualifies
  //     switch:     boolean,             // gate: a new thinker overtakes the current one
  //     tipping:    { askKey, optionIdx } | null,   // the latest answer that decided a switch
  //     between:    [idA, idB] | null,   // when no match yet but two leaders are close
  //     current:    { thinkerId, pct } | null,
  //   }
  function computeThinkerMatch(subject, args) {
    const hookAnswers    = (args && args.hookAnswers) || {};
    const hookOptions    = (args && args.hookOptions) || {};
    const metThinkerIds  = (args && args.metThinkerIds) || [];
    const hasMatchContent = (args && args.hasMatchContent) || function () { return true; };
    const current        = (args && args.current) || null;
    const lastAsk        = (args && args.lastAsk) || null; // {askKey, optionIdx} — for tipping annotation

    const metSet = new Set(metThinkerIds);
    const stats = Object.create(null); // thinkerId -> { score, touches, agreed:[], against:[] }
    let tagged = 0;

    // Walk every answer that belongs to this subject.
    for (const askKey of Object.keys(hookAnswers)) {
      if (subjectForHookKey(askKey) !== subject) continue;
      const ans = hookAnswers[askKey];
      if (!ans) continue;
      const idx = ans.i;
      if (typeof idx !== 'number' || idx === -1) continue; // skip write-ins
      const options = hookOptions[askKey];
      if (!Array.isArray(options)) continue;
      const opt = options[idx];
      if (!opt || !opt.lean) continue;
      tagged++;
      for (const thinkerId of Object.keys(opt.lean)) {
        const d = opt.lean[thinkerId];
        if (d !== 1 && d !== -1) continue;
        if (!metSet.has(thinkerId)) continue;       // only met thinkers score
        if (!hasMatchContent(thinkerId)) continue;  // only thinkers with content can match
        if (!stats[thinkerId]) stats[thinkerId] = { score: 0, touches: 0, agreed: [], against: [] };
        stats[thinkerId].score += d;
        stats[thinkerId].touches += 1;
        const entry = { askKey: askKey, optionIdx: idx, why: (opt.why || null) };
        if (d > 0) stats[thinkerId].agreed.push(entry);
        else       stats[thinkerId].against.push(entry);
      }
    }

    // Shrinkage toward 50% so a perfect 3/3 or 4/4 doesn't read as "100%
    // match" after only a few answers. Denominator = touches + 2. A 2/2
    // all-positive thinker is 75%, 3/3 is 80%, 4/4 is 83%, 5/5 is 86%.
    const ranked = Object.keys(stats)
      .filter(function (id) { return stats[id].touches >= 2; })
      .map(function (id) {
        var s = stats[id];
        var pct = Math.round(50 + 50 * (s.score / (s.touches + 2)));
        return { thinkerId: id, pct: pct, touches: s.touches, score: s.score,
                 agreed: s.agreed, against: s.against };
      })
      .sort(function (a, b) {
        if (b.pct !== a.pct) return b.pct - a.pct;
        if (b.touches !== a.touches) return b.touches - a.touches;
        return a.thinkerId.localeCompare(b.thinkerId);
      });

    var top = ranked[0] || null;
    var second = ranked[1] || null;

    // Gates.
    var firstMatch = false, isSwitch = false, between = null, tipping = null;
    if (!current) {
      // First match: needs 3+ tagged answers in the subject, top at 60%+, 10-point lead.
      if (top && tagged >= 3 && top.pct >= 60 && (!second || (top.pct - second.pct) >= 10)) {
        firstMatch = true;
      } else if (top && second && (top.pct - second.pct) < 10 && top.pct >= 55) {
        between = [top.thinkerId, second.thinkerId];
      }
    } else {
      // Switch: a new thinker takes over only when they are 5+ points ahead of the current.
      if (top && top.thinkerId !== current.thinkerId) {
        var curEntry = ranked.find(function (r) { return r.thinkerId === current.thinkerId; });
        var curPct = curEntry ? curEntry.pct : (current.pct || 0);
        if ((top.pct - curPct) >= 5) {
          isSwitch = true;
          if (lastAsk && lastAsk.askKey) tipping = { askKey: lastAsk.askKey, optionIdx: lastAsk.optionIdx };
        }
      }
    }

    return {
      tagged: tagged,
      ranked: ranked,
      firstMatch: firstMatch,
      switch: isSwitch,
      tipping: tipping,
      between: between,
      current: current,
    };
  }

  // Raw pct for a single thinker with no 2-touches gate — used by the
  // switch-pills display path when the previous match-holder drops below
  // the matchability threshold but we still want to surface their current
  // computed pct (today's reality, not the stale snapshot). Same shrunk
  // formula as the ranked list: pct = round(50 + 50 * score / (touches + 2)).
  // Returns null when the thinker has no touches in the subject's hook
  // answers, so the caller can fall back to the saved snapshot.
  //
  //   subject      'psychology' | 'economics' | 'philosophy'
  //   thinkerId    string
  //   args.hookAnswers     state.hookAnswers
  //   args.hookOptions     window.HOOK_OPTIONS
  function rawPctFor(subject, thinkerId, args) {
    const hookAnswers = (args && args.hookAnswers) || {};
    const hookOptions = (args && args.hookOptions) || {};
    if (!thinkerId) return null;
    var score = 0, touches = 0;
    for (const askKey of Object.keys(hookAnswers)) {
      if (subjectForHookKey(askKey) !== subject) continue;
      const ans = hookAnswers[askKey];
      if (!ans || typeof ans.i !== 'number' || ans.i === -1) continue;
      const options = hookOptions[askKey];
      if (!Array.isArray(options)) continue;
      const opt = options[ans.i];
      if (!opt || !opt.lean) continue;
      const d = opt.lean[thinkerId];
      if (d !== 1 && d !== -1) continue;
      score += d; touches += 1;
    }
    if (touches === 0) return null;
    return Math.round(50 + 50 * (score / (touches + 2)));
  }

  // Minimal exports. In the browser, attach to window. In Node (harness),
  // export via module.exports too.
  var api = {
    computeThinkerMatch: computeThinkerMatch,
    subjectForHookKey: subjectForHookKey,
    rawPctFor: rawPctFor,
  };
  if (typeof window !== 'undefined') {
    window.computeThinkerMatch = computeThinkerMatch;
    window.rawPctFor = rawPctFor;
    window.__thinkerMatch = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
