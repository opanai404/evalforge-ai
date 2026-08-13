# EvalForge AI

EvalForge AI is a working prototype of an AI prompt evaluation workbench. It compares prompt versions against deterministic synthetic fixtures, applies pass/fail rubric checks, labels simulated latency/cost metrics, and exposes a failure diff UI for investigating what a prompt missed.

This repository does not call an AI provider and does not require an API key. Every provider response, latency value, and cost value is generated from local demo fixtures.

## Status

- Working prototype, not a production evaluation platform.
- Deterministic mock provider only.
- Demo dataset only. No real users, customers, benchmarks, or adoption claims are included.
- Latency and cost numbers are fixture-generated and marked `DEMO / SIMULATED` in code and UI.

## Stack

- Next.js 16.3.0 with App Router
- React 19.2.8
- TypeScript 7.0.2
- Tailwind CSS 4.3.3
- Vitest 4.1.10
- pnpm

## Quickstart

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Verification

The following commands are intended for local and CI verification:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm typecheck
pnpm build
```

Verified locally on 2026-08-13 with Node v25.8.0 and pnpm v11.19.0:

- `pnpm install --frozen-lockfile`: passed, lockfile already up to date.
- `pnpm test`: passed, 1 test file and 4 tests.
- `pnpm typecheck`: passed with `tsc --noEmit`.
- `pnpm build`: passed with Next.js 16.3.0 and Turbopack.
- No lint script is currently defined.

## Architecture

```mermaid
flowchart LR
  A[Prompt versions] --> C[Evaluation engine]
  B[Demo dataset fixtures] --> C
  C --> D[Deterministic mock provider]
  D --> E[Rubric grader]
  E --> F[Prompt comparison summary]
  E --> G[Failure diff builder]
  F --> H[Next.js workbench UI]
  G --> H
```

## Repository Layout

```text
app/                  Next.js App Router entrypoints and global styles
components/           Workbench UI
fixtures/             Synthetic prompt and dataset fixtures
lib/                  Deterministic provider, rubric grader, diff builder, types
tests/                Vitest coverage for core evaluation behavior
docs/                 Architecture notes
assets/               Static project preview
.github/workflows/    CI workflow
```

## Demo Data Disclosure

The fixtures in `fixtures/eval-scenarios.ts` are synthetic examples. They are designed to demonstrate evaluation mechanics, not to represent live model quality. All latency and cost values are simulated local outputs and should not be used for vendor comparisons, capacity planning, procurement, or performance claims.

## Limitations

- No real model provider adapters.
- No persistence layer, authentication, workspace sharing, or dataset upload flow.
- Rubric grading is phrase-based and intentionally simple.
- Failure diff is token-based and meant for inspection, not semantic scoring.
- Fixture metrics are deterministic demo values, not measured latency or billing.

## License

Apache-2.0. See [LICENSE](./LICENSE).
