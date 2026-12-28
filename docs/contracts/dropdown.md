---
component: Dropdown
version: 2.0.0
wave: 2
slots:
  - name: Label
    required: true
    notes: Input Label in on-surface-variant, above the trigger (Fixed), beside it (Inline) or inside it (Fluid). It names the combobox and its list.
  - name: Trigger
    required: true
    notes: The kit's Dropdown input. The value (or the Prompt text) in Body/3 on-surface, and a 16px chevron that turns over while open; in Error and Warning the status glyph comes before the chevron.
  - name: List
    required: true
    notes: The kit's private _Dropdown menu list, under the trigger at its width, on glass, seven rows tall before it scrolls. Rows are the private _Dropdown list item at the trigger's height.
  - name: Supporting text
    required: false
    notes: Help, error or warning text under the trigger (beside it, Inline).
props:
  - name: kind
    notes: Three exports share this contract. The Dropdown is the select-only choice. The combo box form is the kit's Combo box (Default and Fluid), a single choice found by typing: the trigger is a text input that filters the list as the reader types (a label containing the text matches), with a 16px clear (cross-small) and a 1 × 16 outline divider before the chevron once a value is chosen. Only a listed option becomes the value; leaving the field puts the chosen label back. Its onChange takes null when cleared, and its Prompt text is "Filter...". The multi-select form is the kit's Multi-select and, with filterable, its Filterable multi-select: a list of values, each row leading with the checkbox glyph, the list staying open as rows are toggled. Its trigger counts the choice in a dismissible high-contrast Tag ("Clear all selected items") before the kit's Selected text ("Options selected"); filterable makes the trigger a text input that narrows the list, with a clear for what was typed. selectAll adds the kit's parent checkbox, an "All" row that is checked, mixed or clear.
  - name: options
    notes: Each a value and a label, optionally disabled.
  - name: value / onChange
    notes: Controlled. The chosen value, or null.
  - name: placeholder
    notes: The kit's Prompt text, "Choose an option" by default.
  - name: size
    values: [sm, md, lg]
    notes: The kit's Size, the trigger and the rows at 32, 40 or 48. Large by default.
  - name: layout
    values: [fixed, inline, fluid]
    notes: The kit's Style (Fixed, Inline) and its Dropdown - Fluid set.
  - name: helpText / errorText / warningText
    notes: Through the shared field-message rule.
  - name: disabled
    values: boolean
  - name: readOnly
    values: boolean
    notes: Readable, not changeable; the chevron is hidden, and an empty value reads "No option selected", as the kit draws it.
tokens:
  - name: surface-variant
    usage: The trigger's fill.
  - name: outline
    usage: The trigger's bottom rule, the rule 16 in at the top of each row, and the combo box's divider before the chevron.
  - name: glass
    usage: The list, at the reading weight (foundations/glass.md), and glass-hover for a row under the pointer or the keyboard. The recipe carries the overlay shadow.
  - name: on-surface
    usage: The value and Prompt text, the chevron, every row's label, "No matches", the ring on the row the keyboard is on, the multi-select's checkbox glyph and the "All" row's label.
  - name: on-surface-variant
    usage: The label, help text and the combo box's empty-field text.
  - name: primary-container
    usage: The selected row's fill.
  - name: primary
    usage: The trigger's focus ring through primary-focus; the disabled fill and content through primary-disabled and primary-disabled-content.
  - name: danger
    usage: The error ring, the error text and the error glyph's triangle.
  - name: warning
    usage: The warning glyph's triangle.
  - name: on-warning
    usage: The "!" on the warning glyph.
  - name: background
    usage: The "!" on the error glyph.
  - name: shadow
    usage: The list's overlay shadow.
  - name: motion
    usage: The list's entrance, grown from the trigger, and the chevron's turn.
  - name: text
    usage: Body/3 for the value and rows.
  - name: spacing
    usage: The trigger's padding, the row height and padding, the rule's 16 inset, the Inline gaps.
motion:
  - trigger: The list opens from a pointer
    property: Opacity, and scale from 0.96, from the trigger edge it hangs from
    duration: duration-fast
    easing: easing-out
    reduced: A fade; the scale rides --graphite-motion-travel.
  - trigger: The list opens from the keyboard
    property: "None: it appears at once"
    duration: duration-instant
    easing: none
    reduced: The same.
  - trigger: The list opens or closes
    property: The chevron turns 180 degrees
    duration: duration-fast
    easing: easing-out
    reduced: Turns at once.
composition_rules:
  - The multi-select form's listbox is aria-multiselectable. Enter (and Space, when not filterable) toggles the row the keyboard is on and keeps the list open; Escape closes. The count Tag is the governed Tag; its close clears every choice.
  - The combo box form is the editable ARIA combobox with list autocomplete. Typing filters and opens the list; arrows move; Enter chooses; Escape closes an open list, or clears what was typed on a closed one; the clear button is named "Clear selected item". A filter that leaves nothing shows "No matches".
  - The ARIA select-only combobox. Focus stays on the trigger; the active option is its aria-activedescendant; the list is a listbox of options. Arrow Down, Arrow Up, Enter or Space open it; arrows, Home and End move; Enter or Space chooses; Escape closes; typing jumps to the next option that starts with what was typed.
  - Select is the default single choice in a form and, since select.md 3.0.0, opens this same list through the same select-only behaviour (useSelectOnly). Use Dropdown for the kit's Dropdown sets, whose trigger differs from Select's, and for the other kinds.
  - All four of the kit's Dropdown kinds now sit on this contract: Dropdown, Combo box, Multi-select and Filterable multi-select.
prohibitions:
  - No dropdown without a label.
  - No dropdown for actions. That is a Menu or a Menu button.
---

### Dropdown
- **Slots:** Label (required), trigger (required), list (required), supporting text.
- **Props:** options, value / onChange, placeholder, size (sm, md, lg), layout (fixed, inline, fluid), helpText / errorText / warningText, disabled, readOnly.
- **Tokens:** `surface-variant` trigger with an `outline` rule; `glass` list; `primary-container` selected; `on-surface` rows.
- **Composition rules:** The select-only combobox; Select is the default and shares this list and its keyboard (1.2.2, a patch: the behaviour moved into `useSelectOnly` unchanged so Select could use it, and the select-only list is now drawn on `<body>` against its trigger, so a clipping container cannot cut it off; the Combo box and Multi-select lists still open in place); the other kinds extend this contract.
- **Prohibitions:** No unlabelled dropdown; no dropdown of actions.
- **Kit parity** (#287, 1.0.0): the Dropdown kind, Dropdown - Default (`14032:290635`) and - Fluid (`14505:302528`), with the private menu list, list item (Single select) and chevron sets, on every axis but Skeleton, which has no counterpart by rule. 1.1.0 (#287, part 2) adds the Combo box kind, Dropdown - Combo box - Default (`14032:290976`) and - Fluid (`14505:304219`). 1.2.0 (#287, parts 3 and 4) adds Multi-select, Dropdown - Multi-select - Default (`14032:291311`) and - Fluid (`14530:300220`), and Filterable multi-select, Default (`14032:291673`) and Fluid (`45988:11486`), with the private list item's Multi-select type and the parent checkbox set. Recorded rather than copied: the Filterable multi-select sets default to State=Hover; the code has no default state to set. The kit draws the Filterable trigger's clear whenever something is chosen; here it clears what was typed and shows only while there is text, as the count Tag already clears the choice. The count Tag is the governed Tag; since #294 a one-digit count is 52 wide, as the kit draws it. Recorded rather than copied, or kept as drawn: the trigger is drawn on surface-variant with an outline rule, not the field shell's elevation-01 and outline-strong, consistently across all eight Dropdown sets, so it is kept as the Dropdown's own (rule 7). The Prompt text binds on-surface, the value's colour, where other fields' placeholders are quieter; kept as drawn. The AI layer and AI label instanced in these variants belong to the permanently ungoverned AI sets and are not built. The Fluid label's tooltip trigger is not drawn, as the other fields' Fluid labels do not take one.
- **Motion** (2026-10-24, 1.3.0). The list grows from the trigger edge it hangs from, and appears at once when opened from the keyboard.
- **Glass** (2026-12-28, 2.0.0, a major: the surface changed). The list was `surface` with a `surface-variant` hover and `on-surface-variant` rows. A chosen row keeps its solid `primary-container`. Select opens this same list, so it is glass there too (select.md 4.0.0). Code leads for glass; the kit's list follows.
