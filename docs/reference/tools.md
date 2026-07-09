# MCP Tools & Resources

`mcp-searchable` exposes a focused set of tools for agent-driven research.

## Available Tools

| Tool         | Parameters                                                                                                           | Description                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `web_search` | `query` (string), `provider` (enum: `duckduckgo`, `google`, `bing`, `brave`), `limit` (positive integer, default: 5) | Searches web providers and returns normalized results (`title`, `url`, `snippet`). |
| `web_fetch`  | `url` (string)                                                                                                       | Fetches a URL and extracts Markdown content.                                       |
| `web_stash`  | `url` (string), `title` (string), `content` (string)                                                                 | Stores or updates a page in local SQLite storage.                                  |
| `web_grep`   | `query` (string), `limit` (positive integer, default: 5)                                                             | Runs FTS5 search across stashed pages and returns ranked snippets.                 |
| `web_ask`    | `question` (string), `limit` (positive integer, default: 3)                                                          | Uses local Ollama with stashed context and returns answer + source URLs.           |

### `web_fetch` cache fallback

If a direct fetch fails (network error, blocked request, non-HTML response, or a page that
Readability cannot parse), `web_fetch` automatically retries through public web caches, in order:

1. **[Jina AI Reader](https://r.jina.ai)** — renders and cleans JS-heavy or blocked pages, no API key required.
2. **[Wayback Machine](https://web.archive.org)** — serves the latest archived snapshot for removed or dead pages.

The result includes a `source` field (`"direct"`, `"jina"`, or `"wayback"`) indicating which path
produced the content, so agents know when they're looking at potentially stale, cached content.

Set `WEB_FETCH_FALLBACK=false` to disable this behavior and fail fast on the first error.

## Available Resources

Currently, this server focuses on tools and does not expose additional MCP resource URIs.
