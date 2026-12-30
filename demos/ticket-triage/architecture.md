# Ticket Triage, Fine-Tuning Ladder

Production proof: 1,000 tickets/day, 10 minutes to 10 seconds, 90% accuracy, 10% human-in-loop. TF-IDF 0.938, DistilBERT v2 0.914, LoRA v2 0.950 n=40 JSON 1.0 vs 0.475, ONNX int8 65MB 0.900.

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

Ticket ingestion -> PII redaction -> classifier with confidence -> routing rules -> human queue for uncertain 10% -> feedback labels retrain.

## Sequence

```mermaid
sequenceDiagram
  Ticket -> Classifier: queue, priority, confidence
  Confidence >= threshold -> Auto-route with audit
  Confidence < threshold -> Human queue
  Human label -> Training set: scheduled re-evaluation
```

## Data flow and contracts

Prediction contract: queue, priority, confidence, model_version. Model card required per release with limitations.

## State

Public demo state lives only in the browser tab and resets on reload. Production state is server-side, versioned and auditable, with the contracts above as the boundary.

## Edge cases and failure modes

Multi-issue tickets, label drift, unknown class, baseline beating larger model.

## Scaling 10x and 100x

Small models first, larger model only for uncertain cases, batch plus streaming, cost per ticket tracked.

At 100x, add regional deployment, stricter cost budgets per tenant, sampled human evaluation, and capacity planning on the bottleneck named above before adding model size.

## Cost and latency notes

Public demo cost is zero, it runs in the browser. Production cost drivers are model calls, streaming minutes, retrieval and human review time. Latency budget is set per interaction and measured end to end, not per model call alone. Illustrative figures on the demo page are labelled illustrative.

## Security and governance

PII redaction before training, tenant isolation, evaluation gate per release.

## Discussion guide

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?
