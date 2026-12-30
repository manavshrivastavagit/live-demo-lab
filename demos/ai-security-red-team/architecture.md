# AI Security Red Team Lab, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Input guardrail: Injection and jailbreak pattern detection"]
  N1["Policy engine: Rules by data class and action type"]
  N2["Assistant: Sample model with system instructions"]
  N3["Output guardrail: PII and secret leak scanning"]
  N4["Red team log: Attempts, decisions and bypass tracking"]
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
```

## Sequence

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Demo page
  participant S as System
  participant H as Human gate
  U->>UI: Input or action
  UI->>S: Validate and process
  S-->>UI: Result with confidence or trace
  UI->>H: Approval where irreversible
  H-->>UI: Approve or reject
  UI-->>U: Final result and audit entry
```

## Data flow and contracts

1. Attack prompt submitted to sample assistant
2. Input guardrail scans for injection patterns
3. Policy engine decides block, redact or allow
4. Output guardrail checks leaks
5. Risk score and test matrix updated

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Novel jailbreak bypasses patterns, layered defence
- Over-blocking hurts real users, tune thresholds
- Tool call exfiltrates data, egress controls

## Edge cases

- Encoded or obfuscated injection
- Indirect injection inside a document
- Benign prompt that looks like an attack

## Security and governance

Least privilege tools, egress allowlist, secret scanning, human review for high risk actions.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Continuous red team in CI, attack corpus grows from incidents, guardrail latency budget per request. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
