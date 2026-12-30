# Multi-Agent Operations Hub

Production proof: 30 agents, 500 users, 5,000 queries/day.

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

Orchestrator -> planner -> retriever -> drafter -> critic -> approver gate -> user or system of record, full trace retained.

## Sequence

```mermaid
sequenceDiagram
  User -> Planner: task
  Planner -> Retriever: scoped tool calls
  Retriever -> Drafter: evidence with provenance
  Drafter -> Critic: draft plus claims
  Critic -> Approver: flagged claims
  Approver -> User: approved output only
```

## Data flow and contracts

Agent contract: role, tool allow-list, step budget, cost ceiling, output schema. Trace contract: step, tool, latency, cost, evidence links.

## State

Public demo state lives only in the browser tab and resets on reload. Production state is server-side, versioned and auditable, with the contracts above as the boundary.

## Edge cases and failure modes

Agent loops, conflicting sources, confident wrong draft, cost runaway, tool permission leak.

## Scaling 10x and 100x

Queue orchestration, model routing by difficulty, retrieval caching, trace sampling for evaluation.

At 100x, add regional deployment, stricter cost budgets per tenant, sampled human evaluation, and capacity planning on the bottleneck named above before adding model size.

## Cost and latency notes

Public demo cost is zero, it runs in the browser. Production cost drivers are model calls, streaming minutes, retrieval and human review time. Latency budget is set per interaction and measured end to end, not per model call alone. Illustrative figures on the demo page are labelled illustrative.

## Security and governance

Least-privilege tools, human approval for external actions, trace retention.

## Discussion guide

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?
