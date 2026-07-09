# mcp-searchable

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js CI](https://github.com/dragoscirjan/mcp-searchable/actions/workflows/ci.yml/badge.svg)](https://github.com/dragoscirjan/mcp-searchable/actions/workflows/ci.yml)
[![Contributions welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg?style=flat)](https://github.com/dragoscirjan/mcp-searchable/issues)

> A local-first [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server that gives AI agents a persistent web-research loop: search, fetch, stash, grep, and ask.

📖 **Full documentation: [dragoscirjan.github.io/mcp-searchable](https://dragoscirjan.github.io/mcp-searchable/)**

## What is it?

Most agent workflows lose context between searches and page reads — every query starts from zero. `mcp-searchable` gives your agent a persistent local knowledge loop instead:

1. **Discover** sources with `web_search` (multiple providers)
2. **Extract** readable content with `web_fetch`
3. **Store** useful material with `web_stash` (local SQLite)
4. **Retrieve** relevant context with `web_grep` (full-text search)
5. **Synthesize** answers with `web_ask` (local LLM via Ollama)

Everything runs locally — no hosted vector database, no external memory service. Your agent's research is stashed in a SQLite file it fully owns and can query again later.

## Tools

| Tool         | Description                                                                                                                                                            |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web_search` | Search the web via DuckDuckGo (default, no API key needed), Google, Bing, or Brave. Returns normalized `{ title, url, snippet }` results.                              |
| `web_fetch`  | Fetch a URL and extract clean, readable Markdown content (via Readability + Turndown). Falls back to Jina AI Reader and the Wayback Machine if the direct fetch fails. |
| `web_stash`  | Save a page's content into local SQLite storage for later retrieval.                                                                                                   |
| `web_grep`   | Full-text search (FTS5) across everything you've stashed, with ranked snippets.                                                                                        |
| `web_ask`    | Ask a question answered by a local Ollama model, grounded in your stashed content (RAG).                                                                               |

See the [Tools reference](https://dragoscirjan.github.io/mcp-searchable/reference/tools/) for full input schemas.

## Quick Start

Add to your MCP client configuration (e.g. Claude Desktop, Claude Code):

```json
{
  "mcpServers": {
    "searchable": {
      "command": "npx",
      "args": ["-y", "@dragoscirjan/mcp-searchable"]
    }
  }
}
```

Or install globally:

```bash
npm i -g @dragoscirjan/mcp-searchable
```

No configuration is required to get started — `web_search` defaults to DuckDuckGo, which needs no API key. To use Google, Bing, or Brave, or to enable `web_ask`, set the relevant environment variables (see below).

## Configuration

| Variable                           | Required when     | Description                                                                                                 |
| ---------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------- |
| `GOOGLE_API_KEY` / `GOOGLE_CSE_ID` | `provider=google` | Google Custom Search JSON API credentials.                                                                  |
| `BING_API_KEY`                     | `provider=bing`   | Bing Web Search API key.                                                                                    |
| `BING_API_ENDPOINT`                | optional          | Override the default Bing endpoint.                                                                         |
| `BRAVE_API_KEY`                    | `provider=brave`  | Brave Search API key.                                                                                       |
| `OLLAMA_URL`                       | optional          | Base URL of a local Ollama instance (default: `http://localhost:11434`).                                    |
| `OLLAMA_MODEL`                     | optional          | Model used by `web_ask` (default: `llama3`).                                                                |
| `WEB_FETCH_FALLBACK`               | optional          | Set to `false` to disable the Jina AI Reader / Wayback Machine fallback for `web_fetch` (default: enabled). |

See [Environment Variables](https://dragoscirjan.github.io/mcp-searchable/reference/environment-variables/) and [LLM Setup](https://dragoscirjan.github.io/mcp-searchable/getting-started/llm-setup/) for full details.

## Documentation

- [Installation](https://dragoscirjan.github.io/mcp-searchable/getting-started/installation/)
- [Setup with LLMs](https://dragoscirjan.github.io/mcp-searchable/getting-started/llm-setup/)
- [Usage guide](https://dragoscirjan.github.io/mcp-searchable/guide/usage/)
- [MCP Tools reference](https://dragoscirjan.github.io/mcp-searchable/reference/tools/)
- [Changelog](https://dragoscirjan.github.io/mcp-searchable/project/changelog/)

## Contributing

Want to build, test, or contribute to `mcp-searchable` itself? See [CONTRIBUTING.md](CONTRIBUTING.md) for the developer setup, project structure, and quality gates.

## License

MIT © [Dragos Cirjan](https://github.com/dragoscirjan)

## Support

- [Report Issues](https://github.com/dragoscirjan/mcp-searchable/issues)
- [Read the Docs](https://dragoscirjan.github.io/mcp-searchable/)
- [Star on GitHub](https://github.com/dragoscirjan/mcp-searchable)
