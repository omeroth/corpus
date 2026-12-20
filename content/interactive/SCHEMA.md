# Interactive chapter schema

Auto-generated from `const R` in each prototype. See `scripts/interactive/build-schema.mjs` for the extractor.

## 1. Day shape

Each entry in `days[]` has:

| field | type | meaning |
|---|---|---|
| `t` | string | Day title (Hebrew). |
| `who` | string | Thinker name used in the day header. |
| `home` | string | Image key for the day cover; resolved via the image registry. |
| `card` | string | Image key for the thinker card revealed at reward time. |
| `cardName` | string | Display name on the thinker card. |
| `cardLevel` | number\|string | Tier label for the thinker card (optional on some days). |
| `steps[]` | array | Ordered list of step objects; each has a `k` kind discriminator. |

## 2. Step kinds

Every step is `{ k: "<kind>", ... }`. The field list below is the set of properties the prototype's renderer actually reads off `s` (the step argument). Field names like `right` or `opts` recur across kinds — their meaning is consistent (the correct answer / the list of options).

### `ask`

Subjects: economics, philosophy, psychology.  
Fields read: `btn`, `center`, `foot`, `img`, `key`, `label`, `opts`, `q`, `say`.

Open-ended single question with multiple-choice options. Shows an illustration (img), speaker bubble (say), question (q), options (opts) and an optional footer paragraph revealed after selection. Advances with a continue button (btn).

### `cave`

Subjects: philosophy.  
Fields read: `label`, `lines`, `quiz`, `scene`.

Philosophy-only stage. Animated Plato cave reveal with chained prisoner → unchained progression; reads a sequence of label strings.

### `chain`

Subjects: economics.  
Fields read: `after`, `img`, `items`, `label`, `say`.

Economics-only. Supply/chain-of-reasoning puzzle — ordered steps that must be arranged in sequence.

### `chat`

Subjects: economics, philosophy, psychology.  
Fields read: `cast`, `castN`, `label`, `more`, `optional`, `script`, `tag`.

Branching messenger-style dialogue. Hands the `script` array to runChat; see chat script schema below.

### `complete`

Subjects: economics, philosophy, psychology.  
Fields read: ``.

Final completion overlay for the lesson. Hands off to the host app’s reward flow.

### `faces`

Subjects: economics, philosophy.  
Fields read: `bad`, `c`, `faces`, `good`, `label`, `q`, `scen`.

Pair of character portraits with contrasting captions (philosophy: Laches/Nicias; econ: Smith vs Marx framings). Reads `left`, `right`, each {img, label, say}.

### `feed`

Subjects: psychology.  
Fields read: `img`, `label`, `say`.

Psychology-only. Scrolling social-feed metaphor used for the stream-of-consciousness (William James) lesson.

### `glass`

Subjects: philosophy.  
Fields read: `after`, `img`, `key`, `label`, `say`, `walls`.

Philosophy-only. Transparent glass-surface overlay with inline text; used for a reveal moment inside a scene.

### `iceberg`

Subjects: psychology.  
Fields read: `after`, `cap`, `label`, `layers`, `say`.

Psychology-only. Freud iceberg visualization; reads labels for conscious/preconscious/unconscious regions.

### `info`

Subjects: economics, philosophy, psychology.  
Fields read: `extra`, `flags`, `img`, `label`, `more`, `say`.

Full-screen info card. Headline + body paragraphs; no interaction beyond a continue button.

### `intro`

Subjects: economics, philosophy, psychology.  
Fields read: ``.

Opening animated title card for the lesson. Shows t (title), who (thinker name), and transitions into the first interactive step.

### `journal`

Subjects: philosophy, psychology.  
Fields read: `big`, `img`, `label`, `ph`, `say`.

Reflective writing prompt. Shows q plus an open text field; answer persists to journal state.

### `match`

Subjects: economics, psychology.  
Fields read: `after`, `bins`, `img`, `items`, `label`, `say`.

Match pairs across two columns. `left` and `right` arrays + a `right` mapping (or `pairs` key) that defines the valid matches.

### `quiz`

Subjects: economics, philosophy, psychology.  
Fields read: `c`, `img`, `label`, `opts`, `person`, `q`, `say`, `scen`.

Standalone single-question quiz. Shows q + opts + a correct index (right); reveals a congratulatory or corrective message based on selection.

### `react`

Subjects: psychology.  
Fields read: `after`, `img`, `label`, `say`.

Psychology-only. Multi-choice reaction gauge; the user picks the emotional response that best fits a stimulus.

### `reward`

Subjects: economics, philosophy, psychology.  
Fields read: ``.

Celebratory award overlay. Awards points/XP + confetti; reads `card`, `cardName`, `cardLevel` to compose the reveal.

### `sort`

Subjects: philosophy, psychology.  
Fields read: `after`, `bins`, `doneEm`, `img`, `items`, `label`, `say`, `toasts`.

Drag-to-sort / categorize interaction. Items fall under category buckets; `items` + `buckets` arrays plus a `right` assignment map.

### `source`

Subjects: economics, philosophy, psychology.  
Fields read: `after`, `btn`, `img`, `label`, `lead`, `more`, `pre`, `quote`, `quote2`, `say`, `src`.

Thinker-card source quote block. Shows an attributed verbatim passage (quote) with author + work citation; followed by a short gloss paragraph.

### `stream`

Subjects: psychology.  
Fields read: `after`, `img`, `key`, `label`, `say`, `thoughts`.

Psychology-only. Animated stream-of-thoughts (James) — a sequence of short statements that scroll by.

### `tf`

Subjects: philosophy, psychology.  
Fields read: `c`, `label`, `pair`, `scen`, `stmt`, `stmtTop`.

True/False card. Shows a claim and two buttons; validates against the `right` boolean.

### `tiles`

Subjects: economics, philosophy, psychology.  
Fields read: `after`, `img`, `label`, `no`, `say`, `tiles`, `yes`.

Grid of tile options, each with its own image. Used when visual recognition of the choice matters more than reading it.

### `week`

Subjects: economics, philosophy, psychology.  
Fields read: ``.

Mid-lesson or opening map that situates the current lesson within chapter 1’s 7-day arc.

### `wrap`

Subjects: economics, philosophy, psychology.  
Fields read: `img`, `items`, `more`, `next`, `pre`, `say`, `tag`.

End-of-day summary. Lists `items` (an array of recap bullets); may include a thinker-card reveal.

## 3. Chat script items

Each entry in a `chat` step's `script` array is one of:

- **`{s, t, i}`** — NPC bubble. `s` = speaker name, `t` = bubble text (Hebrew HTML), `i` = image key for the speaker portrait.
- **`{me}`** — The user's own turn marker (tick/placeholder). Often paired with the next `{reply,...}` branch.
- **`{sys}`** — A system/narration line that appears center-aligned between speech bubbles.
- **`{paper}`** — A floating paper/note card inside the chat flow (used for in-scene letters, scrolls, receipts).
- **`{reply, key, then}`** — A branch. `reply` is the label the user taps; `key` is a stable id for analytics/callbacks; `then` is the follow-up array of script items played on that branch.
- **`{quiz}`** — Inline quiz item: `{quiz: {q, opts, right, good, bad}}`.

## 4. Function-field schema (from Task 2 extraction)

Function-valued fields in the source (`say: A => ...`, `q: A => ...`, `then: () => [...]`) are converted to data-only forms:

- `{ tmpl: "static string with {{A.name}} placeholders" }` — pure template, no conditionals.
- `{ tmplArr: ["...", "...", ...] }` — static array of templates.
- `{ cond: "<JS condition source>", then: <template|cond>, else: <template|cond> }` — one or more nested conditional branches. Conditions are preserved as literal JS strings and must be re-evaluated at runtime.
- `{ fn: "<original function source>" }` — fallback when the body isn't reducible to the above (mutates state, reads outer scope, etc.). The runtime re-evaluates this source.

See `scripts/interactive/converted-functions.md` for the full list of conversions and the kind chosen for each.

## 5. What varies across prototypes

| kind | philosophy | psychology | economics |
|---|---|---|---|
| `ask` | ✓ | ✓ | ✓ |
| `cave` | ✓ |  |  |
| `chain` |  |  | ✓ |
| `chat` | ✓ | ✓ | ✓ |
| `complete` | ✓ | ✓ | ✓ |
| `faces` | ✓ |  | ✓ |
| `feed` |  | ✓ |  |
| `glass` | ✓ |  |  |
| `iceberg` |  | ✓ |  |
| `info` | ✓ | ✓ | ✓ |
| `intro` | ✓ | ✓ | ✓ |
| `journal` | ✓ | ✓ |  |
| `match` |  | ✓ | ✓ |
| `quiz` | ✓ | ✓ | ✓ |
| `react` |  | ✓ |  |
| `reward` | ✓ | ✓ | ✓ |
| `sort` | ✓ | ✓ |  |
| `source` | ✓ | ✓ | ✓ |
| `stream` |  | ✓ |  |
| `tf` | ✓ | ✓ |  |
| `tiles` | ✓ | ✓ | ✓ |
| `week` | ✓ | ✓ | ✓ |
| `wrap` | ✓ | ✓ | ✓ |

Notable differences:
- `cave` and `glass` appear only in philosophy (the Plato-cave and "window on the world" scenes).
- `feed`, `iceberg`, `react`, `stream` appear only in psychology (James social-feed, Freud iceberg, emotion-gauge, stream-of-consciousness).
- `chain` appears only in economics (supply-chain ordering puzzle).
- `faces` is present in philosophy and economics but not psychology.
- `poll` appears only in philosophy.
- `match` appears in psychology and economics but not philosophy.
- `tf` appears in philosophy and psychology but not economics.

*Re-generate with `node scripts/interactive/build-schema.mjs`.*
