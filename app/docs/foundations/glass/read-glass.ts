import fs from 'node:fs'
import path from 'node:path'

/**
 * Build-time reader for the Glass page. What each token is for, the rules and
 * the prohibitions come from docs/contracts/foundations/glass.md, so the page
 * quotes the contract rather than restating it. Values are read live from the
 * page instead, because they follow the source color.
 *
 * Server-only: it reads the repo.
 */
export type GlassToken = { name: string; usage: string }

export function readGlassContract() {
  const src = fs.readFileSync(
    path.join(process.cwd(), 'docs', 'contracts', 'foundations', 'glass.md'),
    'utf8',
  )
  const lines = (src.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '').split(/\r?\n/)
  const block = (key: string) => {
    const start = lines.indexOf(`${key}:`)
    if (start === -1) throw new Error(`glass.md has no ${key} block`)
    const end = lines.findIndex((l, i) => i > start && /^\S/.test(l))
    return lines.slice(start + 1, end === -1 ? undefined : end)
  }
  const list = (key: string) =>
    block(key).flatMap((l) => /^ {2}- (.*)$/.exec(l)?.[1].trim() ?? [])

  const tokens: GlassToken[] = []
  let names: string[] = []
  for (const l of block('tokens')) {
    const name = /^ {2}- name: (.+)$/.exec(l)?.[1]
    // `--graphite-glass-tint-top | -tint-foot` names two at once.
    if (name) names = name.split(' | ').map((n) => (n.startsWith('--') ? n : `--graphite-glass${n}`))
    const usage = /^ {4}usage: (.+)$/.exec(l)?.[1]
    if (usage) tokens.push(...names.map((n) => ({ name: n, usage })))
  }
  return {
    version: lines.find((l) => l.startsWith('version: '))?.slice(9) ?? '',
    tokens,
    rules: list('rules'),
    prohibitions: list('prohibitions'),
  }
}
