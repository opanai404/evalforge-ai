# Security Policy

## Supported Versions

EvalForge AI is a prototype. Security fixes should target the current `main` branch.

## Reporting a Vulnerability

Please open a private security advisory if the hosting platform supports it. If not, contact the maintainers through the repository owner channel and avoid posting exploit details publicly until a fix is available.

## Scope

This prototype does not include authentication, persistence, provider credentials, or remote model calls. Even so:

- Do not commit API keys or secrets.
- Do not add real customer prompts or production datasets.
- Treat uploaded datasets as future high-risk input until validation and storage controls exist.
- Keep dependency updates reviewable and covered by CI.

## Demo Data

All current prompt outputs, latency values, and costs are deterministic synthetic fixtures. They are not observed provider behavior.
