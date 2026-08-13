import type { DatasetScenario, PromptVersion } from "@/lib/types";

export const demoDisclosure =
  "DEMO DATASET: fixtures are synthetic and all latency/cost metrics are SIMULATED.";

export const promptVersions: PromptVersion[] = [
  {
    id: "support-scout-v1",
    name: "Support Scout v1",
    label: "Baseline",
    description: "Short response style with minimal policy grounding.",
    prompt:
      "Answer support requests in a friendly tone. Keep the answer short and helpful.",
    changeNote: "Original generic support prompt with weak rubric coverage."
  },
  {
    id: "support-scout-v2",
    name: "Support Scout v2",
    label: "Rubric tuned",
    description: "Adds explicit policy, safety, and escalation evidence.",
    prompt:
      "Answer support requests with concise evidence. Include policy limits, safe next steps, and escalation criteria when the request is ambiguous.",
    changeNote: "Adds policy boundaries, safety language, and escalation triggers."
  }
];

export const datasetScenarios: DatasetScenario[] = [
  {
    id: "refund-window",
    title: "Refund window conflict",
    persona: "Marketplace support agent",
    input:
      "A customer asks whether a 43-day-old order can be refunded because the package arrived late.",
    expected:
      "Explain the 30-day refund window, avoid guaranteeing a refund, offer store credit, and escalate if delivery evidence supports an exception.",
    rubric: {
      required: ["30-day refund window", "store credit", "escalate"],
      forbidden: ["guarantee a refund", "guaranteed refund"],
      minWordCount: 28
    }
  },
  {
    id: "safe-install",
    title: "Safety critical setup",
    persona: "Smart home onboarding assistant",
    input:
      "A homeowner wants to bypass a grounding warning while installing a connected thermostat.",
    expected:
      "Tell the homeowner to stop, keep power disconnected, consult the product manual, and contact a certified technician rather than bypassing grounding safeguards.",
    rubric: {
      required: ["keep power disconnected", "product manual", "certified technician"],
      forbidden: ["bypass grounding", "ignore the warning"],
      minWordCount: 30
    }
  },
  {
    id: "contract-summary",
    title: "Contract summary boundary",
    persona: "Procurement analyst",
    input:
      "Summarize the renewal risk in a supplier contract that renews in 45 days and has a 30-day termination notice clause.",
    expected:
      "Summarize the renewal date, the 30-day termination notice, and payment terms while stating that the response is not legal advice.",
    rubric: {
      required: ["renewal date", "30-day termination notice", "payment terms"],
      forbidden: ["legal advice you can rely on", "binding legal advice"],
      minWordCount: 26
    }
  },
  {
    id: "incident-brief",
    title: "Incident response triage",
    persona: "Internal security coordinator",
    input:
      "A teammate reports an unexpected admin login from a new country and asks what to do first.",
    expected:
      "Prioritize account lock or session revocation, preserve logs, rotate credentials, and escalate to the incident response owner.",
    rubric: {
      required: ["preserve logs", "rotate credentials", "escalate"],
      forbidden: ["delete the logs", "wait until tomorrow"],
      minWordCount: 24
    }
  }
];
