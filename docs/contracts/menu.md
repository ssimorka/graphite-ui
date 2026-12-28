---
component: Menu
version: 3.1.0
wave: 5
slots:
  - name: Trigger
    required: true
  - name: Menu items
    required: true
    notes: Minimum 1.
  - name: Separators
    required: false
  - name: Sub-menus
    required: false
    notes: Not implemented. An item cannot open a nested menu; the items type has no field for one. Recorded here so the slot does not read as shipped.
props:
  - name: placement
    values: [bottom, top]
    notes: Behaviour the kit does not draw; the code keeps it (rule 7's tie-break).
  - name: align
    values: [start, end]
    notes: Which edge of the trigger the menu lines up with. Start by default; end is the kit's Overflow Alignment=End (#286).
  - name: flush
    values: boolean
    notes: Sits the menu on its trigger with no gap, as the kit's Menu buttons draw it. Otherwise it stands 4 off.
  - name: joined
    values: boolean
    notes: Makes the trigger and the menu one piece of glass. The pane starts behind the trigger and opens past it, and the trigger, a Button of the same size, loses its own fill while the menu is open. Off by default.
  - name: size
    values: [lg, md, sm, xs]
    notes: The kit's Size, rows of 50, 42, 34 and 26 (Carbon's padding around Body/3, two over Carbon's rows, recorded as drawn). Medium by default, as the other form controls are.
  - name: items
    notes: Each item takes label, onSelect, disabled, destructive, and the kit's Complex parts, shortcut (the trailing Shortcut combo) and selected (the leading check, which makes the item a menuitemcheckbox and indents every row so the labels align). Simple and Complex are what the items hold, not a switch.
tokens:
  - name: glass
    usage: The panel, at the reading weight (foundations/glass.md), and a row's hover, glass-hover. The recipe carries the overlay shadow, and falls back to a solid surface where glass is off.
  - name: shadow
    usage: The overlay shadow, through the glass recipe.
  - name: outline
    usage: The separator, through its subtle step (outline-subtle, the kit's border-subtle-00). The panel takes an outline edge only when more contrast is asked for.
  - name: on-surface
    usage: Item labels and shortcuts, at rest and on hover, the selected check, the destructive row's delete icon, and the focus ring, 2px inside the row. On glass it is the one text color that holds in both themes.
  - name: primary
    usage: Disabled labels, through its disabled-content step.
  - name: danger
    usage: The destructive row's hover fill, the kit's Danger hover.
  - name: on-danger
    usage: The destructive row's label and icon on its danger fill. The kit binds text-on-color, which resolves to onPrimary; on a danger fill the right role is on-danger.
  - name: text
    usage: Labels and shortcuts at Body/3 at every size.
  - name: spacing
    usage: Row padding and gaps, the panel's 4 above and below, and the separator's 4 after it.
  - name: radius
    usage: Panel corner, and the corner on each item.
  - name: motion
    usage: "The shared overlay motion: opening out of the trigger's edge, instant from the keyboard, the chosen row's flash, and a fast exit."
motion:
  - trigger: Opened by a pointer
    property: The glass runs out from the trigger's edge, with a short fade
    duration: duration-base
    easing: easing-out
    reduced: A fade; the run rides --graphite-motion-travel.
  - trigger: Opened from the keyboard
    property: "None: it appears at once"
    duration: duration-instant
    easing: none
    reduced: The same.
  - trigger: An item is chosen
    property: The row flashes to twice the hover wash and eases back, then the menu closes
    duration: duration-fast
    easing: easing-out
    reduced: "Unchanged: the flash is confirmation, and color only."
  - trigger: It closes
    property: The glass runs back to the trigger's edge, and fades
    duration: duration-fast
    easing: easing-out
    reduced: A fade.
  - trigger: A joined menu opens
    property: As above, at the slower step, because the trigger is part of what moves
    duration: duration-slow
    easing: easing-out
    reduced: A fade.
composition_rules:
  - The kit's Menu buttons (Menu button, Combo button, Overflow) are their own contract, menu-button.md (#286), which fixes the trigger and passes the rest here.
  - The panel is glass. It never sits inside another pane of glass, which would hide the page from it.
  - inherited_from: Wave 5 shared Overlay base
    rule: Its surface is glass (3.0.0), with a defined focus-trap behavior, and a defined dismiss pattern (Escape key, click-outside, or explicit close control depending on the component).
  - Hover is glass's own wash, never an elevation step, which would paint the glass out. Focus is a 2px ring inside the row, as the kit draws it, with no fill of its own.
  - A destructive item is neutral at rest and carries the kit's trailing delete icon, which is what sets it apart; on hover it fills with danger.
prohibitions:
  - No destructive action (delete, remove) styled identically to a neutral action — destructive items need the status-role treatment once Wave 0 ships; until then, they get explicit confirmation via Modal rather than a one-click destructive menu item.
---

> **Shared Wave 5 overlay base** — quoted from the source document, applies to all five Wave 5 overlay components:
>
> All five below share one base pattern: a `surface` token at an elevated tone-step, a defined focus-trap behavior, and a defined dismiss pattern (Escape key, click-outside, or explicit close control depending on the component). Define that shared base once as an internal "Overlay" contract, then each component below only needs to declare what's different.

### Menu
- **Slots:** Trigger (required), menu items (required, minimum 1), optional separators and sub-menus. Sub-menus are not implemented yet.
- **Props:** placement, size (lg, md, sm, xs); items carry shortcut and selected for the kit's Complex rows.
- **Tokens:** `glass` for the panel and the hover wash, `on-surface` for labels and the inset focus ring, `danger` and `on-danger` for the destructive hover, `outline-subtle` for separators, and the spacing scale for padding.
- **Composition rules:** The panel is glass and hover is its wash; focus is a ring inside the row.
- **Kit parity** (#231, 2.0.0, a major: focus is no longer a fill, and a destructive label is no longer red at rest). The kit's Caret trailing slot is a sub-menu trigger, still unbuilt (see Sub-menus).
- **Prohibitions:** No destructive action (delete, remove) styled identically to a neutral action — destructive items need the status-role treatment once Wave 0 ships; until then, they get explicit confirmation via Modal rather than a one-click destructive menu item.
- **Motion** (2026-10-24, 2.2.0). Opens from the trigger's corner at base, instantly from the keyboard; a chosen row flashes over fast before the menu closes, and the menu leaves at fast.
- **Glass** (2026-12-28, 3.0.0, a major: the surface changed). The panel was `elevation-01` with an `elevation-02` hover and `on-surface-variant` labels. The variant does not hold 4.5:1 on dark glass, so labels are `on-surface` throughout. Code leads for glass; the kit's Menu follows.
- **Opening** (2026-12-28, 3.1.0). A menu opens out of its trigger: the glass runs from the trigger's edge instead of growing in from its corner. `joined` goes further and makes the two one pane. It no longer uses the shared overlay entrance; the timing, the exit hold and the keyboard rule are unchanged.
