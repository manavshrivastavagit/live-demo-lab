# MCP Tool Playground, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["MCP client: Discovery, session and capability negotiation"]
  N1["Tool registry: Names, schemas, scopes and versions"]
  N2["Validator: JSON schema and policy checks"]
  N3["Tool servers: CRM, calendar and ticket sample tools"]
  N4["Audit: Who, what, arguments hash, result and latency"]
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

1. Client connects and discovers tools
2. Model selects a tool and drafts arguments
3. Schema validation checks types and required fields
4. Permission gate approves write actions
5. Result returns and audit log records the call

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Over-permissioned tool, least privilege scopes
- Silent write without approval, permission gate
- Timeout mid-call, idempotency keys

## Edge cases

- Tool returns partial data
- Schema changes between versions
- Model invents an argument field

## Security and governance

Scoped tokens, approval for writes, argument redaction in logs, allowlisted servers only.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Stateless tool servers, per-tenant credentials, rate limits per tool, contract tests on schema change. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
