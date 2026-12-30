# Agent Browser Operator, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Planner: Goal decomposition and next action choice"]
  N1["Snapshot: Accessibility tree and DOM summary"]
  N2["Actor: Click, type, scroll with element refs"]
  N3["Verifier: Goal checks after every action"]
  N4["Approval gate: Human confirms submit and payment steps"]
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

1. Task and goal constraints received
2. Page snapshot captured from DOM
3. Planner chooses next action
4. Action executed and result observed
5. Submit waits for human approval

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Agent loops on same action, step budget and detection
- Wrong element clicked, verifier rolls back
- Prompt injection in page text, treat page as data

## Edge cases

- Page layout changes mid-task
- Modal or cookie banner blocks action
- Ambiguous button labels

## Security and governance

Sandboxed browser, domain allowlist, no credential typing by agent, approval for irreversible actions.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Parallel sessions in isolated browsers, replayable traces, action cache for stable flows, cost per task tracked. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
