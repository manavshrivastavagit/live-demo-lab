# Live Call Copilot

Production proof: 5,000 calls/day, resolution 20 to 10 minutes, retention +5%.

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

Telephony stream -> streaming transcription -> intent and sentiment -> knowledge retrieval -> next-best-action ranker -> agent desktop, agent decides.

## Sequence

```mermaid
sequenceDiagram
  Call audio -> Transcription: partial transcripts
  Transcription -> Intent/sentiment: per utterance
  Intent -> Retrieval: policy and product knowledge with citations
  Ranker -> Agent desktop: suggestion plus confidence
  Agent -> CRM: accepted action and outcome
```

## Data flow and contracts

Suggestion contract: intent, sentiment, action, citation, confidence, latency_ms. Every suggestion shown and accepted is audit logged.

## State

Public demo state lives only in the browser tab and resets on reload. Production state is server-side, versioned and auditable, with the contracts above as the boundary.

## Edge cases and failure modes

Wrong policy retrieved, sarcasm sentiment error, stream lag, over-escalation.

## Scaling 10x and 100x

Per-call streaming sessions, shared retrieval index, model routing by complexity, live evaluation sampling.

At 100x, add regional deployment, stricter cost budgets per tenant, sampled human evaluation, and capacity planning on the bottleneck named above before adding model size.

## Cost and latency notes

Public demo cost is zero, it runs in the browser. Production cost drivers are model calls, streaming minutes, retrieval and human review time. Latency budget is set per interaction and measured end to end, not per model call alone. Illustrative figures on the demo page are labelled illustrative.

## Security and governance

Role-based knowledge access, PII masking, suggestion audit log.

## Discussion guide

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?
