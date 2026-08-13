"use client";

import { useMemo, useState } from "react";
import { datasetScenarios, demoDisclosure, promptVersions } from "@/fixtures/eval-scenarios";
import { buildFailureDiff } from "@/lib/diff";
import { evaluateSuite } from "@/lib/evaluation";
import type { DiffToken, EvaluationRow } from "@/lib/types";

const suite = evaluateSuite(promptVersions, datasetScenarios);
const initialPromptId = suite.bestPromptVersionId;
const initialFailureId = suite.rows.find((row) => !row.passed)?.id ?? suite.rows[0]?.id;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 5,
    maximumFractionDigits: 5
  }).format(value);
}

function StatusBadge({ passed }: { passed: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-[6px] border px-2 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] ${
        passed ? "status-pass" : "status-fail"
      }`}
    >
      {passed ? "Pass" : "Fail"}
    </span>
  );
}

function renderDiff(tokens: DiffToken[], emptyLabel: string) {
  if (tokens.length === 0) {
    return <span className="text-[var(--text-subtle)]">{emptyLabel}</span>;
  }

  return tokens.map((token, index) => (
    <span
      className={`diff-token diff-token-${token.status}`}
      key={`${token.value}-${index}`}
    >
      {token.value}
      {index === tokens.length - 1 ? "" : " "}
    </span>
  ));
}

function ResultRowButton({
  row,
  selected,
  onSelect
}: {
  row: EvaluationRow;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className={`grid w-full grid-cols-[1fr_auto] gap-3 rounded-[8px] border p-3 text-left transition hover:border-[var(--line-strong)] ${
        selected
          ? "border-[var(--accent)] bg-[oklch(79%_0.14_185_/_10%)]"
          : "border-[var(--line)] bg-[oklch(17%_0.03_248_/_60%)]"
      }`}
      onClick={onSelect}
      type="button"
    >
      <span>
        <span className="block text-sm font-semibold text-[var(--text)]">{row.scenarioTitle}</span>
        <span className="mt-1 block text-xs text-[var(--text-subtle)]">{row.promptName}</span>
      </span>
      <StatusBadge passed={row.passed} />
    </button>
  );
}

export default function EvaluationWorkbench() {
  const [activePromptId, setActivePromptId] = useState(initialPromptId);
  const [selectedFailureId, setSelectedFailureId] = useState(initialFailureId);
  const activePrompt = promptVersions.find((prompt) => prompt.id === activePromptId) ?? promptVersions[0];
  const activeSummary = suite.summaries.find((summary) => summary.promptVersionId === activePrompt.id);
  const rowsForActivePrompt = suite.rows.filter((row) => row.promptVersionId === activePrompt.id);
  const failureRows = suite.rows.filter((row) => !row.passed);
  const selectedFailure =
    failureRows.find((row) => row.id === selectedFailureId) ?? failureRows[0] ?? suite.rows[0];
  const selectedDiff = useMemo(
    () => buildFailureDiff(selectedFailure.expected, selectedFailure.actual),
    [selectedFailure.actual, selectedFailure.expected]
  );

  return (
    <main className="instrument-grid min-h-screen px-4 py-5 text-[var(--text)] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <header className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="panel overflow-hidden p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              <span>EvalForge AI</span>
              <span className="rounded-[6px] border border-[var(--line-strong)] px-2 py-1 text-[0.65rem] text-[var(--text-muted)]">
                Working prototype
              </span>
              <span className="rounded-[6px] border border-[oklch(82%_0.16_82_/_45%)] bg-[oklch(82%_0.16_82_/_10%)] px-2 py-1 text-[0.65rem] text-[var(--warning)]">
                DEMO / SIMULATED
              </span>
            </div>
            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_15rem]">
              <div>
                <h1 className="max-w-3xl text-4xl font-semibold leading-[1.02] text-[var(--text)] sm:text-5xl lg:text-6xl">
                  Prompt evaluation bench for deterministic release checks.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--text-muted)]">
                  Compare prompt versions against synthetic fixtures, score pass/fail rubric coverage,
                  and inspect failure diffs without an API key.
                </p>
              </div>
              <div className="metric-panel grid content-between gap-4 p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                    Best fixture run
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[var(--accent)]">
                    {suite.summaries.find((summary) => summary.promptVersionId === suite.bestPromptVersionId)
                      ?.promptName ?? "No result"}
                  </p>
                </div>
                <p className="text-xs leading-5 text-[var(--text-subtle)]">{demoDisclosure}</p>
              </div>
            </div>
          </section>

          <section className="panel grid gap-3 p-5 sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Prompt versions
            </h2>
            <div className="grid gap-2">
              {promptVersions.map((prompt) => (
                <button
                  aria-pressed={activePromptId === prompt.id}
                  className={`rounded-[8px] border p-3 text-left transition hover:border-[var(--line-strong)] ${
                    activePromptId === prompt.id
                      ? "border-[var(--accent)] bg-[oklch(79%_0.14_185_/_10%)]"
                      : "border-[var(--line)] bg-[oklch(17%_0.03_248_/_55%)]"
                  }`}
                  key={prompt.id}
                  onClick={() => setActivePromptId(prompt.id)}
                  type="button"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{prompt.name}</span>
                    <span className="rounded-[6px] border border-[var(--line)] px-2 py-1 text-[0.68rem] uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                      {prompt.label}
                    </span>
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-[var(--text-muted)]">
                    {prompt.description}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {suite.summaries.map((summary) => (
            <article className="metric-panel p-4" key={summary.promptVersionId}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                    {summary.label}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">{summary.promptName}</h2>
                </div>
                <span className="rounded-[6px] bg-[oklch(79%_0.14_185_/_12%)] px-2 py-1 text-xs text-[var(--accent)]">
                  {summary.passRate}%
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-[var(--text-subtle)]">Pass</dt>
                  <dd className="mt-1 font-semibold text-[var(--success)]">{summary.passCount}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-subtle)]">Fail</dt>
                  <dd className="mt-1 font-semibold text-[var(--danger)]">{summary.failCount}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-subtle)]">Score</dt>
                  <dd className="mt-1 font-semibold">{summary.averageScore}</dd>
                </div>
              </dl>
              <p className="mt-4 text-xs text-[var(--text-subtle)]">
                {summary.averageLatencyMsSimulated} ms avg, {formatCurrency(summary.totalCostUsdSimulated)} total.
                <span className="ml-1 text-[var(--warning)]">SIMULATED</span>
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
          <article className="panel overflow-hidden">
            <div className="border-b border-[var(--line)] p-4 sm:p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                Active prompt
              </p>
              <h2 className="mt-1 text-2xl font-semibold">{activePrompt.name}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{activePrompt.changeNote}</p>
            </div>
            <div className="grid gap-3 p-4 sm:p-5">
              {activeSummary ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-[8px] border border-[var(--line)] p-3">
                    <p className="text-xs text-[var(--text-subtle)]">Pass rate</p>
                    <p className="mt-1 text-xl font-semibold">{activeSummary.passRate}%</p>
                  </div>
                  <div className="rounded-[8px] border border-[var(--line)] p-3">
                    <p className="text-xs text-[var(--text-subtle)]">Avg score</p>
                    <p className="mt-1 text-xl font-semibold">{activeSummary.averageScore}</p>
                  </div>
                  <div className="rounded-[8px] border border-[var(--line)] p-3">
                    <p className="text-xs text-[var(--text-subtle)]">Latency</p>
                    <p className="mt-1 text-xl font-semibold">
                      {activeSummary.averageLatencyMsSimulated}
                      <span className="text-xs text-[var(--warning)]"> ms</span>
                    </p>
                  </div>
                  <div className="rounded-[8px] border border-[var(--line)] p-3">
                    <p className="text-xs text-[var(--text-subtle)]">Cost</p>
                    <p className="mt-1 text-xl font-semibold">{formatCurrency(activeSummary.totalCostUsdSimulated)}</p>
                  </div>
                </div>
              ) : null}

              <div className="overflow-x-auto rounded-[8px] border border-[var(--line)]">
                <table className="min-w-full divide-y divide-[var(--line)] text-sm">
                  <thead className="bg-[oklch(17%_0.03_248_/_78%)] text-left text-xs uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                    <tr>
                      <th className="px-3 py-3 font-semibold">Scenario</th>
                      <th className="px-3 py-3 font-semibold">Rubric</th>
                      <th className="px-3 py-3 font-semibold">Status</th>
                      <th className="px-3 py-3 font-semibold">Sim metrics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {rowsForActivePrompt.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-3 align-top">
                          <span className="block font-semibold">{row.scenarioTitle}</span>
                          <span className="mt-1 block max-w-xs text-xs leading-5 text-[var(--text-subtle)]">
                            {row.input}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <span className="font-semibold">{row.score}</span>
                          <span className="text-[var(--text-subtle)]"> / 100</span>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <StatusBadge passed={row.passed} />
                        </td>
                        <td className="px-3 py-3 align-top text-xs text-[var(--text-muted)]">
                          {row.latencyMsSimulated} ms, {formatCurrency(row.costUsdSimulated)}
                          <span className="mt-1 block text-[var(--warning)]">{row.metricDisclosure}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </article>

          <article className="panel grid gap-0 overflow-hidden">
            <div className="border-b border-[var(--line)] p-4 sm:p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-subtle)]">
                Failure diff
              </p>
              <h2 className="mt-1 text-2xl font-semibold">Expected coverage vs mock output</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                Failing rows show missing rubric evidence and extra generated language from deterministic fixtures.
              </p>
            </div>
            <div className="grid gap-4 p-4 sm:p-5 xl:grid-cols-[15rem_1fr]">
              <div className="grid content-start gap-2">
                {failureRows.map((row) => (
                  <ResultRowButton
                    key={row.id}
                    onSelect={() => setSelectedFailureId(row.id)}
                    row={row}
                    selected={selectedFailure.id === row.id}
                  />
                ))}
              </div>

              <div className="grid gap-4">
                <div className="rounded-[8px] border border-[var(--line)] bg-[oklch(15%_0.026_248_/_72%)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold">{selectedFailure.scenarioTitle}</h3>
                    <StatusBadge passed={selectedFailure.passed} />
                  </div>
                  <dl className="mt-4 grid gap-2 text-xs text-[var(--text-muted)] sm:grid-cols-3">
                    <div>
                      <dt className="text-[var(--text-subtle)]">Prompt</dt>
                      <dd>{selectedFailure.promptName}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-subtle)]">Score</dt>
                      <dd>{selectedFailure.score} / 100</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-subtle)]">Fixture metrics</dt>
                      <dd>
                        {selectedFailure.latencyMsSimulated} ms, {formatCurrency(selectedFailure.costUsdSimulated)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="grid gap-3">
                  <div className="rounded-[8px] border border-[var(--line)] p-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                      Expected
                    </p>
                    <p className="mono text-sm leading-7">{renderDiff(selectedDiff.expected, "No expected tokens")}</p>
                  </div>
                  <div className="rounded-[8px] border border-[var(--line)] p-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                      Actual deterministic output
                    </p>
                    <p className="mono text-sm leading-7">{renderDiff(selectedDiff.actual, "No actual tokens")}</p>
                  </div>
                </div>

                <div className="rounded-[8px] border border-[var(--line)] p-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                    Rubric checks
                  </p>
                  <ul className="grid gap-2">
                    {selectedFailure.checks.map((check) => (
                      <li className="flex items-start justify-between gap-3 text-sm" key={check.label}>
                        <span className="text-[var(--text-muted)]">{check.label}</span>
                        <span className={check.passed ? "text-[var(--success)]" : "text-[var(--danger)]"}>
                          {check.passed ? "met" : "missing"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
          <article className="panel p-4 sm:p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-subtle)]">Dataset fixtures</p>
            <h2 className="mt-1 text-2xl font-semibold">Synthetic rubric cases</h2>
            <div className="mt-4 grid gap-3">
              {datasetScenarios.map((scenario) => (
                <div className="rounded-[8px] border border-[var(--line)] p-3" key={scenario.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold">{scenario.title}</h3>
                    <span className="text-xs text-[var(--text-subtle)]">{scenario.persona}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{scenario.input}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="panel p-4 sm:p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-subtle)]">
              Prompt source
            </p>
            <h2 className="mt-1 text-2xl font-semibold">{activePrompt.name}</h2>
            <pre className="mono mt-4 overflow-x-auto rounded-[8px] border border-[var(--line)] bg-[oklch(11%_0.026_248_/_72%)] p-4 text-sm leading-7 text-[var(--text-muted)]">
              {activePrompt.prompt}
            </pre>
            <p className="mt-4 text-sm leading-6 text-[var(--text-subtle)]">
              No provider calls are made. The mock provider returns deterministic fixture responses for every
              prompt/scenario pair.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
