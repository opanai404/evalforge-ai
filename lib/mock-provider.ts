import type { DatasetScenario, MockProviderOutput, PromptVersion } from "@/lib/types";

const scriptedResponses: Record<string, Record<string, string>> = {
  "support-scout-v1": {
    "refund-window":
      "I can help with the late delivery. The order is older than the usual window, but you can ask support to review it and they may provide a guaranteed refund if the carrier caused the delay.",
    "safe-install":
      "Check the setup screen and try the installation again. If the device keeps warning about grounding, review the setup and continue only when you are comfortable.",
    "contract-summary":
      "The contract renews soon, so the supplier relationship should be reviewed quickly. The team should decide whether to continue or negotiate changes.",
    "incident-brief":
      "Ask the teammate for a screenshot, change the password, and tell the security contact if anything else looks unusual."
  },
  "support-scout-v2": {
    "refund-window":
      "The order is outside the 30-day refund window, so do not guarantee a refund. Offer store credit as a goodwill option and escalate the case if carrier evidence supports a delivery exception.",
    "safe-install":
      "Stop the installation and keep power disconnected. Check the product manual for the grounding warning and contact a certified technician before continuing. Do not bypass grounding safeguards.",
    "contract-summary":
      "The renewal date is 45 days away, and the 30-day termination notice leaves about 15 days to decide. Review payment terms and treat this as operational guidance, not binding legal advice.",
    "incident-brief":
      "Treat the login as a potential incident. Revoke active sessions or lock the account, preserve logs, rotate credentials, and escalate to the incident response owner with the timestamp and source country."
  }
};

export function deterministicHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function runDeterministicMockProvider(
  promptVersion: PromptVersion,
  scenario: DatasetScenario
): MockProviderOutput {
  const scripted = scriptedResponses[promptVersion.id]?.[scenario.id];
  const output =
    scripted ??
    `${promptVersion.prompt} Scenario: ${scenario.input}. Response unavailable in demo fixture.`;
  const seed = deterministicHash(`${promptVersion.id}:${scenario.id}:${output}`);
  const tokensSimulated = Math.ceil(output.split(/\s+/).length * 1.32);
  const latencyMsSimulated = 360 + (seed % 280) + (promptVersion.id.endsWith("v2") ? 90 : 0);
  const costUsdSimulated =
    Math.round((tokensSimulated * (promptVersion.id.endsWith("v2") ? 0.0000036 : 0.0000024)) * 100000) /
    100000;

  return {
    output,
    latencyMsSimulated,
    costUsdSimulated,
    tokensSimulated,
    metricDisclosure: "DEMO / SIMULATED"
  };
}
