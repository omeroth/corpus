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

### Content loading

Bundled, not fetched. Content files sit under `content/interactive/`,
picked up by `sync-web`'s existing rsync whitelist. `<script>` tags in
`index.html`:

1. `content/interactive/ch1.js`       — `window._IR_CH1`       (chapter 1, all 3 subjects)  **← shipped 1b.0**
2. `content/interactive/bonus4.js`    — `window._IR_BONUS4`    (shipped 1c)
3. `content/interactive/onboarding.js` — `window._IR_ONBOARDING` (shipped 1d)
4. `content/interactive/engine.js`    — defines `window._irOpen` + sets `window.__IR_ENGINE_READY = true` on load (shipped 1b.1)
5. `content/interactive/style.css` via `<link>` — scoped to `#screen-ireader` (shipped 1b.1)

### Images

Flat `images/interactive/<key>.webp`. `psychology:<key>` overrides go
in `images/interactive/psy/<key>.webp`. 58 images already extracted
from the prototype in 1b.0, all written by the extractor. Prototype
wins on any pixel mismatch. No base64 in the shipped app.

### Fallback

Single try/catch in `openReader`. If `_irOpen` throws OR returns
`false` (content key missing), classic renders instead and
`interactive_fallback` fires once. The engine has one try/catch at the
top of its entry — no nested fallback inside steps.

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
| `ba7ba5e` | Supabase migration file (user_progress.ab_group + check constraint + RLS note). **Not applied** — give to operator for `supabase db push`. |
| `b32089d` | A/B group flag module: `_abGroupResolve`/`_abGroupCommit`/`_abGroupCached`/`_abGroupDebugOverride`/`_abGroupApplyServerLock`/`_abGroupHasProgressLocal`/`_interactiveEnabled` (1a gate closed via `__IR_ENGINE_READY`). Replaces the per-subject interactive-ch1 PostHog flag. |
| `4a25b96` | `_phCapture` injects `ab_group` into props so Playwright's `__corpusPhLog` sink sees the super property that real PostHog gets via `register`.                                |
| `1c7ccfa` | 1.5× level thresholds for interactive arm. `getLvls()` returns a scaled copy; 5 direct `LEVELS[i].min` readers routed through it; raw `LEVELS[]` untouched.                   |
| `8899d80` | Retired 14 `scripts/_ir_*.mjs` pilots (tested old engine, broken under 1a gate-closed). Added `scripts/ab-group-1a.mjs` with 12 explicit named PASS/FAIL checks.                |
| `a01d5a3` | Supabase sync: partial-upsert ab_group tolerant of missing column (sets `window._abGroupColumnAvailable=false` on first miss, no retries session-wide). `loadProgressFromSupabase` calls `_abGroupApplyServerLock(data.ab_group)`. Added T12a/b/c to the pilot (server lock adopts; debug override survives; server lock without local).  |
| `4d209d9` | **1b.0**: `scripts/interactive/extract-from-prototype.mjs` (vm-sandbox extractor). Wrote `content/interactive/ch1.js` (788KB, `window._IR_CH1` with SUBJ×3 + DICT×2175 + UI + TAILS + MIDS + NEXTCHAT + SYSFIX + PATCH + ENDR + QFIX + IMG×58 + BULB + NEXT + OTHER/NOTR Sets + HAP + QK + EMO + SCALES + TICKS + PAL + PRAISE + FNHE regex pairs). 58 new webps in `images/interactive/` (flat) + 2 overrides in `images/interactive/psy/`. 6 economics `card-*` keys are missing from the prototype IMG and marked soft-miss in the report (the engine's `appCard()` falls through `home()` when missing — safe). Extractor is idempotent on re-run. |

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

## Remaining plan

### 1b.1 (next) — engine + CSS port

**Files to create:**
- `content/interactive/engine.js` — port of
  `/tmp/ir-pkg/corpus-ir-package/source/engine.js` wrapped as an IIFE
  that sets `window._irOpen(subject, weekId, dayId, opts)` +
  `window._irClose(reason)` + `window.__IR_ENGINE_READY = true` on
  load. The prototype's module-top globals (`S, D, A, XP, RUN, last,
  label, SINCE, STREAK, LASTP, AC`) become closure-scoped.
- `content/interactive/style.css` — port of `source/style.css`,
  every rule scoped to `#screen-ireader` so it doesn't leak.
- `#screen-ireader` host div inside `index.html` (near the other
  screen divs). Standard screen class contract so `showScreen`
  routes it cleanly.

**Files to delete:**
- `js/interactive-reader.js` (2184 lines; the old clean-chat port)
- `scripts/interactive/build-strings-js.mjs`
- `scripts/interactive/insert-source-step.mjs`

**Wiring (not yet open):**
- The gate (`__IR_ENGINE_READY=true`) ONLY causes
  `_interactiveEnabled` to return true when the user is also in the
  interactive arm. `openReader` wiring + fallback + events land in
  1b.2 — until then, 1b.1's engine renders in an isolated test
  harness, not via the gate.

**Acceptance (every item explicit PASS/FAIL with evidence):**

1. Deleted files: `js/interactive-reader.js`,
   `scripts/interactive/build-strings-js.mjs`,
   `scripts/interactive/insert-source-step.mjs`.
2. `content/interactive/engine.js` + `style.css` load without
   pageerrors; `window._irOpen` and `window._irClose` are functions.
3. `window.__IR_ENGINE_READY === true` after script load.
4. Isolated Playwright harness opens `_irOpen('philosophy', 1, 1,
   {entry:'test'})` in a page with `localStorage._ir_debug_mode =
   'force_interactive'` and `#screen-ireader` becomes `active`,
   first page renders (checked by DOM `.ln` presence), 0 pageerrors.
5. Same for psychology/economics × HE/EN (6 total).
6. The `ab-group-1a.mjs` suite stays 15/15 PASS.

### 1b.2 — openReader routing, completion, events

**Changes:**
- `openReader(weekId, dayId, opts)` wrapped with a single try/catch
  around `_irOpen` that falls back to classic + fires
  `interactive_fallback` on throw. `_irOpen` returning `false` is
  treated the same as a throw.
- Gate opened for ch1 ONLY in `_interactiveEnabled` (bonus4 +
  onboarding stay false until 1c and 1d).
- Engine's completion hook fires `interactive_dialogue_completed`
  and then calls into the app's finishDay-equivalent so
  `state.completedDays[key]` lands and the celebration queue runs
  (summary + card + unlock + bonus_unlock etc., same as classic).
- Abandon detection: `beforeunload` / `visibilitychange→hidden` /
  explicit close firing `interactive_dialogue_abandoned`.
- Event stamps include `xp_earned` and `celebrations` (party count)
  on completed and abandoned.

**Acceptance (every item explicit PASS/FAIL):**

1. **6 interactive cases** (ch1 d1 × {philosophy, psychology, economics} × {en, he}): the dialogue opens, advances to the end (loop clicking the Continue/option buttons), reaches the existing summary + card screens, `state.completedDays['<subject>-1-1']` is set, 0 pageerrors.
2. **6 control cases** (same matrix, `_ir_debug_mode='force_control'`): the classic reader renders, completes, 0 pageerrors, exactly matches the pre-Stage-2 baseline shot for each (visual diff below).
3. **Fallback**: with `window._IR_CH1 = undefined` injected before load, the interactive arm opens classic for ch1 d1 and emits `interactive_fallback` with `reason` set.
4. **Event schema**: every `interactive_dialogue_*` event has `ab_group='interactive'`, `subject`, `week_id=1`, `day_id=1`. `completed` has `xp_earned` and `celebrations`. `abandoned` has `reason` and `step_index`.
5. `ab-group-1a.mjs` suite still 15/15 PASS.

### 1b.3 — visual parity

For each of the 6 interactive cases, screenshot the app and the
package prototype at 3 steps (first page / a quiz with its feedback
panel / the NEXTCHAT next-chapter page) at 393×852 iPhone viewport.
Save as `~/Downloads/ir_ab/1b/<subject>-<lang>-<step>-{app,proto}.png`
(36 files). Diff report lists anything visibly different.

**Acceptance:**
- All 36 screenshots exist.
- Diff listing has zero HIGH-SEVERITY items (missing art, text
  cut off, wrong colour theme, RTL direction flipped). LOW-SEVERITY
  items (sub-pixel anti-aliasing, scrollbar presence) are allowed
  but enumerated.

### 1c — bonus4 content + routing (~3 hr)

Re-run extractor with the bonus4 subjects
(`philbonus`/`psybonus`/`econbonus`) → `content/interactive/bonus4.js`
(`window._IR_BONUS4`). Open the gate for `weekId ∈
{'bonus4','bonusPsy4','bonusEcon4'}`. **Bulb / paywall parity**: an
explicit PASS/FAIL comparing both arms' bulb consumption for ch1 d1
and bonus4 d1 for a free user. Matrix: bonus4 d1 interactive × 3
subjects × 2 langs reaches summary + card.

### 1d — onboarding semi-dialogues + resume (~3 hr)

Extract from
`/tmp/ir-pkg/corpus-ir-package/prototype/onboarding-semi-dialogues.html`
→ `content/interactive/onboarding.js` (`window._IR_ONBOARDING`,
flagged `taste:true` so the engine disables random `maybeParty`).
Branch onboarding v11 taste-q at step 21 into `_irOpen(subject,
'onboarding', 0, {taste:true, onFinish: ...})` when the user is in
the interactive arm. **Resume**: X-then-reopen resumes same
step/XP/streak (persisted in `state.irResume`). Matrix: each
onboarding dialogue interactive × 2 langs; resume test for one
dialogue.

### 1e — iOS haptics + final matrix (~2 hr)

Replace the prototype's `tickHap`/`navigator.vibrate` pattern with
`@capacitor/haptics` on iOS (`Capacitor.Plugins.Haptics.impact({style})`
+ `notification({type})` matched to the HAP pool shape). Android +
web keep `navigator.vibrate`. Full matrix run: 6 interactive + 6
control + onboarding × 2 arms + fallback + resume + bulb-parity +
`ab-group-1a.mjs` all green. Save all screenshots to
`~/Downloads/ir_ab/`. Final PASS/FAIL table.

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
