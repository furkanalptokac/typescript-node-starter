# TypeScript Node Starter

[![CI](https://github.com/furkanalptokac/typescript-node-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/furkanalptokac/typescript-node-starter/actions/workflows/ci.yml)
[![Node.js 26 LTS](https://img.shields.io/badge/Node.js-26_LTS-417E38)](https://nodejs.org/en/download)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178C6)](https://www.typescriptlang.org/)
[![License MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A small, framework-independent starter for Node.js applications, scripts, and workers. Run TypeScript directly during development and ship plain ESM JavaScript. The starter has **zero runtime dependencies**.

## Quick start

Create a repository from this template and clone it. In the project directory, use Node.js 26 LTS and pnpm 12. The exact versions are in [`.nvmrc`](.nvmrc) and [`package.json`](package.json).

```sh
nvm install
npm install --global pnpm@12
pnpm install
pnpm dev
```

Skip the first two commands if you already have the tools installed. If you use another Node.js version manager, select the version in `.nvmrc` instead of running `nvm install`.

The example prints `Hello, TypeScript.` and waits for changes. Edit [`src/greeting.ts`](src/greeting.ts) to see Node restart. Press Ctrl+C to stop.

## Make it your own

Run `pnpm setup:project` in a fresh Git checkout. Enter a package name, description, author, and optional GitHub repository (`owner/name`). The script sets the initial version to `0.1.0`, updates the README and CI badge, and leaves your Git remote unchanged.

You can keep the example or replace it with an empty entry point and reset `.env.example`. The script checks for uncommitted changes before removing the example. It can also remove its own file and command. Run `pnpm verify` afterward.

## Environment

`pnpm dev` and `pnpm start` use Node's built-in `--env-file-if-exists=.env`. The file is optional. Copy [`.env.example`](.env.example) to `.env` for local overrides. Existing environment variables take precedence. Keep secrets out of the example file.

## Project layout

```text
src/
  index.ts             Application entry point
  greeting.ts          Example application logic
test/
  greeting.test.ts     Example unit test
  biome.test.ts        Biome plugin regression tests
  imports.test.ts      Source alias resolution
tsconfig.json          Strict type checks for source, tests, and Vitest config
tsconfig.build.json    Production compilation from src/ to dist/
vitest.config.ts       Test coverage settings
biome.json             Linting, formatting, and import organization
lefthook.yml           Local Git hooks
.github/
  workflows/ci.yml     Pull request and main branch checks
  dependabot.yml       Weekly dependency updates
```

## Commands

| Command              | Purpose                                            |
| -------------------- | -------------------------------------------------- |
| `pnpm dev`           | Run the TypeScript entry point in watch mode       |
| `pnpm verify`        | Run all checks, test coverage, and the build       |
| `pnpm typecheck`     | Check types without emitting files                 |
| `pnpm lint`          | Check lint rules and formatting                    |
| `pnpm format`        | Format files in place                              |
| `pnpm check`         | Check lint rules, formatting, and import order     |
| `pnpm fix`           | Apply formatting and safe Biome fixes              |
| `pnpm knip`          | Find unused files, exports, and dependencies       |
| `pnpm test`          | Run the test suite once                            |
| `pnpm test:watch`    | Rerun affected tests during development            |
| `pnpm test:coverage` | Run tests with V8 coverage                         |
| `pnpm clean`         | Remove `dist/`                                     |
| `pnpm build`         | Clean and compile the application with source maps |
| `pnpm start`         | Run the compiled application                       |

## Writing TypeScript

The [local Biome plugin](biome/formatting.js) flags excess blank lines, missing semicolons on common statements, and unnecessary double quotes while you type in an editor with Biome support.

Biome uses two spaces, an 80-column print width, single quotes, semicolons, spaces inside object braces, and ES5 trailing commas. Run `pnpm lint` to check formatting and lint rules or `pnpm format` to format files. Unused imports, variables and parameters, explicit `any`, `var`, and `@ts-ignore` are errors. Prefix intentionally unused parameters with `_`. Console output is allowed.

Node runs [erasable TypeScript](https://nodejs.org/api/typescript.html) in development. It strips types without reading `tsconfig.json` or checking types. Run `pnpm typecheck` to catch type errors. The compiler enforces `erasableSyntaxOnly` so features that require JavaScript generation, such as enums and constructor parameter properties, fail the check.

Use `#src/` without a file extension for imports from `src/`. Node resolves the same specifier to TypeScript in development and to JavaScript in `dist/` after a build. For one-off source runs, use `node --conditions=development src/index.ts`. Relative imports still need explicit `.ts` extensions. Use `import type` for types.

```ts
import { greeting } from '#src/greeting';
```

## Testing and Git hooks

Keep entry point side effects in `src/index.ts` and import application logic directly in tests. Vitest measures coverage for TypeScript files in `src/` except the entry point. Verification checks the syntax of the compiled entry point without starting the application, so servers and workers can run indefinitely outside CI.

In a local Git checkout, `pnpm install` sets up Lefthook automatically. Pre-commit checks staged files with Biome. Pre-push runs type checking and tests in parallel. Run `pnpm exec lefthook install` to reinstall the hooks if needed.

## Build and run

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Deploy `dist/` and `package.json` together and run `node --enable-source-maps dist/index.js` on Node.js 26. If you add runtime dependencies, install them in the deployment environment as well.

## Continuous integration

GitHub Actions runs a frozen install and `pnpm verify` on Linux, macOS, and Windows for pull requests and pushes to `main`. The workflow also supports manual runs.

Dependabot checks pnpm packages and GitHub Actions weekly, grouping minor and patch upgrades. Deployment is left to the project.

## License

[MIT](LICENSE)
