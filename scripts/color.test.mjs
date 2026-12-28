// Engine test: the pairs the engine claims to measure are measured, and hold.
//
// Button keeps one label colour across its filled styles, so onPrimary sits on
// secondary and danger fills as well as on primary. Those two pairs are not a
// role on its own base, so they are easy to drop from the engine's table
// without anything else noticing. This sweeps the same 96 hues the
// Accessibility page does, at three saturations, both themes and both
// contrast targets, and fails if either pair goes missing, measures the wrong
// colours, or falls below the target on its fill or its hover and pressed
// states (the label does not change on those).
//
//   node scripts/color.test.mjs

import {
  buildGraphiteVars,
  buildStates,
  buildTheme,
  contrastRatio,
  hsvToHex,
  makeRamps,
} from '../lib/color.js'

const PAIRS = [
  { key: 'onPrimaryOnSecondary', fill: 'secondary' },
  { key: 'onPrimaryOnDanger', fill: 'danger' },
]
// The unfilled styles: the family colour as the label on the page at rest,
// and its hover step as the label on surface-variant under hover and press.
const PAGE_PAIRS = [
  { key: 'primaryOnBackground', on: 'primary' },
  { key: 'secondaryOnBackground', on: 'secondary' },
]
const SATURATIONS = [
  [0.6, 0.7],
  [0.3, 0.8],
  [0.9, 0.9],
]

const errors = []
const worst = Object.fromEntries([...PAIRS, ...PAGE_PAIRS].map((p) => [p.key, Infinity]))
let checked = 0

for (const [s, v] of SATURATIONS) {
  for (let i = 0; i < 96; i++) {
    const hex = hsvToHex({ h: (i * 360) / 96, s, v })
    const ramps = makeRamps(hex)
    for (const mode of ['light', 'dark']) {
      for (const level of ['AA', 'AAA']) {
        const theme = buildTheme(mode, ramps, level)
        const states = buildStates(theme.tokens, ramps, mode)
        const label = theme.tokens.onPrimary.hex
        for (const { key, fill } of PAIRS) {
          const c = theme.contrast[key]
          const where = `${key} at ${hex} ${mode} ${level}`
          if (!c) {
            errors.push(`${where}: not measured`)
            continue
          }
          if (c.on !== 'onPrimary' || c.against !== fill) {
            errors.push(`${where}: measures ${c.on} on ${c.against}`)
          }
          const fills = [theme.tokens[fill].hex, states[fill].hover.hex, states[fill].pressed.hex]
          for (const f of fills) {
            const ratio = contrastRatio(label, f)
            checked++
            worst[key] = Math.min(worst[key], ratio)
            if (ratio < c.target) errors.push(`${where}: ${ratio.toFixed(2)}:1 on ${f}, under ${c.target}:1`)
          }
          if (!c.passes) errors.push(`${where}: the engine reports a failure`)
        }
        for (const { key, on } of PAGE_PAIRS) {
          const c = theme.contrast[key]
          const where = `${key} at ${hex} ${mode} ${level}`
          if (!c) {
            errors.push(`${where}: not measured`)
            continue
          }
          if (c.on !== on || c.against !== 'background') {
            errors.push(`${where}: measures ${c.on} on ${c.against}`)
          }
          const checks = [
            [theme.tokens[on].hex, theme.tokens.background.hex],
            [states[on].hover.hex, theme.tokens.surfaceVariant.hex],
          ]
          for (const [fg, bg] of checks) {
            const ratio = contrastRatio(fg, bg)
            checked++
            worst[key] = Math.min(worst[key], ratio)
            if (ratio < c.target) errors.push(`${where}: ${ratio.toFixed(2)}:1 for ${fg} on ${bg}, under ${c.target}:1`)
          }
          if (!c.passes) errors.push(`${where}: the engine reports a failure`)
        }
      }
    }
  }
}

// ---------------------------------------------------------------- glass
//
// Glass has no background of its own, so its text is measured against the worst
// page that could sit behind it. Each backdrop goes through the theme's own
// filter, then the pane's layers in the order _glass.scss paints them, at the
// middle, under the highlight and at the foot. The blur and the bend only move
// or average pixels, and every backdrop here is flat, so neither changes one.
// Both filters are read from the variables, so an edit to either is measured.
const clamp = (x) => Math.min(1, Math.max(0, x))
const parse = (css) => {
  if (css.startsWith('#')) return [...[1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16) / 255), 1]
  const [r, g, b, a = 1] = css.match(/[\d.]+/g).map(Number)
  return [r / 255, g / 255, b / 255, a]
}
const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]))
const mixOf = (a, b, t) => a.map((x, i) => x * (1 - t) + b[i] * t)
const toHex = (c) => '#' + c.map((x) => Math.round(clamp(x) * 255).toString(16).padStart(2, '0')).join('')
const FILTERS = {
  brightness: (c, n) => c.map((x) => clamp(x * n)),
  contrast: (c, n) => c.map((x) => clamp((x - 0.5) * n + 0.5)),
  saturate: ([r, g, b], s) =>
    [
      (0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * b,
      (0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * b,
      (0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * b,
    ].map(clamp),
}
const through = (color, filter) => {
  let c = color
  for (const [, name, n] of filter.matchAll(/(\w+)\(([\d.]+)\)/g)) c = FILTERS[name](c, Number(n))
  return c
}
const BACKDROPS = ['#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00']
const GLASS_AA = 4.5
const GLASS_ICON = 3
const glassWorst = {}

for (const [s, v] of SATURATIONS) {
  for (let i = 0; i < 96; i++) {
    const hex = hsvToHex({ h: (i * 360) / 96, s, v })
    const ramps = makeRamps(hex)
    for (const mode of ['light', 'dark']) {
      const theme = buildTheme(mode, ramps)
      const vars = buildGraphiteVars(theme, buildStates(theme.tokens, ramps, mode), ramps, mode)
      const glass = (name) => vars[`--graphite-glass-${name}`]
      const layer = (name) => parse(glass(name))
      const t = (role) => theme.tokens[role].hex
      const check = (label, fg, bg, min) => {
        const ratio = contrastRatio(fg, bg)
        const key = `${mode} ${label}`
        checked++
        glassWorst[key] = Math.min(glassWorst[key] ?? Infinity, ratio)
        if (ratio < min) errors.push(`glass, ${key} at ${hex}: ${ratio.toFixed(2)}:1 on ${bg}, under ${min}:1`)
      }
      for (const filter of [glass('filter'), glass('filter-bend').replace(/url\([^)]*\)/, '')]) {
        for (const backdrop of [...BACKDROPS, t('primary')]) {
          const behind = through(parse(backdrop).slice(0, 3), filter.replace(/blur\([^)]*\)/, ''))
          for (const [at, light] of [[0, null], [0, 'spec'], [1, 'glow']]) {
            let pane = over(mixOf(layer('tint-top'), layer('tint-foot'), at), behind)
            pane = over(mixOf(layer('wash-top'), layer('wash-foot'), at), pane)
            if (light) pane = over(layer(light), pane)
            check('text', t('onSurface'), toHex(pane), GLASS_AA)
            check('text on hover', t('onSurface'), toHex(over(layer('hover'), pane)), GLASS_AA)
            if (mode === 'light') check('secondary text', t('onSurfaceVariant'), toHex(pane), GLASS_AA)
            for (const status of ['danger', 'warning', 'success', 'info']) {
              const tinted = toHex(over(layer(`status-${status}`), pane))
              check('text on a status', t('onSurface'), tinted, GLASS_AA)
              check('status icon', t(status), tinted, GLASS_ICON)
            }
          }
        }
      }
      check('text on the solid fallback', t('onSurface'), glass('solid'), GLASS_AA)
    }
  }
}

if (errors.length) {
  console.error(`color test: ${errors.length} problem(s)`)
  for (const e of errors.slice(0, 20)) console.error(`  x ${e}`)
  process.exit(1)
}
const summary = [...PAIRS, ...PAGE_PAIRS].map((p) => `${p.key} worst ${worst[p.key].toFixed(2)}:1`).join(', ')
console.log(`OK — Button's label pairs hold across ${checked} measurements (${summary})`)
console.log(
  `OK — text holds on glass over the worst backdrops (${Object.entries(glassWorst)
    .map(([k, v]) => `${k} ${v.toFixed(2)}`)
    .join(', ')})`,
)
