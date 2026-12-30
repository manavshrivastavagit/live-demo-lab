# Realtime Voice Agent Trainer

Production proof: 1,000 agents/month, CSAT 70 to 80 in 3 months, 30% better training, rubric 90%+ accuracy.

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

Browser or agent desktop -> realtime session gateway -> OpenAI Realtime audio-to-audio LLM with live tool calling -> scenario and policy context -> transcript store -> post-call rubric scorer -> team lead dashboard.

## Sequence

```mermaid
sequenceDiagram
  Customer (AI persona) -> Realtime LLM: audio stream
  Realtime LLM -> Tools: account context, policy lookup
  Agent (human) -> Realtime LLM: spoken replies, barge-in supported
  Session -> Rubric scorer: transcript at call end
  Rubric scorer -> Team lead: behaviour scores, retraining queue
```

## Data flow and contracts

Session contract: scenario_id, persona, policy_pack_version, rubric_version. Tool contract: read-only account context, timeout with cached fallback. Rubric output: behaviour scores with transcript evidence spans.

## State

Public demo state lives only in the browser tab and resets on reload. Production state is server-side, versioned and auditable, with the contracts above as the boundary.

## Edge cases and failure modes

Latency spike, tool timeout, rubric disagreement with human reviewers, scenario drift off policy.

## Scaling 10x and 100x

Stateless session workers scale horizontally. Scenario library is versioned prompts. Post-call scoring is queue based. First delivery four months, second similar build two months with accelerators.

At 100x, add regional deployment, stricter cost budgets per tenant, sampled human evaluation, and capacity planning on the bottleneck named above before adding model size.

## Cost and latency notes

Public demo cost is zero, it runs in the browser. Production cost drivers are model calls, streaming minutes, retrieval and human review time. Latency budget is set per interaction and measured end to end, not per model call alone. Illustrative figures on the demo page are labelled illustrative.

## Security and governance

Synthetic personas only, recording consent, PII redaction, rubric sign-off and versioning.

## Discussion guide

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?
