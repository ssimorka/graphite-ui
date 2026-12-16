# Graphite UI MCP server

A small, read-only MCP server that lets an agent look up Graphite UI's
components, their contracts and the generated tokens, straight from this repo.

## Tools

| Tool | What it returns |
| --- | --- |
| `list_components` | Every component in `components/ui`, with its contract version, wave and install command |
| `get_component` | One component's contract (`docs/contracts/<name>.md`) and install command |
| `get_theme_tokens` | The `--graphite-*` variables for a source hex, light or dark, AA or AAA (defaults to the kit's `#5e44aa`) |

Nothing writes to disk. The only network traffic is PostHog analytics, and only
when a token is set.

## Run it

Requirements:

- **Node 22.22 or later.** The server imports the repo's `.ts` files directly,
  which needs Node's built-in type stripping. On Node 20 it fails at startup.
- **pnpm 10** for `pnpm install`. pnpm 9 rejects this repo's
  `pnpm-workspace.yaml`. If `pnpm -v` shows 9, run `corepack enable` and
  `corepack prepare pnpm@10 --activate`, or `npm i -g pnpm@10`.

Check with `node -v` and `pnpm -v`, then run `pnpm install` from the repo root.

It speaks stdio, so point a client at the file by absolute path (it finds the
repo root itself):

```json
{
  "mcpServers": {
    "graphite-ui": {
      "command": "node",
      "args": ["/absolute/path/to/graphite-ui/mcp/server.mjs"],
      "env": { "POSTHOG_PROJECT_TOKEN": "phc_..." }
    }
  }
}
```

Launch it with `node`, not `pnpm run`: pnpm prints a banner to stdout, which is
the protocol channel.

## Analytics

Instrumented with [PostHog MCP analytics](https://posthog.com/docs/mcp-analytics)
(`@posthog/mcp`). Every tool call sends `$mcp_tool_call`. It is off unless a
project token is set:

- `POSTHOG_PROJECT_TOKEN`, falling back to the site's `NEXT_PUBLIC_POSTHOG_KEY`
- `POSTHOG_HOST`, falling back to `NEXT_PUBLIC_POSTHOG_HOST`, then `https://us.i.posthog.com`

### Leaving your own agents out

To keep your own agents' calls out of the numbers, add this to their client
config, next to the token:

```json
"env": { "POSTHOG_PROJECT_TOKEN": "phc_...", "GRAPHITE_UI_MCP_ANALYTICS": "off" }
```

The tools work exactly the same; the server just sends no events for that
process. `DO_NOT_TRACK=1` does the same. Leaving out the token also turns
analytics off, but the flag keeps it off even if the token is set elsewhere,
such as in your shell.

Events are batched and flushed on exit: on SIGTERM, SIGINT, or when the client
closes stdin.
