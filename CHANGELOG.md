# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 1.1.0 (2026-07-09)

### Features

* fall back to Jina AI Reader and Wayback Machine when direct web_fetch fails ([#16](https://github.com/dragoscirjan/mcp-searchable/issues/16)) ([d9542f2](https://github.com/dragoscirjan/mcp-searchable/commit/d9542f2c05488cb4304d549c2ca13b57c06197b1))

### Bug Fixes

* resolve tooling regressions from dependabot bumps (jscpd v5, vitest 4.1) ([933e862](https://github.com/dragoscirjan/mcp-searchable/commit/933e862757f3106612e1dd35e00bce99d9816671)), closes [#15](https://github.com/dragoscirjan/mcp-searchable/issues/15) [#15](https://github.com/dragoscirjan/mcp-searchable/issues/15) [#14](https://github.com/dragoscirjan/mcp-searchable/issues/14) [#15](https://github.com/dragoscirjan/mcp-searchable/issues/15)

## 1.0.4 (2026-05-16)

### Bug Fixes

- update project references and npm publish path ([7872f64](https://github.com/dragoscirjan/mcp-searchable/commit/7872f649fe2f7fb31579ad3eca32c320b4aca712))

## 1.0.3 (2026-05-16)

### Bug Fixes

- adapted module name to propper value ([382b0c2](https://github.com/dragoscirjan/mcp-searchable/commit/382b0c21b80ca9217597bb2a32bff869d9c55743))

## 1.0.2 (2026-05-16)

### Bug Fixes

- fixed npm publish ([db0a0eb](https://github.com/dragoscirjan/mcp-searchable/commit/db0a0eb8cf11cea0c60ed85ccc11a1db37787df6))

## 1.0.1 (2026-05-16)

### Bug Fixes

- first release? ([0d86d8e](https://github.com/dragoscirjan/mcp-searchable/commit/0d86d8e72bb86469e7fc4ecb12e286c3913371ea))

## 1.3.1 (2026-01-03)

### Bug Fixes

- updated readme ([d13978f](https://github.com/dragoscirjan/mcp-searchable/commit/d13978f4bdba9cdd1b375f2b99ba8c3cf05d1154))

## 1.3.0 (2025-12-30)

### Features

- **typescript:** refactor Taskfile into modular includes structure ([2da4d66](https://github.com/dragoscirjan/mcp-searchable/commit/2da4d66197ad2bff732194dce2c2044b305f2510))

## 1.2.0 (2025-12-21)

### Features

- sync Python/PowerShell/Shell tooling from generic template ([baa8e07](https://github.com/dragoscirjan/mcp-searchable/commit/baa8e07ad20e61eafcdc11340cd71fd263bfe459))

## 1.1.1 (2025-12-20)

### Bug Fixes

- sort all config files alphabetically for consistency and maintainability ([a473251](https://github.com/dragoscirjan/mcp-searchable/commit/a473251a8b7cd96e1fc31554eca88f8ecbd2d624))

## 1.1.0 (2025-12-19)

### Features

- align workflows with generic template, fix npx bootstrap installer ([8e2c30e](https://github.com/dragoscirjan/mcp-searchable/commit/8e2c30ee78cf5b24864ef59f86f4cea6e37dd88c))

## 1.0.1 (2025-11-23)

### Bug Fixes

- sync from javascript template ([73ee0fb](https://github.com/dragoscirjan/mcp-searchable/commit/73ee0fb4396d0f7c8061ee830b0fd0e4e1d2e6d8))

## [1.0.0] - 2025-09-08

### Added

- Initial JavaScript Bootstrap Template project
- ESM module support with Node.js 18+
- Comprehensive testing setup with Vitest
- Code quality tools (ESLint, Prettier)
- Copy/paste detection with JSCPD
- License compliance checking
- Git hooks with Husky and lint-staged
- Multi-target build system (ESM, CommonJS, IIFE, Browser) with esbuild
- Import maps example for native browser ESM support
- TDD examples with `hello('World')` function
- Complete documentation and API reference
- GitHub Actions CI/CD workflow
- JSDoc documentation standards

### Features

- `@templ-project/eslint` integration
- `@templ-project/prettier` integration
- `@templ-project/vitest` integration
- Modern JavaScript (ES2022) support
- Comprehensive test coverage
- Pre-commit validation hooks
- Build automation
- Clean code practices demonstration

### Configuration

- ESLint configuration following Google JavaScript Style Guide
- Prettier formatting with consistent style
- Vitest testing with coverage reporting
- JSCPD duplicate code detection
- esbuild bundling for multiple distribution formats
- Package.json with comprehensive scripts

### Documentation

- Complete README with quick start guide
- API documentation with JSDoc
- Contributing guidelines
- Troubleshooting section
- License information (MIT)

[1.0.0]: https://github.com/dragoscirjan/mcp-searchable/releases/tag/v1.0.0
