# Stage 2 A/B — session handoff

This doc exists so a new Claude Code session can pick up Stage 2 (A/B test
of the game-style interactive dialogues) with zero prior context. If
you're the new session, read this top-to-bottom before touching anything.

---

## The goal

Ship an A/B test where interactive-arm users see a game-style reader
for chapter 1 (all 3 subjects), the 3 new bonus chapters (bonus4 /
bonusPsy4 / bonusEcon4), and the onboarding tastes (Socrates / Freud /
Smith semi-dialogues). Control-arm users see the app as it exists
today. The dialogue summary, card, paywall, bulbs, streaks and progress
are the app's existing screens for both arms — only the dialogue
itself is replaced.

The approved game-style prototype is the behavioural spec. It lives in
`/tmp/ir-pkg/corpus-ir-package/` (unzipped from
`~/Downloads/corpus-ir-package.zip`):

- `prototype/interactive-dialogues.html` — chapter 1 + bonus4, all 3 subjects, HE+EN
- `prototype/onboarding-semi-dialogues.html` — Socrates / Freud / Smith
- `source/engine.js` — 522-line game engine (behaviour spec)
- `source/style.css` — 195-line CSS
- `chibis/*.png` — bonus thinker chibis
- `classic-bonus-en/*.md` — bonus chapter classic text (fallback)

---

## All approved decisions (do not re-litigate)

### Flag (ab_group)

- One sticky 50/50 coin flip, assigned once at first launch.
- **Eligibility = brand-new install**: when `_abGroupResolve` first
  runs, there must be **no prior saved state on the device** (no
  `state.completedDays` entries, no `localStorage.corpus_onboarding_done`,
  no `localStorage.corpus_state` with completed days or
  `onboardingComplete`), AND — if logged in — the profile row must
  have `ab_group IS NULL` and no progress.
- Anything else → forced `control` with `reason='existing_user'`.
- Server lock (`user_progress.ab_group`) **always wins over a local
  coin flip** (`_abGroupApplyServerLock` in index.html). Never
  overrides a debug override — `_abGroup()` routes through
  `_ir_debug_mode` before cache, so a debug value survives.
- **Migration applied on production** (2026-12-25): `user_progress.ab_group`
  column and `user_progress_ab_group_valid` CHECK constraint are live.
  RLS verified: SELECT / UPDATE / INSERT / DELETE all scoped to
  `auth.uid() = user_id`. `window._abGroupColumnAvailable` on real
  clients now reports `true` on the first upsert; the missing-column
  fallback path is still in the code as a safety net for older
  self-hosted envs.
- Debug override: `localStorage['_ir_debug_mode']` in
  `{'force_interactive', 'force_control'}`. Debug-build only; writes
  no lock.
- Resolve runs **once, early**, right after `loadState()` at index.html
  line 67514 — strictly before any onboarding screen renders.

### Events

PostHog super property + person property: `ab_group`. Set at commit
time via `posthog.register({ab_group})` + `posthog.setPersonProperties`.
Super-merged into the debug sink (`window.__corpusPhLog`) inside
`_phCapture` so Playwright asserts see it.

Interactive-arm-only event names:

- `ab_group_assigned` — once per install, with `{group, reason, random_bucket}`.
- `interactive_dialogue_started` — `{subject, week_id, day_id, dialogue_slug, lang, entry}`.
- `interactive_dialogue_completed` — `{subject, week_id, day_id, dialogue_slug, steps_total, xp_earned, celebrations, duration_ms}`.
- `interactive_dialogue_abandoned` — `{subject, week_id, day_id, step_index, step_kind, reason, duration_ms, xp_earned, celebrations}`.
- `celebration_shown` — only for `kind:'party'` (the random variable-ratio party). NOT for streak-badge / first-try-correct.
- `interactive_fallback` — fired when the engine's single try/catch catches a throw and classic renders instead. `{subject, week_id, day_id, reason, stack_top}`.
- `onboarding_taste_completed` — in **both** arms, with `{variant, subject, correct, attempts, thinker?, duration_ms}`.

`xp_awarded` was dropped per decision — `xp_earned` and `celebrations`
land on `interactive_dialogue_completed` / `abandoned` only.

### Content loading — **lazy, interactive-only** (2026-12-29 decision)

Bundled, not fetched over the network, but the `<script>` and `<link>`
tags are **injected on first need**, not declared statically in
`index.html`. Control-arm users never download `content/interactive/*`.

Loader contract (lives in `index.html`, called from `openReader`
before any interactive-arm routing):

```
async function _irEnsureLoaded() {
  if (_abGroup() !== 'interactive') return false;
  if (window.__IR_ENGINE_READY) return true;
  try {
    await _irLoadScriptOnce('content/interactive/ch1.js');
    await _irLoadScriptOnce('content/interactive/engine.js');
    await _irLoadCssOnce('content/interactive/style.css');
    return !!window.__IR_ENGINE_READY;
  } catch (e) {
    _phCapture('interactive_fallback', { reason: 'load_failed', message: String(e).slice(0,200) });
    return false;
  }
}
```

- `ch1.js` sets `window._IR_CH1`. **Shipped 1b.0.**
- `bonus4.js` sets `window._IR_BONUS4`. **Shipped 1c.** Loaded only
  when `openReader` targets a bonus4 chapter AND user is interactive.
- `onboarding.js` sets `window._IR_ONBOARDING`. **Shipped 1d.** Loaded
  only when the onboarding taste step is reached AND user is
  interactive.
- `engine.js` sets `window._irOpen` / `window._irClose` and flips
  `window.__IR_ENGINE_READY = true` at the end of its IIFE.
  **Shipped 1b.1.**
- `style.css` scoped to `#screen-ireader`. **Shipped 1b.1.**

Load order: content bundle(s) first, then engine, then CSS. Each
script tag added with `_irLoadScriptOnce(path)` that (a) returns a
cached Promise if the path was requested before, (b) resolves on
`onload` and rejects on `onerror`.

Any load failure (network blip, 404, parse error) triggers the
classic fallback and fires `interactive_fallback` with
`reason:'load_failed'` — see the Fallback section below. The
PostHog event also fires on the first engine throw after a successful
load.

`sync-web`'s existing rsync whitelist already includes `content/`, so
the files land in `www/` automatically. No `index.html` `<script>`
tag edits are needed for these paths.

### Images

Flat `images/interactive/<key>.webp`. `psychology:<key>` overrides go
in `images/interactive/psy/<key>.webp`. 58 images already extracted
from the prototype in 1b.0, all written by the extractor. Prototype
wins on any pixel mismatch. No base64 in the shipped app.

The old branch layout — `images/interactive/{philosophy,psychology,economics}/`
with per-subject nested folders — was sized for the previous
clean-chat engine and uses different pixels. **1b.1 deletes those
three folders** after `grep -r` confirms nothing outside the
to-be-deleted `js/interactive-reader.js` references them. The flat
layout is the single source of truth after 1b.1.

### Fallback

Three paths all route to the classic reader and fire exactly one
`interactive_fallback` event per attempt:

1. **Load failure** — `_irEnsureLoaded` can't fetch or parse
   `content/interactive/*`. `reason:'load_failed'`.
2. **Engine throw** — single try/catch around `_irOpen` in
   `openReader`. `reason:'engine_throw'` + `stack_top`.
3. **Missing content key** — `_irOpen` returns `false` because the
   requested (subject, weekId, dayId) isn't in the loaded bundle.
   `reason:'content_missing'`.

The engine has one try/catch at the top of its entry — no nested
fallback inside steps.

### 1.5x level thresholds

Interactive arm's level thresholds scaled ×1.5 at read time via
`_levelMult()` and `getLvls()` (index.html ~44960). Raw `LEVELS[]` is
never mutated. Every direct `LEVELS[i].min` reader was routed through
`getLvls()` in 1a. Zero code compares `state.readerXP` to a raw
numeric constant (verified by grep).

### Resume

Leaving mid-dialogue (X button, back, app backgrounded or killed)
must reopen at the same step with the same XP and streak. Persisted
in `state.irResume = {subject, weekId, dayId, step, xp, streak,
score, g, A}`. Hydrate on reopen when the key matches; clear on
completion or explicit "start over". Wired in 1b.1.

### Bulb / paywall parity

An interactive dialogue costs exactly what the classic one costs.
Bulb cutoff / paywall fires at the equivalent step index. Wired in
1b.2. There's an explicit parity test in the 1b.2 acceptance that
diffs free-user bulb consumption for ch1 d1 and bonus4 d1 across the
two arms.

### iOS haptics

Replace the prototype's hidden-switch tickHap trick with
`@capacitor/haptics` on iOS (varied `impact({style})` +
`notification({type})` matched to the HAP pattern pools). Android
keeps `navigator.vibrate`. Wired in 1e.

### Not exposed

`SPD` (prototype speed multiplier) stays at its default. Not plumbed
as a dev toggle.

---

## Repo rules (ABSOLUTE, do not violate)

- **No sub-agents.** Everything in the main session. Do not call `Agent`.
- **No `git stash`** anywhere.
- **Never `git add www/` paths.** `www/` is a sync target; adding it
  pollutes commits and corrupts the deploy pipeline.
- **Never modify or commit `www/version.json`.** `sync-web` writes it
  as a side effect. After every `npm run sync-web` restore it with
  `git checkout HEAD -- www/version.json`.
- **No push, no merge into main.** The user pushes themselves.
- **No `npm run mark-live`.** That's for post-App-Store-approval only.
- **Keys never in chat.** Supabase keys, PostHog project IDs etc. —
  if you see them, redact.

### Mandatory sequence after any source change

```
npm run sync-web
git checkout HEAD -- www/version.json
```

For native builds (not needed unless the user asks):

```
npx cap sync ios
npx cap sync android
```

---

## Where to work

- **Worktree**: `/tmp/corpus-interactive-ch1-ab` (branch
  `interactive-ch1-ab`, rebased onto main `76875cd`). Real
  `node_modules/` from a prior `npm install` — do not symlink.
- **Main repo**: `/Users/omeroth/CORPUS`. Don't work here for Stage 2;
  worktree only.
- **Package**: `/tmp/ir-pkg/corpus-ir-package/` (unzipped from
  `~/Downloads/corpus-ir-package.zip`). Behavioural spec.

---

## Commits so far (chronological, oldest first)

Stage 2 commits on `interactive-ch1-ab`, each one line:

| hash      | what                                                                                                                              |
|-----------|-----------------------------------------------------------------------------------------------------------------------------------|
| `ba7ba5e` | Supabase migration file (user_progress.ab_group + check constraint + RLS note). **APPLIED on production 2026-12-25.** RLS verified: SELECT / UPDATE / INSERT / DELETE all scoped to `auth.uid() = user_id`. |
| `b32089d` | A/B group flag module: `_abGroupResolve`/`_abGroupCommit`/`_abGroupCached`/`_abGroupDebugOverride`/`_abGroupApplyServerLock`/`_abGroupHasProgressLocal`/`_interactiveEnabled` (1a gate closed via `__IR_ENGINE_READY`). Replaces the per-subject interactive-ch1 PostHog flag. |
| `4a25b96` | `_phCapture` injects `ab_group` into props so Playwright's `__corpusPhLog` sink sees the super property that real PostHog gets via `register`.                                |
| `1c7ccfa` | 1.5× level thresholds for interactive arm. `getLvls()` returns a scaled copy; 5 direct `LEVELS[i].min` readers routed through it; raw `LEVELS[]` untouched.                   |
| `8899d80` | Retired 14 `scripts/_ir_*.mjs` pilots (tested old engine, broken under 1a gate-closed). Added `scripts/ab-group-1a.mjs` with 12 explicit named PASS/FAIL checks.                |
| `a01d5a3` | Supabase sync: partial-upsert ab_group tolerant of missing column (sets `window._abGroupColumnAvailable=false` on first miss, no retries session-wide). `loadProgressFromSupabase` calls `_abGroupApplyServerLock(data.ab_group)`. Added T12a/b/c to the pilot (server lock adopts; debug override survives; server lock without local).  |
| `4d209d9` | **1b.0**: `scripts/interactive/extract-from-prototype.mjs` (vm-sandbox extractor). Wrote `content/interactive/ch1.js` (788KB, `window._IR_CH1` with SUBJ×3 + DICT×2175 + UI + TAILS + MIDS + NEXTCHAT + SYSFIX + PATCH + ENDR + QFIX + IMG×58 + BULB + NEXT + OTHER/NOTR Sets + HAP + QK + EMO + SCALES + TICKS + PAL + PRAISE + FNHE regex pairs). 58 new webps in `images/interactive/` (flat) + 2 overrides in `images/interactive/psy/`. 6 economics `card-*` keys are expected soft-misses (`card-samuelson`, `card-smith`, `card-marx`, `card-keynes`, `card-friedman`, `card-sen`): the app's existing card screen is used after an interactive dialogue completes, not the engine's `appCard()`. Extractor is idempotent on re-run. |
| `dc2937f` | **docs**: ab-stage2-handoff first version (goal, decisions, repo rules, commits table, remaining plan). |
| `5245faf` | **docs**: handoff updates — migration applied note, lazy-load decision, old-folder cleanup in 1b.1, three-path fallback. |
| `2a3c637` | docs: correct migration applied date 2026-12-29 → 2026-12-25. |
| `dce2d34` | **1b.1a**: delete old-engine `js/interactive-reader.js` (2184 lines) + 3 old subject image folders (87 webps) + 2 build scripts (`scripts/interactive/{build-strings-js,insert-source-step}.mjs`) + 4 stale `content/interactive/*.js` (strings.js + per-subject ch1). Remove the 5 static `<script>` tags that loaded them. Pre-delete grep for old-folder references outside `js/interactive-reader.js` + `www/` + docs returned empty (see acceptance #2 evidence). |
| `8ee3375` | **1b.1**: engine port + CSS + lazy loader. `content/interactive/engine.js` (ported 522-line prototype as IIFE, 15 step kinds, closure-scoped globals, `window._irOpen` / `_irClose` / `__IR_ENGINE_READY`). `content/interactive/style.css` scoped to `#screen-ireader` with keyframes renamed to `ir-*` to avoid collision with the app's 22 `pop` keyframes + 1 `pw`. `#screen-ireader` host div added. `_irLoadScriptOnce` / `_irLoadCssOnce` / `_irEnsureLoaded` in index.html — lazy injection, `interactive_fallback` with `reason:'load_failed'` on any load error. `js/.gitkeep` so rsync `--delete` cleans up stale `www/js/`. Gate stays closed from `openReader` side; routing lands in 1b.2. |
| `88978f5` | **1b.2**: openReader routing + completion handoff + events + XP delta + abandon. See 1b.2 acceptance block above — all 19/19 PASS. |
| `80b4adf` | **1b.3**: chrome isolation, width fix, visual parity harness. (a) engine `_mount` hides `.topbar, .stats-subheader, .stats-subheader-legacy, .bottom-nav` and adds `html.ir-active` (restored on `_irClose`). (b) `html.ir-active, html.ir-active body { overflow: hidden }` so the root scrollbar doesn't reserve a gutter that shrank the fixed host to 387/393 (6px short, Continue right edge 12px too early). (c) `#screen-ireader` sized `position: fixed; inset: 0; width: auto; max-width: 440px; margin: 0 auto` so the host fills a 393px phone exactly (x=0, width=393, Continue right = 375 matching proto) AND caps at 440 centered on iPad 1024 (x=292, width=440). (d) `#screen-ireader` z-index raised to 250 (above topbar 100 / stats 99 / bottom-nav 200, below modal-overlay 300). (e) `scripts/ir-1b3.mjs` harness drives all 6 control cases to completion (A_), snaps 36 side-by-side screenshots (B_), asserts chrome hidden + engine X/progress visible (C_), asserts Continue right-edge vs proto within 2px (D_), asserts desktop 1024 width=440 centered (E_). |
| *(pending)* | **1c**: bonus4 content + routing + bulb parity + feed scrollbar hide. (a) `content/interactive/style.css` adds `scrollbar-width:none` / `::-webkit-scrollbar{display:none}` scoped to `#screen-ireader` so the webkit scrollbar gutter (visible on `#ir-feed` in RTL as a left-edge strip) is hidden — matches prototype's `body::-webkit-scrollbar{display:none}`. (b) `scripts/interactive/extract-from-prototype.mjs` gains `--mode=bonus4` which extracts SUBJ[philbonus,psybonus,econbonus] + bonus-prefixed TAILS/MIDS/QFIX + the 15 new IMG keys (13 `b_<thinker>` chibis + `freud-point` / `freud-worried`) into `content/interactive/bonus4.js` as an IIFE patch that extends `_IR_CH1` and flips `window._IR_BONUS4_READY=true`. (c) `_IR_BONUS4_MAP` + `_IR_BONUS4_SUBJECT` translate `weekId ∈ {bonus4,bonusPsy4,bonusEcon4}` → engine SUBJ key (`philbonus`/`psybonus`/`econbonus`) and matching required `state.subject`. (d) `_interactiveEnabled` allows bonus weeks only when `_IR_BONUS4_READY=true` and `state.subject` matches the bonus's base subject. (e) `_irEnsureLoaded(kind)` accepts `'bonus4'` and chains `_irLoadScriptOnce('content/interactive/bonus4.js')` after the ch1 bundle; load failure fires `interactive_fallback` with `reason:'load_failed'`. (f) `openReader` gate branches on `_irIsCh1 || _irIsBonus4`, routes `_irOpen(engineSubj, weekId, dayId, …)` where engineSubj is the bonus key for bonus weeks, and the onFinish handler drains the bulb via `_bulbCurrentPlan(day).perPageDrain × trimmed_pages` (= `1/capacity`, matching classic's accumulated drain) with `state._bulbDrain.pages` pre-seeded across every section index so the trailing `_bulbDrainOncePerPage` inside `_commitDialogueCompletion` dedupes. (g) `scripts/ir-1c.mjs` drives 6 bonus4 cases to completion (T1), exercises the forced-404 load_failed fallback for bonus4.js (T2), and compares interactive-arm vs control-arm bulb consumption for free users on ch1 d1 (T3) and bonus4 d1 (T4). All 9/9 PASS. |

### Status check command

```
cd /tmp/corpus-interactive-ch1-ab
git log --oneline main..HEAD
```

### Full pilot (15/15 PASS at end of step 0 of 1b)

```
cd /tmp/corpus-interactive-ch1-ab
node scripts/ab-group-1a.mjs
```

Expected tail:

```
T12c_server_lock_without_local: PASS after=interactive lsAb=interactive reason=server_lock
---
SUMMARY: 15/15 PASS
```

If any check FAILs, bisect commits in the table above. Do not proceed
to the next sub-step until the pilot is green.

---

## 1b.1 acceptance results (shipped `dce2d34` + `8ee3375`)

Every item from the 1b.1 acceptance list with the evidence actually
observed on the worktree at head `8ee3375`. The isolated harness is
`scripts/ir-1b1.mjs` (tracked — any harness we keep must be tracked,
no leading underscore). The ab-group suite is `scripts/ab-group-1a.mjs`
(tracked).

Harness run commands (tracked):
```
cd /tmp/corpus-interactive-ch1-ab
node scripts/ir-1b1.mjs
node scripts/ab-group-1a.mjs
```

1. **Deleted files present in `git diff --cached --diff-filter=D`** —
   **PASS**. `dce2d34` staged 94 deletions: `js/interactive-reader.js`
   + both old build scripts + 4 stale `content/interactive/*.js` + all
   87 old subject-folder webps. `git show --stat dce2d34 | grep "^ d"`
   confirms.
2. **Pre-delete grep for old-folder references** — **PASS**. `grep -rn
   "images/interactive/\(philosophy\|psychology\|economics\)/"` outside
   `www/`, `node_modules/`, `.git/`, and the handoff doc returned zero
   matches before deletion.
3. **`_irEnsureLoaded()` resolves true for interactive-arm** — **PASS**.
   Harness T1: `{loaded:true, engineReady:true, openIsFn:true,
   closeIsFn:true}`, 0 pageerrors.
4. **`_irEnsureLoaded()` resolves false for control-arm, zero
   `/content/interactive/` requests** — **PASS**. Harness T2:
   `loaded=false, interactive_reqs=0` (Playwright `page.on('request')`
   listener).
5. **`_irOpen('philosophy', 1, 1)` renders first page via DOM `.ln`** —
   **PASS**. `T3_philosophy_en_renders: active=true lines=1
   subj=philosophy errs=0`.
6. **Same for psychology / economics × HE/EN (6 total)** — **PASS**.
   All six `T3_*` rows PASS, each with `active=true lines≥1
   subj=<expected>` and 0 pageerrors:
   - `T3_philosophy_en_renders` / `T3_philosophy_he_renders`
   - `T3_psychology_en_renders` / `T3_psychology_he_renders`
   - `T3_economics_en_renders`  / `T3_economics_he_renders`
7. **Simulated load failure fires `interactive_fallback`** — **PASS**.
   Harness T6 (server returns 404 for `/content/interactive/ch1.js`):
   `loaded=false, engineReady=false, fallbacks=1, reason=load_failed`.
8. **`ab-group-1a.mjs` suite still 15/15 PASS** — **PASS**. Latest
   run: all T1..T12c green, including T8 `gate_closed_in_1a` which
   stays correct because the pilot never invokes `_irEnsureLoaded()`
   so `__IR_ENGINE_READY` is undefined (gate stays closed until a
   consumer explicitly triggers lazy load — the 1b.2 wiring will).

Harness summary: `SUMMARY: 9/9 PASS`. ab-group-1a:
`SUMMARY: 15/15 PASS`.

---

## Engine port — behavioral diff vs prototype

`content/interactive/engine.js` (1047 lines, IIFE) ports
`/tmp/ir-pkg/corpus-ir-package/source/engine.js` (522 lines, module-
top). Everything below is the full list of behavioral deltas; every
unintended one was reverted during 1b.2.

**Intentional (documented, no revert):**
1. `tickHap` hidden-iOS-switch replaced with a stub. Prototype's
   `hap()` scheduled `tickHap()` ticks via setTimeout to click `#hapsw`
   for haptics on browsers that ignore `navigator.vibrate`. Port only
   calls `navigator.vibrate`. **Deferred to 1e** ("iOS haptics").
2. Click-haptic listener scoped to the host + `.active` class; uses
   `#ir-*` IDs. Required so classic-UI clicks don't buzz.
3. Engine does not mutate `document.documentElement.{lang,dir}` on
   `setLang`. App owns direction; engine reads `state.lang` on
   `_mount`.
4. All engine DOM IDs prefixed with `ir-` (`#ir-feed`, `#ir-go`,
   `#ir-pb`, `#ir-lab`, `#ir-bk`, `#ir-asgo`, `#ir-acgo`), `$$` default
   root is the host. Required for host isolation.
5. `end()` / `endDeep()` functions omitted — unreachable in prototype
   flow (`run()` ends at `appSummary`).
6. `window.__dbg` debug accessor omitted — internal only.
7. `.nav button` dropped from the click-haptic selector list — no
   `.nav` elements exist in engine DOM.
8. `window.esc = esc` bridge added. The content bundle's `A=>` arrow
   closures reference `esc` as a global (prototype defined it at
   script top, making it implicit-global); IIFE scopes it away. Grep
   over `content/interactive/ch1.js` confirms `esc` is the ONLY
   engine identifier referenced from content closures.
9. Integration surface added: `opts.onFinish` / `opts.onAbandon` on
   `_irOpen`, `_fireFinish` / `_fireAbandon` state transitions,
   `_dialogueState ∈ {null|'active'|'completed'|'abandoned'}`, run
   telemetry (`_startedAt`, `_celebrations`, `_runMeta()`), and
   `window._irRunMeta()` accessor. Required for app-side event
   emission + `finishDay` handoff.
10. `_mount` hides `#bottom-nav` and `_irClose` restores it. The host
    overlays `screen-home`; without this the nav would paint above.

**Unintended drift:** none found. Every XP constant, `sleep` duration
(300+len\*8, cap 1000, fast 120, 350/220 post-type, 250 info flag),
celebration-odds expression (`SINCE<3` short-circuit + `0.1+0.08\*(SINCE-3)`),
confetti counts (46+rand(24), +28 after 180ms), party XP pool
(`[10,15,20]`), streak bonus (`5\*(n-2)` at n≥3), classify-perfect bonus
(+10), summary display offset (+30), and every HAP / SCALES / TICKS /
PAL / PRAISE string + each piece of UI text matches the prototype
byte-for-byte via the extracted `_IR_CH1.*` data arrays (grep-verified:
`diff <(grep -oE 'XP\s*\+=\s*[0-9]+' …) …` is a whitespace-only
diff).

## 1b.2 acceptance results

Engine changes: `content/interactive/engine.js` gains per-run integration
callbacks (`opts.onFinish` / `opts.onAbandon`), run-telemetry trackers
(`_startedAt`, `_celebrations`, `_dialogueState`), `_fireFinish` /
`_fireAbandon` helpers, `window._irRunMeta()` accessor, and a global
`window.esc = esc` bridge (the content bundle's `A=>` closures reference
`esc` as a global — only identifier so referenced, grep-verified). The
X button fires `_fireAbandon('user_x')` when a callback is set; the
summary's COMPLETE DIALOGUE button fires `_fireFinish()`. `_irClose`
fires abandon if a dialogue was mid-flight and never completed.

Host chrome: `_mount` hides `#bottom-nav` and restores it on `_irClose`.

index.html changes: `openReader` now `await`s `_irEnsureLoaded()` before
the gate check for interactive-arm users; wires `onFinish` →
`_phCapture('interactive_dialogue_completed')` + pre-sets
`state.readerXP = xp_earned - 30 - min(dailyStreak*2, 10)` so
`_commitDialogueCompletion` adds exactly `xp_earned` to `state.xp`
(level thresholds then apply to real engine XP) + `_irClose` +
`finishDay()`; wires `onAbandon` →
`_phCapture('interactive_dialogue_abandoned')` + `_irClose` +
`goHome`. Engine throws fire
`_phCapture('interactive_fallback', {reason:'engine_throw'})`;
`_irOpen` returning false fires
`_phCapture('interactive_fallback', {reason:'content_missing'})`
(distinguished — a missing-content bundle is not an engine error).

Gate open condition (`_interactiveEnabled`): `_abGroup() === 'interactive'
&& window.__IR_ENGINE_READY && typeof _irOpen === 'function' && weekId === 1
&& subject ∈ {philosophy,psychology,economics}`.

Harness: `scripts/ir-1b2.mjs` (tracked). Each case opens via the public
`openReader(1,1,{entry:'test'})`, then a priority-ordered click loop
taps every real UI control the engine renders (feedback panels first,
then faces / quiz options / chips / dive buttons / `#ir-go`) until the
summary's COMPLETE DIALOGUE button is reached and tapped — real taps
end-to-end, not `state.completedDays[key] = true` shortcuts.

Acceptance (every item explicit PASS/FAIL, evidence from last run):

1. **6 interactive cases, drive-to-end** — **PASS**. Every row of
   `{philosophy, psychology, economics} × {en, he}` opens via
   `openReader`, drives through the engine with real taps, reaches
   `#ir-asgo` (COMPLETE DIALOGUE) → `_onFinish` fires →
   `interactive_dialogue_completed` logged → `finishDay()` sets
   `state.completedDays['<subject>-1-1'] = true`. Zero `pageerror`s
   per case. Evidence:
   - `T1_philosophy_en_interactive_drive: PASS completed=true iters=95 key=true started=1 completed=1 xp=65 celeb=1 errs=0`
   - `T1_philosophy_he_interactive_drive: PASS completed=true iters=95 key=true started=1 completed=1 xp=65 celeb=1 errs=0`
   - `T1_psychology_en_interactive_drive: PASS completed=true iters=103 key=true started=1 completed=1 xp=75 celeb=1 errs=0`
   - `T1_psychology_he_interactive_drive: PASS completed=true iters=103 key=true started=1 completed=1 xp=70 celeb=1 errs=0`
   - `T1_economics_en_interactive_drive: PASS completed=true iters=118 key=true started=1 completed=1 xp=65 celeb=1 errs=0`
   - `T1_economics_he_interactive_drive: PASS completed=true iters=118 key=true started=1 completed=1 xp=70 celeb=1 errs=0`
2. **6 control cases, classic routes** — **PASS** (routing + no-IR-events subset of
   the full acceptance; the full drive-to-completion visual-parity diff
   is 1b.3 scope). Each row of
   `{philosophy, psychology, economics} × {en, he}` with
   `_ir_debug_mode='force_control'` lands on the classic reader
   (`#screen-reader.active`), the interactive host stays inactive
   (`#screen-ireader` has no `.active` class), zero interactive-arm
   events are logged (`interactiveEvs=[]`), zero pageerrors. Full
   drive-through-sections + visual match against the pre-Stage-2
   baseline shots moves to 1b.3 under a dedicated classic driver.
3. **Fallback (content_missing)** — **PASS**. With
   `window._IR_CH1 = undefined` injected after the lazy load but
   before `openReader`, `_irOpen` returns false and the wrapper
   routes to classic with the correctly-distinguished reason.
   Evidence:
   `T3_fallback_content_missing_routes_classic: PASS fallbacks=1 reason=content_missing classicActive=true errs=0`.
4. **Event schema** — **PASS**. Every `interactive_dialogue_started` /
   `completed` event carries `ab_group='interactive'`, `subject`,
   `week_id=1`, `day_id=1`, `dialogue_slug`, `lang`, `entry`.
   `completed` additionally carries numeric `steps_total`, `xp_earned`,
   `celebrations`, `duration_ms`. `abandoned` carries `reason` +
   `step_index` + `step_kind` + telemetry. Enforced inside T1
   (`schemaOk` compound check).
5. **XP delta into `state.xp` exactly once** — **PASS**. For every T1
   case the harness snapshots `state.xp` before `openReader` and after
   `finishDay`; the invariant `state.xp_after === state.xp_before +
   xp_earned` holds (`xpDeltaOk=true` on every row). `getLvls()`'s 1.5×
   level thresholds therefore apply to real engine XP, not engine XP +
   classic-reader bonuses.
6. **Abandon via X button** — **PASS**. For each
   `{philosophy, psychology, economics} × {en, he}` row the harness
   drives the engine past step 0 (loop stops when `step_index > 0`),
   taps `.x`, then asserts: exactly one
   `interactive_dialogue_abandoned` with `step_index > 0`, zero
   `interactive_dialogue_completed`, `state.completedDays[key]`
   unset, `#bottom-nav` display matches pre-open value (hidden on
   mount, restored on close), `#screen-ireader` inactive, and
   `state.currentScreen === 'home'`. Zero pageerrors.
7. **`ab-group-1a.mjs` suite still 15/15 PASS** — **PASS**. Run after
   1b.2 edits: `T1..T12c` all green; `SUMMARY: 15/15 PASS`. Confirms
   `_interactiveEnabled`'s revised fence (gate still closed when
   `__IR_ENGINE_READY=false`) and the `openReader` `await
   _irEnsureLoaded()` hook don't disturb pilot invariants.
8. **`ir-1b1.mjs` isolation harness still 9/9 PASS** — **PASS**.
   `SUMMARY: 9/9 PASS` after the 1b.2 engine edits (integration
   callbacks, bottom-nav toggle, `window.esc` bridge).

Harness run commands (tracked):
```
cd /tmp/corpus-interactive-ch1-ab
node scripts/ir-1b2.mjs     # 6 interactive + 6 control + 1 fallback
node scripts/ir-1b1.mjs     # 1b.1 isolation (9 PASS)
node scripts/ab-group-1a.mjs # 1a pilot (15 PASS)
```

---

## 1b.3 acceptance results (shipped — pending commit)

Harness run commands (tracked):
```
cd /tmp/corpus-interactive-ch1-ab
node scripts/ir-1b3.mjs        # control drive + 36 screenshots + chrome/right-edge/desktop asserts
node scripts/ir-1b2.mjs        # 1b.2 pilot
node scripts/ir-1b1.mjs        # 1b.1 isolation
node scripts/ab-group-1a.mjs   # 1a group pilot
```

Latest run: `ir-1b3.mjs` 19/19 PASS, `ir-1b2.mjs` 19/19 PASS, `ir-1b1.mjs` 9/9 PASS, `ab-group-1a.mjs` 15/15 PASS.

1. **6 control cases drive to completion** — **PASS**. For each `{philosophy, psychology, economics} × {en, he}` with `_ir_debug_mode='force_control'`, the classic reader drives through every section + correct-answer quiz pick until `#modal-complete.active` is reached; `state.completedDays['<subject>-1-1']` set; zero `interactive_*` events logged; zero pageerrors. Example row: `A_philosophy_en_control_drive_to_completion: PASS completed=true iter=17 key=true ab=control interactiveEvs=[] errs=0`.
2. **36 side-by-side screenshots exist in `~/Downloads/ir_ab/1b/`** — **PASS**. Naming: `<subject>-<lang>-step{1,2,3}-{app,proto}.png`. Step 1 = first page (opening question). Step 2 = a quiz with its feedback panel visible. Step 3 = NEXTCHAT next-chapter chat page (d7 finale). Typing-dots-gone settle: `shot()` polls `.typing` + feed content signature and waits for a 1200ms stable window before capturing.
3. **Chrome isolation while IR is active** — **PASS**. For each case, after `openReader(1, 1)`: `.topbar` display:none, `.stats-subheader` display:none, `.bottom-nav` display:none, engine `.x` visible and clickable, `#ir-pb` progress bar visible. Row: `C_<case>_chrome_hidden_engine_header_visible: PASS {topbarHidden:true, statsHidden:true, navHidden:true, xVisible:true, progVisible:true}`.
4. **Continue-button right-edge app vs proto within 2px** — **PASS**. All six rows: `D_<case>_right_edge_matches_proto_within_2px: PASS appBtnRight=375 protoBtnRight=375 delta=0`.
5. **Desktop 1024 host width=440 centered** — **PASS**. `E_desktop_1024_host_width_440_centered: PASS vw=1024 width=440 left=292 expectedLeft=292`. Left offset (1024-440)/2 = 292, matches to the pixel.
6. **`ir-1b2.mjs` pilot still green** — **PASS**. 19/19 PASS after chrome-hide + width-fix changes.
7. **`ir-1b1.mjs` isolation still green** — **PASS**. 9/9 PASS.
8. **`ab-group-1a.mjs` suite still green** — **PASS**. 15/15 PASS.

### Visible differences (app vs proto, 2026-12-25)

Zero HIGH-SEVERITY items. One approved intentional palette diff is enumerated below.

**Approved intentional differences** (do NOT treat as regressions):

- **Psychology subject palette** — app keeps its orange brand palette (`--accent: #E8853A`, chat bubbles + buttons + eyebrows in warm beige / brown). Prototype's psychology runs purple because the prototype's `data-subj` on `document.documentElement` isn't set by the test harness's `__dbg().setS()` bypass, so proto screenshots render in the philosophy fallback purple. Decision: keep app orange for psychology, keep app blue for economics, keep app purple for philosophy — the subject palette is already the user-facing brand. The prototype's per-subject palette is a reference point, not a target.

**Low-severity items** (sub-pixel / render-path variance, not shippable blockers):

- The engine `.top` top padding uses `calc(14px + env(safe-area-inset-top))`; on the Playwright webkit renderer `env()` resolves to 0 in both app and proto so the X + progress row sits at y≈18 in both. On a real iOS device with a notch the padding will shift down; prototype and app shift together.
- `.ln` fadeIn animation can still be mid-timeline when the stable-signature window ticks over. All 36 screenshots captured AFTER the animation completes (feed content length settled for 1200ms).

---

## 1c acceptance results (shipped — pending commit)

Harness run commands (tracked):
```
cd /tmp/corpus-interactive-ch1-ab
node scripts/ir-1c.mjs         # 6 bonus4 drives + bonus4 fallback + ch1/bonus4 bulb parity
node scripts/ir-1b2.mjs        # 1b.2 pilot regression
node scripts/ir-1b1.mjs        # 1b.1 isolation regression
node scripts/ab-group-1a.mjs   # 1a group pilot regression
```

Latest 1c run: `SUMMARY: 9/9 PASS`. 1b.2 pilot after 1c edits: `SUMMARY: 19/19 PASS` (confirms interactive ch1 is untouched by the bonus4-gate branching + bulb-plan drain).

1. **6 bonus4 drive-to-end (interactive)** — **PASS**. For every `{philosophy/bonus4, psychology/bonusPsy4, economics/bonusEcon4} × {en, he}` row the harness opens via `openReader(weekId, 1, {entry:'test'})`, drives through the engine with real taps, reaches `#ir-asgo` → `_onFinish` fires → `interactive_dialogue_completed` logged → `finishDay()` sets `state.completedDays['<weekId>-1']` (bonus dayKey format drops the subject prefix since bonus ids are globally unique). Every event schema carries `ab_group='interactive'`, `subject`, `week_id` (the bonus-week string), `day_id=1`, numeric `xp_earned` / `steps_total` / `celebrations` / `duration_ms`. XP delta into `state.xp` exactly matches `xp_earned`. `window._IR_BONUS4_READY=true` on every row (lazy loader resolved bonus4.js). Example row: `T1_philosophy_bonus4_en_bonus4_drive: PASS completed=true iters=99 key=true started=1 completed=1 xp=50 bonus4=true xpDeltaOk=true errs=0`. Zero pageerrors on every row.
2. **bonus4 load_failed fallback** — **PASS**. The test server returns 404 for `/content/interactive/bonus4.js`. `_irEnsureLoaded('bonus4')` catches the reject → emits `interactive_fallback` with `reason='load_failed'` → openReader falls through to classic (`#screen-reader.active`, `#screen-ireader` inactive, zero `interactive_dialogue_started`). The lone webkit console error from the 404 response is filtered out (regex `bonus4\.js|404|Failed to load resource|script load failed`); any unrelated error still fails. Evidence: `T2_bonus4_load_failed_routes_classic: PASS interactiveStarted=0 classicActive=true irActive=false fallbacks=1 reason=load_failed errs=1 unexpected=0`.
3. **Bulb parity, ch1 d1 (free user)** — **PASS**. Fresh user with full bulb (`before=1.0`), drive one full dialogue in each arm. Interactive arm drains `_bulbCurrentPlan(day).perPageDrain × trimmed_pages` exactly (= `1/capacity` at first-fill capacity 2.5 ≈ 0.40). Classic arm accumulates the same perPageDrain over `nextSection` calls. Final levels agree to within 0.01: `T3_bulb_parity_ch1_d1_free_user: PASS interBefore=1 interAfter=0.6000 ctrlBefore=1 ctrlAfter=0.6000 delta=0.0000`. `state.completedDays` set in both arms.
4. **Bulb parity, bonus4 d1 (free user)** — **PASS**. Same methodology for the bonus4 chapter. `T4_bulb_parity_bonus4_d1_free_user: PASS interBefore=1 interAfter=0.6000 ctrlBefore=1 ctrlAfter=0.6000 delta=0.0000`. Confirms the bonus chapter drains the identical fraction classic does under the same plan (bonus chapters hit the same `_bulbPlanDialogue` path as regular chapters).
5. **`ir-1b2.mjs` pilot still green** — **PASS**. 19/19 PASS after 1c edits. The new `_bulbCurrentPlan(day)`-based drain is a no-op for the pilot's XP/completion assertions; the pre-seeded `state._bulbDrain.pages` array covers every classic section index so the trailing `_bulbDrainOncePerPage` dedupes correctly.

### Visible differences (interactive vs classic on bonus4, 2026-12-25)

None observed. The engine port renders bonus4 content identically to the prototype's bonus4 flow — same thinker chibis (via the new `b_<thinker>` IMG keys + 2 freud overlays), same TAILS/MIDS/QFIX extensions keyed by the bonus subject's `id` (`philbonus:X:Y` etc.), same NEXTCHAT fallthrough (shared `S.key` lookup). Classic bonus4 remains the authority on dayKey format (`bonus4-1`, no subject prefix), on bulb drain (first-fill capacity 2.5 across 7 sections), and on paywall copy; the interactive flow only replaces the dialogue body.

### Shipped file list (stage these before commit)

Source files only — `www/*` is a sync target, do not stage.

```
content/interactive/style.css                # scrollbar hide
content/interactive/bonus4.js                # new, auto-generated
index.html                                   # openReader + gate + loader + bulb-plan drain
scripts/interactive/extract-from-prototype.mjs  # --mode=bonus4 support
scripts/ir-1c.mjs                            # new harness
docs/ab-stage2-handoff.md                    # this file
images/interactive/b_aristotle.webp          # new bonus chibis
images/interactive/b_bandura.webp
images/interactive/b_buffett.webp
images/interactive/b_epicurus.webp
images/interactive/b_fama.webp
images/interactive/b_frankl.webp
images/interactive/b_kahneman.webp
images/interactive/b_mill.webp
images/interactive/b_mischel.webp
images/interactive/b_prochaska.webp
images/interactive/b_seneca.webp
images/interactive/b_shiller.webp
images/interactive/b_thaler.webp
images/interactive/freud-point.webp          # new bonus-psy overlays
images/interactive/freud-worried.webp
```

---

## 1d acceptance results (shipped — pending commit)

Harness run commands (tracked):
```
cd /tmp/corpus-interactive-ch1-ab
node scripts/ir-1d.mjs          # 6 taste drives + celebration shape + resume + 36 screenshots + onboarding.js load_failed fallback
node scripts/ir-1c.mjs          # 1c pilot regression
node scripts/ir-1b3.mjs         # 1b.3 chrome/width regression
node scripts/ir-1b2.mjs         # 1b.2 pilot regression (also re-run with 1c)
node scripts/ir-1b1.mjs         # 1b.1 isolation regression
node scripts/ab-group-1a.mjs    # 1a group pilot regression
```

Latest results after 1d edits: `ir-1d.mjs` **18/18 PASS**, `ir-1c.mjs` 9/9 PASS, `ir-1b3.mjs` 25/25 PASS, `ir-1b2.mjs` 19/19 PASS, `ir-1b1.mjs` 9/9 PASS, `ab-group-1a.mjs` 15/15 PASS.

### 1d harness fixes (shipped — pending commit)

Three defects in the first 1d run were caught and fixed before the 1d acceptance below:

1. **"he" cases were running in English.** The old session bootstrap only set `localStorage.corpus_lang='he'`, which the app's initial state read on first paint, but subsequent `renderHome()` / `renderProfile()` runs flipped back to the state.lang value (which was still the default 'en' because the init didn't set state). The fix: after the page loads, the harness calls `setAppLang(lang)` explicitly — the same function the real profile language picker calls — which writes `state.lang`, flips `document.documentElement.dir`, persists via `saveStateLocal()`, and re-renders. Every T1 case now also asserts `document.dir === expected`, `state.lang === expected`, and (for HE) that the first thinker-message `.msg` element contains Hebrew characters (`/[֐-׿]/`). An EN case correspondingly asserts no Hebrew in the first message.
2. **The "summary" screenshot captured the home screen, not the summary.** `appAdvanceToSummary` / `protoAdvanceToSummary` drove through the engine and tapped `#ir-asgo` / `#asgo`, unmounting the summary and routing back to the home / card screen before the snapshot. The fix: `driveInteractiveToEnd({stopAtSummary:true})` returns the moment `#ir-asgo` becomes enabled WITHOUT clicking it. A new `appSumOk` / `protoSumOk` assertion confirms `.appsum` is present in both surfaces BEFORE the shot — otherwise the screenshot would lie about what "summary" means. The confetti + fanfare fire 300ms after the summary paints in taste mode; the harness waits 500ms before snapping so the celebration is visible.
3. **The real onboarding Hebrew path was not covered.** A new T6 case opens a fresh interactive-arm session with no `corpus_onboarding_done`, calls the app's own `_onbSetLang('he')` (the function the real "I picked Hebrew" CTA calls), then triggers `_onbV2PrepareTasteQ()` — the function that the real step 20→21 advance invokes. The interactive-arm branch inside that function calls `_irOpenTaste(state.subject, ...)` with the live state.lang; T6 then asserts the engine mounted at `state.lang='he'`, `dir='rtl'`, `#screen-ireader.active`, Hebrew text in the first thinker message, and the started event's `lang:'he'`. This proves the real end-to-end path, not just the public `_irOpenTaste` API.

Latest harness run after the three fixes: `ir-1d.mjs` **18/18 PASS**. Visual spot-check on `philosophy-he-step1-app.png`: the Socrates thinker name renders as "סוקרטס" in the top-right (RTL), the opening prompt is `כמה מספרי טלפון אתם יודעים בעל פה?` ("How many phone numbers do you know by heart?"), options render Hebrew-first with the emoji on the start-inline edge, and the Continue CTA reads "המשך". `philosophy-he-summary-app.png` shows the engine's own `.appsum` surface (Socrates celebration portrait, `דיאלוג מושלם!`, `+75 XP` bonus pill, the next-chapter preview, and the `סיום הדיאלוג ✓` finish button) — not the home screen behind it.

### Regression re-run after 1c (index.html changed in 1c, run before 1d work began)

- `ir-1b2.mjs`: **19/19 PASS**. All six interactive drive rows, six control routes, fallback content_missing, and six abandon-via-X rows PASS with zero pageerrors and schemaOk on every completed event.
- `ir-1b3.mjs`: **25/25 PASS**. All six control drive rows, six B_ screenshots, six C_ chrome-hidden asserts, six D_ right-edge-within-2px asserts, and the E_ desktop 440px centered assert PASS.

### 1d engine port additions

`content/interactive/engine.js`:

- `startDay(i, resume)` accepts an optional resume descriptor. When present, before `run()` fires: `XP`, `STREAK`, `SINCE`, `D.qn`, `D.score` and `S.A` are hydrated from the descriptor and `run(D.main, false, resume.step)` skips directly to the persisted page index. On-step hydration guarantees "same step with the same XP and streak" per 1d acceptance.
- `_onStep` callback on `_mount`'s opts: fires at the TOP of each page in `run()` with `{step, xp, streak, since, qn, score, A}`. Only the main (`deep:false`) run reports; deep-dive pages are intentionally excluded so the resume anchor never gets clobbered by a side-quest.
- `_irOpen(subject, weekId, dayId, opts)` trusts `opts.resume` unchanged (no subject / week / day match inside the engine); the caller is responsible for pairing. This keeps engine ignorance of the app-level subject identifiers (`t_philosophy` vs `philosophy`) correct.
- `window._irPeekQuizCorrect()` exposes the correct-index of the currently-visible quiz on the active page (or null if the page has no quiz). Used only by the 1d harness so drive-to-end can click the correct option on first attempt — first-attempt-correct is what triggers the taste-mode big celebration.
- Taste-mode celebration shape was already in place from 1b.1: `maybeParty(el)` returns false when `S.taste`, `rewardCorrect(el, first)` routes first-attempt-correct to `party(el)` instead of `maybeParty`, and `appSummary()` fires a `fanfare()` + `confetti(h, 60)` wave 300ms after the summary paints when `S.taste`.

### 1d content + loader + wrapper

- `scripts/interactive/extract-from-prototype.mjs` gains `--mode=onboarding`: reads `prototype/onboarding-semi-dialogues.html` and emits `content/interactive/onboarding.js` as a self-executing patch that extends `_IR_CH1.SUBJ` with `t_philosophy / t_psychology / t_economics` (each with `taste:1, bonus:1, CH:<onboarding-copy-of-philosophy-CH>, days:[<single taste dialogue>]`), merges onboarding-specific `UI` strings (`A first taste of philosophy/psychology/economics`, `Onboarding opener · about 90 seconds`, etc.) — ch1 keys win on collision, flat-overlay `IMG` deltas (the onboarding prototype reuses the ch1 image set with no new art required; all 28 referenced keys match the existing files). Exposes `window._IR_ONBOARDING_READY=true` when the patch has been applied.
- `content/interactive/onboarding.js` — 85 KB, auto-generated by the extractor. Not loaded in control arm. Loaded by the interactive-arm lazy chain in `_irEnsureLoaded('onboarding')`.
- `_IR_ONBOARDING_MAP = { philosophy: 't_philosophy', psychology: 't_psychology', economics: 't_economics' }` — app subject → engine SUBJ key.
- `_interactiveEnabled(subject, weekId)` accepts the sentinel `weekId:'onboarding'` and returns true when `window._IR_ONBOARDING_READY && Object.hasOwnProperty.call(_IR_ONBOARDING_MAP, subject)`.
- `_irEnsureLoaded('onboarding')` chains `content/interactive/onboarding.js` after the ch1 bundle; a load failure fires `interactive_fallback` with `reason:'load_failed'` and returns false.
- `_irOpenTaste(subject, opts)` is the public wrapper:
  - Fires `interactive_dialogue_started` with the onboarding dialogue slug.
  - Reads a `state.irResume` row matching `(subject, weekId:'onboarding', dayId:1)` and passes it to `_irOpen` as `opts.resume`.
  - On `_onStep` writes `state.irResume = {subject, weekId, dayId, step, xp, streak, since, qn, score, A, lang}` and calls `saveStateLocal()`. Resume persists across X / back / app background / app kill because nothing clears it on abandon.
  - On `onFinish` fires `interactive_dialogue_completed`, mirrors the completion into `onboarding_taste_completed` (required in BOTH arms per the handoff), clears `state.irResume`, calls `_irClose`, then the caller-provided `onFinish`.
  - On `onAbandon` fires `interactive_dialogue_abandoned` (reason = whatever the engine passed), leaves `state.irResume` populated, calls `_irClose`, then the caller-provided `onAbandon`. Resume is intentionally NOT cleared — X / back / background all leave the row intact so reopening resumes.
  - Falls through to false with the matching `interactive_fallback` event on load_failed, engine_throw, or content_missing — the classic one-question taste UI underneath is still mounted, so the caller does not need to render anything else.
- `_onbV2PrepareTasteQ()` wires the interactive-arm branch: before preparing the classic taste-q surface, if `_abGroup()==='interactive'` it calls `_irOpenTaste(state.subject, {entry:'onboarding_taste', onFinish: () => _onbAdvanceStep(20, 21)})`. The classic UI stays mounted underneath so the engine-fallback paths render it without any extra plumbing.

### 1d acceptance (every item explicit PASS/FAIL, evidence from last run)

1. **6 taste drive-to-end (interactive)** — **PASS**. For every `{philosophy, psychology, economics} × {en, he}` row the harness opens the taste via `window._irOpenTaste(subject, {entry:'test'})`, drives through the engine with real `.click()` taps (correct-opt-first via `_irPeekQuizCorrect`), reaches `#ir-asgo` → `_onFinish` fires → `interactive_dialogue_completed` + `onboarding_taste_completed` logged → `state.irResume` cleared. Every event schema carries `ab_group='interactive'`, `subject`, `week_id='onboarding'`, `day_id=1`, numeric `xp_earned` / `steps_total` / `celebrations` / `duration_ms`. `window._IR_ONBOARDING_READY=true` on every row. Example row: `T1_philosophy_en_taste_drive: PASS opened=true completed=true iters=38 started=1 completed=1 abandoned=0 tasteDone=1 xp=50 celeb=1 ready=true resumeCleared=true errs=0`.
2. **Taste-mode celebration shape** — **PASS**. For each subject (en only — the celebration logic is lang-agnostic), the completed event's `celebrations` is `>= 1` (first-attempt-correct fires `party()` in taste mode, which increments `_celebrations`) and zero `celebration_shown` events are emitted (`maybeParty(el)` is the only path that fires `celebration_shown` and it is short-circuited by `S.taste`). Evidence: `T2_philosophy_taste_celebration_shape: PASS celebrations=1 celebShownEvents=0`.
3. **Resume: X, back, background/kill mid-dialogue resumes at same step/XP/streak** — **PASS**. Philosophy taste opened, driven 8 iterations, step/XP captured from `window._irRunMeta()` (step=1, xp=5), X-button tapped → engine fires `_fireAbandon('user_x')` → wrapper's onAbandon fires `interactive_dialogue_abandoned` → `_irClose` deactivates the host → `state.irResume` remains populated (NOT cleared on abandon). Reopening via `window._irOpenTaste('philosophy')` hydrates from `state.irResume`: engine re-enters at the same page index with the same XP; `_runMeta()` returns `{step_index:1, xp_earned:5}` — byte-matching the pre-close snapshot. Drive continues to completion; `state.irResume` is cleared on `onFinish`. Zero pageerrors. Evidence: `T3_resume_same_step_xp: PASS close:{step=1 xp=5} reopen:{step=1 xp=5} resumeAfterX=true finishedAfterResume=true finalCleared=true errs=0`.
4. **Side-by-side screenshots (app vs prototype)** — **PASS**. 36 screenshots saved to `~/Downloads/ir_ab/1d/`, naming `<subject>-<lang>-<step{1,2,summary}>-<app|proto>.png`. Step 1 = opening `k:'ask'` page. Step 2 = first chat page past the opening (introductory messages + reply or quiz intro visible). Summary = `appsum` host. Both runs capture after `settle()` waits for `.typing` elements to be gone and feed content signature stable for 800ms. Zero pageerrors in either app or proto for every case. Six T4_ rows all PASS.
5. **onboarding.js load_failed → fallback** — **PASS**. Test server returns 404 for `/content/interactive/onboarding.js`. `_irEnsureLoaded('onboarding')` catches the reject → emits `interactive_fallback` with `reason='load_failed'` → `_irOpenTaste` returns `false`. `#screen-ireader` stays inactive; `window._IR_ONBOARDING_READY` stays undefined. The lone webkit console error from the 404 response is filtered. Evidence: `T5_onboarding_load_failed_returns_false: PASS opened=false fallbacks=1 reason=load_failed irActive=false ready=false unexpectedErrs=0`.
6. **Regression: `ir-1c.mjs`** — **PASS**. 9/9 PASS after 1d edits. Confirms bonus4 drive, bonus4 load_failed fallback, and ch1/bonus4 bulb parity still hold under the new resume + onStep + _irPeekQuizCorrect plumbing.
7. **Regression: `ir-1b3.mjs`** — **PASS**. 25/25 PASS. Confirms chrome isolation + 393px host width + 440px desktop centering + control-arm drive + 36 side-by-side screenshots + right-edge-within-2px assertions all hold.
8. **Regression: `ir-1b2.mjs`** — **PASS**. 19/19 PASS. Confirms interactive-arm drive-to-end, control-arm classic routing, content_missing fallback, abandon-via-X, XP delta into `state.xp`, and event schema all unaffected.
9. **Regression: `ir-1b1.mjs`** — **PASS**. 9/9 PASS. Confirms host isolation, lazy load gating, control-arm zero-request, and HE/EN opens still hold.
10. **Regression: `ab-group-1a.mjs`** — **PASS**. 15/15 PASS. Confirms the group pilot stays green with the new `weekId:'onboarding'` branch in `_interactiveEnabled`.

### Shipped file list (stage these before commit)

Source files only — `www/*` is a sync target, do not stage.

```
content/interactive/engine.js                   # resume + _onStep + _irPeekQuizCorrect
content/interactive/onboarding.js               # new, auto-generated
index.html                                      # _IR_ONBOARDING_MAP, _interactiveEnabled, _irEnsureLoaded('onboarding'), _irOpenTaste, _onbV2PrepareTasteQ branch
scripts/interactive/extract-from-prototype.mjs  # --mode=onboarding support
scripts/ir-1d.mjs                               # new harness
docs/ab-stage2-handoff.md                       # this file
```

No new image files were required — the onboarding prototype's 28 referenced art keys all match the existing `images/interactive/*.webp` byte-for-byte. The extractor's image report confirmed `match=28 new=0 overwritten=0`.

---

## 1d gap-fix acceptance results (shipped — pending commit, 2026-12-25)

Three gaps caught after 1d landed were closed before 1e work began:

1. **Resume via openReader covers ch1 + bonus4** — the 1d wrapper
   `_irOpenTaste` persisted `state.irResume` for the onboarding
   taste only; the `openReader` interactive branch (1b.2 / 1c) never
   read or wrote the resume row. `index.html` openReader interactive
   branch now mirrors the wrapper: looks up `state.irResume` by
   `(subject, weekId, dayId)` before mounting, passes `resume: …`
   to `_irOpen`, and the engine hydrates XP / STREAK / SINCE / A /
   D.qn / D.score on `startDay` (already wired in 1d). Clears
   `state.irResume` on `onFinish`, intentionally leaves it on
   `onAbandon` so X / back / app background / app kill all retain
   the row for the next open.
2. **`onboarding_taste_completed` in the control arm** — `_onbV2CtaTasteQ`
   now fires the event with `{variant:'control', subject, correct,
   attempts, thinker, duration_ms}` when `_abGroup() !== 'interactive'`.
   `_onbV2PrepareTasteQ` resets the tracking state (`_onbV2TasteQMountedAt`,
   `_onbV2TasteQLastCorrect`, `_onbV2TasteQCompletedFired`) so re-entry
   of the taste step does not double-count.
3. **`_irPeekQuizCorrect` gated on `__CORPUS_DEBUG_BUILD`** —
   `content/interactive/engine.js` only assigns `window._irPeekQuizCorrect`
   when `window.__CORPUS_DEBUG_BUILD` is truthy at engine-load time, so
   production bundles do not expose the quiz-answer peek on the
   window.

Harness: `scripts/ir-1e-gaps.mjs` (tracked). Latest run:
`SUMMARY: 11/11 PASS`.

Acceptance rows (every exit path has its own PASS):
- `G1_ch1_d1_x`, `G1_ch1_d1_back`, `G1_ch1_d1_visibility`,
  `G1_ch1_d1_reload` — PASS. Open ch1 d1 via `openReader`, advance
  until `_runMeta().step_index >= 1`, exit via one of {X tap,
  `_irClose('back')` + `goHome()`, `visibilitychange hidden` +
  `_irClose('background')`, `page.reload()`}. Assertion: after
  re-opening via `openReader`, `_runMeta().step_index === saved.step`
  and `_runMeta().xp_earned === saved.xp`. State.irResume is the
  authoritative checkpoint (snapshot at page TOP via `_onStep`; XP
  gained mid-page is intentionally rolled back on resume — same-step
  semantics).
- `G1_bonus4_d1_x` / `back` / `visibility` / `reload` — PASS. Same
  pattern, weekId=`'bonus4'`, engine subj `'philbonus'` (resolved by
  `_IR_BONUS4_MAP`). All four PASS.
- `G2_control_onboarding_taste_completed` — PASS. Fresh
  `force_control` session, calls `_onbV2PrepareTasteQ` → correct
  option tap via `_onbV2TasteQTap(correctIndex)` → `_onbV2CtaTasteQ`
  → exactly one `onboarding_taste_completed` event with
  `{variant:'control', subject:'philosophy', correct:true,
  attempts:1, thinker:'socrates', duration_ms>=0}`.
- `G3_peek_quiz_debug_build_on` — PASS. `__CORPUS_DEBUG_BUILD=true`
  → `typeof window._irPeekQuizCorrect === 'function'`.
- `G3_peek_quiz_debug_build_off` — PASS. No `__CORPUS_DEBUG_BUILD`
  → `typeof window._irPeekQuizCorrect === 'undefined'`. Engine still
  loads and `__IR_ENGINE_READY=true`; only the test hook is absent.

---

## 1e acceptance results (shipped — pending commit, 2026-12-25)

iOS haptics via `@capacitor/haptics`. `content/interactive/engine.js`
`buzz(p, kind)` + `hap(p, kind)` render the picked pattern itself on
iOS instead of collapsing to a single style — preserving the
prototype's pool-pick randomness as a sequence of distinguishable
pulses. On any other platform (`'web'`, `'android'`, missing plugin)
the engine falls back to `navigator.vibrate(p)` with the unchanged
pattern. The plugin reference is cached on the first call
(`_IR_HAPTICS`) so the capability check is one-shot.

### Rendering model

A pattern is either a scalar `n` (treated as `[n]`) or an alternating
`[on, off, on, off, …]` array — the same shape `navigator.vibrate`
accepts and the same shape the prototype's HAP pools ship. iOS plays
one `Capacitor.Plugins.Haptics` call per ON pulse, at the leading
edge, scheduled via `setTimeout(ms)` so the OFF gaps are preserved.
The whole sequence is capped at **600ms** so a long tail cannot
bleed into the next tap.

Per-pulse style is picked by duration (gives the same kind a varied
feel — a 6ms tap is physically different from a 20ms tap):

| pulse duration (ms) | iOS call                        |
|---------------------|---------------------------------|
| ≤ 6                 | `selectionChanged()`            |
| 7 – 11              | `impact({style:'LIGHT'})`       |
| 12 – 20             | `impact({style:'MEDIUM'})`      |
| ≥ 21                | `impact({style:'HEAVY'})`       |

Two kinds append a notification **tail** 20ms after the final pulse
(the handoff is a scheduled call, not a replacement — the pattern
still renders in full):

| kind  | tail                                  | emission site in engine |
|-------|---------------------------------------|-------------------------|
| big   | `notification({type:'SUCCESS'})`      | fanfare / party / finale |
| miss  | `notification({type:'ERROR'})`        | missFirst / classify-wrong |

All other kinds (`ok`, `reply`, `click`, `tick`, undefined) rely on
the per-pulse style map. Every hap()/buzz() call site in the engine
carries a kind tag so the audit above holds end-to-end:
`hap(pickNR('hb', HAP.big), 'big')`, `…('hr', HAP.reply), 'reply'`,
`…('hm', HAP.miss), 'miss'`, `…('ho', HAP.ok), 'ok'`, `…('hc',
clickPool), 'click'`, `buzz([15,40,15],'ok')` / `buzz(30,'miss')`,
default-tick for everything else.

The prototype's `tickHap` hidden-switch trick is retired — the
function is kept as a no-op shim so any residual callsites don't
throw. `@capacitor/haptics@^8.0.2` is already in `package.json`.

A debug-only hook `window._irHapTestFire(kind)` (gated on
`__CORPUS_DEBUG_BUILD`) picks one pattern from `HAP[kind]` via
`pickNR` and plays it — used by T9 to assert pool-pick randomness
without driving a full dialogue to the equivalent call sites.

### Harness results — `scripts/ir-1e.mjs` 9/9 PASS

Latest run (every row is evidence from that run, not the earlier
single-style variant):

1. `T1_ios_philosophy_ch1` — PASS. iOS stub, drive philosophy ch1 d1
   EN to completion. `impact=49 [LIGHT,HEAVY,MEDIUM] notify=6 [ERROR,SUCCESS] vibrate=0`.
2. `T2_ios_psychology_ch1` — PASS. `impact=64 [LIGHT,MEDIUM,HEAVY] notify=6 [SUCCESS,ERROR] vibrate=0`.
3. `T3_ios_economics_ch1`  — PASS. `impact=80 [LIGHT,MEDIUM,HEAVY] notify=13 [ERROR,SUCCESS] vibrate=0`.
4. `T4_ios_bonus4`         — PASS. philosophy bonus4 d1 EN. `impact=44 [LIGHT,MEDIUM,HEAVY] notify=6 [SUCCESS,ERROR] vibrate=0`.
5. `T5_ios_onboarding_taste` — PASS. philosophy onboarding taste EN
   via `_irOpenTaste`. `impact=22 [LIGHT,MEDIUM,HEAVY] notify=1 [SUCCESS] vibrate=0`.
6. `T6_web_falls_back_to_vibrate` — PASS. `Capacitor.getPlatform()==='web'`
   → `impact=0 notify=0 vibrate=35`.
7. `T7_android_falls_back_to_vibrate` — PASS. `getPlatform()==='android'`
   → `impact=0 notify=0 vibrate=35`.
8. `T8_ios_kinds_cover_med_error_success` — PASS. iOS drive with
   deliberate wrong-first picks on every quiz observes
   `impact MEDIUM` + `notification ERROR` + `notification SUCCESS`
   in the stream.
9. `T9_ios_reply_sequences_vary` — PASS. 20 consecutive `reply`
   fires via `_irHapTestFire('reply')` produce 4 distinct impact
   sequences — one per HAP.reply pattern, routed through the per-
   pulse style map: `LIGHT` (from `[10]`) · `MEDIUM` (from `[14]`) ·
   `SELECT|SELECT|SELECT` (from `[6,40,6,40,6]`) · `LIGHT|LIGHT`
   (from `[8,60,8]`). `pickNR` avoids immediate repeats inside the
   HAP.reply pool so consecutive taps never collapse to the same
   sequence.

### Regression (all green after 1d-gaps + 1e edits)

| harness                 | result        |
|-------------------------|---------------|
| `scripts/ab-group-1a.mjs` | 15/15 PASS   |
| `scripts/ir-1b1.mjs`      | 9/9 PASS     |
| `scripts/ir-1b2.mjs`      | 19/19 PASS   |
| `scripts/ir-1b3.mjs`      | 25/25 PASS   |
| `scripts/ir-1c.mjs`       | 9/9 PASS     |
| `scripts/ir-1d.mjs`       | 18/18 PASS   |
| `scripts/ir-1e-gaps.mjs`  | 11/11 PASS   |
| `scripts/ir-1e.mjs`       | 9/9 PASS     |

### Shipped file list (stage these before commit)

Source only — never stage `www/*`.

```
content/interactive/engine.js                   # _irPeekQuizCorrect debug-gate, _getCapHaptics + _hapIos, buzz/hap(kind) tagging
index.html                                      # openReader interactive branch resume (ch1 + bonus4), onboarding_taste_completed in control arm, _onbV2PrepareTasteQ tracker reset
scripts/ir-1e-gaps.mjs                          # new — 1d gap-fix harness
scripts/ir-1e.mjs                               # new — iOS haptics harness
docs/ab-stage2-handoff.md                       # this file
```

---

## When stopping / starting a session

- Append a new row to the commits table above with every commit.
- If a decision changes, update the relevant section and leave a
  dated note in the subsection (e.g. `# (2026-12-29: eligibility
  relaxed to include returning guest reinstall — see commit X)`).
- The pilot must be green when you stop. If it isn't, note which
  checks fail and why.
- `www/index.html` getting dirty after `sync-web` is expected; never
  stage it.

---

## 1f device feedback, status

Device feedback from a Debug build off this worktree, 2026-12-25 / -26.
Each of the 7 items + its current state. **Not committed** — all changes
are currently unstaged in the worktree. Harnesses related to #3, #5 and
#6 live in `scripts/ir-1f.mjs` (new) and a reshaped `T4` in
`scripts/ir-1d.mjs`.

### Tests passed so far (uncommitted engine changes in place)

- `scripts/ir-1b1.mjs` — **9/9 PASS** (engine + CSS port + lazy loader still green).
- `scripts/ir-1b2.mjs` — **19/19 PASS** (openReader → engine → finishDay handoff; XP delta still exact; abandon via X still clean).
- `scripts/ir-1f.mjs` — partial: on the previous run before the harness
  started crashing, **T1 (no-autoscroll) PASSed 6/6**, **T2 (end-handoff,
  no engine summary) PASSed 6/6**, **T3 (taste handoff, no engine
  summary) PASSed 3/3**, **T5 (every engine `<img>` loads with
  naturalWidth>0 across 30 ch1 combos) PASSed**. **T4
  (same-speaker-single-avatar grouping) FAIL** — `bad=1 of 2`. Diagnosis
  pending; the engine change strips the previous avatar on same-speaker
  continuation and the DOM ends in the right state when inspected
  manually, but the MutationObserver scanner is capturing an
  intermediate state and recording it as a group violation. T4 needs a
  settle-then-sample strategy, not a live MO.
- **`scripts/ir-1f.mjs` crashes on `page.goto` / `browserType.launch`**
  after the first few sessions. Sequential launches of headless webkit
  from a single node process start timing out around sessions 4-6 (both
  30s page.goto and 180s browserType.launch). Looks like a webkit
  instance is getting orphaned and holding resources. The passes above
  are from the run that got far enough before the crash; the remaining
  tests never ran. Workaround ideas (not yet tried): add
  `await ctx.close()` after every session, launch chromium instead of
  webkit, or split 1f into several short scripts that each fully exit.
- Other harnesses not yet re-run: `ab-group-1a`, `ir-1b3`, `ir-1c`,
  `ir-1d`, `ir-1e`, `ir-1e-gaps`.

### #1 — Bulb tap opens the classic bulb sheet

**Status: done** (not yet verified on device).

- `content/interactive/engine.js` — `_mount`: added a click listener on
  `.bulb` that delegates to `window._cbBulbClickHandler('reader')` (the
  app's own classic-reader-bulb handler), so the engine header bulb
  opens the exact same sheet the classic reader opens, including the
  "Unlimited with Premium" toast on paid users. Styled as a button
  (cursor, role, tabindex).

### #2 — Dana white-box + full image coverage test

**Status: done**.

- Root cause (confirmed by parsing `content/interactive/ch1.js` via
  `vm.runInNewContext` and walking `SUBJ`): psychology days 3/5/6 use
  `person:"dana"` in the "What would you say?" scenario, but no
  `dana` key exists in `IMG` (only `friend-talk` / `psychology:friend-talk`
  do). `whoOf` falls back to the img branch, sets display name to
  "Dana", and asks `IM('dana')` for a src — which returns `''` and
  renders an empty `<img>`.
- Fix in `content/interactive/engine.js` — `_mount`: idempotently
  aliases `IMG['dana'] = IMG['friend-talk']` and
  `IMG['psychology:dana'] = IMG['psychology:friend-talk']` so the Dana
  speaker uses the friend chibi in the subject's folder. Name "Dana"
  comes from the existing `whoOf` fallback. No content edit.
- Full audit of every image key referenced by ch1, bonus4 and
  onboarding content against `IMG` and the on-disk files (see
  `images/interactive/` + `images/interactive/psy/`): **only `dana` and
  the 6 economics `card-*` keys were unresolved**. The `card-*` keys
  are documented soft-misses that only the engine's removed `appCard`
  used — now moot (see #5). The `none` sentinel on bonus/onboarding
  subjects is intentional ("no card"), not a missing file.
- Test: `scripts/ir-1f.mjs` T5 (`T5_all_imgs_load_ch1`) — mounts a
  MutationObserver on `#screen-ireader`, drives every ch1 d1..d5 in
  both languages for every subject (30 combos), records every
  `<img>` that ever gets added, then asserts `complete && naturalWidth
  > 0` after a 600ms settle. Passed 30/30 on the partial run before
  the crash.

### #3 — No auto-scroll, ever

**Status: done**.

- `content/interactive/engine.js` — removed every `scrollIntoView` and
  every `feed().scrollTop = feed().scrollHeight` triggered by new
  content. Ten total call sites removed: `add()` (prototype's main
  append), `say1()` (post-type), `choose/chooseOwn/chips` (post-render
  opts), `panel()` (post-sheet), `nudge()` (retry hint), `askQ()`
  (question render), and the quiz/classify follow-ups (lines originally
  at 856/999/1011). Initial page-top mount is untouched.
- Test: `scripts/ir-1f.mjs` T1 (`T1_<subject>_<lang>_no_autoscroll`):
  observes `#ir-feed.scrollTop` every 100ms AND listens on the
  `scroll` event. Drives each ch1 d1 end-to-end. Passes if
  `scrollTop` stays 0 and no scroll events fire. **Passed 6/6**.

### #4 — iOS sounds / audio unlock

**Status: done in engine, not yet verified on device**.

- Classic index.html has **no** audio mechanism (grepped: zero
  `new Audio`, zero `AudioContext`, zero `playTone`). The engine's
  WebAudio is the only sound path; on iOS WKWebView it was silent
  because AudioContext was created lazily inside an async `tone()`
  call, not inside a user-gesture handler — Safari/WKWebView treats
  that as autoplay and keeps the context suspended forever.
- Fix in `content/interactive/engine.js` — `installHostClickHap`:
  **synchronously** `new AudioContext()` and `.resume()` on the first
  tap inside the engine host, before any haptic/tone call. After that
  first tap, the context is unlocked for the rest of the session and
  the existing `tone()` / `ding()` / `tick()` / `fanfare()` fire.
- Nothing to copy from classic — this is the engine-standard fix.
  No new permissions needed; no Capacitor plugin involved.
- No automated test for sound (silent-webkit can't verify audible
  playback); needs a device ear-check.

### #5 — Remove engine summary + card, hand off to classic flow

**Status: done**.

- `content/interactive/engine.js` — `run()`: after the last page of the
  main flow, the engine no longer calls `appSummary()`. It calls
  `_fireFinish()` directly, which runs the caller's `onFinish`:
   - For `openReader` (ch1 + bonus4): `_irClose('completed')` +
    `finishDay()` → the app's existing dialogue-complete screen → card
    screen → three summary screens, exactly as classic.
   - For `_irOpenTaste` (onboarding): the existing handler fires
    `onboarding_taste_completed` + closes the engine + calls
    `_onbAdvanceStep(20, 21)` to the next onboarding step, matching
    classic taste behavior.
- Taste celebration (confetti + success fanfare + success haptic) was
  moved from the old `appSummary()` into the moment the last page
  completes, BEFORE `_fireFinish()` — plays with a 350ms linger so
  the user sees it before the handoff.
- `appSummary` / `appCard` functions are kept **defined** as a safety
  net for standalone (non-app) harness callers that wire no
  `onFinish` — they will never execute in production because
  openReader and _irOpenTaste always wire onFinish. The `appCard`
  path is dead in production.
- XP math unchanged: `_runMeta.xp_earned === XP` (no +30 bonus); the
  app's onFinish handler at `index.html:57141` already pre-sets
  `state.readerXP = xp_earned - 30 - min(dailyStreak*2, 10)` so
  `_commitDialogueCompletion` lands a delta of exactly `xp_earned` on
  `state.xp`. Verified by T1 xpDeltaOk in ir-1b2 (all 6 subjects/langs)
  and by T2 in ir-1f.
- Test: `scripts/ir-1f.mjs` T2/T3 (`_end_handoff_no_summary`,
  `_taste_no_engine_summary`): installs a MutationObserver watching
  for `.appsum` / `.appcard` and drives to end; passes if no such
  element ever paints AND the correct completion event fires exactly
  once AND the host unmounts AND (for ch1) `state.completedDays[key]`
  is set. **Passed 6/6 for T2 and 3/3 for T3** before the crash.
- Reshaped test in `scripts/ir-1d.mjs` — T4
  (`T4_<subject>_<lang>_handoff_no_engine_summary`): replaced the old
  summary-screenshot parity assertion with an assertion that **no**
  `.appsum`/`.appcard` renders during a taste drive, exactly one
  `onboarding_taste_completed` fires, and the host unmounts. The
  step1/step2 screenshots against the prototype are preserved earlier
  in T4 — only the summary-parity step is gone. **Not yet rerun
  because of the 1f crash blocking the test session.**

### #6 — Consecutive same-speaker: name once, avatar on latest only

**Status: partial — engine change done, test flaky**.

- `content/interactive/engine.js` — `say1`: name header behaviour
  unchanged (already emits one `.who` per group via `last !== w.key`).
  New behaviour: when the same speaker continues
  (`last === w.key`), the previous `.ln`'s `<img>` is replaced with a
  fixed-width `<span class="av-sp">` spacer BEFORE the new `.ln` is
  appended. Net effect: only the newest bubble of a run has an avatar;
  earlier bubbles reserve the gutter so text column stays aligned.
- `content/interactive/style.css` — added `.ln .av-sp` rule matching
  `.ln img`'s 46px width + flex:none; height:1px to avoid affecting
  line baseline.
- Test: `scripts/ir-1f.mjs` T4
  (`T4_same_speaker_single_avatar_grouping`): currently **FAILING**
  with `bad=1 of 2 multi-ln groups observed`. The MutationObserver
  is firing on an intermediate DOM state (after the `.ln` is added
  but before `.msg` content is filled in) and recording that snapshot
  as a group violation. Fix pending: dedupe by **final** state per
  group — settle, then sample — instead of consuming every MO
  event.

### #7 — "How much of what you did did you consciously choose?" rewording

**Status: done**.

- `content/interactive/ch1.js` — two occurrences replaced via a
  single-pass string substitution: once in
  `SUBJ.psychology.days[2].steps[0].q` (the question on the Freud
  "think about your last hour" step), and once in the `DICT` key
  mapping the EN string to its HE translation. New EN: **"How much
  of that hour did you consciously choose?"**. HE unchanged
  (`כמה ממה שעשיתם בה בחרתם במודע?`). Verified: 0 occurrences of old
  string remain, 2 occurrences of new string, HE value preserved
  once in DICT.
- Doubled-word scan across every string in ch1, bonus4 and onboarding
  content (EN + HE) via `vm.runInNewContext` → one false positive
  only (`[object Object]` from a dynamic value render). "סוף סוף" is
  correct per user note. No other doubled words found.

### Harness crash that's blocking the full rerun

`scripts/ir-1f.mjs` opens many sessions sequentially; around session
4-6 the webkit launch starts timing out (`browserType.launch: Timeout
180000ms exceeded`). The passes recorded above are real (from a run
that got far enough to print them) but the full suite has not been
exercised end-to-end. The 1b.2 pass (19/19) is from a clean run, as
is 1b.1 (9/9). Next session should: (a) teach 1f to
`ctx.close()` and settle between sessions, (b) retune T4 to settle
before sampling, (c) rerun the whole harness suite.

### Files touched this round (all unstaged)

- `content/interactive/engine.js` — bulb click, dana image alias, 10
  scroll removals, audio unlock, end-of-run `_fireFinish` bypass +
  taste celebration move, same-speaker avatar strip.
- `content/interactive/style.css` — `.ln .av-sp` spacer rule.
- `content/interactive/ch1.js` — "that hour" rewording (2 string
  replacements).
- `scripts/ir-1d.mjs` — T4 reshaped (no more `.appsum` parity
  screenshot; new "no-engine-summary + taste_completed" assertion).
- `scripts/ir-1f.mjs` — new harness covering #3 (T1), #5 (T2/T3),
  #6 (T4, currently FAIL), #2 (T5).
- `www/*` dirtied by `sync-web`; not to be staged.

---

## 1i summary page, status

Device feedback 2026-12-26: the interactive arm skipped the in-reader
SUMMARY page that classic ends every dialogue on (header X + QUESTIONS
progress bar, SUMMARY pill, celebrating-thinker chibi with rays, N star
coins, headline like "Two correct answers!", XP pill, Try Again, blue
Complete Dialogue ✓ footer, confetti). Users went straight from the
last engine page to the dc-stats screen. **Fixed in this round** —
the classic `quiz_summary` section is reused verbatim; the engine's
onFinish now routes through it.

### Traced call chain (before anything changed)

- **Renderer**: `renderReader()` in `index.html` (around 58245).
  When the current section `s.type === 'quiz_summary'`, the
  renderer at ~57654 builds the summary in a `.section-card[data-sec="quiz_summary"]`:
  `.qs-sum` container (with `.qs-full` class when `correct === total`),
  `.qs-stage` (`.qs-rays` + `.qs-cel` chibi `./images/onb-thinkers/<subject-slug>-<celebrate|happy>.png`),
  `.qs-meds` row of `.qs-med` stars (first `correct` carry `.qs-on`),
  `h2.qs-hl` headline (EN/HE lookup `HL[lang][Math.min(correct,3)]`),
  `p.qs-sl` sub-line keyed to the day's thinker name,
  `div.qs-xp > .qs-xpn` pill animating from +0 to
  `earnedXp = max(0, state.readerXP) + 30`, and
  `button.qs-retry` (onclick `_quizSummaryRetry()`) only when
  `correct < total`. Confetti `.qs-conf` only when `correct > 0`.
  `makeNextBtn(ui.finishBtn, true)` paints the blue footer
  `button#reader-next-btn.btn-reader-next[data-finish="1"]` with
  label "Complete Dialogue ✓" ("השלמת דיאלוג ✓").
- **Data sources** (`index.html:57661`):
  `state.dayQuizResults[dqKey]` → `Object.values` → `total` = count,
  `correct` = truthy count. `state.readerXP` drives the XP pill
  (`+30` baked in at display time). Thinker name resolved from
  `day.thinkerId` via `getT().find(...).{name|nameEn}`. HE sub-line
  uses the HE thinker name; chapter-summary days (no thinkerId) fall
  back to chapter-level phrasing.
- **Try Again** (`index.html:57816 _quizSummaryRetry`):
  snapshots `dayQuizResults[key]` into `dayQuizFirstTry[key]` on the
  first retry (idempotent), clears `quizAnswered` / `quizAttempts` /
  `dayQuizResults[key]`, resets `state.currentSection` to the first
  `s.type === 'quiz'` section, re-renders. XP stays locked to first
  attempt via `handleQuiz`'s retry gate that reads `dayQuizFirstTry`.
  No XP re-award; `completedDays` is written exclusively by
  `_commitDialogueCompletion` which only runs on Complete Dialogue.
- **Complete Dialogue**: `makeNextBtn`'s nextBtn onclick calls
  `_readerBtnFire('reader-next-btn', isFinish=true, 'click')` which
  routes to `finishDay()` → `_commitDialogueCompletion(subject,
  weekId, dayId, 'normal')`. `_commitDialogueCompletion`
  adds `+30` and `min(dailyStreak*2, 10)` to `state.readerXP`, adds
  that to `state.xp`, sets `completedDays[dayKey]`, writes bulb drain
  / streak / analytics. `finishDay` then opens `#modal-complete.active`
  with `_showDcStats` (v7 metrics: XP tile, Accuracy tile reads
  `state.dayQuizFirstTry[dqKey]`, Streak tile) → Continue →
  `_renderV7ThinkerReveal`.
- **Reader-btn-bar touchend delegate** (`index.html:~68038`): a
  direct `touchend` listener on `#reader-btn-bar` calls
  `_readerBtnFire` and bypasses any `onclick` wrap. Any Complete
  Dialogue hook that relies on `nextBtn.onclick` is silently skipped
  on iOS/Android where touchend fires first. The 1i implementation
  works around this by pre-subtracting the streak bonus from
  `state.readerXP` immediately after `renderReader` — the renderer
  has already captured `earnedXp` in its animation closure, so the
  pill still animates to the full engine XP.

### What changed

- `index.html` — openReader interactive onFinish (around 57197) now:
  1. Keys per-dialogue retry state on `state._irSummary[dqKey]`.
  2. On first completion: snapshots `_results` (q0..qN-1 booleans:
     `i < questions_correct`) into `state.dayQuizFirstTry[dqKey]`,
     runs the one-time bulb drain (1c logic preserved), records
     `_irSummary[dqKey] = { xp: meta.xp_earned, streakBonus }`.
  3. On every completion (first or retry): updates
     `state.dayQuizResults[dqKey]` to the latest attempt (classic
     parity — the summary star count reflects the current run), sets
     `state.readerXP = _firstRunXp - 30` so the pill target is
     exactly `meta.xp_earned` from the first run (retry replays
     show the locked-in first-attempt XP).
  4. Adds `on-reader-v7` + `reader-editorial` body classes, sets
     `state.currentSection` to the `quiz_summary` index (computed
     using renderReader's own normalize + v7 reflection filter),
     calls `showScreen('reader')` + `renderReader()`.
  5. Post-render: `state.readerXP -= streakBonus` so
     `_commitDialogueCompletion`'s `+30` + streak-bonus land a
     state.xp delta of exactly `meta.xp_earned`. Done synchronously
     before any tap can reach Complete Dialogue; the animation
     closure already captured the full target.
  6. Rebinds `.qs-retry` onclick to clear `state.irResume`, wipe
     `reader-content` + `reader-btn-bar`, drop the body scope
     classes, and re-invoke `openReader(weekId, dayId)` — which
     re-enters the engine from step 0. `_irSummary[dqKey]` stays
     set so the next onFinish takes the retry branch.
  7. Attaches a one-shot click + touchend cleanup on
     `#reader-next-btn` that deletes `state._irSummary[dqKey]`
     before `finishDay` runs — housekeeping only; the readerXP
     math is already correct.
- `scripts/ir-1i-summary.mjs` — new, tracked harness (6/6 PASS).
- `scripts/ir-1g-dc-handoff.mjs`, `scripts/ir-1h.mjs`,
  `scripts/ir-1f.mjs` — `driveInteractive` / `drive` loops gained a
  `_tapSummaryIfPresent` helper so the drivers tap the new
  Complete Dialogue footer when they see `.qs-sum` instead of
  stopping at host_gone. Needed because the summary now sits
  between the engine's last page and the dc-stats screen.

### Harness results — all green

| harness                         | result     |
|---------------------------------|------------|
| `scripts/ir-1i-summary.mjs`     | 6/6 PASS   |
| `scripts/ir-1g-dc-handoff.mjs`  | 3/3 PASS   |
| `scripts/ir-1h.mjs`             | 5/5 PASS   |
| `scripts/ir-1f.mjs`             | 17/17 PASS |

1i acceptance rows (every row from this session's run, same server
instance, 30s per goto/evaluate, 10min watchdog, try/finally closing
the browser on every path):
- `A_philosophy_en_summary_renders_with_engine_data` — PASS.
  `drvOk=true qsSum=true meds=3/1 (want 3/1) hl="One correct answer!"
  xp=45 want=45 retry=true finish=1`.
- `B_psychology_he_summary_renders_rtl` — PASS.
  `drvOk=true qsSum=true dir=rtl meds=3/2 hl="שתי תשובות נכונות!"
  xp=80 want=80`.
- `C_signature_matches_classic` — PASS. Every element signature
  key (`hasQsSum`, `stagePresent`, `raysPresent`, `celPresent`,
  `xpPresent`, `screenReaderActive`, `headerUnitPresent`,
  `progressPresent`, `nextBtnFinish`, `bodyV7`, `bodyEditorial`)
  matches a classic quiz_summary render of the same dialogue.
- `D_complete_dialogue_to_dc_stats_exact_xp` — PASS. Complete
  Dialogue → `#modal-complete.active` + `#dc-stats-screen display=flex`
  + `completedDays[key]` set + `dc-v7-acc=33` (expected
  `round(1/3*100)=33`) + state.xp delta = 65 = xp_earned.
- `E_try_again_restarts_no_double_award` — PASS. Try Again on
  summary → engine host active, summary DOM cleared, step 0.
  After a perfect retry run, re-renders summary with the first-run
  XP locked in; Complete Dialogue delta = 60 = first-run xp_earned
  (never doubled); `dayQuizFirstTry[key]` identical to first-run
  snapshot; `completedDays[key]` set exactly once.
- `F_onboarding_taste_no_summary` — PASS. `_irOpenTaste(philosophy)`
  drives to completion with `qsSumSeen=false`. The summary render
  only lives inside openReader's interactive onFinish; taste runs
  go through `_irOpenTaste`'s own onFinish which bypasses it.

### Files to stage (source only — never stage `www/*`)

```
content/interactive/engine.js  # unchanged this round; already carries D.qn/D.score telemetry from 1g
index.html                     # openReader interactive onFinish rewritten
scripts/ir-1i-summary.mjs      # new harness (6/6 PASS)
scripts/ir-1g-dc-handoff.mjs   # drive loops tap through the new summary
scripts/ir-1h.mjs              # drive loops tap through the new summary
scripts/ir-1f.mjs              # drive loops tap through the new summary
docs/ab-stage2-handoff.md      # this file
```

---

## Backlog (not now)

Device-feedback items we are NOT building this round, kept here so the
next session knows they exist and the user can prioritize them.

- **Introduce thinkers, places and terms in-dialogue.** New users
  currently drop into dialogues (notably Wundt / Leipzig) that assume
  they already know who the thinker is, what the place is, and why the
  term matters. The reader gets names and jargon with no on-ramp. A
  pass is needed through chapter 1 + the bonus chapters to add short
  openers — a sentence of situating prose per new thinker, a phrase
  of context per place, a parenthetical gloss per technical term —
  wired into the engine's `intro` / opening-ask step so it reads as
  natural dialogue, not a glossary. No content changes this round;
  flagged here so the eventual author pass has a captured target.
