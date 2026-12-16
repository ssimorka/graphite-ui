#!/usr/bin/env node
// Graphite UI MCP server: lets an agent read the system's components, their
// contracts and the generated tokens, straight from this repo.
//
// Read-only by design. Every tool reads files or computes a theme in memory;
// nothing writes to disk or reaches the network, apart from PostHog analytics.
//
// Runs over stdio. Point a client at it with an absolute path, from any folder:
//
//   node /path/to/graphite-ui/mcp/server.mjs
//
// It moves into the repo root before loading the site's modules, because the
// alias hook and lib/registry.ts both resolve paths from the working directory.
//
// Analytics (PostHog MCP analytics) is key-gated, like the site's: off unless a
// project token is set, so forks and local runs send nothing by default. It
// reads POSTHOG_PROJECT_TOKEN, falling back to the site's NEXT_PUBLIC_POSTHOG_KEY,
// and POSTHOG_HOST, falling back to NEXT_PUBLIC_POSTHOG_HOST, then US cloud.
// Your own agents can opt out with GRAPHITE_UI_MCP_ANALYTICS=off (or the
// DO_NOT_TRACK=1 convention): the tools work the same, and nothing is sent.
//
// stdout is the protocol channel. Never log to it: use console.error.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(ROOT)
await import(pathToFileURL(path.join(ROOT, 'scripts', 'lib', 'register-alias.mjs')).href)

const lib = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href)
const { McpServer } = await import('@modelcontextprotocol/sdk/server/mcp.js')
const { StdioServerTransport } = await import('@modelcontextprotocol/sdk/server/stdio.js')
const { z } = await import('zod')
const { PostHog, instrument } = await import('@posthog/mcp')
const { registryNames } = await lib('lib/registry.ts')
const { readContracts } = await lib('lib/contracts.ts')
const { shadcnAdd } = await lib('lib/registry-url.ts')
const { COVER_SOURCE_HEX } = await lib('lib/cover-source.ts')
const color = await lib('lib/color.js')

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
const server = new McpServer({ name: 'graphite-ui', version: pkg.version })

const TOKEN = process.env.POSTHOG_PROJECT_TOKEN || process.env.NEXT_PUBLIC_POSTHOG_KEY
const HOST = process.env.POSTHOG_HOST || process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com'
const OPTED_OUT =
  /^(off|0|false|no)$/i.test(process.env.GRAPHITE_UI_MCP_ANALYTICS ?? '') ||
  /^(1|true|yes)$/i.test(process.env.DO_NOT_TRACK ?? '')
const posthog = TOKEN && !OPTED_OUT ? new PostHog(TOKEN, { host: HOST }) : null
if (posthog) instrument(server, posthog)

// --- data ------------------------------------------------------------------

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/** Every component in components/ui, with the contract that governs it, if any. */
function components() {
  const contracts = Object.values(readContracts())
  const bySlug = new Map(contracts.map((c) => [c.slug, c]))
  const byName = new Map(contracts.map((c) => [norm(c.component), c]))
  const ui = new Set(
    fs.readdirSync(path.join(ROOT, 'components', 'ui')).filter((f) => f.endsWith('.tsx')).map((f) => f.slice(0, -4)),
  )
  return registryNames()
    .filter((name) => ui.has(name))
    .map((name) => {
      const c = bySlug.get(name) ?? byName.get(norm(name))
      return {
        name,
        component: c?.component ?? null,
        contractVersion: c?.version ?? null,
        wave: c?.wave ?? null,
        install: shadcnAdd(name),
      }
    })
}

function themeVars(hex, mode, level) {
  const ramps = color.makeRamps(hex)
  const theme = color.buildTheme(mode, ramps, level)
  const states = color.buildStates(theme.tokens, ramps, mode)
  return color.buildGraphiteVars(theme, states, ramps, mode)
}

const text = (value) => ({
  content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }],
})
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

// --- tools -----------------------------------------------------------------

server.registerTool(
  'list_components',
  {
    title: 'List components',
    description: 'Every Graphite UI component, with the contract version that governs it and its install command.',
    inputSchema: {},
    annotations: readOnly,
  },
  async () => text(components()),
)

server.registerTool(
  'get_component',
  {
    title: 'Get component contract',
    description: "One component's contract (its written spec: slots, tokens, states, motion) and install command.",
    inputSchema: { name: z.string().describe('Component name as list_components gives it, e.g. "button"') },
    annotations: readOnly,
  },
  async ({ name }) => {
    const item = components().find((c) => c.name === name || norm(c.component ?? '') === norm(name))
    if (!item) return { ...text(`No component named "${name}". Call list_components for the names.`), isError: true }
    const slug = Object.values(readContracts()).find((c) => c.component === item.component)?.slug
    const contract = slug ? fs.readFileSync(path.join(ROOT, 'docs', 'contracts', `${slug}.md`), 'utf8') : null
    return text({ ...item, contract: contract ?? 'This component has no contract yet.' })
  },
)

server.registerTool(
  'get_theme_tokens',
  {
    title: 'Get theme tokens',
    description:
      'The generated --graphite-* CSS variables for a source color, in light or dark, at a contrast target. ' +
      `Defaults to the kit's own source, ${COVER_SOURCE_HEX}.`,
    inputSchema: {
      source: z.string().regex(/^#?[0-9a-fA-F]{6}$/).optional().describe('Source color as a 6-digit hex'),
      mode: z.enum(['light', 'dark']).default('light'),
      level: z.enum(['AA', 'AAA']).default('AA'),
    },
    annotations: readOnly,
  },
  async ({ source, mode, level }) => {
    const hex = color.normalizeHex(source ?? COVER_SOURCE_HEX)
    return text({ source: hex, mode, level, vars: themeVars(hex, mode, level) })
  },
)

// --- lifecycle ---------------------------------------------------------------

// posthog-node batches events, so flush before exit. Clients may close stdin
// rather than send a signal, so stdin ending counts as shutdown too.
let closing = false
async function shutdown(code = 0) {
  if (closing) return
  closing = true
  try {
    await posthog?.shutdown()
  } catch (e) {
    console.error('graphite-ui mcp: analytics flush failed:', e?.message ?? e)
  }
  process.exit(code)
}
process.on('SIGTERM', () => shutdown())
process.on('SIGINT', () => shutdown())
process.stdin.on('end', () => shutdown())
process.stdin.on('close', () => shutdown())

await server.connect(new StdioServerTransport())
console.error(`graphite-ui mcp: ready (analytics ${posthog ? 'on' : OPTED_OUT ? 'off, opted out' : 'off'})`)
