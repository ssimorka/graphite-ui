#!/usr/bin/env node
// Glass check: one recipe, one place.
//
// docs/contracts/foundations/glass.md lets only components/ui/_glass.scss write
// backdrop-filter. A second one is a second kind of glass: it skips the
// fallbacks, the contrast sweep and the tint. A real exception says so with
// `glass-allow: <reason>` in the comment directly above it.
//
//   node scripts/glass-check.mjs

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const HOME = 'components/ui/_glass.scss'
const ALLOW = 'glass-allow:'
const USE = /^\s*(-webkit-)?backdrop-filter\s*:/

function hits(src) {
  const lines = src.split('\n')
  return lines.flatMap((line, i) => {
    if (!USE.test(line)) return []
    for (let j = i - 1; j >= 0 && /^\s*(\/\/|\/?\*)/.test(lines[j]); j -= 1)
      if (lines[j].includes(ALLOW)) return []
    return [i + 1]
  })
}

// The matcher tests itself first: a check that matches nothing passes forever.
const CASES = [
  ['.a { \n  backdrop-filter: blur(4px);\n}', 1],
  ['  -webkit-backdrop-filter: blur(4px);', 1],
  ['  // backdrop-filter: blur(4px);', 0],
  [`  // ${ALLOW} a caption\n  backdrop-filter: blur(4px);`, 0],
  ['  color: red; // no backdrop-filter here', 0],
]
for (const [src, want] of CASES) {
  if (hits(src).length !== want) {
    console.error(`glass-check: self-test failed on ${JSON.stringify(src)}`)
    process.exit(1)
  }
}

const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '--', '*.scss', '*.css'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && f !== HOME && fs.existsSync(f))
const found = files.flatMap((f) => hits(fs.readFileSync(f, 'utf8')).map((n) => `${f}:${n}`))
if (found.length) {
  console.error(`glass-check: backdrop-filter outside ${HOME}`)
  for (const f of found) console.error(`  x ${f}`)
  console.error(`\nInclude the pane mixin instead, or argue it with \`${ALLOW} <reason>\` in the comment above.`)
  process.exit(1)
}
console.log(`glass-check: ${files.length} stylesheets, glass lives only in ${HOME}`)
