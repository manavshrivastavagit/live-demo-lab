# Enterprise Semantic Layer, Text-to-SQL

Production proof: 1,000 users, 100 agents, 50 queries/user/day, MCP and A2A.

Demo honesty: the public page is a browser simulation on synthetic data unless stated otherwise. Production architecture below is the real design pattern from delivery experience, with client details removed.

## Architecture

```mermaid
flowchart LR
  A[User] --> B[Experience layer]
  B --> C[AI services]
  C --> D[Governed tools and data]
  C --> E[Evaluation and audit]
  E --> F[Human review where needed]
```

User or agent -> semantic metric resolution -> access check -> SQL generation against semantic model -> read-only warehouse execution -> lineage log.

## Sequence

```mermaid
sequenceDiagram
  User -> Agent: business question
  Agent -> MCP tool semantic.resolve_metric
  MCP -> Access check: role and row security
  Agent -> Warehouse: governed SQL, read-only
  Warehouse -> User: result plus lineage
```

## Data flow and contracts

MCP tools: resolve_metric, check_access, execute_readonly, record_lineage. Metric contract: name, definition, owner, version, grain, allowed dimensions.

## State

Public demo state lives only in the browser tab and resets on reload. Production state is server-side, versioned and auditable, with the contracts above as the boundary.

## Edge cases and failure modes

Ambiguous metric, hallucinated join blocked by semantic constraints, expensive query, stale definition.

## Scaling 10x and 100x

Metric store shared by BI and agents, result caching, query federation, usage analytics. Governance and caching dominate at 50k queries/day.

At 100x, add regional deployment, stricter cost budgets per tenant, sampled human evaluation, and capacity planning on the bottleneck named above before adding model size.

## Cost and latency notes

Public demo cost is zero, it runs in the browser. Production cost drivers are model calls, streaming minutes, retrieval and human review time. Latency budget is set per interaction and measured end to end, not per model call alone. Illustrative figures on the demo page are labelled illustrative.

## Security and governance

Read-only execution, PII excluded from semantic models, full query audit.

## Discussion guide

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?
