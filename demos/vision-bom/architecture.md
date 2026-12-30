# Computer Vision, Drawing to BOM

Production proof: 1,000 quotations/month, cycle time 5 days to 1 day.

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

Drawing ingestion -> component detection -> symbol and label extraction -> catalogue mapping rules -> pricing -> quotation, low confidence to human review.

## Sequence

```mermaid
sequenceDiagram
  Drawing -> Detection model: bounding boxes plus confidence
  Detection -> Extraction: labels and quantities
  Rules -> Catalogue: part mapping
  Pricing -> Quotation: priced lines with audit trail
  Low confidence -> Reviewer: verify before send
```

## Data flow and contracts

Detection contract: component, bbox, quantity, confidence. Quotation line contract: part_id, qty, unit_price, price_effective_date, source_detection_id.

## State

Public demo state lives only in the browser tab and resets on reload. Production state is server-side, versioned and auditable, with the contracts above as the boundary.

## Edge cases and failure modes

Missed component underquotes, duplicate detection, stale catalogue price, hand annotations, rotated scans.

## Scaling 10x and 100x

Batch queue, GPU inference workers, catalogue and pricing services, reviewer corrections retrain detection.

At 100x, add regional deployment, stricter cost budgets per tenant, sampled human evaluation, and capacity planning on the bottleneck named above before adding model size.

## Cost and latency notes

Public demo cost is zero, it runs in the browser. Production cost drivers are model calls, streaming minutes, retrieval and human review time. Latency budget is set per interaction and measured end to end, not per model call alone. Illustrative figures on the demo page are labelled illustrative.

## Security and governance

Tenant-isolated drawing storage, quotation approval, component-to-price audit.

## Discussion guide

1. Where does this design break first at your scale?
2. What evaluation would convince your risk team?
3. Which step should stay human, and why?
4. What is the cost ceiling per successful outcome?
