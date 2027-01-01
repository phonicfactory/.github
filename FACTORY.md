# Phonic Factory Engineering Standard (v0.1)

The shared engineering contract for every repository under `github.com/phonicfactory`. A repo's own `CLAUDE.md` covers its architecture, commands and any exceptions. Where the two disagree, the repo's file wins, and it should say why.

Read [PHILOSOPHY.md](PHILOSOPHY.md) for why these products exist. [ARCHITECTURE.md](ARCHITECTURE.md) is a draft of how they fit together, and what's undecided.

## 1. Standard stack

- **Language:** strict TypeScript, ESM first. New published libraries ship both ESM and CommonJS.
- **Runtime:** Cloudflare Workers, D1, R2, Durable Objects and Workers AI. Don't assume Node-only crypto or networking in Worker packages.
- **Web:** Hono for APIs and brokers. Astro for marketing sites and docs. Vite/React or Next.js for interactive apps. Expo for mobile.
- **Validation and quality:** Zod wherever outside data enters. Vitest for tests. `knip` for dead code where it's enabled.

### Toolchain

| Tool | Version | Declared in |
| :--- | :--- | :--- |
| Node | 26.15.1 | `.nvmrc` (and `volta`, where present) |
| npm | 12.2.3 | `packageManager` in the root `package.json` |

- Every repo pins the same exact versions. Raise them everywhere together.
- Published packages may support older Node versions than the one we build with. Their `engines` field states what they support, currently `>=22` where declared.
- EAS mobile builds choose their own Node version in `eas.json`.

## 2. Checks

- **CI only calls `verify`. Checks never live in workflow files.** Every repo has an `npm run verify` that runs its core checks and needs no credentials. The same command runs on a laptop, on GitHub Actions, and later on Cloudflare.
- Checks that need more than the code, such as browser tests, container builds or a comparison with the main branch, stay in separate CI steps or jobs.
- **The reuse check warns when a pull request adds something the factory already has.** It looks only at added lines, for the patterns in [`actions/reuse-check/known.mjs`](actions/reuse-check/known.mjs), and never fails a build. It can't spot a new idea written twice, so the index still matters. To keep a line on purpose, put `reuse-ok:` and the reason in a comment above it.
- Pin third-party GitHub Actions to a commit SHA, and shared Phonic Factory workflows to a major version tag such as `@v1`.
- Rulesets match required checks by name. Renaming a CI job means updating the ruleset at the same time, or nothing can merge.

### Updates

- Every repo has the same `.github/dependabot.yml` setup: weekly grouped updates, after a 7-day wait so a broken or hijacked release is usually caught first. Security fixes don't wait.
- Nothing merges by itself. Merging can deploy a live app.
- Raise major versions of shared tools (Node, npm, TypeScript) in every repo together.
- When something pins a vulnerable package, use a narrow `overrides` entry with a `//overrides.<name>` note saying when to remove it.

## 3. Names

- **NSIDs:** shared primitives use `com.phonicfactory.<service>.*`. Antiphony and the products keep their own roots: `dev.antiphony.*`, `audio.voxpop.*`, `app.bardcast.*` and `app.kinship.*`. Define each root once in code.
- **npm:** published packages use the `@phonicfactory` scope, including `@phonicfactory/antiphony-*`. Antiphony's package scope and its NSIDs are separate decisions: its NSIDs, domain and service stay its own.
- Never unpublish a package that moved. Use `npm deprecate` and point to the new name.

## 4. Security and privacy

- Service-to-service XRPC calls use AT Protocol service-auth tokens and an explicit allowlist of caller DIDs. An empty allowlist **denies everyone**.
- Shared services store as little personal data as possible. Bouncer stores DIDs and opaque references, never contact details. Switchboard stores people's phone numbers as keyed hashes, never as plain text.
- Never log phone numbers, tokens or other secrets.

## 5. Architecture

- Keep domain logic separate from vendor SDKs, behind ports with swappable adapters. Ship in-memory or stub adapters so type checks and tests pass with no credentials.
- Products use the shared machinery (PF-01 to PF-04) for auth, access policy, telephony and audio. Don't build a second copy inside a product.
- **Look in [FACTORY-INDEX.md](FACTORY-INDEX.md) before writing anything about accounts, spaces, audio or phones.** It says what each repo has, and what's been written more than once.
- Publishing a package, or moving shared code into one, updates the index in the same week.

## 6. Working with agents

**Unattended (cloud CI)**
- Runs fixed checks that give the same answer every time, on every pull request and every push to the main branch.
- Any AI step uses Workers AI, or a spend-capped API key through Cloudflare AI Gateway. Never put a personal Claude or Antigravity subscription login in unattended CI.

**Supervised (local)**
- Features, refactors and specs happen locally with a person in the loop.
- Agents read this file and the repo's `CLAUDE.md` before editing, and leave `npm run verify` passing.

## 7. Releasing

- Publish npm packages only from GitHub Actions, using npm Trusted Publishing. Store no npm tokens.
- A brand-new package name needs one manual `npm publish --access public` before its Trusted Publisher can be set up.
- Publishing is tied to each repo's workflow filename. Renaming a release workflow breaks publishing until npm's settings match.

## 8. Licensing

Code is MIT licensed. A product with its own brand also has a `TRADEMARKS.md` that keeps the name and logo separate from the code license.

## Shared CI

```yaml
# .github/workflows/ci.yml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  ci:
    uses: phonicfactory/.github/.github/workflows/verify.yml@v1
```

A repo with its own jobs can use only the setup step, after `actions/checkout`:

```yaml
- uses: phonicfactory/.github/actions/setup-node@v1
```

The shared workflow includes the reuse check. A repo with its own jobs adds it to one of them, and sets `fetch-depth: 2` (or `0`) on `actions/checkout`:

```yaml
- uses: phonicfactory/.github/actions/reuse-check@v1
```
