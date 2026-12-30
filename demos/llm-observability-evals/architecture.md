# LLM Observability and Evals, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Prompt registry: Versions, owners and rollout state"]
  N1["Trace store: Inputs, outputs, tokens and timing"]
  N2["Eval runner: Golden set, graders and thresholds"]
  N3["Analytics: Cost, latency and quality by version"]
  N4["Alerting: Drift and regression notifications"]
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

1. Prompt version registered with change note
2. Eval dataset runs against both versions
3. Traces capture tokens, cost and latency
4. Scores compared with regression diff
5. Drift monitor alerts on quality drop

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Silent quality drop after model update, canary evals
- Cost spike from long outputs, token budgets
- PII in traces, redaction before storage

## Edge cases

- Grader disagrees with human labels
- Eval set too easy, scores saturate
- Traffic mix shifts, drift is real

## Security and governance

Trace redaction, access control, retention limits, eval data treated as production data.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Sample traces in production, full capture on errors, evals in CI, cost attribution per feature and tenant. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
