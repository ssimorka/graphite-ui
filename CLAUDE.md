# Graphite UI (helix) — working notes

Next.js 16 App Router landing page for "Graphite UI" (originally scaffolded as
"Helix," fully rebranded). Themed live by its own color engine
(`lib/color.js`), with Carbon still underneath the site chrome.

## Dev server

**Must run with `--webpack`** — Turbopack breaks on this project's Sass.

```
npx next dev --webpack
```

Configured in `.claude/launch.json` under the name `dev`, port 3000 with
`autoPort: true`, so a second worktree's preview gets its own port instead of
colliding. It used to be hardcoded with no `autoPort`, and the second server
then silently attached to the first checkout, so verification tested the
wrong code. Nothing needs 3000 specifically (no OAuth callbacks or webhooks),
and the `dev` script carries no `--port` flag, so leave it that way. A tab
already open on 3000 may still be another checkout: check which one is serving
before trusting a browser result.

## Known, verified findings — don't re-derive these

- **Auto-fix never has anything to fix, and its toggle is gone.** Swept 96
  hues × light/dark × AA/AAA through `buildTheme` with auto-fix off: 6,144
  pairs, zero failures, so zero repairs. First found 2026-08-22 (6,912 pairs
  since 2026-10-07, when Button's two label pairs joined: see below); the
  Accessibility page (`/docs/accessibility`) now reruns that sweep at build
  time and prints the result. The "Auto-fix on-colors" toggle was removed as
  a control the visitor did not really have (see the comment in
  `components/color-picker.tsx`). `buildTheme` still defaults `autoFix` to
  true, so the repair path stays armed for an input the sweep does not
  cover. Don't reintroduce a toggle without first finding a hex that fails.
- **`tsc --noEmit` is clean (0 errors).** This note previously recorded 39
  pre-existing errors from `lib/color.js` being untyped; `lib/color.d.ts`
  now exists and clears them. Verified 2026-08-19.
- **Prettier has no project config, and the flags are not enough.**
  Running it directly reformats to double-quotes/semicolons, against the
  codebase's actual style (single quotes, no semicolons), so it needs
  `--no-semi --single-quote` explicitly. But even with those flags it
  rewrites code it was not pointed at: `prettier --write
  components/generative-art.tsx` produced 453 insertions / 190 deletions
  for a 6-line change, because that file hand-packs arrays (`STANDARD`,
  `SPAN_OPTIONS`) onto shared lines and Prettier explodes them one per
  line. Verified 2026-08-23. Match the surrounding style by hand instead,
  and sanity-check `git diff --numstat` against the size of the actual
  edit. To undo a Prettier run, restore with `git show HEAD:<path>` and
  re-apply the edit.
- **No em dashes in user-facing copy.** PR #10 removed every one and the
  convention holds: recast as a colon where the second half explains the
  first, a comma or full stop where it joins clauses, parentheses where it
  brackets an aside. Code comments are exempt, as is the `—` a token table
  falls back to for a missing value, which is a null state rather than
  copy. This file is notes, not copy, so em dashes are fine here.
- **`--cds-support-*` are now generated**, bound to the `danger` /
  `warning` / `success` / `info` roles. This used to be Carbon's fixed
  green and was a standing trap — several early passes left "success
  green" chrome that read as a foreign color. Status hue is pinned per
  status (so red still reads as danger whatever the source is) while
  chroma tracks the source, clamped 0.10–0.20. Chrome that should
  track the source but carries no status meaning belongs on
  `--graphite-primary` (or the button's own state roles), never on a status
  role; governed code reads only `--graphite-*`.
- **The secondary ramp is verified against the kit, including its one
  mismatch.** `secondary` is source-derived (hue − 120°, chroma × 0.585)
  and reproduces `Graphite Primitives/secondary/*` from
  `docs/tokens/figma-snapshot.json` within 1/255 at nine of ten stops. The
  tenth is the source-tone stop, off by 3 — and the engine is the more
  correct one: its hue is 0.17° from the intended `source − 120°` where
  Figma's baked value is 1.19° off, at a tone where red sits at the sRGB
  gamut edge. Don't "fix" that delta toward Figma.
- **Secondary shares accent's tone ladder, not neutral's.** In the kit,
  accent and secondary sample at the pinned source tone while neutral,
  neutralVariant and all four status ramps sample at a round 50. That is
  why `makeRamps` pins the source tone for secondary — and why it then
  clears the `source` flag, which means "this stop is the source hex" and
  is false for a hue 120° away.
- **The generative art has its own controls, and its hue only comes from the
  pick.** It borrowed the UI roles' ramp stops from #90 until 2026-10-07,
  which made it pale (the accent's 80/90 are container tints; `secondary` is
  0.585x the source's chroma). Now Create's Generative Art tab swaps the UI
  controls for three art controls held in the builder (`art`, `setArt`):
  Intensity (a 0-100 slider), Mix and Grid. Intensity is an absolute chroma
  up to 0.24 (67 is the first generator's 0.16), so it can go past the pick's
  own, and it moves where the color sits: one deep shade and two light tints
  at the low end (pale), the first generator's deep 30/41/52 from about 65
  (vivid), mono at 0. The companion is always the hue 120 degrees round. Grid
  is a target tile size: `gridFor` derives columns and rows from the canvas's
  measured size, so the grid reflows with its container and goes portrait
  (3:4) on a phone; the layout keeps the grid it was dealt on, and each
  deal keeps its seed, so moving a control recolors or reflows that deal
  instead of dealing a new one. On that tab Shuffle becomes Regenerate;
  Reset resets everything, source included, on either tab; Export PNG
  replaces Get the code and exports at the canvas's proportions.
  `artPalette(source, settings)` in `components/generative-art.tsx` builds the
  pool from true greys (`grayAt`). A pick under 0.02 chroma (`isHueless`)
  has no hue, so the art is mono and Intensity is disabled with a note:
  nothing invents a hue. Vivid at the default source is close to the
  original (#4e3296/#6c53ba/#18e8b9 against #4A3296/#6B4FBE/#1DE9B6). `Tabs`
  keeps every panel mounted, so the art panel reports the view from its tab
  panel's `hidden` attribute. `toneAt`/`vividTone` in `lib/color.js` are for
  decoration only. Tried and dropped: Vivid from ramp stops alone (no ramp
  holds the original teal), a pale made by compressing tones (read mid-grey),
  and separate Look/Contrast/Color tone/Companion controls (they overlapped).
- **The Figma kit is canonical, not the contracts.** Reversed 2026-08-28.
  Governance rule 7 in `docs/contracts/README.md`: where the kit and a contract
  disagree, the kit wins and the *contract* is corrected. Contracts are still
  the written spec the code is checked against — `drift-check` is unchanged —
  but they describe the kit rather than outrank it. The practical rule is that
  the site's components should look like the kit's, which for Button meant
  square corners, Carbon's asymmetric `0 64px 0 16px` inset, a filled
  secondary, and `primary` as ghost's label. Don't reason from the old
  precedence: both READMEs said "contracts win" until this date.
- **The kit contradicts itself, and rule 7 has a tie-break for it.** Three
  times in one pass: the type specimen says `Input Label` is 12/12 while every
  component renders 12/16; `surfaceElevated` is described as the overlay
  surface while those overlays bound `Layer/layer-01` (since resolved:
  `layer-01` now aliases `elevation/01`, the same stops, so overlays bind
  `elevation-01` plus the kit's shadow, with no edge — `overlay.md` 2.0.0,
  D2 on #219); and the kit is simply
  silent where the code has behaviour Figma cannot express. The rule is *the
  more specific artefact wins*, and *where the kit has no opinion the code
  keeps its own* — see "When the kit is not of one mind" in
  `docs/contracts/README.md`. Don't resolve one of these from first principles
  again; the precedents are recorded next to the values they explain.
- **Carbon-only sets in the kit are labelled, not deleted.** Governance
  rule 6 (`docs/contracts/README.md`, "Carbon-only sets in the kit") settles
  what happens to the 27 component pages no contract claims: a set is
  *governed* if a contract (or, since 2026-10-08, a pattern doc) declares it
  and *ungoverned* otherwise, ungoverned
  sets stay in the file and say so in their description, and movement is
  one-way. Deleting is off the table while the library is published, because
  removal is a breaking change for consumers. Three classes used to be
  ungoverned permanently — application shells (UI shell, Content switcher),
  Carbon's AI components, and Carbon idioms with no Graphite counterpart —
  until **wave G3 (#358, decided 2026-10-07)** scheduled them to build; see
  the G3 note below. Don't re-argue any of this per component: that
  piecemeal drift is exactly what #124 exists to stop.
  **Amended and done 2026-10-04 (#240, closed):** the other two buckets were
  built rather than left waiting for demand — G1 (Link, Search, Pagination,
  Slider, File uploader, Date picker and Time picker), Toast and Checkbox
  group carried from #219, and G2 (Password input, Number input, Menu buttons,
  Dropdown in four kinds), each splitting a fold off a governed contract.
  Every one met #219's definition of done, kit description stamp included;
  at the time only the permanent three stayed ungoverned. That made 36
  contracts.
  **Tree view left the application shells on 2026-10-04** and is governed
  (`tree-view.md`, wave 4): the kit draws it as a primitive, and the docs
  sidebar is now one Tree view, groups as branches and pages as link leaves.
  That makes 37 contracts. Contract `component:` names are display
  names ("Checkbox group", "Menu buttons"), never PascalCase: the gallery
  keys its previews and kit-page matching on them (#296). The gallery's
  no-contract tile is summed from the snapshot (35), not read from
  figma-only.md's 73, which records the 2026-08-28 walk.
  **Wave G3 (#358) reverses the permanent three, 2026-10-07.** Every remaining
  public set is built, by dependency in waves G3.0–G3.4 (#359–#377); their 35
  sets restamp to `Graphite: ungoverned, scheduled to build (#NNN)` until each
  lands (list in figma-only.md, "The G3 restamp"). Decisions recorded on #358
  (2026-10-08): Form is governed by a **pattern doc** citing node ids, not a
  contract, so #135's no-wrapper reasoning stands; UI shell is three contracts
  (Header, Left panel, Right panel), which match their page names without
  `PAGE_ALIASES`; Content switcher was misfiled as a shell and is a segmented
  control; Toggletip is its own contract on Overlay; the AI family tints from
  the secondary ramp (never Carbon blue) and reaches the 12 governed hosts
  through an `ai` prop. Radio button was never in the 14 for real:
  `radio-button-group.md` governs both its sets.
- **Navigation Menu is inverted against the kit's Header menu sets (#360).**
  It was settled as un-inverted in #113: rule 6 (#128) put Carbon's six UI
  shell sets out of scope as application shells, which left the kit *silent*
  on `navigation-menu.md`, and rule 7's tie-break (#141) let the code keep its
  own. G3 brings UI shell into scope, so the kit has a counterpart and rule 7
  applies. Decided 2026-10-08: Navigation Menu becomes the code for `UI shell -
  Header menu`, `menu item`, `sub-menu` and `sub-menu item`, and the UI shell
  Header composes it; nothing is retired. The inversion itself lands with the
  Header (#368). Contract 3.0.0, because its "not an application shell"
  prohibition changed: the header bar and panels are now the UI shell
  contracts, not site chrome outside `components/ui/`. drift-check verifies the
  docblock version against the contract.
- **Rule 8 settles whether a component with no kit counterpart exists.**
  Ratified in #133 and written up as "When the kit has nothing" in
  `docs/contracts/README.md`. Rules 6 and 7 answer *who wins a disagreement*;
  neither answers *what should exist*, and #133's original corollary conflated
  the two. Its authority half is ratified (where the kit has nothing, the
  contract is authoritative) and its existence half is struck (it read "rule 7
  does not reach this" as "therefore keep").
  Three questions in order: does the kit have a counterpart (invert, rule 7) →
  does the kit answer the same need inside something else it governs (absorb,
  as Label and Field were) → does it say nothing at all (rule 6's demand test
  decides). All six cases are sorted in the table there: Separator/Avatar/Card
  removed, Label/Field absorbed, Navigation Menu and Typography kept
  (Navigation Menu has since moved to question 1, #360).
  **The distinction that does the work is dependency versus illustration** — if
  the reference still reads correctly after substituting something else, it was
  an illustration. Avatar was named in Contained list's *optional* leading slot
  and a Tag replaced it; Typography is the type of its *required* title slot.
  It used to be the remedy in Progress bar's prohibition too, but Progress bar
  2.0.0 (#235) paints its own label, so that second dependency is gone and
  Contained list alone keeps it (D7 on #219). "The repo imports it" is not the
  test: only the gallery imports Typography.
- **The kit's 27 unclaimed pages hold 132 component sets, not "~40".** Walked
  2026-08-28 through the Plugin API and published as
  `docs/contracts/kit/figma-only.md` (#124 Part B; it lives in `kit/` because
  `drift-check` treats every top-level `.md` in `docs/contracts/` as a component
  contract). 73 public, 59 private, 2,106
  variants; Dropdown and Date picker carry 16 sets each. Don't re-derive from
  page names — they understate by ~5x.
  **The `_` prefix is the kit's own public/private line** and rule 6's labelling
  applies to the 73 public sets only; `_`-prefixed sets carry "🚫 Do not edit"
  and are load-bearing internals (Dropdown alone instances 3,139 of them).
  Two traps recorded there: the AI sets are instanced *inside* Dropdown's
  variants (246 `AI layer - Field`, 201 `AI label`), so "drop the AI components"
  is not self-contained; and `_Structured list header row item` exists **twice**
  as two distinct sets, which defeats the name-based lookup the gallery badge
  and #134/#136 failures depend on.
- **Every Code tab is a complete file, and `code-tab-check` compiles them.**
  Until 2026-10-30 the Code tabs printed fragments: JSX naming state, setters
  and handlers it never declared, no imports. Now each page has a pure
  `components/component-doc/docs/<slug>-code.ts` exporting `controls` (every
  value each control can take) and `exampleFor(values)`, which returns an
  `Example` (imports, module code, body, jsx); `example-file.ts` turns it into
  source with `'use client'` where needed. `DemoFrame` takes `example`, not a
  string, so a page cannot fall back to a fragment. `pnpm code-tab-check`
  builds every combination, dedupes, and runs tsc on them with
  `noUnusedLocals`. Two rules: examples import only `react`,
  `@/components/ui/*` and `@/components/kit-icon` (what the registry installs;
  never Carbon icons or site helpers), and every name they use is declared in
  the file. The check writes to `.code-tab-check-*` in the repo root so `@/`
  resolves; the root tsconfig excludes those folders, so the check's own
  tsconfig must set `exclude: []` or it silently checks nothing (it did, once).
  `CODE_TAB_KEEP=1` keeps the files.
- **There are four governance checks now.** `naming-check.mjs` (below, in
  Architecture notes) joined the three described here on 2026-10-05.
  `component-doc-drift.mjs` joins `drift-check.mjs` (components vs contracts)
  and `token-drift.mjs` (foundations vs token snapshot). It checks
  `docs/components/*.md` against `docs/tokens/figma-components.json` — 45 pages,
  206 sets — and closes the "no tooling enforces this yet" gap that README
  admitted to. It found 8 undocumented public sets on the day it landed.
  Both Figma-backed checks read a committed snapshot and never the network, so
  they run offline in CI; **re-extracting the snapshot is still manual**
  (`scripts/component-extract.js` through the MCP, then `pnpm
  component-snapshot`). So the check catches a *doc* drifting from the
  snapshot, not the *snapshot* drifting from Figma.
  **Dev Mode code syntax is snapshotted too**, separately: `scripts/figma-code-syntax.js`
  (one `use_figma` call, read-only) returns every in-scope variable's WEB code
  syntax; save it as `docs/tokens/figma-code-syntax.json` through
  `JSON.stringify(x, null, 2)`. token-drift fails unless every entry is
  `var(--graphite-…)` naming a variable the engine generates or `globals.scss`
  declares, and fails if the file is missing. Rewritten in the kit 2026-10-06:
  Semantic carried the retired export prefix (and `error` for danger), Spacing
  and Radius carried Carbon-style names; the 20 kit-only state variables
  (warning/success/info states, primary-container hover/active) have no CSS
  counterpart and carry no code syntax on purpose. Restamp after a kit rename.
  Two gotchas if you touch it: a set counts as documented if the doc cites its
  node id **or** names it (dropdown.md documents all 8 sets by id in a matrix
  and names none of them), and `page.loadAsync()` is what lets one `use_figma`
  call read many pages — `setCurrentPageAsync` is capped at one per call and
  `loadAllPagesAsync` is unsupported by the MCP tool.
- **Rules 5 and 6 are applied in the kit, and the stamps are manual.** Since
  2026-10-04 (#275) every public set on all 45 component pages ends its
  description with one line, after a blank line and the kit's own text:
  `Graphite: governed — docs/contracts/<name>.md <version>` (80) or
  `Graphite: ungoverned — see docs/contracts/kit/figma-only.md` (35, the
  three buckets that were permanent). `_`-prefixed sets carry none. Since G3
  (#358) those 35 are due to read `Graphite: ungoverned, scheduled to build
  (#NNN)` with their page's issue; Steph applies that by hand, so until then
  the kit still shows the old line. Recorded in "What the kit says" and "The
  G3 restamp" in `docs/contracts/kit/figma-only.md`.
  **No check enforces the stamp**, so it lags every contract version bump until
  someone restamps, and consumers see it only after the library is republished.
  Read versions from the contract (the gallery badge does), never from the kit.
  When a contract bumps or lands, restamp in the same pass: strip any existing
  `Graphite:` line, append the new one, and write only when the result differs.
  Sub-sets on a governed page take that page's contract (Data table's ten item
  sets, Popover item, Tooltip body item and so on) unless another contract cites
  the set's node id, as `toast.md` and `checkbox-group.md` do. Ten of the
  snapshot's "sets" are standalone `COMPONENT`s (Breadcrumb, Accordion, Vertical
  tabs, Data table header item, six on ungoverned pages); they take a
  description the same way, so don't filter to `COMPONENT_SET` alone.
- **The docs header wash is capped by a contrast sweep, not by eye.** The
  accent mesh behind the top of docs pages measured 1.66:1 against body text
  at full strength in dark mode. Swept 2026-10-03: 288 sources (96 hues × 3
  saturations) through `makeRamps` / `buildTheme`, `onSurface`,
  `onSurfaceVariant` and `primary` against the wash at its worst point (full
  glow, fade ignored). The strengths in `WASH_OPACITY` (`docs-shell.tsx`) are
  tied to the visitor's contrast target: AA light 0.3 / dark 0.4 (worst 5.29 /
  5.11:1), AAA light 0.1 / dark 0.2 (worst 7.16 / 7.32:1). Don't raise them
  without rerunning the sweep.
- **Button's label pairs are measured, never repaired.** The kit's Button
  keeps `onPrimary` as its label on the secondary and danger fills too, so
  `pairsFor` carries `onPrimaryOnSecondary` and `onPrimaryOnDanger`: keyed by
  name, with the foreground in `on` (every contrast entry now has `on`, and
  consumers read the foreground from it, not from the key). `repair: false`,
  because retuning `onPrimary` for one fill would move it on primary. Swept
  2026-10-07 across 288 sources, both themes, AA and AAA, fill plus hover and
  pressed: zero failures, worst 8.20:1 (secondary) and 9.04:1 (danger).
  `pnpm color:test` reruns that sweep in CI.
- **Motion has a kit collection now, and no raw timing survives it.** The kit's
  `Motion` collection (2026-10-24, one mode, 10 variables: five durations,
  `delay/tooltip`, three easings, `spring/sheet`) is snapshotted and checked by
  token-drift like Spacing and Radius; durations are ms numbers in the kit and
  must carry `ms` in `globals.scss`. They are foundations, declared in
  `globals.scss`, not emitted by `buildGraphiteVars`: they are mode-less and do
  not follow the source, and the foundations path already reaches the theme
  file, the Tailwind bridge (`ease-graphite-*`, `duration-graphite-*`) and the
  registry. naming-check fails on any raw duration, `cubic-bezier(` or keyword
  easing in a stylesheet under `app/` or `components/` (90 when it landed, 0
  now); an exception needs `motion-allow: <reason>` above it. Reduced motion is
  one layer: `--graphite-motion-travel` (1, or 0) multiplies every distance, and
  transitions narrow to non-moving properties; `[data-motion='reduce']` does the
  same for a subtree. Rules in `docs/contracts/foundations/motion.md`. The
  Motion page in the kit is `01 Foundations – Motion`. The snapshot was checked
  against the live kit with a per-variable digest (resolved values, FNV-1a per
  collection) rather than a full re-pull; all ten collections matched.
- **Components record their motion, and drift-check holds them to it.** Since
  2026-10-24 every moving component's contract has a `motion:` block (trigger,
  property, duration, easing, reduced), and drift-check fails if a block names
  a token that is not declared, if code reads a motion token its block does not
  name, or if a component moves with no block (`pnpm drift-check:test`). The
  overlays share `components/ui/_overlay-motion.scss` (grow from the source on
  the separate `scale` property, never `transform`, which carries placement)
  and two helpers in `overlay.tsx`: `usePresence` holds a closing overlay for
  its fast exit and never renders one that was not open (Popover's no-nesting
  throw stays off the prerender path), and `openedByKeyboard` lets anything
  opened by a key skip its entrance. Tooltip's warm window ignores tooltips
  opened by code (the docs stills dispatch synthetic hovers). Notification's
  entrance is opt-in (`appear`): inferring it from "mounted after hydration"
  looped on Create, where re-dealing the cards remounts them and the growing
  height re-triggered the deal. Toast is bottom only, one at a time, queued
  (2.0.0). Sheets (the mobile tray, Create's option sheets) are dragged and
  caught mid-flight through `components/use-sheet-drag.ts` (WAAPI). Command
  search has no entrance at all.
- **The Motion page and the sitemap.** `/docs/foundations/motion` (2026-10-24)
  demos every rule on the real tokens; its reduced-motion switch is
  `data-motion="reduce"` on a wrapper, not a separate code path, and its one
  ease-in curve carries the repo's only `motion-allow:` marker. Restructured
  2026-11-18 after Material 2's motion pages: principles, duration, easing,
  patterns, each led by a looping figure (`figures.tsx`, live markup timed in
  beats of `duration-emphasis`, not video), with the old demos kept under
  "Try it". The visual check holds page timers before its last shot
  (`__visualHold`), so a looping figure cannot restart mid-capture; a wait
  after that must be Playwright's, because the fixed clock's
  requestAnimationFrame runs on the held timers. `app/sitemap.ts`
  is generated from `DOCS_NAV` plus the pages outside it, so a page added to the
  nav reaches /sitemap.xml with no second edit. There was no sitemap before it.
- **A source color on a status hue collapses the two.** A red source
  resolves `primary` and `danger` to nearly the same value. Inherent to
  pinning hue; don't treat it as a bug, and never let color alone carry
  status meaning in the UI.

- **simorkadesigns.com/graphite-ui embeds the site, so framing is an
  allow-list.** #407's `X-Frame-Options: SAMEORIGIN` and `frame-ancestors
  'self'` blanked that embed. The CSP in `next.config.mjs` now allows `'self'`
  plus both simorkadesigns.com origins, and X-Frame-Options is gone for good:
  it has no allow-list, so any value blocks the embed. `pnpm frame-check`
  (governance) checks the config; `.github/workflows/live-headers.yml` runs it
  with `--live` against production after each production deploy and nightly.

- **Kit links go through `kitLink`, and analytics is key-gated.** Since
  2026-11-18 every outbound kit link is `kitLink(edition, destination,
  placement)` from `lib/kit-links.ts`: free actions go to Gumroad's $0 listing
  (it collects the email), Figma Community is the quiet second link, and each
  carries UTM tags plus `data-kit-*` attributes that `components/analytics.tsx`
  turns into `kit_link_clicked`. PostHog (`lib/analytics.ts`) loads only with
  `NEXT_PUBLIC_POSTHOG_KEY` set; no autocapture, no session recording. Headless
  Chrome is dropped as a bot, so a test must clear `navigator.webdriver` and
  `navigator.userAgentData` to see events. Two lines are deliberately missing
  until confirmed: `/figma-kit`'s "your work carries over" line (nothing in the
  repo says how a Free file moves to Pro) and a refund line (comment in
  `app/figma-kit/page.tsx`). Create's panel says "Design with Graphite in Figma"
  because the docs say a Create theme cannot yet be brought into the kit.

- **Glass is code-led, and has one recipe.** `docs/contracts/foundations/glass.md`
  is authoritative for the material and the kit follows it (2026-12-28), the
  reverse of rule 7, because Figma cannot draw the ripple. `_glass.scss` is the
  only place `backdrop-filter` may appear (`pnpm glass-check`). Blur comes before
  `url()` in the bend filter, or the page shows through sharp at the pane's edges.
  Dark's `brightness(2) brightness(0.4)` relies on clipping, so only Chromium's
  bend filter has it; the plain filter dims instead and reaches the same
  contrast. Don't raise a glass alpha without `pnpm color:test`. In the kit, a
  paint style drops its blend mode when its fill is bound to a variable, hence
  `glass/veil`.

## Landing changes

**`main` is protected and you cannot push to it.** Enabled 2026-08-29 after a
long run of green governance runs made `governance` safe to require. Every
change goes through a PR, including one-line doc edits.

- A pull request is required. Approvals required: **0**, because a solo
  maintainer cannot approve their own PR and any higher number would be a
  lock-out rather than a gate.
- `governance` must pass. That is the workflow job in
  `.github/workflows/checks.yml`, not Vercel: Vercel proves the site builds,
  which is not the same claim.
- **`enforce_admins` is on**, so this binds the repo owner too. That is the
  entire point — the one unreviewed change in recent history (`e49b422`) was
  the owner pushing straight to `main` after a merge, and admin bypass would
  have permitted it.
- Force pushes and branch deletion are off; linear history is required, which
  the squash-merge habit already produced.
- `strict` (branch must be up to date before merging) is **off**, deliberately:
  with one PR in flight at a time it only buys needless rebases.

Verified by probe: an empty commit pushed directly to `main` is rejected with
"Changes must be made through a pull request" and "Required status check
'governance' is expected."

If CI is ever broken badly enough to block a fix, the escape hatch is to
disable protection, land the fix, and re-enable — a deliberate act that leaves
a trace, which is what "no bypass" is meant to cost.

## Architecture notes

- `components/theme-provider.tsx` is the single source of truth for
  `sourceHex`, `theme` (`'light' | 'dark'`, set on `<html>` as `data-theme`;
  Carbon's `white`/`g100` survive only as the zone class) and `level` (AA/AAA). (It used to
  hold `autoFix` too; the toggle was removed as a no-op, see above.) It
  computes `lightBundle`/`darkBundle` (tokens + contrast + states) via
  `lib/color.js` and stamps 136 CSS vars onto `<html>` on every change: 77
  `--graphite-*` (32 token roles, 6 states each for the `primary`,
  `secondary` and `danger` families from `STATE_FAMILIES`, `--graphite-focus`,
  `--graphite-scrim`, and the six ladder variables from `LADDERS`:
  `elevation-00`–`03`, `outline-subtle`, `outline-strong`, and 19
  `--graphite-glass-*` from `glassFor`) and, on this site
  only, 59 `--cds-*` supplied through the provider's `extend` option by
  `components/carbon-compat.tsx`.
  The ladders are not roles (the kit files them beside its 32), so "thirty-two
  roles" in the site copy stays true; drift-check binds `outline-*` to the
  `outline` role and `elevation-*` to a declarable `elevation`. Counts verified
  2026-10-03 by reading `<html>`'s inline style. The choice (`sourceHex`, `theme`, `level`)
  persists in `localStorage`, because most site links are plain anchors and
  every click is a full load; an inline `<head>` script re-applies the last
  stamped vars before first paint so there is no flash of the default (keys
  and script in `lib/theme-storage.ts`). The counts are worth keeping straight —
  `--graphite-*` is the primary namespace and is derived from the engine's
  token keys, so it cannot drift; `--cds-*` is Carbon's compatibility layer
  and is a hand-listed binding table that can. The Tokens foundation page
  (`/docs/foundations/tokens`) reads the stamped set back live.
- `COVER_SOURCE_HEX` (`#5e44aa`) is the seeded default source color,
  sampled from the kit cover image's dominant hue bucket — not
  arbitrary, and should stay in sync with `public/graphite/cover.jpg` if
  that image ever changes.
- **The provider imports nothing from Carbon.** The 59 `--cds-*`, the
  `cds--*` zone class and `GlobalTheme` live in `components/carbon-compat.tsx`
  and plug in through the provider's `extend` option, configured in
  `components/site-theme.tsx` (which also turns on `persist` and starts dark).
  An adopter's provider defaults to light, no persistence, and stamps only
  `--graphite-*`; `stampVars={false}` makes it a pure `data-theme` switcher for
  projects that import Create's theme file. token-drift finds `@carbon/grid`
  by module resolution through `@carbon/react` -> `@carbon/styles` and fails
  if it cannot.
- **The Tailwind bridge is generated, and holds no values.** `lib/tailwind-bridge.ts`
  names every `buildGraphiteVars` key and the foundations from `globals.scss` as
  Tailwind v4 tokens under `@theme inline` (inline, so a nested `data-theme`
  reaches utilities). Spacing is `p-space-05`, not `p-05`, because Tailwind's
  `p-5` is a different size. Breakpoints are literals in a plain `@theme` block,
  shipped commented out (opt-in), because replacing Tailwind's sm–xl would
  silently move every responsive class in an existing project. The theme file
  and the provider both set `color-scheme`, so native controls follow the theme. Compiled against Tailwind 4.3.3 on 2026-10-06:
  every mapped utility resolves to its `--graphite-*` variable. Offered as the
  Tailwind tab of Get the code.
- **Outside-project test, 2026-10-06** (fresh `create-next-app` 16.3.8 with
  Tailwind 4.3.3, Turbopack): Button, Text input and Modal render correctly in
  both themes beside Tailwind's preflight with zero edits to the copied files.
  Turbopack compiles the SCSS modules fine; `--webpack` is only needed here for
  Carbon's Sass. **That stopped being true with create-next-app 16.4.x**
  (cold-start test, 2026-10-30, Next 16.4.3): the scaffold's `next.config.ts`
  now adds `turbopack.rules['*.css']` with the `@tailwindcss/turbopack` loader,
  which runs CSS modules through Tailwind and strips their scoping. Every
  component then renders with `class=""`, build green, console silent. Deleting
  the rule fixes modules but kills Tailwind (no utilities, no preflight);
  `--webpack` works but needs `@tailwindcss/postcss` and a PostCSS config the
  scaffold no longer ships. The fix in Quick start step 5 keeps the rule and adds
  `condition: { not: { path: /\.module\.css$/ } }`, which also covers
  `.module.scss`. Checked against `next build` and `next dev`. A new scaffold
  default can break this again with no PR of ours, which is what the cold-start
  smoke test is for. **Next 16.5.0 fixed it upstream** (scaffold default from
  2026-12-03, same Tailwind rule): a bare `.module.css` stays scoped on 16.5.0
  and is stripped on 16.4.6, verified 2026-12-04. That turned cold-start red,
  because its negative run (step 5 skipped) could no longer fail. Step 5 stays,
  scoped in the copy to 16.4 and harmless after, and cold-start now builds three
  apps: positive on @latest, plus pinned (step 5) and negative (no step 5) on
  `PINNED_NEXT` (16.4.6) in `scripts/cold-start/run.mjs`. Retire step 5 and the
  pin only once 16.4 no longer matters to adopters. Three traps an adopter hits: the theme file is required even
  with the provider (the provider stamps colors only), Plex must be loaded under
  its real name (Fontsource works; `next/font` hashes the family name, so the
  theme never matches it), and the starter's `globals.css` rules override the
  theme. Next's default ESLint flags setState-in-effect, hence the scoped
  disable in the provider's restore effect.
  **The theme file paints the page** (since 2026-10-30, cold-start P3): a
  `:where(body)` base with `--graphite-surface` / `--graphite-on-surface`,
  inside `@layer base`. Both halves matter. Unlayered, it beats Tailwind's
  `@layer utilities` whatever its specificity, so `<body className="bg-...">`
  would lose to it; in `base` it merges into Tailwind's own base layer and
  any adopter rule or utility wins. Before it, a bare page in dark was white
  under light text (1.3:1). The smoke page is bare on purpose so the test
  checks this rule.
- **The registry is built from the repo on request** (`lib/registry.ts`,
  routes in `app/r`). Items: `init` (a minimal `components.json`, so adopters
  skip `shadcn init`, which would write shadcn's theme into `globals.css` and
  override the Tailwind bridge), one per `components/ui/*.tsx`, the helpers
  their imports name, `theme-provider`, `tailwind`, and `theme/<hex>.json`
  (`?level=AAA`). Dependencies come from the files' own imports. Each `.tsx`
  is `registry:ui` (the CLI rewrites `@/` aliases); every `.scss` is
  `registry:file` with an `@ui/` target, because any other type runs the CLI's
  TSX transformer over Sass. Verified with shadcn 4.21.3 in a fresh
  create-next-app on 2026-10-06: theme, bridge and init install with no
  components.json; components then install with their dependencies,
  `'use client'` intact, stylesheets byte-identical. The CLI does strip a
  component's leading comment block. `pnpm registry-check` builds every item in
  CI through Node's type stripping plus `scripts/lib/alias-loader.mjs`.
- Token-rewrite flicker: `theme-provider.tsx` applies an `is-retheming`
  class for one frame while `--cds-*` vars are rewritten, because Carbon
  ships `transition: background 70ms` on buttons that otherwise strand
  mid-transition when the underlying CSS var changes value.
- `components/token-panels.tsx` holds the token display pieces (RampRow,
  weight labels, copy-to-clipboard + toast). Its semantic table and states
  matrix had no callers and were removed in #333.
- **One variable name, enforced.** The provider and Create's CSS export both
  build `--graphite-*` from `buildGraphiteVars` in `lib/color.js`, so the file
  an adopter downloads names exactly what components read. The export used to
  carry a second prefix, inherited from the engine's origin, and the docs told
  people to rename it by hand; that prefix is gone, and `scripts/naming-check.mjs`
  fails CI if it reappears anywhere in the repo. Provenance (ramp, tone) lives
  in the JSON export only.
