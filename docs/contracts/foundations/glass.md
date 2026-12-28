---
foundation: Glass
version: 1.1.0
status: built; Menu, Toast, Dropdown and Select are on it, the rest to follow  # see "Where this stands"
source: simorkadesigns.com, components/site/_float.scss and app/layout.tsx in ssimorka/simorka-design, read 2026-12-27
declared_in: glassFor in lib/color.js, components/ui/_glass.scss (the recipe) and components/ui/glass-filter.tsx (the ripple)
checked_by: scripts/color.test.mjs, scripts/glass-check.mjs, scripts/drift-check.mjs
tokens:
  - name: --graphite-glass-tint-top | -tint-foot
    light: neutral 100 at 44%, neutralVariant 95 at 55%
    dark: surface at 60%, surface at 68%
    usage: The body of the pane, top to foot.
  - name: --graphite-glass-wash-top | -wash-foot
    light: none
    dark: neutralVariant 90 at 8%, neutralVariant 90 at 10%
    usage: The milk in dark glass, over the tint.
  - name: --graphite-glass-glow
    light: neutral 100 at 35%
    dark: neutral 100 at 12%
    usage: Light pooled above the thick foot.
  - name: --graphite-glass-spec
    light: neutral 100 at 14%
    dark: neutral 100 at 10%
    usage: The highlight, from a fixed light overhead.
  - name: --graphite-glass-rim
    light: neutral 100 at 90%
    dark: neutral 100 at 38%
    usage: 1px inset line along the top.
  - name: --graphite-glass-edge
    light: neutral 10 at 8%
    dark: neutral 100 at 14%
    usage: 1px inset hairline all round.
  - name: --graphite-glass-lip
    light: neutral 100 at 70%
    dark: neutralVariant 95 at 20%
    usage: The lit line on top of the foot.
  - name: --graphite-glass-foot
    light: neutral 10 at 10%
    dark: neutral 0 at 30%
    usage: The inner shadow that gives the foot its weight.
  - name: --graphite-glass-hover
    value: on-surface at 8%
    usage: Hover on a row of glass.
  - name: --graphite-glass-read
    value: surface at 8%
    usage: The reading weight, for glass that carries a list.
  - name: --graphite-glass-status-success | -status-warning | -status-danger | -status-info
    value: the status container at 45%
    usage: The status tint, over the pane.
  - name: --graphite-glass-solid
    value: elevation-02 at 55% over elevation-01
    usage: The fallback when glass is off.
  - name: --graphite-glass-filter
    light: blur(14px) contrast(0.42) brightness(1.52) saturate(1.3)
    dark: blur(12px) brightness(0.4) saturate(1.2)
    usage: What happens to the page behind. Fixed per theme, never from the source color.
  - name: --graphite-glass-filter-bend
    light: blur(8px) url(#graphite-glass) contrast(0.42) brightness(1.52) saturate(1.3)
    dark: blur(6px) url(#graphite-glass) brightness(2) brightness(0.4) saturate(1.2)
    usage: The same with the ripple, on Chromium only.
rules:
  - Glass marks what floats. Content sits on the page and stays solid.
  - It is a pane with weight. Bend, tint, light and foot ship together. A blur on its own is not Graphite glass.
  - It bends least at the top and most at the foot.
  - The light is fixed overhead. The highlight, rim and cast shadow agree on where it comes from.
  - What is behind reads as soft shapes and color, never as words.
  - The tint takes its cast from the neutral variant ramp, so it follows the source color. Rim, edge and highlight stay neutral, because light is not a color.
  - Text and icons on glass use `on-surface`. In Light, `on-surface-variant` is also allowed at rest.
  - The focus ring on glass is `on-surface`. `focus` does not hold 3:1 on it.
  - Hover is a wash of `on-surface` at 8%, so the row still reads as glass. A selected row keeps its solid container.
  - Glass that carries a list to read adds `surface` at 8% over the pane. This is the reading weight.
  - Glass that reports a status carries it. A toast adds its status container color at 45% over the pane, and keeps the status color on its icon and stripe, so color is never the only signal.
  - Each surface names glass or solid in its own component contract.
  - Under `prefers-reduced-transparency` or `prefers-contrast` more, or with no backdrop-filter support, glass becomes `glass-solid` with no filter. Under more contrast it also takes a 1px `outline` edge.
  - Under `forced-colors` it is Canvas with CanvasText and a 1px border.
  - Glass comes from what was touched. A menu opens out of its trigger, not beside it.
  - Glass gives way to the page. A glass bar that stays on screen shrinks as the reader scrolls down, and is back in full on scrolling up, on pointer or on focus.
prohibitions:
  - Never put blur after the bend in the filter. The page shows through sharp along the edges.
  - Never use `primary`, `focus` or a status color for text on glass, tinted or not.
  - Never use glass for the page, inputs, tables, contained lists or long reading.
  - Never nest glass in glass. The inner pane sees only its parent, not the page.
  - Never write `backdrop-filter` outside `components/ui/_glass.scss`.
  - Never fill a glass hover with an elevation step. The glass disappears.
  - Never raise a tint, wash, glow or highlight without rerunning the contrast sweep.
---

### Glass

Old window glass, run thick toward its foot. It bends and lights what is behind
it rather than covering it. It started on simorkadesigns.com, and this contract
brings it into Graphite.

#### Where this stands

Code leads this one. The effect lives in the browser: Figma cannot draw the
ripple, and it only approximates what happens to the page behind. So for the
material this contract and the code are authoritative, and the kit follows with
its `Graphite Glass` collection and `Glass/*` styles (decided 2026-12-28).

The foundation is built: the tokens, the recipe, the ripple, the checks and the
Glass docs page. On it since 2026-12-28: Menu (and Menu buttons, which open
one), Toast, and Dropdown's list, which Select shares. Each moved through its
own contract. Popover, Date picker and Time picker are still solid. The kit's
sets have not moved yet.

#### How it is built, back to front

1. **The page behind,** blurred, then bent, then squeezed toward the theme.
2. **The tint,** denser at the foot.
3. **The wash,** in dark only.
4. **The glow,** an ellipse 120% by 40% at the bottom edge, clear by 70%.
5. **The highlight,** an ellipse 85% by 75%, centered, near the top edge.
6. **The rim and edge,** two inset 1px lines.
7. **The foot,** `inset 0 -6px 8px -4px` in `glass-foot`, then
   `inset 0 -7px 0 -6px` in `glass-lip`.
8. **The cast shadow,** the existing `--graphite-shadow-overlay`.

#### The bend

One SVG filter, mounted once per page as `#graphite-glass`:

- `feTurbulence`: fractalNoise, base frequency `0.0025 0.009`, 1 octave, seed 11
- a ramp of grey 25, 80, 190, 255 at 0, 55, 85 and 100%, top to foot
- the noise scaled by the ramp around its midpoint: `k1=1 k2=0 k3=-0.5 k4=0.5`
- `feDisplacementMap`, scale 64

Only Chromium takes an SVG filter in `backdrop-filter`, so the bend is an
enhancement there. Every other browser gets the plain filter and keeps the
tint, light and foot. The ripple does not move, so reduced motion leaves it on.

**Blur goes first.** The site runs the bend first, and in Light the page text
shows through unblurred along the top and foot of a pane. Turning the bend off
clears it, and so does swapping the order. Checked live on 2026-12-27 in both
themes.

#### Why dark differs from the site

The site brightens what is behind dark glass, so a white page turns the pane
mid-grey and its text fades. Three fixes were tried on the live drawer:

- **More fill** (75 to 80%). Helps, but the pane reads as smoked plastic.
- **Less contrast** (`contrast(0.6) brightness(0.5)`). Passes, but the shapes behind nearly vanish.
- **A cap** (`brightness(2) brightness(0.4)`). The first step clips everything
  above half brightness, the second sets how bright that can get. Shapes and
  color stay, and white behaves like mid-grey. This is the one specified.

The cap needs the browser to clip between the two steps. Chromium does, and only
Chromium gets it, in `glass-filter-bend`. The plain filter dims with
`brightness(0.4)` alone. White lands in the same place, so the contrast is the
same, and nothing depends on clipping. Midtones come out a little darker.

#### Contrast

Swept by `color:test` in CI: 288 source colors, both themes, over
white, black, red, green, blue, yellow and the theme's primary, at the middle,
the highlight's peak and the foot. The figure is the worst case.

| On glass | Light | Dark | |
|---|---|---|---|
| `on-surface` | 9.36 | 5.41 | allowed |
| `on-surface` on hover | 7.95 | 4.59 | allowed |
| `on-surface` at reading weight | 10.01 | 5.92 | allowed |
| `on-surface-variant` | 6.13 | 3.87 | Light only |
| `primary` | 3.97 | 3.63 | not for text |
| `focus` | 2.55 | 2.40 | not allowed |

With the status tint, the worst case over all four statuses:

| On a status toast | Light | Dark |
|---|---|---|
| `on-surface` | 11.67 | 7.29 |
| The status icon | 5.05 | 5.23 |

AA holds everywhere it is allowed. AAA (7:1) holds in Light with `on-surface`,
and does not hold in Dark, except on a status toast, where the tint
lifts it past 7:1. The site's own dark values model at 2.08 at the
highlight's peak, which is why they are not copied.

#### The status tint

Decided 2026-12-28 from two versions drawn on the kit's toast, one with the
status only in the icon and stripe, one with it in the glass too. The tinted
one was chosen: a success and an error tell apart at a glance. `toast.md` 3.0.0
carries it.

#### Side effects

- `backdrop-filter` makes an element the containing block for its fixed
  children. A fixed child of a pane is placed against the pane.
- A parent with its own `backdrop-filter`, or a `view-transition-name`, hides
  the page from any glass inside it. Name glass only while a transition runs.
- Every pane costs a blur each time what is behind it changes. Aim for three at
  most on screen, and none on anything that scrolls with the page.

#### What stays on the site

The moving sun and the two seed bubbles. They belong to simorkadesigns.com, and
the site can layer them over this.

One exception, on graphite-ui.com's home hero only (2026-12-28): its highlight
follows the pointer. It replaces the fixed one rather than adding to it, and it
stays in the top 40% of the pane, clear of the glow, so the contrast sweep still
holds. A second, brighter light runs along a 3px bevel at the edge, where there is no text.
It stands still under reduced motion and on touch.

#### What the kit can and cannot show

Figma carries the tint, wash, glow, rim, edge, lip, foot, blur and status tints.
One paint style and one effect style, both `Glass/Pane`, switch between Light
and Dark with the variables. In place of the filter's brightness and contrast it
uses `glass/veil`, a plain fill: white at 36% in Light, black at 60% in Dark. A
Darken fill is closer to the cap, but Figma drops blend modes from a style whose
fill is bound to a variable.

It cannot carry the bend. Figma's native Glass effect was tried on 2026-12-06
and rejected: it bends only the rim.

#### Checks

- `color:test` sweeps the engine's own values and fails under 4.5:1 on any text
  allowed above, and under 3:1 on a status icon.
- `glass-check` fails on a `backdrop-filter` outside `_glass.scss`. An exception
  carries `glass-allow: <reason>` in the comment above it.
- `drift-check` fails if a component reads `--graphite-glass-*` and its contract
  does not declare `glass`.
- Still to build: `token-drift` against the kit's `Graphite Glass` collection.
  It needs the snapshot taken again first.

#### Open

- **Modal.** It floats, but it holds forms and long copy. Glass panel, or a
  solid panel over a blurred scrim?
- **Tooltip.** Inverse and solid today. Proposed: no change.
- **AAA themes in Dark.** Accept AA on glass, or fall back to `glass-solid`?
