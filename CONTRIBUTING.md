# Contributing to mcp-searchable

We love your input! We want to make contributing to this project as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## Development Process

We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

## Pull Requests

Pull requests are the best way to propose changes to the codebase. We actively welcome your pull requests:

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes.
5. Make sure your code lints.
6. Issue that pull request!

## Requirements

- [mise](https://mise.jdx.dev/) - Tool version management (installs everything else)

**Automatically installed via mise:**

- Node.js 22+
- Python 3.11+ (for helper scripts / docs)
- ShellCheck (shell script linting)
- PowerShell Core (cross-platform PowerShell)

## Development Setup

```bash
# Install mise (if not already installed)
# Linux/macOS:
curl https://mise.run | sh

# Windows (PowerShell):
winget install jdx.mise
# or: choco install mise

# Clone your fork
git clone https://github.com/yourusername/mcp-searchable.git
cd mcp-searchable

# Install all dependencies (mise + npm)
mise run deps:sync
# or plain npm:
npm install

# Set up git hooks
npm run prepare

# Configure environment (optional, for search providers / Ollama)
cp .env.example .env

# Run tests to ensure everything works
npm test

# Build the project
npm run build

# Verify full setup
mise run validate
# or: npm run validate
```

## Project Structure

```text
├── .github/
│   └── workflows/         # CI/CD pipelines
├── .husky/                # Git hooks
├── .scripts/              # Build/lint helper scripts
├── src/
│   ├── index.ts           # MCP server entry point (tool registration)
│   └── lib/
│       ├── web-search.ts      # Search providers (DuckDuckGo, Google, Bing, Brave)
│       ├── web-search.spec.ts
│       ├── web-fetch.ts       # URL fetch + Readability/Turndown extraction
│       ├── web-fetch.spec.ts
│       ├── storage.ts         # SQLite + FTS5 storage (stash/grep)
│       ├── storage.spec.ts
│       ├── web-ask.ts         # Ollama-backed RAG Q&A
│       └── web-ask.spec.ts
├── dist/                  # Build output (gitignored)
├── docs/                  # MkDocs source pages
├── mise.toml               # Configuration and tasks
├── .mise.toml               # Tool versions & hooks
├── package.json            # Node.js dependencies
├── tsconfig.json            # TypeScript configuration
├── vitest.config.ts          # Test configuration
├── eslint.config.mjs         # ESLint configuration
├── prettier.config.mjs        # Prettier configuration
└── mkdocs.yml               # MkDocs configuration
```

## Common Commands

### Using npm

```bash
npm start              # Run the server (via node)
npm test               # Run tests
npm run test:coverage  # Run tests with coverage
npm run lint           # Lint and auto-fix
npm run format         # Format code with Prettier
npm run build          # Build for production
npm run docs           # Build MkDocs site (strict)
npm run validate       # Run all quality checks
```

### Using mise tasks (Recommended)

```bash
mise run run              # Run the server (via node)
mise run format            # Format all code (Prettier)
mise run format:check      # Check formatting without fixing
mise run lint              # Lint all code (ESLint + TypeScript)
mise run lint:check        # Check all without fixing
mise run duplicate-check   # Check for duplicate code
mise run docs              # Build MkDocs site (strict)
mise run docs:serve        # Serve documentation locally
mise run deps:sync         # Install all dependencies (mise, npm)
mise run deps:refresh      # Update all dependencies
mise run deps:clean        # Remove all dependencies
```

## Building

The project uses a type-check + bundle build process:

1. **tsc** - Type-checks and emits the ESM build (`dist/index.js`, `dist/index.d.ts`)

```bash
npm run build
```

Outputs:

- `dist/index.js` - Node.js ESM build artifact (also the `bin` entry point)
- `dist/index.d.ts` - TypeScript declaration file

## Testing

Tests are co-located with source files using the `.spec.ts` suffix:

```typescript
// src/lib/storage.spec.ts
import { describe, it, expect } from "vitest";
import { WebStorage } from "./storage.js";

describe("WebStorage", () => {
  it("stashes and retrieves a page", () => {
    // Test implementation
  });
});
```

Run tests:

```bash
npm run test                # Run all tests
npm run test:coverage       # Run with coverage report
npm run test:watch          # Watch mode
```

### Test Categories

1. **Unit Tests**: Test individual functions/classes in isolation (search providers, fetcher, storage, ask provider)
2. **Edge Cases**: Test boundary conditions (empty results, malformed content)
3. **Error Cases**: Test error handling (network failures, unsupported content types, FTS5 syntax errors)

### Coverage Goals

- Aim for 90%+ test coverage
- All new functions should have tests
- Critical paths (tool handlers, storage sync triggers) must be tested

## Code Quality

We use several tools to maintain code quality:

### ESLint

- TypeScript-aware linting
- Run: `npm run lint` (auto-fix) or `npm run lint:check` (check only)

### TypeScript

- Type check: `npm run typecheck`
- Build: `npm run build`

### Prettier

- Consistent code formatting
- Run: `npm run format`
- Check: `npm run format:check`

### Duplicate Detection

- [jscpd](https://github.com/kucherenko/jscpd) copy-paste detector
- Run: `npm run duplicate-check`
- Config: `.jscpd.json`

### Pre-commit Hooks

Every commit is validated with [Husky](https://typicode.github.io/husky/) + [lint-staged](https://github.com/okonet/lint-staged):

- **Pre-commit**: Formats and lints staged files, then runs `duplicate-check`, `license-check`, and `npm audit`
- **Pre-push**: Runs full test suite

Configure hooks in:

- `.husky/pre-commit` - Hook script
- `.lintstagedrc.yml` - File patterns and commands

## Quality Gates

Before submitting a PR, ensure:

```bash
npm run validate
```

This runs (in order): `format`, `lint`, `duplicate-check`, `test`.

## Configuration Files

All configuration uses shared packages for consistency:

| File                  | Purpose                                               |
| --------------------- | ----------------------------------------------------- |
| `.mise.toml`          | Tool versions (Node, Python, ShellCheck)              |
| `mise.toml`           | Task definitions                                      |
| `tsconfig.json`       | TypeScript config (extends `@templ-project/tsconfig`) |
| `eslint.config.mjs`   | ESLint config (uses `@templ-project/eslint`)          |
| `prettier.config.mjs` | Prettier config (uses `@templ-project/prettier`)      |
| `vitest.config.ts`    | Vitest test configuration                             |
| `mkdocs.yml`          | MkDocs site navigation and theme settings             |
| `.jscpd.json`         | Duplicate detection settings                          |
| `.licensee.json`      | License compliance settings                           |

## Documentation

### TypeScript + TSDoc Comments

All functions should have TypeScript types and TSDoc comments:

````typescript
/**
 * Brief description of the function
 *
 * @param name - Description of parameter
 * @returns Description of return value
 * @throws Error when error conditions occur
 *
 * @example
 * ```typescript
 * const result = myFunction('example');
 * console.log(result); // Expected output
 * ```
 */
function myFunction(name: string): string {
  // Implementation
}
````

### Generating Documentation

The documentation site is built with MkDocs from the `docs/` folder:

```bash
npm run docs
```

This builds the MkDocs site with strict checks and generates output in `site/`. Serve it locally with `mise run docs:serve`.

### README Updates

- Update `README.md` if you change user-facing behavior (tools, configuration, install steps)
- Update `docs/` pages if you change tool schemas or environment variables
- Include examples for new features

## Naming Conventions

### Files

- Use kebab-case for file names: `my-module.ts`
- Test files: `my-module.spec.ts`
- Config files: `my-config.config.js` or `.mjs`

### Functions

- Use camelCase: `myFunction()`
- Be descriptive: `calculateTotalPrice()` vs `calc()`

### Variables

- Use camelCase: `myVariable`
- Constants: `UPPER_SNAKE_CASE` or `camelCase` for module-scoped

### Classes

- Use PascalCase: `MyClass`

## CI/CD Pipeline

The GitHub Actions pipeline runs on **Linux, macOS, and Windows**:

| Workflow         | Trigger                 | Jobs                               |
| ---------------- | ----------------------- | ---------------------------------- |
| `ci.yml`         | Push/PR to main/develop | Matrix orchestrator                |
| `ci.quality.yml` | Called by `ci.yml`      | lint, test, build, duplicate-check |
| `ci.version.yml` | Push to main            | Semantic version bump              |
| `ci.release.yml` | After version bump      | Create GitHub release              |

CI runs additional checks beyond pre-commit hooks:

- Test coverage
- Duplicate code detection
- License compliance

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: fix bug description
docs: update documentation
style: formatting changes
refactor: code refactoring
test: add or update tests
chore: maintenance tasks
```

Examples:

```
feat: add pagination support to web_search
fix: handle empty query in web_grep
docs: update tool reference for web_ask
test: add edge case tests for web-fetch content-type handling
```

## Issue Reporting

### Bug Reports

Include:

- Node.js version
- npm version
- Steps to reproduce
- Expected behavior
- Actual behavior
- Error messages

### Feature Requests

Include:

- Use case description
- Proposed API/interface
- Benefits to users
- Implementation considerations

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to open an issue or reach out to the maintainers!

---

Thank you for contributing! 🎉
