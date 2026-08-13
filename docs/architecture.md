# EvalForge AI Architecture

EvalForge AI is intentionally small: the prototype demonstrates a complete local evaluation loop without pretending to be a production platform.

```mermaid
flowchart TD
  P[PromptVersion fixtures] --> S[Evaluation suite]
  D[DatasetScenario fixtures] --> S
  S --> M[Deterministic mock provider]
  M --> R[Rubric grader]
  R --> C[Comparison summaries]
  R --> F[Failure rows]
  F --> X[Token diff builder]
  C --> U[Workbench UI]
  X --> U
```

## Data Flow

1. `fixtures/eval-scenarios.ts` defines synthetic prompt versions and dataset scenarios.
2. `lib/mock-provider.ts` maps each prompt/scenario pair to a deterministic fixture response.
3. `lib/evaluation.ts` applies phrase-based required, forbidden, and length checks.
4. `lib/diff.ts` creates token-level diffs for failed rows.
5. `components/EvaluationWorkbench.tsx` renders comparison summaries, fixture metrics, selected failures, and rubric details.

## Determinism

The mock provider uses scripted fixture outputs and a deterministic hash to derive simulated latency and cost. This makes the UI, tests, and build reproducible without network calls or provider keys.

## Metric Disclosure

Every latency and cost field is named with a `Simulated` suffix and carries the `DEMO / SIMULATED` disclosure. The UI repeats the same disclosure near summaries and table rows.

## Extension Points

Future production work would likely add:

- Provider adapter interfaces.
- Dataset import and validation.
- Persistent evaluation run history.
- Semantic and model-graded rubric checks.
- Authentication and project-level access control.
- Exportable reports for release review.

## Current Non-Goals

- Claiming real model quality.
- Measuring actual latency or cost.
- Handling private datasets.
- Serving as a multi-tenant SaaS product.
