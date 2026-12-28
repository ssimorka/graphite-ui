---
component: Toast
version: 3.0.0
wave: 5
slots:
  - name: Icon
    required: true
    notes: The status icon, Notification's (Failed, Succeeded and Informative at 16, the warning triangle at 20), 14 in from the left and the top.
  - name: Title
    required: true
    notes: Title/5 SemiBold, over the message.
  - name: Message
    required: false
    notes: Body/3.
  - name: Time stamp
    required: false
    notes: The kit's Time text, Body/3, 24 under the message. Not drawn with an action, as the kit draws it.
  - name: Action
    required: false
    notes: The kit's Actionable, Notification's action (the kit's Notification action button item, a small ghost Button with a 1px edge), 24 under the message with its edge at the text's.
  - name: Close
    required: false
    notes: The kit's Close, a 48px ghost icon-only Button flush in the top right, named "Dismiss notification".
props:
  - name: variant
    values: [info, success, warning, danger]
    notes: The kit's Status. Its Error is danger here, as in Notification.
  - name: highContrast
    values: boolean
    notes: The kit's High contrast. Off by default, as Notification's is; the kit's Toast set defaults it on.
  - name: title / body / timestamp
    notes: The kit's Title text, Message text and Time text.
  - name: action
    type: "{ label: string; onClick: () => void }"
  - name: onClose
    type: "() => void"
  - name: duration
    notes: Given when the toast is shown through the host. 6000 ms by default; danger toasts stay until closed unless a duration is given. The countdown holds while the pointer or focus is on the toast and resumes where it stopped.
tokens:
  - name: glass
    usage: The fill, with the status tint over it (glass-status-*), and the wash behind a hovered action or close. The recipe carries the overlay shadow.
  - name: on-surface
    usage: Title, message and time stamp on every status tint (swept by color:test); the focus ring; the action label (Text/text-primary) and close glyph (Icon/icon-primary).
  - name: info
    usage: Icon and stripe on the info variant.
  - name: success
    usage: Icon and stripe on the success variant.
  - name: warning
    usage: Icon and stripe on the warning variant. The triangle and its "!" at rest are drawn by Notification's status icon.
  - name: danger
    usage: Icon and stripe on the danger variant.
  - name: info-container
    usage: The stripe and icon in high contrast. The info tint on glass is made from it.
  - name: success-container
    usage: The stripe and icon in high contrast. The success tint on glass is made from it.
  - name: warning-container
    usage: The stripe and triangle in high contrast (the kit's inverse/warning).
  - name: danger-container
    usage: The stripe and icon in high contrast. The danger tint on glass is made from it.
  - name: on-background
    usage: The high-contrast fill, the "!" cut out of the warning triangle on it, and the action's edge on the status containers (Border/border-inverse).
  - name: background
    usage: High-contrast text, close glyph and focus ring.
  - name: on-primary
    usage: The action label in high contrast (Text/text-on-color).
  - name: primary
    usage: Its disabled state, primary-disabled, is the action's edge in high contrast (Border/border-disabled).
  - name: outline
    usage: The edge glass takes when more contrast is asked for.
  - name: shadow
    usage: The overlay shadow in high contrast (the kit's DROP_SHADOW 0 2 6).
  - name: motion
    usage: The arrival, rising from the bottom, and the exit, dropping back.
  - name: text
    usage: Title/5 SemiBold and Body/3.
  - name: spacing
    usage: The 14 inset and icon gap, the 24 gap, the padding and the host's placement.
  - name: radius
    usage: Square corners.
motion:
  - trigger: A toast arrives (one at a time)
    property: Opacity, and a 16px rise from the bottom
    duration: duration-base
    easing: easing-out
    reduced: A fade; the rise rides --graphite-motion-travel.
  - trigger: A toast leaves
    property: Opacity, and an 8px drop
    duration: duration-fast
    easing: easing-out
    reduced: A fade.
composition_rules:
  - A toast is glass tinted by its status. High contrast is inverse and solid.
  - A toast is shown through the toaster host, which the app wraps once. The host shows one toast at a time, at the bottom of the window (bottom right, or full width inset 16 on a phone), in a polite live region; a toast shown while one is up waits its turn, in order. A danger toast is an alert.
  - Status colours and icons are Notification's, so the two read as one family. A toast floats, so it is glass; a notification sits in the page, so it is solid.
  - Timing never hides what must be acted on. Danger stays until closed by default, and nothing that needs a response belongs in a toast.
prohibitions:
  - No toast that is the only route to an action. The action must also be reachable where the reader is working.
  - No toast that dismisses itself while the pointer or focus is on it.
  - No toasts stacked over the page. The host shows one at a time and queues the rest.
---

### Toast
- **Slots:** Icon (required), title (required), message, time stamp, action, close.
- **Props:** variant (info, success, warning, danger), highContrast, title / body / timestamp, action, onClose; duration through the host.
- **Tokens:** `glass` with the status tint; the status role on the icon and stripe; `on-background` and `background` in high contrast; the overlay `shadow`.
- **Composition rules:** One host, at the bottom, one toast at a time and the rest queued, polite; danger is an alert; Notification's colours; timing never hides what must be acted on.
- **Prohibitions:** No toast as the only route to an action; no dismissing under the pointer or focus.
- **Kit parity, 2026-10-17** (1.1.0, minor: token dependencies only). The action and close follow the kit's Toast, which the kit's Inline and Callout now copy, so the change is recorded once in Notification's 3.1.0: an outlined action (`on-surface` on an `on-background` edge; `on-primary` on a `primary-disabled` edge in high contrast) where it was a ghost `primary` (`primary-container`), an `on-surface` close glyph, and the Informative status icon for info (`info`, `info-container` in high contrast). Warning is the kit's Caution minor, the same 20px triangle the code already shared, with its "!" now cut out to the fill (`on-background` in high contrast, was `on-warning-container`). The action no longer pulls 16 left: with an edge, the kit puts the edge, not the label, at the text's edge.
- **Kit parity** (#272, 1.0.0): the one Toast set, Notification - Toast (`84336:35011`), on every axis. Recorded rather than copied: the set defaults High contrast on, where Notification - Inline defaults it off; the code keeps one default, off, for both.
- **Motion** (2026-10-24, 2.0.0, a major: the host moves and stops stacking). The kit's motion rules put toasts at the bottom, one at a time, so the host does: it was a stack at the top right, newest first. A toast rises from the bottom at base and leaves at fast, and the next one in the queue rises once it has gone.
- **Glass** (2026-12-28, 3.0.0, a major: the surface changed). The fill was the solid status container. It is now glass with that container at 45% over it, chosen from two versions drawn on the kit's toast. The entrance moves the toast rather than its slot, because a parent with opacity hides the page from the glass. Code leads for glass; the kit's Toast follows.
