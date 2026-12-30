# Voice-to-Action Assistant, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Speech layer: Recognition with text fallback"]
  N1["NLU: Intent, slots and language handling"]
  N2["Action planner: Calendar, email and task tool calls"]
  N3["Confirmation: Preview, edit and approve"]
  N4["Audit: Command, action and result logged"]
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

1. Speech or text command received
2. Language detected, intent classified
3. Slots extracted: who, when, what
4. Action card prepared for confirmation
5. Confirmed action executes with audit entry

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Wrong recipient, confirmation shows full details
- Timezone errors, explicit zone in card
- Accidental trigger, wake word and confirm gate

## Edge cases

- Mixed Hindi and English in one sentence
- Ambiguous time like kal subah
- Background noise corrupts a name

## Security and governance

No action without confirmation, contact data stays local in demo, voice recordings not stored.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

On-device wake word, cloud NLU for hard cases, per-user vocabulary, latency budget per stage. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
