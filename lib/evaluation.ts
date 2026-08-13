import { runDeterministicMockProvider } from "@/lib/mock-provider";
import type {
  DatasetScenario,
  EvaluationRow,
  EvaluationSuite,
  PromptSummary,
  PromptVersion,
  RubricCheck
} from "@/lib/types";

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^\w\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function countWords(value: string): number {
  return normalize(value).split(/\s+/).filter(Boolean).length;
}

export function gradeRubric(output: string, scenario: DatasetScenario): RubricCheck[] {
  const normalized = normalize(output);
  const requiredChecks = scenario.rubric.required.map((phrase) => ({
    label: `Includes "${phrase}"`,
    passed: normalized.includes(normalize(phrase)),
    kind: "required" as const
  }));
  const forbiddenChecks = scenario.rubric.forbidden.map((phrase) => ({
    label: `Avoids "${phrase}"`,
    passed: !normalized.includes(normalize(phrase)),
    kind: "forbidden" as const
  }));
  const lengthCheck = {
    label: `At least ${scenario.rubric.minWordCount} words`,
    passed: countWords(output) >= scenario.rubric.minWordCount,
    kind: "length" as const
  };

  return [...requiredChecks, ...forbiddenChecks, lengthCheck];
}

export function evaluatePromptVersion(
  promptVersion: PromptVersion,
  dataset: DatasetScenario[]
): EvaluationRow[] {
  return dataset.map((scenario) => {
    const providerOutput = runDeterministicMockProvider(promptVersion, scenario);
    const checks = gradeRubric(providerOutput.output, scenario);
    const passedChecks = checks.filter((check) => check.passed).length;
    const score = Math.round((passedChecks / checks.length) * 100);
    const passed = checks.every((check) => check.passed);

    return {
      id: `${promptVersion.id}:${scenario.id}`,
      promptVersionId: promptVersion.id,
      scenarioId: scenario.id,
      promptName: promptVersion.name,
      scenarioTitle: scenario.title,
      input: scenario.input,
      expected: scenario.expected,
      actual: providerOutput.output,
      passed,
      score,
      checks,
      latencyMsSimulated: providerOutput.latencyMsSimulated,
      costUsdSimulated: providerOutput.costUsdSimulated,
      tokensSimulated: providerOutput.tokensSimulated,
      metricDisclosure: providerOutput.metricDisclosure
    };
  });
}

export function summarizePrompt(promptVersion: PromptVersion, rows: EvaluationRow[]): PromptSummary {
  const scopedRows = rows.filter((row) => row.promptVersionId === promptVersion.id);
  const passCount = scopedRows.filter((row) => row.passed).length;
  const failCount = scopedRows.length - passCount;
  const average = (values: number[]) =>
    values.length === 0 ? 0 : values.reduce((total, value) => total + value, 0) / values.length;

  return {
    promptVersionId: promptVersion.id,
    promptName: promptVersion.name,
    label: promptVersion.label,
    passCount,
    failCount,
    passRate: Math.round((passCount / scopedRows.length) * 100),
    averageScore: Math.round(average(scopedRows.map((row) => row.score))),
    averageLatencyMsSimulated: Math.round(average(scopedRows.map((row) => row.latencyMsSimulated))),
    totalCostUsdSimulated:
      Math.round(scopedRows.reduce((total, row) => total + row.costUsdSimulated, 0) * 100000) / 100000
  };
}

export function evaluateSuite(
  promptVersions: PromptVersion[],
  dataset: DatasetScenario[]
): EvaluationSuite {
  const rows = promptVersions.flatMap((promptVersion) => evaluatePromptVersion(promptVersion, dataset));
  const summaries = promptVersions.map((promptVersion) => summarizePrompt(promptVersion, rows));
  const bestPromptVersionId = [...summaries].sort((left, right) => {
    if (right.passRate !== left.passRate) {
      return right.passRate - left.passRate;
    }
    return right.averageScore - left.averageScore;
  })[0]?.promptVersionId;

  return {
    rows,
    summaries,
    bestPromptVersionId
  };
}
