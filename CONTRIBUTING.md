# Contributing

Thanks for considering a contribution to EvalForge AI.

## Development Setup

```bash
pnpm install
pnpm dev
```

Before opening a pull request, run:

```bash
pnpm test
pnpm typecheck
pnpm build
```

## Contribution Guidelines

- Keep fixture metrics clearly labeled as demo or simulated.
- Do not add secrets, real customer data, or private prompt datasets.
- Keep changes focused and include tests for evaluation behavior.
- Update docs when changing architecture, data contracts, or limitations.
- Avoid fabricated adoption, benchmark, or model-quality claims.

## Pull Request Checklist

- Tests pass locally.
- TypeScript typecheck passes.
- Build passes.
- README and docs remain truthful about prototype status.
- New demo data is synthetic and disclosed.
