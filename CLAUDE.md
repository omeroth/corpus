# Corpus — Project Guidelines for Claude Code

This file is the source of truth for Claude Code on every task. Read it first before any change.

---

## What Corpus is

A Hebrew/English daily micro-learning app, Duolingo-styled, focused on philosophy (with future support for economics and psychology). Built as a single-page app and hosted on GitHub Pages.

## Stack — keep it simple

- **One file:** `index.html` contains everything — HTML, CSS in `<style>`, JS in `<script>`
- **Vanilla JS:** no framework, no build step, no bundler
- **Supabase:** auth and progress storage
- **Fonts:** DM Sans only (already loaded)
- **Hosting:** GitHub Pages

**Never** introduce frameworks, build steps, bundlers, or new dependencies. If a task seems to require one, ask first.

---

## Bilingual + Direction (the #1 source of bugs — read carefully)

Corpus runs in two languages with opposite text direction:
- English: `<html lang="en" dir="ltr">`, default for new users
- Hebrew: `<html lang="he" dir="rtl">`, persisted user preference

**Rules for any new CSS or JS that involves position, alignment, or spacing:**

✅ **Always use logical properties:**
- `inset-inline-start` / `inset-inline-end` (NOT `left` / `right` for direction-relative positioning)
- `padding-inline-start` / `padding-inline-end` (NOT `padding-left` / `padding-right`)
- `margin-inline-start` / `margin-inline-end`
- `border-inline-start` / `border-inline-end`
- `text-align: start` / `text-align: end` (NOT `left` / `right`)

❌ **Never hardcode `direction: rtl` or `direction: ltr` on individual elements.** Direction inherits from `<html dir>`. The only exception is the subject-select screen, which must stay LTR regardless of language.

❌ **Never assume "left = start" in JS.** When animating slides, scrolls, or positions, account for both directions.

If a task needs verification across both languages, the test must run once in `setAppLang('en')` and once in `setAppLang('he')`.

---

## Design system

### Colors — CSS variables only

All colors flow through CSS custom properties defined on `:root` and overridden by theme classes on `<html>`. **Never hardcode hex values in CSS or inline styles.** If a needed color doesn't exist as a variable, propose adding one rather than hardcoding.

**Subject-themed variables** (change per active subject):
```
--accent          main brand color (purple #7B4FD4 default)
--accent-dark     pressed/strong states
--accent-glow     rgba glow for shadows
--purple          alias of --accent (legacy)
--purple-light    
--lilac           
--ink             deepest text (#2A1266 default)
--text            primary body text
--text-2          secondary text  
--text-muted      faint text
--bg              app background (#F8F5FF default)
--surface-2       tinted card background
--border          subtle dividers
--border-deep     stronger dividers
--shadow          rgba shadow (default)
--shadow-lg       larger shadow
```

**Constants across all themes** (don't override per subject):
```
--surface         #FFFFFF (always white)
--amber           #F59E0B (highlights/streaks)
--gold, --gold-light  
--pink            #FF6FA8 (status)
--red, --red-light    (errors)
```

**Theme classes:** `html.theme-philosophy`, `html.theme-economics`, `html.theme-psychology`. Switching themes calls `applyTheme(subject)` which swaps the class on `<html>`.

### Animation conventions

- **Screen transitions:** `fadeInUp` — opacity 0→1 + translateY(12px→0), 0.5s, `cubic-bezier(0.4, 0, 0.2, 1)`
- **Card hover:** `translateY(-6px)`, 0.15s
- **Button press:** `scale(0.97)` + accent ripple
- **Celebratory moments:** `cubic-bezier(0.34, 1.56, 0.64, 1)` (spring)
- **Theme color transition:** 350ms ease on `background-color`, `border-color`, `color`, `box-shadow`
- **Drawer open/close:** 450ms `cubic-bezier(0.4, 0, 0.2, 1)`

❌ **Never use `transition: all`** — kills performance and animates unintended layout properties. Always specify which properties transition.

### Existing components (don't reinvent these)

- `.topbar` — top bar (fixed, z-index 100)
- `.stats-subheader` — stats below topbar (fixed, z-index 99)
- `.bottom-nav` — bottom navigation (fixed, z-index 200)
- `.cc-a` — primary CTA button style
- `.week-row` — DEPRECATED, replaced by `.level-card` + `.lesson-node`
- `.level-card` (`.expanded` / collapsed) — week container on home
- `.lesson-node` + `.lesson-circle` (`.completed` / `.next-up` / `.locked-circle`) — lesson nodes
- `.lesson-path` with `::before` stripe — vertical connector between lessons
- `.subj-screen` — subject select screen
- `.subj-icon-wrap` — subject icon container
- `.drawer-toggle-btn` — chevron in topbar opening subject-select drawer

---

## Z-index map (full-screen / overlay layers)

Two paywall-visibility bugs cost real time to diagnose, both "it fires correctly, you just can't see it." Keep this ordered list current whenever you add or move a layer.

Ordered **low → high**. Only layers that are `position: fixed` (or absolute-full-screen) are listed; small internal stacking contexts (e.g. z-index on crest decoration inside a card) are not.

| z-index | Element | Purpose |
|---|---|---|
| **10** | `.hv-chapter > .level-card`, `.hv-chapter-bonus .hv-bonus-card` | Sticky chapter banner (regular + bonus). Docks under the top bar on scroll. |
| **15** | `.hv-popover` | Lesson start sheet on the home-screen journey. **Must stay above the chapter banners (z:10)** — raised from z:5 on 2026-11-25 to fix the on-device bug where a next-chapter sticky banner painted over the popover's start button when the popover opened on a summary (last-lesson) node. Under the stats-subheader (z:99) + top bar (z:100). |
| **99** | `.stats-subheader` | Stats strip below topbar |
| **100** | `.topbar` | Top bar |
| **200** | `.bottom-nav` | Bottom navigation |
| **201** | `.drawer-toggle-btn` | Subject-select drawer chevron |
| **300** | `.modal-overlay` | Base modal backdrop class |
| **350** | `.menu-drawer` | Hamburger / subject drawer |
| **400** | `#thinker-intro` | Next-dialogue preview card |
| **500** | `.toast-fullscreen` | Full-screen toast |
| **999** | `#onboarding-backdrop`, `#onboarding-spotlight` | Walkthrough coach-mark backdrop + spotlight |
| **1001** | `.onboarding-owl-float`, `.onboarding-speech` | Walkthrough owl + speech bubble |
| **1002** | `.onboarding-dots-float` | Walkthrough dots |
| **1100** | `.onb-screen` | Every onboarding step (incl. the onboarding paywall shell) |
| **1200** | `#chapter-complete-overlay`, `#unlock-overlay` | Celebration-queue overlays |
| **1500** | `#modal-complete` | End-of-dialogue stats + thinker-card host |
| **1700** | `#modal-paywall.modal-overlay` | In-app paywall (chapter lock, mid-chapter, bonus tap, practice card, etc.) |
| **1800** | `#modal-signin-required` | Sign-in prompt — fires from paywall taps; **must stay above modal-paywall** |
| **2000** | `.sk-earn` | Streak-badge ignition overlay (celebration queue + onboarding step 22) |
| **3000** | `#update-banner` | App-update banner |
| **4000** | `.corpus-toast` | Transient confirmation toast |
| **10000** | `.levelup-overlay` | Level-up chest overlay (last in celebration queue) |
| **2147483000** | iOS native status bar | Set in head, above every DOM layer |

### Coexistence rules (what can be visible at the same time)

- **`.hv-popover` + chapter banners**: the popover opens anchored to a lesson node inside its chapter's `.hv-path`. When the node is the chapter's last-lesson (summary), the NEXT chapter's sticky banner sits directly below in document flow; at some scroll offsets the popover's below-placement overlaps the next banner's Y range. The fix is paint-order — popover z:15 > banner z:10 — so the overlap is harmless. **Never** drop the popover below z:11 without also adding a position-side guarantee that the overlap can't happen (none currently exists). Historical: popover was z:5 pre-2026-11-25 and the next banner painted over + intercepted taps on the start button.
- **Celebration queue items** (`streak_badge`, `bonus_unlock`, `chapter_complete`, `level_up`, `goal_met`) play **sequentially**, never overlapping. Each fires on a cleared stage (`modal-complete` deactivated via `_wrapWithQueuePlay`). The ordering above matters only if two could coexist — they can't within the queue.
- **`#modal-complete` + `#modal-paywall`**: mid-chapter paywall fires over the thinker-card screen. Modal-paywall at 1700 must stay above modal-complete at 1500. 
- **`#modal-paywall` + `#modal-signin-required`**: guest taps Subscribe or Restore on a paywall → signin modal opens while the paywall is still active. Signin at 1800 must stay above paywall at 1700. Historical: this was 1150 vs 300 before the paywall was raised; the earlier raise inverted the relationship until 1800.
- **`.onb-screen` + `.sk-earn`**: onboarding step 22 opens the streak-badge ignition overlay over its own step. sk-earn at 2000 must stay above onb-screen at 1100. Historical: this was 600 vs 1100 before the raise.
- **`#modal-complete` + `.sk-earn`**: streak-badge plays as a queue item; queue drains **before** modal-complete opens. Not contemporaneous today — but 2000 > 1500 keeps the relationship safe if the sequence ever changes.
- **`.levelup-overlay` + anything**: level-up at 10000 trumps all other overlays. Level-up plays after streak-badge in the queue, so no inter-queue conflict.
- **Native status bar (2147483000)**: above every DOM layer. Don't try to render on top of iOS chrome.

### Before adding a new overlay

1. Pick a slot in the table above based on what the overlay **can coexist with**. If it fires over a surface already in the table, pick a z-index above that surface. If it needs to be dismissed before anything else can appear, slot it below the celebration band so the queue still owns the top.
2. Add a comment at the CSS declaration naming every other layer it stacks against — the comment is what catches the next inversion when someone later raises an underlying layer.
3. Append the new row to the table above in this file. **Keep the table ordered.**

### Debugging an invisible overlay

If a user reports "the X doesn't appear" and you've verified the DOM is mounting and animations are attaching: check whether X's z-index is below some other overlay that's active at the same moment. The table above is the first place to look.

---

## Source quote attributions — verify, don't paraphrase

Every `type: 'source'` section attributes a `quote` to a specific thinker and work. **This is where fabricated-looking content most often appears**: the source documents the authors send us occasionally contain paraphrases of a thinker's position, presented inside quotation marks with a date attribution, as if they were lifted from the work cited. Four of the last five chapters shipped had at least one such paraphrase (Foucault; one of the economics entries; two in philosophy ch5 before manual intervention). Whatever authoring tool produces these documents smooths language in a way that produces plausible paraphrases.

**Rule when transcribing a chapter**: for every quote block in the source document, verify against the cited work before shipping. If a quote cannot be sourced to a sentence that appears in the cited text — even if the summary is faithful to the thinker's view — treat it as a paraphrase and either:

1. **Swap** to a verifiably exact passage from the same cited work (preferred when a well-known line exists) and add a short provenance comment above the swap, naming the paraphrase that was there and the paper/book the swap comes from. Example pattern: `// Libet quote is a verified direct passage from the 1985 BBS paper ("Unconscious Cerebral Initiative…"). The docx's original wording was a cleaner summary of Libet's conclusion rather than a quoted sentence; swapped to a verifiable line.`
2. **Re-cite** to a different work by the same thinker where the paraphrased sentence does actually appear (if that's easy to find), and expand the attribution to the real citation.
3. **Find a different verifiable line from the same thinker** and swap both the quote and the citation. The thinker-card source block gives the user a real sentence that thinker wrote; a different real sentence is a straight substitute.

**Not a fix**: rewriting the paraphrase as prose outside quotation marks and keeping the same unverified content with softer framing. The whole point of the audit is that the app gives readers real sentences a thinker actually produced. A paraphrase without quote marks is still the paraphrase, just better disguised. If verification fails, the only acceptable move is to replace the content, not re-wrap it.

**Riskiest cases** (historically): neuroscientists whose findings are usually quoted in summary form (Libet, Kahneman), 20th-century figures who gave many interviews (Foucault, Sartre), and economists whose textbook-style propositions circulate as if they wrote them that way. For these, be especially skeptical of a crisp one-sentence "quote."

**Report the audit before you build**: when transcribing a chapter, flag which quotes you verified, which you couldn't, and which you suspect are paraphrases. Don't ask the user whether to swap — propose the swap with a verifiable alternative and let them approve.

---

## Screens (state.currentScreen + showScreen())

```
screen-auth        login/signup
screen-home        main dashboard with levels + lessons
screen-pantheon    thinkers gallery
screen-profile     user profile + settings
screen-subject     subject selection (drawer-style overlay)
screen-reader      lesson reader (sections, quiz, reflection)
```

Switch via `showScreen(screenName)`. The function hides all other screens by toggling display. **When adding a new screen, register it in `showScreen`'s screen list** so it gets hidden when others are activated — otherwise screens stack and bugs occur.

---

## State and core data

### Core data accessors
- `getW()` — array of weeks for the current subject
  - `week.id`, `week.title`, `week.titleEn`
  - `week.days[]` — these are LESSONS inside the week
    - `day.id`, `day.title`, `day.titleEn`, `day.thinker`
    - `day.sections[]` — lesson content blocks (text/quiz/reflection)
- `state.completedDays[`${weekId}-${dayId}`]` = `true` if completed

### State helpers (use these, don't manipulate `state` directly for these fields)
- `setSubject(value)` — saves subject, updates state, re-themes app
- `setAppLang(lang)` — switches language and direction, re-renders
- `applyTheme(subject)` — swaps theme class on `<html>`
- `loadState()` / `saveStateLocal()` — persistence (also writes Supabase)

### Reader navigation
- `openReader(weekId, dayId)` — opens a lesson; sets `state.currentWeek` and `state.currentDay`, calls `renderReader()` and `showScreen('reader')`
- Don't bypass `openReader` — use it as the entry point for any "open a lesson" flow

### Locked subjects
- `LOCKED_SUBJECTS = ['economics', 'psychology']` — currently only philosophy is unlocked
- To unlock a subject later, remove it from this array — single-line change

---

## Deploy — two-remote mirror

`corpusapp.io` is served by **GitHub Pages on `omeroth/corpus-app`**, not `omeroth/corpus`. The repo has two remotes:

- `origin` → `omeroth/corpus` — source. All day-to-day commits land here. Pages is NOT enabled.
- `app` → `omeroth/corpus-app` — deploy mirror. Pages IS enabled; custom domain = `corpusapp.io`.

The `.github/workflows/pages.yml` workflow is identical in both repos but only runs on the mirror (`if: github.repository == 'omeroth/corpus-app'`). It assembles `_deploy/` from an **explicit whitelist** — `index.html`, `Onboarding_new.html`, `delete-account.html`, `manifest.json`, `CNAME`, `version.json`, `assets/`, `images/`, `content/`, `share/`, `d/`, `t/`, `go/`, `email/`. Everything else in the repo (`scripts/`, `ios/`, `android/`, `www/`, `node_modules/`, design PNGs) is deliberately NOT copied to the artifact.

**To ship a change that affects the public site** (`d/*.html`, `share/cards/*.png`, `t/*.html`, `index.html` meta tags, etc.):

1. Commit on `origin main` as usual.
2. `git push app main` to mirror the source branch to the deploy repo.
3. The Pages workflow runs on corpus-app (~1-2 min). Watch the build at https://github.com/omeroth/corpus-app/actions.

Mirror pushes are **always fast-forward** (the two repos share linear history). If a push to `app` ever rejects as non-fast-forward, something has diverged — stop and surface before forcing. Never force-push to `app/main`.

A deploy that only touched source (CSS/JS/content) WITHOUT running `npm run gen:share` first will not refresh the `/d/*.html` landing pages or the share-card PNGs that external platforms (WhatsApp, iMessage, LinkedIn) use to render preview cards. If the change could affect dialogue titles, thinker metadata, or anything the share generator consumes, run `npm run gen:share` before pushing to `app`.

---

## Capacitor native build — always sync BOTH platforms

The iOS and Android apps load `index.html` from a per-platform bundled copy that Capacitor mirrors from `www/`. The sync is a two-step pipeline and **both platforms must be synced together** — syncing only one lets the other ship a stale index.html, which is how the 2.0 Android smoke test ended up running the 1.5.0 web code on a 2.0 Debug APK.

**Every time** web-side source (`index.html`, `content/`, `images/`, `assets/`, `media/`) changes, run **this exact sequence** before any native build:

```bash
npm run sync-web
npx cap sync ios
npx cap sync android
```

Both `npx cap sync ios` and `npx cap sync android` must run — never only one. Pre-flight check: `shasum -a 256 index.html ios/App/App/public/index.html android/app/src/main/assets/public/index.html` must return three identical hashes. If any disagree, re-run the sync pipeline.

The same rule applies to any `cp index.html <installed-bundle>/public/index.html` hot-swap into a running simulator or emulator: hot-swap on **all platforms you intend to screenshot**, not just the one you're actively looking at. A hot-swap on iOS alone leaves Android on last session's bytes.

### The build-to-device pipeline is non-optional

**Every time** you build and install to a device after changing `index.html` or any web asset, the command chain is:

```bash
npm run sync-web && npx cap sync ios && xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -destination 'generic/platform=iOS' -derivedDataPath ios/App/build -allowProvisioningUpdates
```

**Never skip `npx cap sync ios` between `sync-web` and `xcodebuild`.** `sync-web` only mirrors source files into `www/`; `npx cap sync ios` is what copies `www/` into `ios/App/App/public/`. Without it, xcodebuild bundles the previous build's `public/` directory and the install runs stale web code. The 2026-12-02 streak-debug-box incident lost two hours to this exact gap. Pre-install verification: `shasum -a 256 www/index.html ios/App/App/build/Build/Products/Debug-iphoneos/App.app/public/index.html` must return matching hashes; if not, you skipped a step.

---

## Hard constraints (apply to every task)

### Never
- ❌ Push to git (`git add`, `git commit`, `git push`) — the user reviews and commits manually
- ❌ Touch PNG icons in `/assets/icons/subjects/`
- ❌ Touch lesson content data (titles, sections, quiz questions, thinker names)
- ❌ Introduce new frameworks, build steps, or runtime dependencies
- ❌ Use `transition: all`
- ❌ Hardcode hex colors in CSS — use variables
- ❌ Hardcode `direction: rtl` or `left`/`right` where logical properties work
- ❌ Rename or remove existing functions without checking all callsites
- ❌ Replace existing translations in the language system — Corpus has a complete EN/HE translation already; reuse it via `state.lang` checks (`isEn = state.lang === 'en'`)

### Always
- ✅ Use CSS variables for colors
- ✅ Use logical CSS properties for direction-aware layouts
- ✅ Test changes in both English and Hebrew when relevant
- ✅ Keep new CSS scoped (prefix new classes appropriately, e.g., `.subj-`, `.level-`, `.lesson-`)
- ✅ Group new JS under a comment header indicating its feature, e.g., `// === Subject Select ===`
- ✅ Match existing animation timings — don't invent new ones

---

## Verification protocol

Every change must end with verification. The format:

1. **Run a console snippet** that proves the change took effect (e.g., elements exist, classes are correct, computed styles match expectations)
2. **Paste the snippet's output** in the response
3. **Note any visual checks performed** ("verified visually that X looks correct in both LTR and RTL")
4. **List any regressions checked** — confirm related flows still work (e.g., "subject switching still works after this change")

If a change involves both LTR and RTL, run verification in both modes:
```js
window.setAppLang('en');
// snippet
window.setAppLang('he');
// same snippet
```

---

## Asking before assuming

If a task is ambiguous, **ask before implementing** rather than guessing. Areas that especially warrant clarification:
- New screens — where do they appear in the existing flow?
- New state fields — should they persist across sessions?
- Theme changes — apply globally or scoped to one screen?
- Locked content behavior — is "Coming soon" the right UX, or something else?

It's cheaper to ask than to redo.

---

## Auditing structure — parse, don't grep

When answering a structural question about data in a file ("how many chapters are in this content file?", "which thinker IDs are referenced?", "do all PNGs under `images/` have at least one reference?"), **parse the data, do not pattern-match the source text**.

Grep-based audits of structured files have produced wrong answers twice in a row:

1. `psychologyData.weeks` was reported as holding only chapters 1–5. The pattern `^    \{\s*id:` matched inline-style entries but silently skipped three multi-line chapter headers (chapter 1 at line 17, bonusPsy1 at ~2465, chapter 6 at ~3524). Chapters 1 and 6 (and bonusPsy1) were invisible to the audit, so an entire chapter was reported missing.
2. The unreferenced-images sweep reported false positives when a grep for image basenames missed references inside multiline template literals and comment blocks.

### The rule

For any audit of a structured file:
- Read the file with `fs.readFileSync` and `JSON.parse`/`vm.runInNewContext`/the proper parser, then iterate the data structure.
- The validator at `scripts/check-thinker-links.mjs` already does this for content: it extracts `corpusData`/`economicsData`/`psychologyData`/`THINKERS`/`THINKERS_EN` with a balanced-brace scan and evaluates them in an isolated vm. Follow the same pattern.
- Reserve grep for text searches (find a string, find a function name). Not for structural questions.

### What to do when a parser isn't readily available

If the file isn't valid-JSON and the vm sandbox is overkill, use a one-off Node script that `require`s or `import`s the file and inspects the resulting object. The `content/*.js` files are plain CommonJS/global-assigning scripts; a `vm.runInNewContext` on their text produces the data constants directly.

The grep is almost always wrong on an edge case that doesn't exist yet. The parser is correct by construction.

---

## Complex work — before you touch anything

For anything with more than a few surfaces or a handoff spec (reveal-card rebuild, pantheon overhaul, onboarding restructure), run this loop **before writing code**:

1. **Blast radius report.** Enumerate every file/function/CSS token/class the change will move, delete, or wire. Stop and wait for approval — the list is the plan.
2. **Survivor list.** Name what must NOT change (settled UI, analytics events, persistence fields, tokens with other callers) and where it lives (`renderPantheon`, `_pthBarHtml`, `--plate-*` still driving the bars). Grep before deleting; keep any token that still has callers.
3. **Read the reference against your DOM.** If a handoff assumes fixed dimensions, a full-viewport SVG, or a specific viewBox, note it before porting. Don't retune reference values to fit your container — resize the container.
4. **Baseline the survivors.** Playwright dump of geometry + computed styles for surfaces that must not shift. Save it. That's what "no regression" means at push time.
5. **Verify twice.** Against the reference (does it look like the handoff?) and against the baseline (did anything else move?). Both must pass before push.
6. **Scope-creep report.** If, while implementing, you discover that an unauthorized transformation is necessary (a second edit beyond the one the user signed off on — moving content between sections, stripping characters not previously flagged, renaming an identifier the user didn't ask you to rename), stop and report before applying. "It was defensible" and "it was tiny" are not substitutes for a check-in. The user signs off on the scope, not on everything downstream of it that turns out to be convenient.

---

*Last updated: 2026-10-28*
