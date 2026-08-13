export type PromptVersion = {
  id: string;
  name: string;
  label: string;
  description: string;
  prompt: string;
  changeNote: string;
};

export type Rubric = {
  required: string[];
  forbidden: string[];
  minWordCount: number;
};

export type DatasetScenario = {
  id: string;
  title: string;
  persona: string;
  input: string;
  expected: string;
  rubric: Rubric;
};

export type MockProviderOutput = {
  output: string;
  latencyMsSimulated: number;
  costUsdSimulated: number;
  tokensSimulated: number;
  metricDisclosure: "DEMO / SIMULATED";
};

export type RubricCheck = {
  label: string;
  passed: boolean;
  kind: "required" | "forbidden" | "length";
};

export type EvaluationRow = {
  id: string;
  promptVersionId: string;
  scenarioId: string;
  promptName: string;
  scenarioTitle: string;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  score: number;
  checks: RubricCheck[];
  latencyMsSimulated: number;
  costUsdSimulated: number;
  tokensSimulated: number;
  metricDisclosure: "DEMO / SIMULATED";
};

export type PromptSummary = {
  promptVersionId: string;
  promptName: string;
  label: string;
  passCount: number;
  failCount: number;
  passRate: number;
  averageScore: number;
  averageLatencyMsSimulated: number;
  totalCostUsdSimulated: number;
};

export type EvaluationSuite = {
  rows: EvaluationRow[];
  summaries: PromptSummary[];
  bestPromptVersionId: string;
};

export type DiffToken = {
  value: string;
  status: "match" | "missing" | "extra";
};

export type FailureDiff = {
  expected: DiffToken[];
  actual: DiffToken[];
};
