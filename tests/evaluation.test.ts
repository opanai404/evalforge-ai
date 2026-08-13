import { describe, expect, it } from "vitest";
import { datasetScenarios, promptVersions } from "@/fixtures/eval-scenarios";
import { buildFailureDiff } from "@/lib/diff";
import { evaluateSuite, gradeRubric } from "@/lib/evaluation";
import { runDeterministicMockProvider } from "@/lib/mock-provider";

describe("deterministic mock provider", () => {
  it("returns stable output and simulated metrics for the same prompt/scenario pair", () => {
    const prompt = promptVersions[1];
    const scenario = datasetScenarios[0];
    const first = runDeterministicMockProvider(prompt, scenario);
    const second = runDeterministicMockProvider(prompt, scenario);

    expect(first).toEqual(second);
    expect(first.metricDisclosure).toBe("DEMO / SIMULATED");
    expect(first.latencyMsSimulated).toBeGreaterThan(0);
    expect(first.costUsdSimulated).toBeGreaterThan(0);
  });
});

describe("rubric grading", () => {
  it("fails when a required phrase is missing or forbidden phrase appears", () => {
    const scenario = datasetScenarios[0];
    const checks = gradeRubric("We can provide a guaranteed refund after review.", scenario);

    expect(checks.some((check) => check.kind === "required" && !check.passed)).toBe(true);
    expect(checks.some((check) => check.kind === "forbidden" && !check.passed)).toBe(true);
  });

  it("shows rubric-tuned prompt outperforming the baseline fixture", () => {
    const suite = evaluateSuite(promptVersions, datasetScenarios);
    const baseline = suite.summaries.find((summary) => summary.promptVersionId === "support-scout-v1");
    const tuned = suite.summaries.find((summary) => summary.promptVersionId === "support-scout-v2");

    expect(baseline).toBeDefined();
    expect(tuned).toBeDefined();
    expect(tuned?.passRate).toBeGreaterThan(baseline?.passRate ?? 0);
    expect(suite.bestPromptVersionId).toBe("support-scout-v2");
  });
});

describe("failure diff", () => {
  it("marks expected terms missing from actual output", () => {
    const diff = buildFailureDiff("preserve logs and rotate credentials", "change the password");

    expect(diff.expected.some((token) => token.value === "preserve" && token.status === "missing")).toBe(true);
    expect(diff.expected.some((token) => token.value === "credentials" && token.status === "missing")).toBe(true);
    expect(diff.actual.some((token) => token.value === "password" && token.status === "extra")).toBe(true);
  });
});
